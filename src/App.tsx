import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronDown, House, Maximize, Minimize, Moon, Sun } from "lucide-react"
import { DropdownMenu } from "radix-ui"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  GifExportDialog,
  type AnimExportOpts,
  type AnimResult,
} from "@/components/GifExportDialog"
import { Sidebar } from "@/components/Sidebar"
import { StickerCanvas } from "@/components/StickerCanvas"
import { loadImageFile } from "@/lib/load-image"
import { cn } from "@/lib/utils"
import type { HoloRenderer } from "@/lib/three-renderer"
import {
  defaultSettings,
  defaultShowcase,
  type ShowcaseSettings,
  type StickerSettings,
} from "@/lib/settings"
import pkg from "../package.json"

export default function App() {
  const [settings, setSettings] = useState<StickerSettings>(defaultSettings)
  const [image, setImage] = useState<ImageBitmap | null>(null)
  const [imgAspect, setImgAspect] = useState(1)
  const [imageName, setImageName] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const [gifProgress, setGifProgress] = useState<number | null>(null)
  const [gifDialogOpen, setGifDialogOpen] = useState(false)
  const [gifResult, setGifResult] = useState<AnimResult | null>(null)
  const [dragging, setDragging] = useState(false)
  const [showcase, setShowcase] = useState<ShowcaseSettings>(defaultShowcase)
  const [dark, setDark] = useState(
    () =>
      (localStorage.getItem("holosticker-theme") ??
        (matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light")) === "dark",
  )

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    localStorage.setItem("holosticker-theme", dark ? "dark" : "light")
  }, [dark])

  const handleShowcase = useCallback(
    (patch: Partial<ShowcaseSettings>) =>
      setShowcase((s) => ({ ...s, ...patch })),
    [],
  )

  // the showcase plays from a flat sticker, and manual mode resumes flat
  useEffect(() => {
    if (showcase.mode !== "auto") return
    setSettings((s) => (s.peelAmount === 0 ? s : { ...s, peelAmount: 0 }))
  }, [showcase.mode])

  // "D" toggles dark mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const t = e.target as HTMLElement | null
      // only fire on the page background, never while a control has focus
      if (
        t &&
        t.closest(
          "input, textarea, select, button, [role=menu], [role=listbox], [contenteditable]",
        )
      )
        return
      const key = e.key.toLowerCase()
      if (key === "d") {
        e.preventDefault()
        setDark((d) => !d)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // fullscreen preview: the native Fullscreen API where it exists (desktop,
  // Android Chrome, iPad); iPhone Safari has no API for non-video elements,
  // so the fixed full-viewport layout is the fallback there
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null
    }
    // the browser's own exit (Esc, back gesture) must drop our state too
    const onChange = () => {
      setFullscreen(!!(doc.fullscreenElement ?? doc.webkitFullscreenElement))
    }
    document.addEventListener("fullscreenchange", onChange)
    document.addEventListener("webkitfullscreenchange", onChange)
    return () => {
      document.removeEventListener("fullscreenchange", onChange)
      document.removeEventListener("webkitfullscreenchange", onChange)
    }
  }, [])

  const toggleFullscreen = useCallback(async () => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null
      webkitExitFullscreen?: () => void
    }
    if (fullscreen) {
      setFullscreen(false)
      if (doc.fullscreenElement) void doc.exitFullscreen?.()
      else doc.webkitExitFullscreen?.()
      return
    }
    setFullscreen(true)
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => void
    }
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: "hide" })
      } else {
        el.webkitRequestFullscreen?.()
      }
    } catch {
      // API blocked or unsupported: stay in the in-page full-viewport layout
    }
  }, [fullscreen])
  const rendererRef = useRef<HoloRenderer | null>(null)

  const patch = useCallback(
    (p: Partial<StickerSettings>) => setSettings((s) => ({ ...s, ...p })),
    [],
  )

  const handleUpload = useCallback(async (file: File) => {
    try {
      const loaded = await loadImageFile(file)
      setImage(loaded.bitmap)
      setImgAspect(loaded.aspect)
      setImageName(loaded.name)
    } catch {
      alert("无法加载该文件，请尝试 SVG、PNG、JPG 或 WebP 格式。")
    }
  }, [])

  const handleExport = useCallback(async () => {
    const renderer = rendererRef.current
    if (!renderer) return
    setExporting(true)
    try {
      const blob = await renderer.exportPNG({ settings, imgAspect })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${(imageName ?? "sticker").replace(/\.[^.]+$/, "")}-holo.png`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setExporting(false)
    }
  }, [settings, imgAspect, imageName])

  const handleRemoveImage = useCallback(() => {
    setImage(null)
    setImgAspect(1)
    setImageName(null)
  }, [])

  const encodeAnim = useCallback(
    async (opts: AnimExportOpts): Promise<AnimResult | null> => {
      const renderer = rendererRef.current
      if (!renderer) return null
      const onProgress = (done: number, total: number) =>
        setGifProgress(Math.round((done / total) * 100))
      const common = {
        settings,
        imgAspect,
        anim: opts.anim,
        background: opts.background,
        speed: opts.speed,
        onProgress,
      }
      if (opts.format === "video") {
        const { blob, extension } = await renderer.exportVideo(common)
        return {
          url: URL.createObjectURL(blob),
          filename: `holo-sticker.${extension}`,
          kind: "video",
        }
      }
      const blob = await renderer.exportGIF(common)
      return {
        url: URL.createObjectURL(blob),
        filename: "holo-sticker.gif",
        kind: "gif",
      }
    },
    [settings, imgAspect],
  )

  const handleExportAnim = useCallback(
    async (opts: AnimExportOpts) => {
      setExporting(true)
      try {
        // encoding outlives the click's user activation, so downloads are
        // gesture-driven from the result view instead of automatic
        const result = await encodeAnim(opts)
        if (result) {
          setGifResult((prev) => {
            if (prev) URL.revokeObjectURL(prev.url)
            return result
          })
          // attempt the download; if the browser drops it because the
          // click's activation expired, the Save button is right there
          const a = document.createElement("a")
          a.href = result.url
          a.download = result.filename
          a.click()
        }
      } finally {
        setExporting(false)
        setGifProgress(null)
      }
    },
    [encodeAnim],
  )

  const handleRendererReady = useCallback((r: HoloRenderer) => {
    rendererRef.current = r
  }, [])

  return (
    <div
      className={cn(
        "relative flex h-dvh flex-col overflow-hidden bg-background text-foreground",
        fullscreen && "fixed inset-0 z-50",
      )}
    >
      {/* top bar, same chrome as PerlerBeads: home link + brand nameplate left,
          fullscreen + theme toggle + version badge right, 1px bottom border */}
      <header
        className={cn(
          "flex shrink-0 items-center justify-between gap-3 border-b border-border px-5 py-2.5 shadow-neu-line",
          fullscreen && "hidden",
        )}
      >
        <div className="flex items-center gap-2.5">
          {/* back to the tools landing page; relative "../" stays subpath-safe
              (/HoloSticker/ -> site root), no hardcoded domain */}
          <a
            href="../"
            title="返回主页（工具导航）"
            aria-label="返回主页"
            className="flex size-8 items-center justify-center rounded-md bg-background neu-surface text-muted-foreground shadow-neu-raised-sm transition-[color,box-shadow] hover:text-apricot active:shadow-neu-pressed-sm"
          >
            <House className="size-4" aria-hidden />
          </a>
          <h1 className="rounded-xl bg-primary px-3 py-1.5 text-sm font-semibold tracking-wide text-primary-foreground shadow-neu-raised-sm">
            全息贴纸生成器
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="进入全屏"
            title="全屏显示"
            onClick={() => void toggleFullscreen()}
            className="flex size-8 items-center justify-center rounded-md bg-background neu-surface text-muted-foreground shadow-neu-raised-sm transition-[color,box-shadow] hover:text-apricot active:shadow-neu-pressed-sm"
          >
            <Maximize className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={dark ? "切换到浅色模式" : "切换到深色模式"}
            title="切换深色模式（D）"
            onClick={() => setDark((d) => !d)}
            className="flex size-8 items-center justify-center rounded-md bg-background neu-surface text-muted-foreground shadow-neu-raised-sm transition-[color,box-shadow] hover:text-apricot active:shadow-neu-pressed-sm"
          >
            {dark ? (
              <Sun className="size-4" aria-hidden />
            ) : (
              <Moon className="size-4" aria-hidden />
            )}
          </button>
          {/* the version is in the footer too; drop the badge on narrow phones
              so the header never overflows with the fullscreen button */}
          <span className="hidden rounded-full bg-background neu-surface px-3 py-[3px] text-xs tabular-nums text-apricot shadow-neu-raised-sm min-[380px]:inline-flex">
            v{pkg.version}
          </span>
        </div>
      </header>
      {/* layout, same chrome as PerlerBeads: 360px panel column + output,
          18px gap / 18px 20px padding; single column below 900px */}
      <main
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-y-auto",
          fullscreen
            ? "overflow-hidden p-0"
            : "gap-[18px] px-5 py-[18px] min-[900px]:grid min-[900px]:grid-cols-[360px_minmax(0,1fr)] min-[900px]:grid-rows-[minmax(0,1fr)] min-[900px]:overflow-hidden",
        )}
      >
        {!fullscreen && (
          <Sidebar
            settings={settings}
            showcase={showcase}
            imageName={imageName}
            onChange={patch}
            onShowcaseChange={handleShowcase}
            onUpload={handleUpload}
            onRemove={handleRemoveImage}
            onReset={() => setSettings(defaultSettings)}
          />
        )}
        <section
          className={cn(
            "flex min-h-0 flex-col gap-3",
            fullscreen ? "flex-1" : "shrink-0",
          )}
        >
          {/* output head: live status pills left, export actions right */}
          <div
            className={cn(
              "flex flex-wrap items-center justify-between gap-3",
              fullscreen && "hidden",
            )}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="max-w-44 truncate rounded-full bg-background neu-surface px-3 py-1 text-xs text-muted-foreground shadow-neu-raised-sm"
                title={imageName ?? undefined}
              >
                {imageName ?? "未选择图案"}
              </span>
              <span className="rounded-full bg-background neu-surface px-3 py-1 text-xs tabular-nums text-muted-foreground shadow-neu-raised-sm">
                尺寸 {Math.round(settings.size * 100)}%
              </span>
              <span className="rounded-full bg-background neu-surface px-3 py-1 text-xs tabular-nums text-muted-foreground shadow-neu-raised-sm">
                揭起 {Math.round(settings.peelAmount * 100)}%
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={String(settings.exportSize)}
                onValueChange={(v) => patch({ exportSize: Number(v) })}
              >
                <SelectTrigger aria-label="导出尺寸">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1024">1024 × 1024</SelectItem>
                  <SelectItem value="2048">2048 × 2048</SelectItem>
                  <SelectItem value="4096">4096 × 4096</SelectItem>
                </SelectContent>
              </Select>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <Button disabled={!image || exporting}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="size-4"
                    aria-hidden="true"
                  >
                    <path fillRule="evenodd" clipRule="evenodd" d="M3.75 14C4.16421 14 4.5 14.3358 4.5 14.75V18.25C4.5 18.9404 5.05964 19.5 5.75 19.5H18.25C18.9404 19.5 19.5 18.9404 19.5 18.25V14.75C19.5 14.3358 19.8358 14 20.25 14C20.6642 14 21 14.3358 21 14.75V18.25C21 19.7688 19.7688 21 18.25 21H5.75C4.23122 21 3 19.7688 3 18.25V14.75C3 14.3358 3.33579 14 3.75 14Z" />
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 15.75C12.1989 15.75 12.3897 15.671 12.5303 15.5303L16.0303 12.0303C16.3232 11.7374 16.3232 11.2626 16.0303 10.9697C15.7374 10.6768 15.2626 10.6768 14.9697 10.9697L12.75 13.1893V3.75C12.75 3.33579 12.4142 3 12 3C11.5858 3 11.25 3.33579 11.25 3.75V13.1893L9.03033 10.9697C8.73744 10.6768 8.26256 10.6768 7.96967 10.9697C7.67678 11.2626 7.67678 11.7374 7.96967 12.0303L11.4697 15.5303C11.6103 15.671 11.8011 15.75 12 15.75Z" />
                  </svg>
                  {gifProgress !== null
                    ? `动画 ${gifProgress}%`
                    : exporting
                      ? "导出中…"
                      : "导出"}
                  <ChevronDown className="opacity-60" aria-hidden />
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={6}
                  className="z-50 min-w-44 rounded-xl bg-popover p-1 text-popover-foreground shadow-neu-raised"
                >
                  <DropdownMenu.Item
                    onSelect={() => void handleExport()}
                    className="flex cursor-default items-center gap-2 rounded-md px-2.5 py-2 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 text-muted-foreground" aria-hidden="true">
                      <path fillRule="evenodd" clipRule="evenodd" d="M18.798 15.5765C18.614 15.5299 18.4251 15.5189 18.2978 15.5269C17.7041 15.564 16.9054 16.2667 16.9054 17.561C16.9054 18.8392 17.6295 19.4975 18.3957 19.5C18.8281 19.4938 19.2307 19.3873 19.5 19.2133V18.5834H19.1961C18.7819 18.5834 18.4461 18.2476 18.4461 17.8334C18.4461 17.4192 18.7819 17.0834 19.1961 17.0834H20.25C20.6642 17.0834 21 17.4192 21 17.8334V19.5538C21 19.7386 20.9318 19.9168 20.8085 20.0544C20.1617 20.7761 19.1466 20.9908 18.4095 20.9999L18.4001 21.0001C16.5623 21.0001 15.4054 19.4058 15.4054 17.561C15.4054 15.7297 16.5885 14.1308 18.2043 14.0298C18.4763 14.0128 18.8215 14.0351 19.1659 14.1223C19.5045 14.2079 19.9079 14.373 20.2262 14.691C20.5192 14.9837 20.5195 15.4586 20.2267 15.7516C19.934 16.0447 19.4591 16.0449 19.166 15.7522C19.1074 15.6935 18.9879 15.6245 18.798 15.5765Z" />
                      <path fillRule="evenodd" clipRule="evenodd" d="M3 14.75C3 14.3358 3.33579 14 3.75 14H5.5C6.74264 14 7.75 15.0074 7.75 16.25C7.75 17.4926 6.74264 18.5 5.5 18.5H4.5V20.25C4.5 20.6642 4.16421 21 3.75 21C3.33579 21 3 20.6642 3 20.25V14.75ZM4.5 17H5.5C5.91421 17 6.25 16.6642 6.25 16.25C6.25 15.8358 5.91421 15.5 5.5 15.5H4.5V17Z" />
                      <path fillRule="evenodd" clipRule="evenodd" d="M8.75 14.75C8.75 14.3358 9.08579 14 9.5 14H10C10.2652 14 10.5108 14.1401 10.6457 14.3685L13 18.3527V14.75C13 14.3358 13.3358 14 13.75 14C14.1642 14 14.5 14.3358 14.5 14.75V20.25C14.5 20.6642 14.1642 21 13.75 21H13.25C12.9848 21 12.7392 20.8599 12.6043 20.6315L10.25 16.6473V20.25C10.25 20.6642 9.91421 21 9.5 21C9.08579 21 8.75 20.6642 8.75 20.25V14.75Z" />
                      <path d="M13 3H6.75C5.23122 3 4 4.23122 4 5.75V12H20V10H15.75C14.2312 10 13 8.76878 13 7.25V3Z" />
                      <path d="M19.9803 8.5C19.9072 7.89165 19.6322 7.32159 19.1945 6.88388L16.1161 3.80546C15.6784 3.36775 15.1083 3.09283 14.5 3.01967V7.25C14.5 7.94036 15.0596 8.5 15.75 8.5H19.9803Z" />
                    </svg>
                    PNG 图片
                    <span className="ml-auto text-xs text-muted-foreground">
                      {settings.exportSize}px
                    </span>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    onSelect={() => setGifDialogOpen(true)}
                    className="flex cursor-default items-center gap-2 rounded-md px-2.5 py-2 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 text-muted-foreground" aria-hidden="true">
                      <path fillRule="evenodd" clipRule="evenodd" d="M2 6.75C2 5.23122 3.23122 4 4.75 4H19.25C20.7688 4 22 5.23122 22 6.75V17.25C22 18.7688 20.7688 20 19.25 20H4.75C3.23122 20 2 18.7688 2 17.25V6.75ZM5.75 12.3676C5.75 14.0113 6.70955 15 8.34036 15C9.79045 15 10.7672 14.138 10.7672 12.8662V12.5155C10.7672 11.9789 10.5176 11.738 9.94966 11.738H8.89544C8.51678 11.738 8.31454 11.9113 8.31454 12.2282C8.31454 12.5493 8.52108 12.7268 8.89544 12.7268H9.4247V12.9718C9.4247 13.5 9.01162 13.8549 8.3963 13.8549C7.60456 13.8549 7.16997 13.3268 7.16997 12.3634V11.6662C7.16997 10.6901 7.59596 10.1789 8.40921 10.1789C8.95193 10.1789 9.27253 10.4939 9.61231 10.8279L9.63554 10.8507C9.76033 10.9732 9.88941 11.0282 10.0572 11.0282C10.3972 11.0282 10.6338 10.8 10.6338 10.4662C10.6338 10.1324 10.3799 9.76901 9.99268 9.49437C9.56239 9.17746 8.97289 9 8.30594 9C6.72246 9 5.75 10.0014 5.75 11.5986V12.3676ZM12.3894 14.9155C12.8412 14.9155 13.0951 14.6451 13.0951 14.1634V9.81549C13.0951 9.33803 12.8369 9.06338 12.3808 9.06338C11.9247 9.06338 11.6708 9.3338 11.6708 9.81549V14.1634C11.6708 14.6408 11.9333 14.9155 12.3894 14.9155ZM15.6596 14.1634C15.6596 14.6451 15.4101 14.9155 14.9626 14.9155C14.5022 14.9155 14.2354 14.6366 14.2354 14.1634V9.90423C14.2354 9.38873 14.5237 9.10563 15.0572 9.10563H17.6863C18.0133 9.10563 18.25 9.34225 18.25 9.67183C18.25 9.99718 18.0133 10.2254 17.6863 10.2254H15.6596V11.6113H17.4669C17.8068 11.6113 18.0306 11.831 18.0306 12.1563C18.0306 12.4817 17.8025 12.7014 17.4669 12.7014H15.6596V14.1634Z" />
                    </svg>
                    动画
                    <span className="ml-auto text-xs text-muted-foreground">
                      GIF / MP4
                    </span>
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
            </div>
          </div>
          {/* canvas well: 1px border + rounded corners, pressed latex frame
              painted by StickerCanvas above the canvas */}
          <div
            className={cn(
              "relative overflow-hidden",
              fullscreen
                ? "h-full flex-1"
                : "h-[420px] rounded-lg border border-border min-[900px]:h-auto min-[900px]:min-h-[320px] min-[900px]:flex-1",
            )}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={(e) => {
              if (e.currentTarget.contains(e.relatedTarget as Node)) return
              setDragging(false)
            }}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              const f = e.dataTransfer.files?.[0]
              if (f) void handleUpload(f)
            }}
          >
            <StickerCanvas
              image={image}
              imgAspect={imgAspect}
              settings={settings}
              showcase={showcase}
              onChange={patch}
              onRendererReady={handleRendererReady}
            />
            <div
              aria-hidden
              className={
                "pointer-events-none absolute inset-4 z-10 flex items-center justify-center rounded-2xl border-2 border-dashed border-primary/60 bg-background/70 transition-opacity duration-150 ease-out " +
                (dragging ? "opacity-100" : "opacity-0")
              }
            >
              <p className="text-sm font-medium text-muted-foreground">
                松开以上传图案
              </p>
            </div>
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-background neu-surface px-3 py-1.5 text-xs text-muted-foreground shadow-neu-raised-sm">
              {fullscreen ? (
                <>
                  {/* touch can't peel or wheel: one-finger drag only tilts */}
                  <span className="pointer-fine:hidden">
                    单指拖动旋转 · 右上角退出全屏
                  </span>
                  <span className="hidden pointer-fine:inline">
                    左键拖动揭起 · 中键拖动旋转 · 滚轮调尺寸
                  </span>
                </>
              ) : showcase.mode === "auto" ? (
                <>
                  <span className="pointer-fine:hidden">自动展示中</span>
                  <span className="hidden pointer-fine:inline">
                    自动展示中 · 滚轮调尺寸
                  </span>
                </>
              ) : (
                "左键拖动揭起 · 中键拖动旋转 · 滚轮调尺寸"
              )}
            </span>
          </div>
        </section>
      </main>
      {/* footer: name + version left, developer right */}
      <footer
        className={cn(
          "flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border px-5 py-2 text-xs text-muted-foreground shadow-neu-line",
          fullscreen && "hidden",
        )}
      >
        <span>HoloSticker v{pkg.version}</span>
        <span>开发者:Veyr</span>
      </footer>
      {/* fullscreen preview: chrome is hidden, so the exit button floats.
          Larger hit target on phones; safe-area aware for notches. */}
      {fullscreen && (
        <button
          type="button"
          aria-label="退出全屏"
          title="退出全屏"
          onClick={() => void toggleFullscreen()}
          className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] z-20 flex size-10 items-center justify-center rounded-md bg-background neu-surface text-muted-foreground shadow-neu-raised-sm transition-[color,box-shadow] hover:text-apricot active:shadow-neu-pressed-sm sm:size-8"
        >
          <Minimize className="size-4" aria-hidden />
        </button>
      )}
      <GifExportDialog
        open={gifDialogOpen}
        onOpenChange={(o) => {
          if (!exporting && gifProgress === null) {
            setGifDialogOpen(o)
            if (!o) {
              setGifResult((prev) => {
                if (prev) URL.revokeObjectURL(prev.url)
                return null
              })
            }
          }
        }}
        image={image}
        imgAspect={imgAspect}
        settings={settings}
        progress={gifProgress}
        result={gifResult}
        onClearResult={() => {
          setGifResult((prev) => {
            if (prev) URL.revokeObjectURL(prev.url)
            return null
          })
        }}
        onExport={(opts) => void handleExportAnim(opts)}
      />
    </div>
  )
}
