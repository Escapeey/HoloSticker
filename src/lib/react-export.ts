import settingsSrc from "./settings.ts?raw"
import rendererSrc from "./three-renderer.ts?raw"
import type { StickerSettings } from "./settings"

/** Integration instructions shown (and copyable) after download. */
export function buildIntegrationInstructions(): string {
  return `集成 HoloSticker 组件（由 Holosticker 生成）：

1. 将 holo-sticker.tsx 保存到组件目录
   （例如 components/holo-sticker.tsx）。
2. 将 holo-sticker-art.png 保存到 public/，使其可通过
   /holo-sticker-art.png 访问。如需其他位置，传入
   artSrc="/your/path.png"。
3. 安装唯一依赖：
   npm install three
4. 渲染组件 —— 画布会填满容器，请用 className 控制尺寸：
   <HoloSticker className="size-64" />

可选 props：
- artSrc: string —— 图案图片路径（默认 "/holo-sticker-art.png"）
- settings: Partial<StickerSettings> —— 覆盖任意参数，例如 {{ peelAmount: 0 }}
- interactive: boolean —— 指针倾斜开关（默认 true）

给 AI 助手的说明：该文件完全自包含（渲染器与类型已内联），
渲染透明 WebGL 画布，无需 CSS。不要拆分该文件。`
}

/**
 * Build a self-contained shadcn-style component: the full renderer and
 * settings module inlined, artwork loaded from a public path, and the
 * current dials as the default settings. Only dependency: three.
 */
export function buildReactComponent(
  settings: StickerSettings,
  name: string,
): string {
  // strip relative imports (the modules are concatenated into one file)
  // and hoist the three import to the top of the generated file
  // drop the GIF/GLB export methods: they'd pull gifenc and the three
  // examples into the generated file, and the component doesn't need them
  const stripped = rendererSrc.replace(
    /\n {2}\/\* react-export:strip-start[\s\S]*?react-export:strip-end \*\//,
    "",
  )
  const renderer = stripped
    .split("\n")
    .filter(
      (l) =>
        !l.startsWith("import * as THREE") &&
        !l.startsWith('import { peelAngles } from "./settings"') &&
        !l.startsWith("import type") &&
        !l.startsWith("import {"),
    )
    .join("\n")

  return `/**
 * HoloSticker - 由 Holosticker 生成
 *
 * "${name}" 的全息贴纸，单文件 React 组件，
 * shadcn 风格：将本文件复制到你的组件目录即可。
 *
 * 安装唯一依赖：
 *   npm install three
 *
 * 准备：
 *   1. 将 holo-sticker-art.png 放入 public/（或传入 artSrc）
 *   2. npm install three
 *
 * 用法：
 *   <HoloSticker className="size-64" />
 *   <HoloSticker className="size-64" settings={{ peelAmount: 0 }} />
 */
import * as React from "react"
import * as THREE from "three"

/* ------------------------------------------------------------------ */
/* settings                                                            */
/* ------------------------------------------------------------------ */
${settingsSrc}

/* ------------------------------------------------------------------ */
/* renderer                                                            */
/* ------------------------------------------------------------------ */
${renderer}

/* ------------------------------------------------------------------ */
/* component                                                           */
/* ------------------------------------------------------------------ */

/** The dials as they were at export time. */
const STICKER_SETTINGS: StickerSettings = ${JSON.stringify(settings, null, 2)}

export interface HoloStickerProps {
  className?: string
  /** Path to the artwork image. Default "/holo-sticker-art.png". */
  artSrc?: string
  /** Override any generated setting. */
  settings?: Partial<StickerSettings>
  /** Tilt toward the pointer. Default true. */
  interactive?: boolean
}

export default function HoloSticker({
  className,
  artSrc = "/holo-sticker-art.png",
  settings,
  interactive = true,
}: HoloStickerProps) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  const aspectRef = React.useRef(1)

  React.useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const renderer = new HoloRenderer(canvas)
    const merged = { ...STICKER_SETTINGS, ...settings }
    let disposed = false
    let raf = 0
    void (async () => {
      const blob = await (await fetch(artSrc)).blob()
      const bitmap = await createImageBitmap(blob)
      if (disposed) return
      aspectRef.current = bitmap.width / bitmap.height
      renderer.setImage(bitmap)
    })()
    const draw = () => {
      raf = requestAnimationFrame(draw)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(canvas.clientWidth * dpr)
      const h = Math.round(canvas.clientHeight * dpr)
      if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
        canvas.width = w
        canvas.height = h
      }
      if (canvas.width === 0) return
      renderer.render({ settings: merged, imgAspect: aspectRef.current })
    }
    draw()
    const onMove = (e: PointerEvent) => {
      if (!interactive) return
      const rect = canvas.getBoundingClientRect()
      renderer.setTilt(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      )
    }
    // no pointerleave reset: the sticker holds its pose and sits still
    // once the cursor leaves, instead of animating back to center
    canvas.addEventListener("pointermove", onMove)
    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      canvas.removeEventListener("pointermove", onMove)
    }
  }, [artSrc, settings, interactive])

  return <canvas ref={ref} className={className} />
}
`
}
