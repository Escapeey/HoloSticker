import { useEffect, useRef, useState } from "react"
import { Dialog } from "radix-ui"
import { Clapperboard, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { gifPeelPose, HoloRenderer, type GifAnim } from "@/lib/three-renderer"
import type { StickerSettings } from "@/lib/settings"
import { cn } from "@/lib/utils"

type GifBackground = "transparent" | "white" | "black"
export type AnimFormat = "gif" | "video"

export interface AnimExportOpts {
  format: AnimFormat
  anim: GifAnim
  background: GifBackground
  speed: number
}

export interface AnimResult {
  url: string
  filename: string
  kind: AnimFormat
}

const bgClass: Record<GifBackground, string> = {
  transparent:
    "bg-[length:20px_20px] bg-[image:repeating-conic-gradient(oklch(0.93_0.015_92)_0%_25%,oklch(0.97_0.01_92)_0%_50%)] dark:bg-[image:repeating-conic-gradient(oklch(0.25_0.015_80)_0%_25%,oklch(0.3_0.015_80)_0%_50%)]",
  white: "bg-white",
  black: "bg-black",
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  image: ImageBitmap | null
  imgAspect: number
  settings: StickerSettings
  progress: number | null
  /** The finished file, shown for a gesture-driven save. */
  result: AnimResult | null
  onClearResult: () => void
  onExport: (opts: AnimExportOpts) => void
}

export function GifExportDialog({
  open,
  onOpenChange,
  image,
  imgAspect,
  settings,
  progress,
  result,
  onClearResult,
  onExport,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rendererRef = useRef<HoloRenderer | null>(null)
  const lastImageRef = useRef<ImageBitmap | null | undefined>(undefined)
  const [format, setFormat] = useState<AnimFormat>("gif")
  const [anim, setAnim] = useState<GifAnim>("sweep")
  const [background, setBackground] = useState<GifBackground>("transparent")
  const [speed, setSpeed] = useState(1)

  // video cannot carry transparency
  const effectiveBackground =
    format === "video" && background === "transparent" ? "white" : background

  const opts: AnimExportOpts = {
    format,
    anim,
    background: effectiveBackground,
    speed,
  }

  // live looping preview of the chosen animation
  useEffect(() => {
    if (!open || result) return
    let raf = 0
    const loopMs = (anim === "peel" ? 2880 : 2400) / speed
    const draw = () => {
      raf = requestAnimationFrame(draw)
      const canvas = canvasRef.current
      if (!canvas) return // portal content not mounted yet, retry
      if (!rendererRef.current) {
        rendererRef.current = new HoloRenderer(canvas)
      }
      const renderer = rendererRef.current
      if (lastImageRef.current !== image) {
        renderer.setImage(image)
        lastImageRef.current = image
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const size = Math.round(canvas.clientWidth * dpr)
      if (size > 0 && (canvas.width !== size || canvas.height !== size)) {
        canvas.width = size
        canvas.height = size
      }
      if (canvas.width === 0) return
      const t = (performance.now() % loopMs) / loopMs
      let frameSettings = settings
      let flyOff = 0
      if (anim === "sweep") {
        const a = t * Math.PI * 2
        renderer.setTilt(Math.sin(a) * 0.85, Math.cos(a) * 0.55)
      } else {
        renderer.setTilt(0, 0)
        const pose = gifPeelPose(t)
        frameSettings = { ...settings, peelAmount: pose.peel }
        flyOff = pose.fly
      }
      renderer.render({ settings: frameSettings, imgAspect, flyOff })
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [open, result, anim, speed, image, imgAspect, settings])

  const busy = progress !== null

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[oklch(0.25_0.02_80/0.5)] backdrop-blur-xs" />
        <Dialog.Content
          // buttons disable while encoding, which moves focus out of the
          // dialog; without these Radix reads that as a dismissal
          onFocusOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          className="fixed top-1/2 left-1/2 z-50 w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-background p-4 shadow-neu-raised outline-none"
        >
          <div className="mb-3 flex items-center justify-between">
            <Dialog.Title className="text-sm font-semibold">
              导出动画
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                aria-label="关闭"
              >
                <X aria-hidden />
              </Button>
            </Dialog.Close>
          </div>

          <div
            className={cn(
              "relative aspect-square w-full overflow-hidden rounded-xl",
              bgClass[effectiveBackground],
            )}
          >
            {result ? (
              result.kind === "video" ? (
                <video
                  src={result.url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="size-full object-contain"
                />
              ) : (
                <img
                  src={result.url}
                  alt="GIF 成品预览"
                  className="size-full object-contain"
                />
              )
            ) : (
              <canvas ref={canvasRef} className="size-full" />
            )}
            {/* recessed latex frame around the preview */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 shadow-neu-pressed-sm"
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label className="text-xs">格式</Label>
              <Select
                value={format}
                onValueChange={(v) => {
                  onClearResult()
                  setFormat(v as AnimFormat)
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gif">GIF</SelectItem>
                  <SelectItem value="video">MP4 视频</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">动画</Label>
              <Select
                value={anim}
                onValueChange={(v) => {
                  onClearResult()
                  setAnim(v as GifAnim)
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sweep">全息扫光</SelectItem>
                  <SelectItem value="peel">揭起再贴合</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">背景</Label>
              <Select
                value={effectiveBackground}
                onValueChange={(v) => {
                  onClearResult()
                  setBackground(v as GifBackground)
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {format !== "video" && (
                    <SelectItem value="transparent">透明</SelectItem>
                  )}
                  <SelectItem value="white">白色</SelectItem>
                  <SelectItem value="black">黑色</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs">速度</Label>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {speed.toFixed(2)}×
                </span>
              </div>
              <Slider
                value={[speed]}
                min={0.5}
                max={2}
                step={0.05}
                onValueChange={([v]) => {
                  onClearResult()
                  setSpeed(v)
                }}
                className="pt-2.5"
              />
            </div>
          </div>

          {result ? (
            <div className="mt-3 flex gap-2">
              <Button className="flex-1" asChild>
                <a href={result.url} download={result.filename}>
                  <Clapperboard aria-hidden />
                  保存{result.kind === "video" ? "视频" : " GIF"}
                </a>
              </Button>
              <Button variant="outline" onClick={onClearResult}>
                重新编辑
              </Button>
            </div>
          ) : (
            <Button
              className="mt-3 w-full"
              disabled={busy}
              onClick={() => onExport(opts)}
            >
              <Clapperboard aria-hidden />
              {busy
                ? `编码中… ${progress}%`
                : `导出 ${format === "video" ? "视频" : "GIF"}`}
            </Button>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
