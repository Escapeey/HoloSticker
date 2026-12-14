import { type ReactNode, useRef, useState } from "react"
import {
  ArrowDown,
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  RotateCcw,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  type Finish,
  type HoloPattern,
  type PeelDirection,
  type ShowcaseAnim,
  type ShowcaseSettings,
  type StickerSettings,
} from "@/lib/settings"

// one-tap finish presets; each patches the finish plus the foil sliders
const finishPresets: {
  id: Finish
  label: string
  patch: Partial<StickerSettings>
}[] = [
  { id: "holo", label: "全息", patch: { finish: "holo", holoIntensity: 0.85, grain: 0.35 } },
  { id: "chrome", label: "铬面", patch: { finish: "chrome", holoIntensity: 0.2, grain: 0 } },
  { id: "glitter", label: "闪粉", patch: { finish: "glitter", holoIntensity: 1, grain: 1 } },
  { id: "gloss", label: "亮面", patch: { finish: "gloss", holoIntensity: 0, grain: 0.05 } },
  { id: "matte", label: "哑光", patch: { finish: "matte", holoIntensity: 0, grain: 0.05 } },
]

// the metal family, shown as its own group under the foil finishes
const metalPresets: {
  id: Finish
  label: string
  patch: Partial<StickerSettings>
}[] = [
  { id: "metal", label: "钢纹金属", patch: { finish: "metal", holoIntensity: 0, grain: 0 } },
  { id: "plain", label: "普通金属", patch: { finish: "plain", holoIntensity: 0, grain: 0 } },
  { id: "liquid", label: "液体金属", patch: { finish: "liquid", holoIntensity: 0, grain: 0 } },
]

// built-in artwork presets (static assets in public/presets); clicking one
// loads it through the same pipeline as a user upload
// thumbClass overrides the default object-top framing per preset:
// qwen shifts the crop down so the head sits like the other portraits;
// hakimi centers the cat subject instead of the scenery above it
const imagePresets: {
  id: string
  name: string
  file: string
  thumbClass?: string
}[] = [
  { id: "claude", name: "Claude", file: "claude.png" },
  { id: "deepseek", name: "DeepSeek", file: "deepseek.png" },
  { id: "gemini", name: "Gemini", file: "gemini.png" },
  { id: "gpt", name: "GPT", file: "gpt.png" },
  { id: "grok", name: "Grok", file: "grok.png" },
  { id: "kimi", name: "Kimi", file: "kimi.png" },
  { id: "qwen", name: "千问", file: "qwen.png", thumbClass: "object-[50%_30%]" },
  { id: "hakimi", name: "哈基米", file: "hakimi.png", thumbClass: "object-[50%_65%]" },
]
const presetUrl = (file: string) =>
  `${import.meta.env.BASE_URL}presets/${file}`

// showcase peel side: 3x3 pad, the eight directions around an empty centre
const showcaseDirCells: (
  | { id: PeelDirection; label: string; icon: ReactNode }
  | null
)[] = [
  { id: "top-left", label: "左上", icon: <ArrowUpLeft className="size-4" aria-hidden /> },
  { id: "top", label: "上", icon: <ArrowUp className="size-4" aria-hidden /> },
  { id: "top-right", label: "右上", icon: <ArrowUpRight className="size-4" aria-hidden /> },
  { id: "left", label: "左", icon: <ArrowLeft className="size-4" aria-hidden /> },
  null,
  { id: "right", label: "右", icon: <ArrowRight className="size-4" aria-hidden /> },
  { id: "bottom-left", label: "左下", icon: <ArrowDownLeft className="size-4" aria-hidden /> },
  { id: "bottom", label: "下", icon: <ArrowDown className="size-4" aria-hidden /> },
  { id: "bottom-right", label: "右下", icon: <ArrowDownRight className="size-4" aria-hidden /> },
]

interface Props {
  settings: StickerSettings
  showcase: ShowcaseSettings
  imageName: string | null
  onChange: (patch: Partial<StickerSettings>) => void
  onShowcaseChange: (patch: Partial<ShowcaseSettings>) => void
  onUpload: (file: File) => void
  onRemove: () => void
  onReset: () => void
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  format?: (v: number) => string
  onChange: (v: number) => void
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs">{label}</Label>
        <span className="text-xs tabular-nums text-muted-foreground">
          {format ? format(value) : value.toFixed(2)}
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => onChange(v)}
      />
    </div>
  )
}

