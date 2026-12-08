import { useEffect, useRef, useState } from "react"
import { HoloRenderer } from "@/lib/three-renderer"
import type { PeelDirection, StickerSettings } from "@/lib/settings"
import { cn } from "@/lib/utils"

interface Props {
  image: ImageBitmap | null
  imgAspect: number
  settings: StickerSettings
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
  onChange,
  onRendererReady,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rendererRef = useRef<HoloRenderer | null>(null)
  // middle-drag (mouse) / one-finger drag (touch & pen) rotates the sticker;
  // left-drag (mouse) peels: drag direction picks the side, drag distance
  // sets the amount; the side stays locked until fully flattened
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
    // peel amount at the anchor (press point, or the last re-anchor)
    a0: number
    // locked peel direction; null = flat, the next drag picks a side
    dir: PeelDirection | null
    // on-screen image diagonal (px): one diagonal of axial drag = full 0.9
    diag: number
    lastAmount: number
    lastDir: PeelDirection
  } | null>(null)
  const [dragging, setDragging] = useState(false)

  const applyTilt = (x: number, y: number) => {
    const cx = Math.max(-1, Math.min(1, x))
    const cy = Math.max(-1, Math.min(1, y))
    tiltRef.current = { x: cx, y: cy }
    rendererRef.current?.setTilt(cx, cy)
  }

  const endDrag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current && !peelRef.current) return
    dragRef.current = null
    peelRef.current = null
    setDragging(false)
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

  // continuous render loop so tilt-driven reflections stay live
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
      renderer.render({ settings, imgAspect })
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [settings, imgAspect, image])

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
            peelRef.current = {
              x0: e.clientX,
              y0: e.clientY,
              a0: settings.peelAmount,
              dir: settings.peelAmount > 0 ? settings.peelDirection : null,
              diag: Math.max(
                1,
                rendererRef.current?.getStickerDiagonalPx() ?? 1,
              ),
              lastAmount: settings.peelAmount,
              lastDir: settings.peelDirection,
            }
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
          const p = peelRef.current
          if (p) {
            const dx = e.clientX - p.x0
            const dy = e.clientY - p.y0
            if (p.dir === null) {
              // flat: the drag direction picks the side — the corner
              // opposite the drag lifts (drag toward top-left peels
              // bottom-right, drag down peels top)
              const len = Math.hypot(dx, dy)
              if (len < 4) return
              const idx =
                ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8
              p.dir = peelDirs[(idx + 4) % 8]
            }
            // axis locked to the lifted corner: only the drag component
            // along it counts. Dragging away peels deeper, dragging toward
            // the corner flattens — same rate both ways (one image diagonal
            // = full 0.9). No other direction can switch the peel side
            // until it is fully flat.
            const ang = (peelDirs.indexOf(p.dir) * Math.PI) / 4
            const proj = dx * Math.cos(ang) + dy * Math.sin(ang)
            const amount =
              Math.round(
                Math.max(0, Math.min(0.9, p.a0 - (proj / p.diag) * 0.9)) * 100,
              ) / 100
            if (amount === 0) {
              // fully flat: unlock and re-anchor so the next drag may pick
              // a new side
              p.x0 = e.clientX
              p.y0 = e.clientY
              p.a0 = 0
              p.dir = null
            } else if (amount === 0.9 && p.a0 !== 0.9) {
              // hit full peel: re-anchor so dragging back flattens right
              // away instead of replaying the overshoot
              p.x0 = e.clientX
              p.y0 = e.clientY
              p.a0 = 0.9
            }
            const dirChanged = p.dir !== null && p.dir !== p.lastDir
            if (amount !== p.lastAmount || dirChanged) {
              p.lastAmount = amount
              if (p.dir !== null) p.lastDir = p.dir
              onChange({ peelAmount: amount, peelDirection: p.lastDir })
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
