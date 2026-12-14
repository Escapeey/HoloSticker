export type HoloPattern = "linear" | "radial" | "patches"
export type Finish =
  | "holo"
  | "gloss"
  | "matte"
  | "chrome"
  | "glitter"
  | "metal"
  | "plain"
  | "liquid"
export type HoloOverlay = "none" | "triangles" | "squares" | "stripes"
export type LayerMaterial =
  | "auto"
  | "glitter"
  | "gloss"
  | "chrome"
  | "matte"
  | "prism"
  | "satin"
export type PeelDirection =
  | "top-left"
  | "top"
  | "top-right"
  | "right"
  | "bottom-right"
  | "bottom"
  | "bottom-left"
  | "left"

export interface StickerSettings {
  /** Surface finish preset: drives metalness/roughness in the shader */
  finish: Finish
  /** Sticker scale within the canvas, 0.3–1 */
  size: number
  /** Die-cut white/foil border width, 0–0.08 (uv units) */
  border: number
  /** Cut tolerance: interior holes/gaps smaller than this stay foil, 0–0.12 */
  cutTolerance: number
  /** Refractor facet overlay pattern */
  overlay: HoloOverlay
  /** Ink visibility: 0 = foil only, 1 = as uploaded, up to 2 = densified */
  ink: number
  /** Embossed print relief: the ink sits proud with a shaded bevel, 0–1 */
  relief: number
  /** Exploded view: backing paper, kiss-cut foil blank, and artwork */
  layersOn: boolean
  /** Separation between the exploded layers, 0–0.3 */
  layerDepth: number
  /** Material preset per layer: [backing, kiss-cut foil, artwork] */
  layerMaterials: LayerMaterial[]
  /** Holographic rainbow intensity, 0–1 */
  holoIntensity: number
  /** Rainbow band frequency, 1–20 */
  bands: number
  /** Extra hue rotation, 0–1 */
  hueShift: number
  /** Foil grain amount, 0–1 */
  grain: number
  /** Whole-surface holo: the surface color becomes the rainbow film, 0–1 */
  fullHolo: number
  /** Whole-surface glitter: the surface color becomes dense glitter, 0–1 */
  fullGlitter: number
  /** Liquid metal: let the water keep moving; off freezes the frame */
  liquidFlow: boolean
  /** Rainbow pattern style */
  pattern: HoloPattern
  /** Corner being peeled */
  peelDirection: PeelDirection
  /** Peel progress, 0–1 */
  peelAmount: number
  /** Curl radius, 0.02–0.25 */
  curl: number
  /** Drop-shadow strength under the curl, 0–1 */
  shadow: number
  /** Light position in uv space */
  light: { x: number; y: number }
  /** Preview background; transparent renders the standard checkerboard */
  background: "transparent" | "white" | "black"
  /** Export resolution (square, px) */
  exportSize: number
}

export const defaultSettings: StickerSettings = {
  finish: "holo",
  size: 0.74,
  border: 0.019,
  cutTolerance: 0.03,
  overlay: "none",
  ink: 1,
  relief: 0.22,
  layersOn: true,
  layerDepth: 0.002,
  layerMaterials: ["gloss", "auto", "matte"],
  holoIntensity: 0.6,
  bands: 9,
  hueShift: 0,
  grain: 0,
  fullHolo: 0,
  fullGlitter: 0,
  liquidFlow: false,
  pattern: "linear",
  peelDirection: "top-right",
  // start flat; dragging toward the lifted corner on the canvas flattens again
  peelAmount: 0,
  curl: 0.09,
  shadow: 0,
  light: { x: 0.65, y: 0.7 },
  background: "transparent",
  exportSize: 2048,
}

/** Automatic showcase played on the canvas instead of manual gestures. */
export type ShowcaseAnim = "sweep" | "peel"

export interface ShowcaseSettings {
  /** manual gestures, or the automatic showcase loop */
  mode: "manual" | "auto"
  /** which animation plays in auto mode (the same two as the GIF / video export) */
  anim: ShowcaseAnim
  /** corner or side the showcase peel lifts (auto + peel only) */
  direction: PeelDirection
}

export const defaultShowcase: ShowcaseSettings = {
  mode: "manual",
  anim: "sweep",
  direction: "top-right",
}

export const peelAngles: Record<PeelDirection, number> = {
  // angle of the direction the peel travels (from corner into the sticker)
  "top-right": (225 * Math.PI) / 180,
  top: (270 * Math.PI) / 180,
  "top-left": (315 * Math.PI) / 180,
  left: 0,
  "bottom-left": (45 * Math.PI) / 180,
  bottom: (90 * Math.PI) / 180,
  "bottom-right": (135 * Math.PI) / 180,
  right: Math.PI,
}
