import { useEffect, useRef, useState } from "react"
import { HoloRenderer, gifPeelPose } from "@/lib/three-renderer"
import type {
  PeelDirection,
  ShowcaseSettings,
  StickerSettings,
} from "@/lib/settings"
import { cn } from "@/lib/utils"

interface Props {
  image: ImageBitmap | null
  imgAspect: number
  settings: StickerSettings
  showcase: ShowcaseSettings
  onChange: (patch: Partial<StickerSettings>) => void
  onRendererReady: (r: HoloRenderer) => void
}

// pixels of drag per unit of tilt (full tilt range is [-1, 1]);
// fixed px keeps the feel consistent regardless of canvas size
const dragSensitivityPx = 160

// 45° screen-angle sectors (y down) starting at +x, for quantizing the
// drag direction to the 8 peel directions;
// index + 4 (mod 8) is the opposite direction
const peelDirs: PeelDirection[] = [
  "right",
  "bottom-right",
  "bottom",
  "bottom-left",
  "left",
  "top-left",
  "top",
  "top-right",
]

// showcase loop lengths, same as the video export at 1x speed
const SWEEP_MS = 2400
const PEEL_MS = 2880
// manual <-> showcase switches ease from the pose on screen instead of snapping
const BLEND_MS = 280

// what the renderer shows: peel amount, peel side, fly-off (0..1)
interface Pose {
  amount: number
  dir: PeelDirection
  fly: number
}

const bgClass: Record<StickerSettings["background"], string> = {
  transparent:
    "bg-[length:24px_24px] bg-[image:repeating-conic-gradient(oklch(0.93_0.015_92)_0%_25%,oklch(0.97_0.01_92)_0%_50%)] dark:bg-[image:repeating-conic-gradient(oklch(0.25_0.015_80)_0%_25%,oklch(0.3_0.015_80)_0%_50%)]",
  white: "bg-white",
  black: "bg-black",
}