function Dropzone({
  imageName,
  onUpload,
  onOpen,
}: {
  imageName: string | null
  onUpload: (file: File) => void
  onOpen: () => void
}) {
  const [over, setOver] = useState(false)
  return (
    <button
      type="button"
      onClick={onOpen}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        const f = e.dataTransfer.files?.[0]
        if (f) onUpload(f)
      }}
      className={cn(
        "flex w-full flex-col items-center justify-center gap-1.5 rounded-xl bg-muted/30 px-3 py-5 text-center shadow-neu-pressed transition-[color,background-color]",
        over
          ? "bg-primary/15 text-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-5"
        aria-hidden="true"
      >
        <path d="M18.5 15C18.9142 15 19.25 15.3358 19.25 15.75V17.75H21.25C21.6642 17.75 22 18.0858 22 18.5C22 18.9142 21.6642 19.25 21.25 19.25H19.25V21.25C19.25 21.6642 18.9142 22 18.5 22C18.0858 22 17.75 21.6642 17.75 21.25V19.25H15.75C15.3358 19.25 15 18.9142 15 18.5C15 18.0858 15.3358 17.75 15.75 17.75H17.75V15.75C17.75 15.3358 18.0858 15 18.5 15Z" />
        <path fillRule="evenodd" clipRule="evenodd" d="M18.25 3C19.7688 3 21 4.23122 21 5.75V14.1699C20.2645 13.7443 19.4109 13.5 18.5 13.5C16.0512 13.5 14.0149 15.2607 13.585 17.585L9.2373 13.2373C8.55392 12.5541 7.44608 12.5541 6.7627 13.2373L4.5 15.5V18.25C4.5 18.9404 5.05964 19.5 5.75 19.5H13.6006C13.7095 20.0364 13.9052 20.5409 14.1709 21H5.75C4.23122 21 3 19.7688 3 18.25V5.75C3 4.23122 4.23122 3 5.75 3H18.25ZM15 6.5C13.6193 6.5 12.5 7.61929 12.5 9C12.5 10.3807 13.6193 11.5 15 11.5C16.3807 11.5 17.5 10.3807 17.5 9C17.5 7.61929 16.3807 6.5 15 6.5Z" />
      </svg>
      <span className="text-xs font-medium text-foreground">
        {imageName ? "替换图案" : "上传图案"}
      </span>
      <span className="text-[11px]">
        拖放或点击 · SVG、PNG、JPG、WebP
      </span>
    </button>
  )
}

