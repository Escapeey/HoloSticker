import { useRef, useState } from "react"
import { FileDown, FileUp, RotateCcw, X } from "lucide-react"
import { HoloLogo } from "@/components/HoloLogo"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import type {
  Finish,
  HoloOverlay,
  HoloPattern,
  LayerMaterial,
  PeelDirection,
  StickerSettings,
} from "@/lib/settings"

// one-tap finish presets; each patches the finish plus the foil sliders
const finishPresets: {
  id: Finish
  label: string
  patch: Partial<StickerSettings>
}[] = [
  { id: "holo", label: "全息", patch: { finish: "holo", holoIntensity: 0.85, grain: 0.35 } },
  { id: "gloss", label: "亮面", patch: { finish: "gloss", holoIntensity: 0, grain: 0.05 } },
  { id: "matte", label: "哑光", patch: { finish: "matte", holoIntensity: 0, grain: 0.05 } },
  { id: "chrome", label: "铬面", patch: { finish: "chrome", holoIntensity: 0.2, grain: 0 } },
  { id: "glitter", label: "闪粉", patch: { finish: "glitter", holoIntensity: 1, grain: 1 } },
]

interface Props {
  settings: StickerSettings
  imageName: string | null
  onChange: (patch: Partial<StickerSettings>) => void
  onUpload: (file: File) => void
  onRemove: () => void
  onExportSettings: () => void
  onImportSettings: (file: File) => void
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

// 3×3 spatial pad, row-major; null is the inert center
const directionPad: ({
  value: PeelDirection
  arrow: string
  label: string
} | null)[] = [
  { value: "top-left", arrow: "↖", label: "左上" },
  { value: "top", arrow: "↑", label: "上" },
  { value: "top-right", arrow: "↗", label: "右上" },
  { value: "left", arrow: "←", label: "左" },
  null,
  { value: "right", arrow: "→", label: "右" },
  { value: "bottom-left", arrow: "↙", label: "左下" },
  { value: "bottom", arrow: "↓", label: "下" },
  { value: "bottom-right", arrow: "↘", label: "右下" },
]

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
        "flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-3 py-5 text-center transition-[color,background-color,border-color]",
        over
          ? "border-ring bg-accent text-foreground"
          : "border-input text-muted-foreground hover:border-ring/60 hover:bg-accent/50 hover:text-foreground",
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
  imageName,
  onChange,
  onUpload,
  onRemove,
  onExportSettings,
  onImportSettings,
  onReset,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const settingsFileRef = useRef<HTMLInputElement>(null)