export function StickerCanvas({
  image,
  imgAspect,
  settings,
  showcase,
  onChange,
  onRendererReady,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rendererRef = useRef<HoloRenderer | null>(null)
  // middle-drag (mouse) / one-finger drag (touch & pen) rotates the sticker;
  // left-drag (mouse) peels: drag direction picks the side, drag distance
  // sets the amount. One continuous drag does at most one of fully flatten
  // / fully peel, then holds; the side never switches mid-drag.
  const tiltRef = useRef({ x: 0, y: 0 })
  const dragRef = useRef<{
    x: number
    y: number
    tx: number
    ty: number
  } | null>(null)
  const peelRef = useRef<{
    x0: number
    y0: number
    // peel amount at the press point (anchor for the whole drag)
    a0: number
    // locked peel direction; null = flat, the first drag picks a side
    dir: PeelDirection | null
    // on-screen image diagonal (px): one diagonal of axial drag = full 0.9
    diag: number
    // endpoint reached this drag (0 or 0.9); held until release so one
    // drag cannot cross over from full flatten into peeling the far side
    latched: number | null
    lastAmount: number
    lastDir: PeelDirection
    // performance.now() of the last throttled sync to React state
    lastSync: number
  } | null>(null)
  // live peel pose while dragging: the draw loop reads it directly, so a
  // drag never waits on React state (no re-render per pointer move)
  const liveRef = useRef<{ amount: number; dir: PeelDirection } | null>(null)
  const settingsRef = useRef(settings)
  useEffect(() => {
    settingsRef.current = settings
    // committed settings caught up with the drag's final pose: hand over
    const live = liveRef.current
    if (
      live &&
      !peelRef.current &&
      live.amount === settings.peelAmount &&
      live.dir === settings.peelDirection
    ) {
      liveRef.current = null
    }
  }, [settings])

  // showcase: the draw loop reads it from a ref. Mode / animation changes
  // restart the timeline and ease from whatever pose is on screen.
  const showcaseRef = useRef(showcase)
  const showcaseStartRef = useRef(0)
  const lastPoseRef = useRef<Pose | null>(null)
  const blendRef = useRef<{ t0: number; amount: number; fly: number } | null>(
    null,
  )
  useEffect(() => {
    const prev = showcaseRef.current
    showcaseRef.current = showcase
    if (showcase.mode === "auto") showcaseStartRef.current = performance.now()
    if (prev.mode === showcase.mode && prev.anim === showcase.anim) return
    if (lastPoseRef.current) {
      blendRef.current = {
        t0: performance.now(),
        amount: lastPoseRef.current.amount,
        fly: lastPoseRef.current.fly,
      }
    }
    if (showcase.mode === "auto") {
      // gestures are off while the showcase plays; drop any drag in flight
      dragRef.current = null
      peelRef.current = null
      liveRef.current = null
      setDragging(false)
    } else {
      // back to manual: the renderer eases the tilt home on its own
      tiltRef.current = { x: 0, y: 0 }
      rendererRef.current?.setTilt(0, 0)
    }
  }, [showcase])
  const [dragging, setDragging] = useState(false)

  const applyTilt = (x: number, y: number) => {
    const cx = Math.max(-1, Math.min(1, x))
    const cy = Math.max(-1, Math.min(1, y))
    tiltRef.current = { x: cx, y: cy }
    rendererRef.current?.setTilt(cx, cy)
  }

  const endDrag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current && !peelRef.current) return
    const p = peelRef.current
    dragRef.current = null
    peelRef.current = null
    setDragging(false)
    if (p) {
      // commit the final pose; the live ref hands over once React catches up
      const committed = settingsRef.current
      if (
        committed.peelAmount === p.lastAmount &&
        committed.peelDirection === p.lastDir
      ) {
        liveRef.current = null
      } else {
        onChange({ peelAmount: p.lastAmount, peelDirection: p.lastDir })
      }
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  // wheel (middle-button scroll) resizes the sticker. Native non-passive
  // listener: React's onWheel is passive and cannot preventDefault the
  // browser's scroll/zoom defaults.
  const sizeRef = useRef(settings.size)
  useEffect(() => {
    sizeRef.current = settings.size
  }, [settings.size])
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      // normalize line/page delta modes to pixels
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 120 : 1
      // scroll up enlarges; one notch (~100px) ≈ 10% size.
      // range/step match the sidebar size slider (0.3–1, step 0.01)
      const next =
        Math.round(
          Math.max(0.3, Math.min(1, sizeRef.current - e.deltaY * unit * 0.001)) *
            100,
        ) / 100
      if (next === sizeRef.current) return
      // commit to the ref immediately so rapid wheel events never read
      // a stale size between renders
      sizeRef.current = next
      onChange({ size: next })
    }
    canvas.addEventListener("wheel", onWheel, { passive: false })
    return () => canvas.removeEventListener("wheel", onWheel)
  }, [onChange])

  // init renderer once
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || rendererRef.current) return
    const renderer = new HoloRenderer(canvas)
    rendererRef.current = renderer
    onRendererReady(renderer)
  }, [onRendererReady])

  // upload texture when image changes
  useEffect(() => {
    rendererRef.current?.setImage(image)
  }, [image])

  // continuous render loop: manual gestures, or the showcase animation
  useEffect(() => {
    const canvas = canvasRef.current
    const renderer = rendererRef.current
    if (!canvas || !renderer) return
    let raf = 0
    const draw = () => {
      // an export owns the canvas size; do not fight it mid-encode
      if (renderer.exporting) {
        raf = requestAnimationFrame(draw)
        return
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(canvas.clientWidth * dpr)
      const h = Math.round(canvas.clientHeight * dpr)
      if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
        canvas.width = w
        canvas.height = h
      }
      const now = performance.now()
      const base = settingsRef.current
      const sc = showcaseRef.current
      let pose: Pose
      if (sc.mode === "auto") {
        const t =
          ((now - showcaseStartRef.current) /
            (sc.anim === "peel" ? PEEL_MS : SWEEP_MS)) %
          1
        if (sc.anim === "peel") {
          // same loop as the GIF / video export: peel, fly off, fly back, restick
          const p = gifPeelPose(t)
          renderer.setTilt(0, 0, true)
          pose = { amount: p.peel, dir: sc.direction, fly: p.fly }
        } else {
          // tilt in a circle so the holofoil bands sweep
          const a = t * Math.PI * 2
          renderer.setTilt(Math.sin(a) * 0.85, Math.cos(a) * 0.55, true)
          pose = { amount: base.peelAmount, dir: base.peelDirection, fly: 0 }
        }
      } else {
        const live = liveRef.current
        pose = live
          ? { amount: live.amount, dir: live.dir, fly: 0 }
          : { amount: base.peelAmount, dir: base.peelDirection, fly: 0 }
      }
      const b = blendRef.current
      if (b) {
        const k = Math.min(1, (now - b.t0) / BLEND_MS)
        const e = k * k * (3 - 2 * k)
        pose = {
          amount: b.amount + (pose.amount - b.amount) * e,
          dir: pose.dir,
          fly: b.fly + (pose.fly - b.fly) * e,
        }
        if (k >= 1) blendRef.current = null
      }
      lastPoseRef.current = pose
      renderer.render({
        settings: { ...base, peelAmount: pose.amount, peelDirection: pose.dir },
        imgAspect,
        flyOff: pose.fly,
      })
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [imgAspect, image])

  return (
    <div
      className={cn(
        "relative size-full overflow-hidden",
        bgClass[settings.background],
      )}
    >
      <canvas
        ref={canvasRef}
        className={cn("size-full touch-none", dragging && "cursor-grabbing")}
        onPointerDown={(e) => {
          // the showcase owns the canvas: no manual gestures
          if (showcaseRef.current.mode === "auto") return
          if (dragRef.current || peelRef.current) return
          const middle = e.button === 1
          const touchDrag = e.button === 0 && e.pointerType !== "mouse"
          // left-drag peels the sticker (mouse only, needs an image)
          const peelDrag =
            e.button === 0 && e.pointerType === "mouse" && !!image
          if (!middle && !touchDrag && !peelDrag) return
          // cancel the middle-click autoscroll / text selection defaults
          e.preventDefault()
          e.currentTarget.setPointerCapture(e.pointerId)
          if (peelDrag) {
            // start from the current peel so pressing never jumps; the
            // direction is locked while anything is lifted
            const from = liveRef.current ?? {
              amount: settings.peelAmount,
              dir: settings.peelDirection,
            }
            peelRef.current = {
              x0: e.clientX,
              y0: e.clientY,
              a0: from.amount,
              dir: from.amount > 0 ? from.dir : null,
              diag: Math.max(
                1,
                rendererRef.current?.getStickerDiagonalPx() ?? 1,
              ),
              latched: null,
              lastAmount: from.amount,
              lastDir: from.dir,
              lastSync: 0,
            }
            liveRef.current = { amount: from.amount, dir: from.dir }
          } else {
            dragRef.current = {
              x: e.clientX,
              y: e.clientY,
              tx: tiltRef.current.x,
              ty: tiltRef.current.y,
            }
          }
          setDragging(true)
        }}
        onPointerMove={(e) => {
          if (showcaseRef.current.mode === "auto") return
          const p = peelRef.current
          if (p) {
            let amount: number
            if (p.latched !== null) {
              // this drag already hit full flatten / full peel: hold it
              // until release — one drag does at most one of the two
              amount = p.latched
            } else {
              const dx = e.clientX - p.x0
              const dy = e.clientY - p.y0
              if (p.dir === null) {
                // flat: the drag direction picks the side — the corner
                // opposite the drag lifts (drag toward top-left peels
                // bottom-right, drag down peels top)
                const len = Math.hypot(dx, dy)
                if (len < 4) return
                const idx =
                  ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) %
                  8
                p.dir = peelDirs[(idx + 4) % 8]
              }
              // axis locked to the lifted corner for the whole drag: only
              // the drag component along it counts. Dragging away peels
              // deeper, dragging toward the corner flattens — same rate
              // both ways (one image diagonal = full 0.9). The side never
              // switches mid-drag.
              const ang = (peelDirs.indexOf(p.dir) * Math.PI) / 4
              const proj = dx * Math.cos(ang) + dy * Math.sin(ang)
              // continuous amount: no rounding, so slow drags don't tick
              amount = Math.max(0, Math.min(0.9, p.a0 - (proj / p.diag) * 0.9))
              if (amount !== p.a0 && (amount === 0 || amount === 0.9)) {
                // reached an endpoint: latch so the rest of this drag can
                // neither cross over to the opposite side nor undo it
                p.latched = amount
              }
            }
            const dirChanged = p.dir !== null && p.dir !== p.lastDir
            if (amount !== p.lastAmount || dirChanged) {
              p.lastAmount = amount
              if (p.dir !== null) p.lastDir = p.dir
              // drive the renderer directly; React state only follows a few
              // times a second (status pill) and on release
              liveRef.current = { amount, dir: p.lastDir }
              const now = performance.now()
              if (now - p.lastSync > 100) {
                p.lastSync = now
                onChange({ peelAmount: amount, peelDirection: p.lastDir })
              }
            }
            return
          }
          const d = dragRef.current
          if (!d) return
          applyTilt(
            d.tx + (e.clientX - d.x) / dragSensitivityPx,
            d.ty - (e.clientY - d.y) / dragSensitivityPx,
          )
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      {/* recessed latex frame: inset shadow must paint above the canvas */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 shadow-neu-pressed"
      />
      {!image && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-muted-foreground">
          <p className="text-sm font-medium">还没有图案</p>
          <p className="text-xs">从侧边栏上传 SVG 或 PNG</p>
        </div>
      )}
    </div>
  )
}