export function Sidebar({
  settings,
  showcase,
  imageName,
  onChange,
  onShowcaseChange,
  onUpload,
  onRemove,
  onReset,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null)

  // fetch the static asset and hand it to the upload pipeline as a File,
  // so presets and user uploads share loading/error handling; naming the
  // File after the asset also drives the active-preset highlight
  const loadPreset = async (p: (typeof imagePresets)[number]) => {
    try {
      const res = await fetch(presetUrl(p.file))
      if (!res.ok) throw new Error(String(res.status))
      const blob = await res.blob()
      onUpload(new File([blob], p.file, { type: blob.type }))
    } catch {
      alert("无法加载内置图案，请重试或上传本地图片。")
    }
  }

  // panel-card column, same chrome as PerlerBeads .controls/.panel:
  // raised soft cards with 16px gap, native slim scrollbar on desktop
  return (
    <aside className="flex min-h-0 w-full shrink-0 flex-col gap-4 min-[900px]:overflow-y-auto min-[900px]:pr-0.5">
      <section className="space-y-3 rounded-lg bg-card neu-surface p-4 shadow-neu-raised-sm">
        <h2 className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
          ① 质感
        </h2>
        <div
          role="radiogroup"
          aria-label="质感预设"
          className="grid grid-cols-5 gap-1 rounded-xl bg-muted/60 p-1 shadow-neu-pressed-sm"
        >
          {finishPresets.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={settings.finish === p.id}
              onClick={() => onChange(p.patch)}
              className={cn(
                "rounded-lg px-0.5 py-1.5 text-[11px] font-medium transition-[color,background-color,box-shadow] duration-150 ease-out",
                settings.finish === p.id
                  ? "bg-background neu-surface text-apricot shadow-neu-raised-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="space-y-1.5">
          <span className="text-[11px] text-muted-foreground">金属</span>
          <div
            role="radiogroup"
            aria-label="金属质感"
            className="grid grid-cols-3 gap-1 rounded-xl bg-muted/60 p-1 shadow-neu-pressed-sm"
          >
            {metalPresets.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={settings.finish === p.id}
                onClick={() => onChange(p.patch)}
                className={cn(
                  "rounded-lg px-0.5 py-1.5 text-[11px] font-medium transition-[color,background-color,box-shadow] duration-150 ease-out",
                  settings.finish === p.id
                    ? "bg-background neu-surface text-apricot shadow-neu-raised-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        {settings.finish === "liquid" && (
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="liquid-flow" className="text-xs font-normal">
              水面流动
              <span className="block text-[11px] text-muted-foreground">
                关闭时停在当前这一帧
              </span>
            </Label>
            <Switch
              id="liquid-flow"
              aria-label="水面流动"
              checked={settings.liquidFlow}
              onCheckedChange={(v) => onChange({ liquidFlow: v })}
            />
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-lg bg-card neu-surface p-4 shadow-neu-raised-sm">
        <h2 className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
          ② 图案
        </h2>
        {/* one-click built-in artwork, same idea as PerlerBeads presets */}
        <div
          role="group"
          aria-label="内置图案"
          className="grid grid-cols-4 gap-1.5"
        >
          {imagePresets.map((p) => {
            const active = imageName === p.file
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                title={`载入 ${p.name}`}
                onClick={() => void loadPreset(p)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl p-1.5 transition-[color,background-color,box-shadow]",
                  active
                    ? "bg-muted/60 shadow-neu-pressed-sm"
                    : "bg-background neu-surface shadow-neu-raised-sm",
                )}
              >
                <img
                  src={presetUrl(p.file)}
                  alt={p.name}
                  loading="lazy"
                  className={cn(
                    "aspect-square w-full rounded-lg object-cover",
                    p.thumbClass ?? "object-top",
                  )}
                />
                <span
                  className={cn(
                    "text-[10px] leading-none",
                    active
                      ? "font-medium text-apricot"
                      : "text-muted-foreground",
                  )}
                >
                  {p.name}
                </span>
              </button>
            )
          })}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".svg,.png,.jpg,.jpeg,.webp,image/svg+xml,image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) onUpload(f)
            e.target.value = ""
          }}
        />
        <Dropzone
          imageName={imageName}
          onUpload={onUpload}
          onOpen={() => fileRef.current?.click()}
        />
        {imageName && (
          <div className="flex items-center gap-1.5 rounded-lg bg-muted/60 py-0.5 pl-2.5 pr-0.5 shadow-neu-pressed-sm">
            <span
              className="min-w-0 flex-1 truncate text-xs text-foreground"
              title={imageName}
            >
              {imageName}
            </span>
            <button
              type="button"
              aria-label="移除图案"
              onClick={onRemove}
              className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-[color,box-shadow] hover:text-foreground hover:shadow-neu-raised-sm"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        )}
        <SliderRow
          label="贴纸尺寸"
          value={settings.size}
          min={0.3}
          max={1}
          step={0.01}
          format={(v) => `${Math.round(v * 100)}%`}
          onChange={(v) => onChange({ size: v })}
        />
        <SliderRow
          label="模切边"
          value={settings.border}
          min={0}
          max={0.08}
          step={0.001}
          format={(v) => v.toFixed(3)}
          onChange={(v) => onChange({ border: v })}
        />
      </section>

      <section className="space-y-3 rounded-lg bg-card neu-surface p-4 shadow-neu-raised-sm">
        <h2 className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
          ③ 全息箔
        </h2>
        <div className="space-y-2">
          <Label className="text-xs">纹样</Label>
          <Select
            value={settings.pattern}
            onValueChange={(v) => onChange({ pattern: v as HoloPattern })}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="linear">线性条带</SelectItem>
              <SelectItem value="radial">放射爆发</SelectItem>
              <SelectItem value="patches">箔面碎块</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <SliderRow
          label="强度"
          value={settings.holoIntensity}
          min={0}
          max={1}
          step={0.01}
          format={(v) => `${Math.round(v * 100)}%`}
          onChange={(v) => onChange({ holoIntensity: v })}
        />
        <SliderRow
          label="整体镭射"
          value={settings.fullHolo}
          min={0}
          max={1}
          step={0.01}
          format={(v) => `${Math.round(v * 100)}%`}
          onChange={(v) => onChange({ fullHolo: v })}
        />
        <SliderRow
          label="整体闪粉"
          value={settings.fullGlitter}
          min={0}
          max={1}
          step={0.01}
          format={(v) => `${Math.round(v * 100)}%`}
          onChange={(v) => onChange({ fullGlitter: v })}
        />
      </section>

      <section className="space-y-3 rounded-lg bg-card neu-surface p-4 shadow-neu-raised-sm">
        <h2 className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
          ④ 场景
        </h2>
        <div className="space-y-2">
          <Label className="text-xs">背景</Label>
          <Select
            value={settings.background}
            onValueChange={(v) =>
              onChange({
                background: v as StickerSettings["background"],
              })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="transparent">透明</SelectItem>
              <SelectItem value="white">白色</SelectItem>
              <SelectItem value="black">黑色</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

      <section className="space-y-3 rounded-lg bg-card neu-surface p-4 shadow-neu-raised-sm">
        <h2 className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
          ⑤ 展示
        </h2>
        <div className="space-y-2">
          <Label className="text-xs">模式</Label>
          <div
            role="radiogroup"
            aria-label="展示模式"
            className="grid grid-cols-2 gap-1 rounded-xl bg-muted/60 p-1 shadow-neu-pressed-sm"
          >
            {(
              [
                { id: "manual", label: "手动" },
                { id: "auto", label: "自动" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={showcase.mode === m.id}
                onClick={() => onShowcaseChange({ mode: m.id })}
                className={cn(
                  "rounded-lg py-1.5 text-[11px] font-medium transition-[color,background-color,box-shadow] duration-150 ease-out",
                  showcase.mode === m.id
                    ? "bg-background neu-surface text-apricot shadow-neu-raised-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
        {showcase.mode === "auto" && (
          <>
            <div className="space-y-2">
              <Label className="text-xs">动画</Label>
              <Select
                value={showcase.anim}
                onValueChange={(v) =>
                  onShowcaseChange({ anim: v as ShowcaseAnim })
                }
              >
                <SelectTrigger className="w-full" aria-label="展示动画">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sweep">全息扫光</SelectItem>
                  <SelectItem value="peel">揭起再贴合</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {showcase.anim === "peel" && (
              <div className="space-y-2">
                <Label className="text-xs">方向</Label>
                <div
                  role="radiogroup"
                  aria-label="揭起方向"
                  className="grid grid-cols-3 gap-1.5"
                >
                  {showcaseDirCells.map((cell, i) =>
                    cell ? (
                      <button
                        key={cell.id}
                        type="button"
                        role="radio"
                        aria-checked={showcase.direction === cell.id}
                        aria-label={cell.label}
                        title={cell.label}
                        onClick={() =>
                          onShowcaseChange({ direction: cell.id })
                        }
                        className={cn(
                          "flex h-9 items-center justify-center rounded-md bg-background neu-surface text-muted-foreground shadow-neu-raised-sm transition-[color,box-shadow] hover:text-apricot active:shadow-neu-pressed-sm",
                          showcase.direction === cell.id &&
                            "text-apricot shadow-neu-pressed-sm",
                        )}
                      >
                        {cell.icon}
                      </button>
                    ) : (
                      <span key={`empty-${i}`} aria-hidden />
                    ),
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <section className="space-y-3 rounded-lg bg-card neu-surface p-4 shadow-neu-raised-sm">
        <h2 className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
          ⑥ 设置
        </h2>
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground"
          onClick={onReset}
        >
          <RotateCcw aria-hidden />
          重置
        </Button>
      </section>
    </aside>
  )
}