  return (
    <aside className="flex min-h-0 w-full flex-1 flex-col border-t bg-sidebar md:h-full md:w-80 md:flex-none md:shrink-0 md:border-t-0 md:border-r">
      <div className="px-4 py-3">
        <HoloLogo follow={!imageName} />
      </div>
      <Separator />
      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-6 px-4 py-4">
          {/* Finish presets */}
          <section className="space-y-3">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              质感
            </h2>
            <div
              role="radiogroup"
              aria-label="质感预设"
              className="grid grid-cols-5 gap-0.5 rounded-lg border bg-muted/50 p-0.5"
            >
              {finishPresets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={settings.finish === p.id}
                  onClick={() => onChange(p.patch)}
                  className={cn(
                    "rounded-md px-0.5 py-1.5 text-[11px] font-medium transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.97]",
                    settings.finish === p.id
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </section>

          <Separator />

          {/* Artwork */}
          <section className="space-y-3">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              图案
            </h2>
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
              <div className="flex items-center gap-1.5 rounded-lg bg-accent/60 py-0.5 pl-2.5 pr-0.5">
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
                  className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-[color,background-color] hover:bg-accent hover:text-foreground"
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
            <SliderRow
              label="油墨"
              value={settings.ink}
              min={0}
              max={2}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => onChange({ ink: v })}
            />
            <SliderRow
              label="浮雕"
              value={settings.relief}
              min={0}
              max={1}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => onChange({ relief: v })}
            />
            <SliderRow
              label="切割容差"
              value={settings.cutTolerance}
              min={0}
              max={0.12}
              step={0.005}
              format={(v) => v.toFixed(3)}
              onChange={(v) => onChange({ cutTolerance: v })}
            />
          </section>

          <Separator />

          {/* Holographic foil */}
          <section className="space-y-3">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              全息箔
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
            <div className="space-y-2">
              <Label className="text-xs">折射叠层</Label>
              <Select
                value={settings.overlay}
                onValueChange={(v) => onChange({ overlay: v as HoloOverlay })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">无</SelectItem>
                  <SelectItem value="triangles">三角形</SelectItem>
                  <SelectItem value="squares">方块</SelectItem>
                  <SelectItem value="stripes">条纹</SelectItem>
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
              label="条带频率"
              value={settings.bands}
              min={1}
              max={20}
              step={0.5}
              format={(v) => v.toFixed(1)}
              onChange={(v) => onChange({ bands: v })}
            />
            <SliderRow
              label="色相偏移"
              value={settings.hueShift}
              min={0}
              max={1}
              step={0.01}
              format={(v) => `${Math.round(v * 360)}°`}
              onChange={(v) => onChange({ hueShift: v })}
            />
            <SliderRow
              label="颗粒 / 闪光"
              value={settings.grain}
              min={0}
              max={1}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => onChange({ grain: v })}
            />
            <SliderRow
              label="光源 X"
              value={settings.light.x}
              min={0}
              max={1}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) =>
                onChange({ light: { ...settings.light, x: v } })
              }
            />
            <SliderRow
              label="光源 Y"
              value={settings.light.y}
              min={0}
              max={1}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) =>
                onChange({ light: { ...settings.light, y: v } })
              }
            />
          </section>

          <Separator />

          {/* 3D color layers */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                图层
              </h2>
              <Switch
                checked={settings.layersOn}
                onCheckedChange={(v) => onChange({ layersOn: v })}
                aria-label="将颜色分离为 3D 图层"
              />
            </div>
            {settings.layersOn && (
              <>
                <SliderRow
                  label="厚度"
                  value={settings.layerDepth}
                  min={0.002}
                  max={0.03}
                  step={0.001}
                  format={(v) => v.toFixed(3)}
                  onChange={(v) => onChange({ layerDepth: v })}
                />
                <div className="space-y-2">
                  {["衬底", "半切层", "图案"].map((name, i) => (
                    <div key={name} className="flex items-center gap-2">
                      <Label className="w-16 shrink-0 text-xs text-muted-foreground">
                        {name}
                      </Label>
                      <Select
                        value={settings.layerMaterials[i] ?? "auto"}
                        onValueChange={(v) => {
                          const next = [...settings.layerMaterials]
                          next[i] = v as LayerMaterial
                          onChange({ layerMaterials: next })
                        }}
                      >
                        <SelectTrigger className="h-7 w-full text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="auto">全息箔（自动）</SelectItem>
                          <SelectItem value="gloss">亮面</SelectItem>
                          <SelectItem value="glitter">闪粉</SelectItem>
                          <SelectItem value="chrome">铬面</SelectItem>
                          <SelectItem value="matte">哑光</SelectItem>
                          <SelectItem value="prism">棱镜刻面</SelectItem>
                          <SelectItem value="satin">缎面</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          <Separator />

          {/* Peel */}
          <section className="space-y-3">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              揭起
            </h2>
            <div className="space-y-2">
              <Label className="text-xs">方向</Label>
              <div
                role="radiogroup"
                aria-label="揭起方向"
                className="mx-auto grid w-fit grid-cols-3 gap-1"
              >
                {directionPad.map((d, i) =>
                  d ? (
                    <button
                      key={d.value}
                      type="button"
                      role="radio"
                      aria-checked={settings.peelDirection === d.value}
                      aria-label={d.label}
                      onClick={() => onChange({ peelDirection: d.value })}
                      className={cn(
                        "flex size-9 items-center justify-center rounded-lg border text-sm transition-[color,background-color,border-color]",
                        settings.peelDirection === d.value
                          ? "border-transparent bg-primary text-primary-foreground"
                          : "border-input text-muted-foreground hover:bg-accent hover:text-foreground",
                      )}
                    >
                      {d.arrow}
                    </button>
                  ) : (
                    <span
                      key={`c${i}`}
                      className="flex size-9 items-center justify-center text-muted-foreground/40"
                      aria-hidden
                    >
                      ·
                    </span>
                  ),
                )}
              </div>
            </div>
            <SliderRow
              label="揭起程度"
              value={settings.peelAmount}
              min={0}
              max={0.9}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => onChange({ peelAmount: v })}
            />
            <SliderRow
              label="卷曲半径"
              value={settings.curl}
              min={0.02}
              max={0.25}
              step={0.005}
              onChange={(v) => onChange({ curl: v })}
            />
            <SliderRow
              label="阴影"
              value={settings.shadow}
              min={0}
              max={1}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => onChange({ shadow: v })}
            />
          </section>

          <Separator />

          {/* Scene & export */}
          <section className="space-y-3">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              场景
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

          <Separator />

          {/* Settings */}
          <section className="space-y-3">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              设置
            </h2>
            <input
              ref={settingsFileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) onImportSettings(f)
                e.target.value = ""
              }}
            />
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={onExportSettings}
                title="将当前参数下载为 JSON 文件"
              >
                <FileDown aria-hidden />
                保存
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => settingsFileRef.current?.click()}
                title="加载已保存的设置 JSON 文件"
              >
                <FileUp aria-hidden />
                导入
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="flex-1 text-muted-foreground"
                onClick={onReset}
              >
                <RotateCcw aria-hidden />
                重置
              </Button>
            </div>
          </section>
        </div>
      </ScrollArea>
    </aside>
  )
}
