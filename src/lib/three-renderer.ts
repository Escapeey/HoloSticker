import * as THREE from "three"
import type { StickerSettings } from "./settings"
import { peelAngles } from "./settings"

const SEGS = 160
const MAXD = 160 // distance-field range in pixels
/** liquid-metal clock: radians per second (one fill and one drain per 11.4 s) */
const LIQUID_SPEED = 0.55
/** where the water rests before the flow has ever run: a third into the fill */
const LIQUID_REST_PHASE = 0.2 * Math.PI * 2

/** Exact euclidean distance transform of a binary mask (Felzenszwalb). */
function edt(inside: Uint8Array, W: number, H: number): Float32Array {
  const INF = 1e20
  const dsq = new Float64Array(W * H)
  for (let i = 0; i < W * H; i++) dsq[i] = inside[i] ? 0 : INF
  const n = Math.max(W, H)
  const f = new Float64Array(n)
  const dOut = new Float64Array(n)
  const v = new Int32Array(n)
  const z = new Float64Array(n + 1)
  const dt1 = (len: number) => {
    let k = 0
    v[0] = 0
    z[0] = -INF
    z[1] = INF
    for (let q = 1; q < len; q++) {
      let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
      while (s <= z[k]) {
        k--
        s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
      }
      k++
      v[k] = q
      z[k] = s
      z[k + 1] = INF
    }
    k = 0
    for (let q = 0; q < len; q++) {
      while (z[k + 1] < q) k++
      const dq = q - v[k]
      dOut[q] = dq * dq + f[v[k]]
    }
  }
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < H; y++) f[y] = dsq[y * W + x]
    dt1(H)
    for (let y = 0; y < H; y++) dsq[y * W + x] = dOut[y]
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) f[x] = dsq[y * W + x]
    dt1(W)
    for (let x = 0; x < W; x++) dsq[y * W + x] = dOut[x]
  }
  const dist = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) dist[i] = Math.sqrt(dsq[i])
  return dist
}

/** In-place box blur (radius r, edges clamped), one pass over each axis. */
function boxBlur(a: Float32Array, tmp: Float32Array, w: number, h: number, r: number) {
  const win = 2 * r + 1
  for (let y = 0; y < h; y++) {
    const row = y * w
    let sum = 0
    for (let k = -r; k <= r; k++) sum += a[row + (k < 0 ? 0 : k >= w ? w - 1 : k)]
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / win
      const add = x + r + 1
      const sub = x - r
      sum += a[row + (add >= w ? w - 1 : add)] - a[row + (sub < 0 ? 0 : sub)]
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0
    for (let k = -r; k <= r; k++) sum += tmp[(k < 0 ? 0 : k >= h ? h - 1 : k) * w + x]
    for (let y = 0; y < h; y++) {
      a[y * w + x] = sum / win
      const add = y + r + 1
      const sub = y - r
      sum += tmp[(add >= h ? h - 1 : add) * w + x] - tmp[(sub < 0 ? 0 : sub) * w + x]
    }
  }
}

/**
 * Distance to the die-cut source shape with cut tolerance: a morphological
 * closing (dilate by tol, erode by tol) fills interior counters and bridges
 * gaps smaller than the tolerance, like a real cut path.
 */
function distanceField(
  alpha: Uint8ClampedArray,
  w: number,
  h: number,
  tolPx: number,
) {
  const pad = MAXD
  const W = w + 2 * pad
  const H = h + 2 * pad
  const ink = new Uint8Array(W * H)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (alpha[(y * w + x) * 4 + 3] > 127) ink[(y + pad) * W + x + pad] = 1
    }
  }
  let dist = edt(ink, W, H)
  if (tolPx > 0.5) {
    // dilate by tol
    const dilated = new Uint8Array(W * H)
    for (let i = 0; i < W * H; i++) dilated[i] = dist[i] <= tolPx ? 0 : 1
    // erode by tol: distance from inside the dilated set to its outside
    const dIn = edt(dilated, W, H) // dilated stores the COMPLEMENT (1 = outside)
    const closed = new Uint8Array(W * H)
    for (let i = 0; i < W * H; i++) closed[i] = dIn[i] > tolPx ? 1 : 0
    dist = edt(closed, W, H)
  }
  return { dist, W, pad }
}

/** Procedural studio environment as an equirect texture (softboxes + sky). */
function studioEnvTexture(): THREE.Texture {
  const w = 1024
  const h = 512
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!
  // vertical gradient: bright ceiling, mid walls, darker floor
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, "#f4f5f7")
  g.addColorStop(0.45, "#c9ccd2")
  g.addColorStop(0.55, "#aeb2b9")
  g.addColorStop(1, "#7c8087")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  // softbox blobs
  const blob = (x: number, y: number, rx: number, ry: number, a: number) => {
    const r = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry))
    r.addColorStop(0, `rgba(255,255,255,${a})`)
    r.addColorStop(1, "rgba(255,255,255,0)")
    ctx.fillStyle = r
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(1, ry / rx)
    ctx.translate(-x, -y)
    ctx.beginPath()
    ctx.arc(x, y, rx, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  blob(w * 0.25, h * 0.22, 190, 110, 0.98)
  blob(w * 0.72, h * 0.3, 130, 80, 0.85)
  blob(w * 0.5, h * 0.75, 220, 60, 0.25)
  const tex = new THREE.CanvasTexture(canvas)
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.wrapS = THREE.RepeatWrapping
  tex.colorSpace = THREE.NoColorSpace
  return tex
}

const VERT = /* glsl */ `
out vec2 vUv;
out vec3 vNormal;
out vec3 vWorldPos;
out float vAO;
uniform float uCurlH;
uniform float uLift; // layer offset along the surface normal
// peel + bow: the plane bends on the GPU, so a drag costs no per-frame JS
uniform vec2 uAspect;        // sx, sy: sticker aspect fit inside the unit plane
uniform vec2 uPeelDir;       // unit direction the peel travels (from the corner in)
uniform float uFoldC;        // fold line position along uPeelDir
uniform float uPeelR;        // curl radius
uniform float uPeelCone;     // 0 on edges, 1 on diagonals
uniform float uPeelQc;       // peel corner offset along the perpendicular axis
uniform float uPeelMaxTheta; // total fold-back angle
uniform float uPeelActive;   // 1 while anything is peeled

vec3 peelDeform(vec2 p) {
  float ext = 0.5 * length(uAspect);
  vec2 perp = vec2(-uPeelDir.y, uPeelDir.x);
  float c = -dot(p, uPeelDir); // distance toward the peel corner
  float u = c - uFoldC;
  vec2 xy = p;
  float z = 0.0;
  if (uPeelActive > 0.5 && u > 0.0) {
    float lq = abs(dot(p, perp) - uPeelQc) / ext;
    // smooth cone falloff: zero slope at the centerline, no hard clamp
    float rEff = uPeelR * (0.55 + uPeelCone * ((1.15 * lq * lq) / (lq + 0.45)));
    // graded hinge rotation: the bend saturates, so curvature
    // concentrates at the fold and the flap tail stays flat
    float theta = uPeelMaxTheta * (1.0 - exp(-u / rEff));
    float newC = uFoldC + u * cos(theta);
    z = u * sin(theta);
    xy = p - uPeelDir * (newC - c);
  }
  // gentle overall bow so the sticker doesn't look laser-flat
  vec2 b = p / (uAspect * 0.5);
  z += 0.05 * (1.0 - 0.5 * b.x * b.x - 0.5 * b.y * b.y);
  return vec3(xy, z);
}

void main() {
  vUv = uv;
  vec2 p = position.xy * uAspect;
  vec3 d0 = peelDeform(p);
  // surface normal from the deformation's Jacobian (finite differences)
  float e = 0.001;
  vec3 n = normalize(cross(peelDeform(p + vec2(e, 0.0)) - d0,
                           peelDeform(p + vec2(0.0, e)) - d0));
  vNormal = normalize(mat3(modelMatrix) * n);
  vec4 wp = modelMatrix * vec4(d0 + n * uLift, 1.0);
  vWorldPos = wp.xyz;
  vAO = clamp(d0.z / max(uCurlH, 1e-4), 0.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`

const FRAG = /* glsl */ `
precision highp float;
in vec2 vUv;
in vec3 vNormal;
in vec3 vWorldPos;
in float vAO;
out vec4 outColor;

uniform sampler2D uMap;   // albedo, alpha = die-cut shape
uniform sampler2D uEnv;   // equirect studio environment
uniform vec3 uCamPos;
uniform float uMaxMip;
uniform float uMetal;
uniform float uRough;
uniform float uEnvIntensity;
uniform float uHolo;
uniform float uBands;
uniform float uHue;
uniform float uGrain;
uniform float uPattern;
uniform float uOverlay;
uniform float uInk;
uniform float uSeed; // per-layer texture variation
uniform float uBackStyle; // 0 = glossy foil liner, 1 = the layer's own map
uniform sampler2D uHeight; // ink coverage, mipmapped, drives the emboss
uniform float uRelief;
uniform float uPeelOn;
uniform vec2 uLight;
uniform float uFullHolo;    // 0..1: rainbow covers the whole surface
uniform float uFullGlitter; // 0..1: glitter covers the whole surface
uniform float uBrushed;     // 0..1: brushed-metal streaks across the surface
uniform vec3 uTint;         // metal reflection tint (steel / aluminium)
uniform float uInkTint;     // 0..1: reflection takes the ink color (printed metal)
uniform float uLiquid;      // 0..1: liquid-metal surface
uniform float uPhase;       // flow phase in radians (periodic, so loops are seamless)
uniform vec2 uAspect;        // sx, sy: sticker aspect fit inside the unit plane
uniform sampler2D uBasin;   // depth inside the die-cut outline: 0 at the cut line, 1 deepest
uniform vec2 uBasinAxis;     // x: centre of the sticker along the inlet→far diagonal, y: 1 / half its extent
uniform vec4 uBasinRange;    // lowest / highest floor per half cycle: (fill min, fill max, drain min, drain max)

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1, 0));
  float c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

vec3 srgb2lin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 lin2srgb(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }

vec2 equirectUv(vec3 d) {
  d = normalize(d);
  float phi = atan(d.z, d.x);
  float theta = acos(clamp(d.y, -1.0, 1.0));
  return vec2((phi + 3.14159265) / 6.2831853, theta / 3.14159265);
}
/*
 * Embossed print relief (concept from konvert.design's sticker tool):
 * the ink coverage, blurred via mip levels, acts as a height field whose
 * gradient tilts the normal - the mark sits proud with a real bevel.
 * Cotangent-frame normal perturbation after Schüler.
 */
vec3 perturbNormal(vec3 N, vec3 P, vec2 uv, vec2 dGrad) {
  vec3 dp1 = dFdx(P);
  vec3 dp2 = dFdy(P);
  vec2 duv1 = dFdx(uv);
  vec2 duv2 = dFdy(uv);
  vec3 dp2perp = cross(dp2, N);
  vec3 dp1perp = cross(N, dp1);
  vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
  vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
  float invmax = inversesqrt(max(dot(T, T), dot(B, B)) + 1e-12);
  return normalize(N - (T * dGrad.x + B * dGrad.y) * invmax);
}

vec3 envSample(vec3 R, float rough) {
  return srgb2lin(textureLod(uEnv, equirectUv(R), rough * uMaxMip).rgb);
}

// diffraction phase pattern across the sticker surface
float patternPhase(vec2 uv) {
  float n = vnoise(uv * 5.0 + uLight + uSeed * 2.7);
  if (uPattern < 0.5) {
    return dot(uv - uLight, normalize(vec2(0.85, 0.55))) * uBands + n * 1.5;
  } else if (uPattern < 1.5) {
    return length(uv - uLight) * uBands * 1.6 + n * 1.2;
  }
  return n * 5.0 + vnoise(uv * 11.0) * 2.5;
}

// refractor overlay: facet cells (triangles / squares / stripes) that each
// carry their own diffraction phase, like embossed holo facet foils
float facetOffset(vec2 uv) {
  if (uOverlay < 0.5) return 0.0;
  if (uOverlay < 1.5) { // triangles
    vec2 g = uv * 9.0;
    vec2 i = floor(g);
    vec2 f = fract(g);
    float t = step(f.x + f.y, 1.0);
    return hash(i + t * 0.37) * 0.85;
  }
  if (uOverlay < 2.5) { // squares
    return hash(floor(uv * 7.0)) * 0.85;
  }
  // diagonal stripes
  return hash(vec2(floor(dot(uv, normalize(vec2(1.0, 0.6))) * 16.0), 3.0)) * 0.85;
}

float fbm(vec2 p) {
  float a = 0.54;
  float r = 0.0;
  for (int i = 0; i < 4; i++) {
    r += a * vnoise(p);
    p = p * 2.13 + vec2(31.4, 47.2);
    a *= 0.46;
  }
  return r;
}

/*
 * Structure inspired by the konvert.design sticker tool
 * (https://konvert.design/tools/sticker): a two-layer laminate with
 * ink-tinted metallic reflections, film "pooling" via domain-warped fbm
 * so the rainbow flows in broad sweeps, curl-driven spectrum shift, and
 * per-cell glitter twinkle. Colors stay Holosticker's own sine palette.
 * Credit to konvert for the layering approach.
 */
// pooling field for the flare zones; the pattern select shapes the flow
float poolField(vec2 uv) {
  vec2 pu;
  if (uPattern < 0.5) {
    // anisotropic: stretched along a diagonal, broad flowing sweeps
    pu = vec2((uv.x + uv.y) * 0.5, (uv.y - uv.x) * 1.1) * (uBands * 0.28);
  } else if (uPattern < 1.5) {
    vec2 d = uv - uLight;
    pu = vec2(length(d) * 1.7, atan(d.y, d.x) * 0.6) * (uBands * 0.24);
  } else {
    pu = uv * (uBands * 0.3);
  }
  pu += uSeed * 3.1;
  vec2 warp = vec2(fbm(pu + vec2(5.2, 1.3)), fbm(pu + vec2(1.7, 8.6)));
  return fbm(pu * 1.4 + warp * 2.0);
}

// Holosticker's rainbow: the original sine palette, phased by view
// angle, surface pattern, facets, and curl height
vec3 rainbowFilm(float cosT, vec2 uv, vec3 R, float flatness) {
  float sweep = dot(R.xy, normalize(vec2(0.8, 0.6))) * (uBands * 0.4) * flatness;
  float phase = 6.2831853 *
    (0.35 + 1.15 * (1.0 - cosT) + patternPhase(uv) * 0.18 + sweep +
     facetOffset(uv) + (1.0 - vAO) * uPeelOn * 0.35 + uHue);
  return 0.5 + 0.5 * vec3(sin(phase), sin(phase + 2.094), sin(phase + 4.188));
}

// shared film color (backside + flakes)
vec3 filmColor(float cosT, vec2 uv, vec3 R, float flatness) {
  return mix(vec3(1.0), rainbowFilm(cosT, uv, R, flatness), uHolo);
}

// liquid metal as water in a basin whose walls are the die-cut outline: the
// floor climbs from the inlet corner (lower left) to the far corner and rises
// toward the walls. tip = +1 slopes the floor that way, -1 the other way.
// p is in sticker space (uv scaled by uAspect); the slope is measured over
// the sticker's own extent along the diagonal, so it spans -1..1 on any shape.
float basinFloor(vec2 p, float tip) {
  float depth = texture(uBasin, p / uAspect).r; // 0 at the cut line, 1 deepest
  float wall = 1.0 - depth;
  float along = dot(p - 0.5 * uAspect, normalize(uAspect)) / (0.5 * length(uAspect));
  return tip * (along - uBasinAxis.x) * uBasinAxis.y + wall * wall;
}

// thin-film interference: reflectance per channel for an optical path d (µm).
// The half-wave shift makes d = 0 dark; the first-order colours follow.
vec3 thinFilm(float d) {
  vec3 ph = 6.2831853 * d / vec3(0.65, 0.53, 0.45) + 3.14159265;
  return 0.5 + 0.5 * cos(ph);
}

// the same film with most of its saturation taken out: neutral fringes that
// keep only a hint of colour
vec3 liquidFilm(float d) {
  vec3 f = thinFilm(d);
  return mix(vec3(dot(f, vec3(0.2126, 0.7152, 0.0722))), f, 0.45);
}

void main() {
  vec4 base = texture(uMap, vUv);
  if (base.a < 0.05) discard;
  base.rgb = srgb2lin(base.rgb);

  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCamPos - vWorldPos);
  if (!gl_FrontFacing) {
    N = -N;
    vec3 Rb = reflect(-V, N);
    float cosT = clamp(dot(N, V), 0.0, 1.0);
    float shade = mix(1.0, 0.5, (1.0 - vAO) * uPeelOn);
    vec3 col;
    if (uBackStyle > 0.5) {
      // the layer's own surface, seen from behind (what the peel reveals)
      vec3 env = envSample(Rb, clamp(uRough, 0.0, 1.0));
      float fres = 0.06 + 0.5 * pow(1.0 - cosT, 4.0) * (1.0 - uRough);
      col = base.rgb * (0.62 + 0.5 * cosT) + env * fres * uMetal;
    } else {
      // classic glossy foil liner: mirror-like with rainbow catch
      col = vec3(0.55);
      vec3 env = envSample(Rb, 0.1) * 1.6;
      float fres = 0.4 + 0.6 * pow(1.0 - cosT, 3.0);
      col += env * (0.5 + 0.5 * fres) * mix(vec3(1.0), filmColor(cosT, vUv, Rb, smoothstep(0.25, 0.85, abs(N.z))), 0.75);
    }
    col *= shade;
    outColor = vec4(lin2srgb(col), base.a);
    return;
  }

  // embossed ink: bevel the normal along the blurred coverage gradient
  if (uRelief > 0.005) {
    float e = 2.5 / 1024.0;
    float hC = textureLod(uHeight, vUv, 1.6).r;
    float hX = textureLod(uHeight, vUv + vec2(e, 0.0), 1.6).r;
    float hY = textureLod(uHeight, vUv + vec2(0.0, e), 1.6).r;
    N = perturbNormal(N, vWorldPos, vUv,
                      vec2(hX - hC, hY - hC) * (uRelief * 5.0));
  }

  vec3 R = reflect(-V, N);
  float cosT = clamp(dot(N, V), 0.0, 1.0);
  float brightness = lum(base.rgb);
  // ink > 100% also deepens the ink itself
  base.rgb = mix(base.rgb, base.rgb * base.rgb,
                 max(uInk - 1.0, 0.0) * (1.0 - brightness) * 0.8);
  float flatness = smoothstep(0.25, 0.85, N.z);
  vec3 film = rainbowFilm(cosT, vUv, R, flatness);

  // ---- whole-surface coverage: the ink becomes holo / glitter material ----
  // near-black ink (outlines) keeps its color; everything else takes the effect
  float coverW = smoothstep(0.06, 0.30, brightness);
  float holoCover = uFullHolo * coverW;
  float glitterCover = uFullGlitter * coverW;
  // 整体镭射: the surface color becomes the thin-film rainbow, keeping the
  // artwork's light/dark structure
  base.rgb = mix(base.rgb, mix(base.rgb, film * (0.45 + 0.55 * brightness), 0.8), holoCover);
  // 整体闪粉: the surface color becomes dense glitter — per-cell brightness,
  // hue follows the rainbow gradient
  float gCell = hash(floor(vUv * 700.0));
  base.rgb = mix(base.rgb, film * (0.30 + 1.0 * gCell * gCell), glitterCover);

  // ---- liquid metal: chrome water rising in a basin shaped like the sticker ----
  // The die-cut outline is the basin wall and the floor slopes from the inlet
  // corner to the far corner. Through the first half of the cycle the water
  // level climbs: the shoreline opens at the inlet end, spreads until the
  // water fills the shape, and the last dry ground at the far end shrinks
  // away. Through the second half the basin tips the other way and the water
  // drains to the far corner, so again the shoreline starts small at the
  // inlet end and vanishes at the far end. The shoreline is a crease: water
  // and dry ground both read as raised chrome and only the crease goes dark,
  // so the surface never turns into a black fill. The water itself is level:
  // flat, even chrome, a touch darker than the dry ground's relief. No
  // diffuse: color is all reflection.
  if (uLiquid > 0.001) {
    float s = fract(uPhase / 6.2831853);
    float tip = s < 0.5 ? 1.0 : -1.0;
    float t = 1.0 - abs(2.0 * s - 1.0);
    // the level sweeps the sticker's own floor range, so the pool is born at
    // the start of the half and the last dry ground is gone at its end; the
    // curve starts slowly (a small pool) and quickens over the last thin rim
    float lo = s < 0.5 ? uBasinRange.x : uBasinRange.z;
    float hi = s < 0.5 ? uBasinRange.y : uBasinRange.w;
    float level = mix(lo - 0.03, hi + 0.03, pow(t, 1.4));
    // the shoreline thins out as the last dry ground (or the last pool) goes:
    // at the turn of the half cycle nothing is left to draw, so the floor can
    // tip over without a visible jump
    float fade = smoothstep(0.0, 0.08, 1.0 - t);
    vec2 p = vUv * uAspect;
    const float eps = 0.006;
    float h0 = basinFloor(p, tip);
    float hx = basinFloor(p + vec2(eps, 0.0), tip);
    float hy = basinFloor(p + vec2(0.0, eps), tip);
    vec2 g = vec2(hx - h0, hy - h0) / eps; // floor gradient
    // the wall part of the gradient, which does not flip with the floor; the
    // shading follows it, so the chrome looks the same in both halves
    vec2 gw = g - tip * uBasinAxis.y * normalize(uAspect) / (0.5 * length(uAspect));
    // signed distance to the shoreline (sticker units, > 0 under water)
    float sd = (level - h0) / max(length(g), 1.0);

    // bright chrome, rolled off by the wall's slope toward the key light and
    // by the tilt of the sticker. The key light follows the light position
    // control, as in the other finishes.
    vec2 Ldir = uLight - 0.5;
    vec2 Lk = dot(Ldir, Ldir) > 1e-4 ? normalize(Ldir) : vec2(0.6, 0.8);
    float slope = dot(gw, Lk);
    float roll = clamp(0.05 * slope - 0.9 * dot(N.xy, Lk), -0.3, 0.3);
    vec3 silver = mix(vec3(0.50, 0.52, 0.58), vec3(0.98, 0.99, 1.0),
                      smoothstep(-0.25, 0.25, roll));
    // the water surface is level: inside the pool the chrome is flat and a
    // touch darker, the dry ground keeps the wall's relief. Near the top of
    // the level the whole sticker is water, whatever the distance says.
    float wet = max(smoothstep(0.0, 0.05, sd), 1.0 - smoothstep(0.02, 0.10, hi - level));
    float rollWet = -0.12 - 0.6 * dot(N.xy, Lk);
    vec3 silverWet = mix(vec3(0.50, 0.52, 0.58), vec3(0.98, 0.99, 1.0),
                         smoothstep(-0.25, 0.25, rollWet));
    vec3 core = vec3(0.012, 0.014, 0.022);
    // the shoreline is a crease between two sheets of chrome that both stand
    // proud: each rolls down into it, so the flank that faces the key light
    // catches white and the flank that faces away goes black
    float facing = dot(g, Lk) / max(length(g), 0.001);
    float flank = exp(-abs(sd) / 0.05) * fade;
    float relief = sign(sd) * facing * flank;
    vec3 chrome = mix(silver, silverWet, wet);
    chrome = mix(chrome, core, clamp(-relief, 0.0, 1.0));
    chrome = mix(chrome, vec3(1.0), clamp(relief, 0.0, 1.0) * 0.85);
    // the crease itself: a thin dark core with an interference fringe on each side
    const float band = 0.018;
    float thick = 0.47 * (1.0 - smoothstep(0.0, band, abs(sd))) * fade;
    vec3 envL = mix(chrome, liquidFilm(thick), smoothstep(0.0, 0.10, thick));
    envL = mix(envL, core, smoothstep(0.42, 0.52, thick));

    // two studio lights: the key follows the light control and catches the
    // raised edges, the fill light stays put
    vec3 Nl = normalize(N + vec3(gw, 0.0) * (0.05 * uLiquid * (1.0 - wet)));
    vec3 Rl = reflect(-V, Nl);
    envL += vec3(1.0, 0.98, 0.95) *
            pow(max(dot(Rl, normalize(vec3(Lk * 0.9, 0.5))), 0.0), 30.0) * 1.6;
    envL += vec3(0.75, 0.85, 1.0) *
            pow(max(dot(Rl, normalize(vec3(-0.6, 0.3, 0.75))), 0.0), 12.0) * 0.5;
    float fresL = 0.80 + 0.20 * pow(1.0 - cosT, 3.0);
    // the print stays readable under the chrome: a little ink of its own,
    // the rest is the tinted reflection
    vec3 ink = mix(uTint, base.rgb * 1.25 + 0.05, uInkTint);
    vec3 col = ink * (0.06 + envL * 1.05) * fresL;
    col *= mix(1.0, 0.88, (1.0 - vAO) * uPeelOn * step(0.02, vAO));
    outColor = vec4(lin2srgb(col), base.a);
    return;
  }

  // ---- plain metal: a polished sheet that keeps the print's own colours ----
  // The print is the metal's colour and nothing recolours it: the studio only
  // modulates how much light the sheet mirrors, so the highlights are a
  // brighter, the dark gaps a deeper, version of the same hue. The studio
  // repeats every 0.5 of the mirror direction's rise: a strip light with hard
  // edges, a thin glint, the dark gap under it and a soft bounce from the
  // floor. Because it repeats, that contrast crosses the sheet at any tilt.
  // The sheet's faint waviness bends the reflections; tilting slides them.
  if (uBrushed < 0.001 && uInkTint > 0.001) {
    vec2 wv = vec2(vnoise(vUv * 2.4 + 7.3), vnoise(vUv * 2.4 + 19.1)) - 0.5;
    vec3 Nm = normalize(N + vec3(wv, 0.0) * 0.09);
    vec3 Rm = reflect(-V, Nm);
    // the strips hang at a slight angle, so tilting sideways slides them too
    float e = (Rm.y + 0.4 * Rm.x) / max(length(Rm), 1e-4);
    // x: position inside one repeat of the studio, 0..1; the strip light sits
    // at x = 0 (e = 0.17), the glint at 0.49, the dark gap at 0.58, the
    // bounce at 0.28. Distances are in e units (one repeat is 0.5).
    float x = fract(e / 0.5 - 0.34);
    float strip = 1.0 - smoothstep(0.045, 0.057, min(x, 1.0 - x) * 0.5);
    float glint = 1.0 - smoothstep(0.006, 0.016, abs(x - 0.49) * 0.5);
    float dark = 1.0 - smoothstep(0.016, 0.028, abs(x - 0.58) * 0.5);
    float kb = (x - 0.28) * 0.5 / 0.06;
    float env = 0.85 + 0.90 * strip + 0.30 * glint - 0.44 * dark + 0.24 * exp(-kb * kb);
    // only the core of a strip light goes toward white; the rest stays the
    // print's own colour
    vec3 col = mix(base.rgb * env, vec3(0.95) * min(env, 1.2),
                   smoothstep(1.05, 1.5, env) * 0.10);
    float fresM = 0.75 + 0.25 * pow(1.0 - cosT, 4.0);
    col *= fresM;
    col *= mix(1.0, 0.88, (1.0 - vAO) * uPeelOn * step(0.02, vAO));
    outColor = vec4(lin2srgb(col), base.a);
    return;
  }

  // ---- brushed metal: no diffuse; a streaked reflection tinted by the print ----
  // The brush lines run along x: every streak tilts the normal across them,
  // so each one samples a different height of the studio, and the highlight
  // smears into a broad band that slides as the sticker tilts.
  if (uBrushed > 0.001) {
    float s = (vnoise(vec2(vUv.x * 3.0, vUv.y * 260.0)) - 0.5) * 0.55
            + (vnoise(vec2(vUv.x * 8.0, vUv.y * 110.0)) - 0.5) * 0.30
            + (vnoise(vec2(vUv.x * 2.0, vUv.y * 520.0)) - 0.5) * 0.25;
    vec3 Nm = normalize(N + vec3(0.0, s * uBrushed, 0.0));
    vec3 Rm = reflect(-V, Nm);
    vec3 envM = envSample(Rm, uRough) * uEnvIntensity;
    vec3 Lm = normalize(vec3((uLight.x - 0.5) * 2.2, (uLight.y - 0.5) * 2.2, 1.4));
    float band = pow(clamp(dot(Rm, Lm), 0.0, 1.0), 10.0);
    vec3 ink = mix(uTint, base.rgb * 1.3 + 0.06, uInkTint);
    float fresM = 0.75 + 0.25 * pow(1.0 - cosT, 4.0);
    vec3 col = ink * (envM * 1.5 + vec3(band * 1.1)) * fresM;
    col *= mix(1.0, 0.88, (1.0 - vAO) * uPeelOn * step(0.02, vAO));
    outColor = vec4(lin2srgb(col), base.a);
    return;
  }

  // ---- metallic flakes ----
  float flakeI = 0.0;
  vec3 flakeEnv = vec3(0.0);
  if (uGrain > 0.01 || glitterCover > 0.001) {
    float cell = gCell;
    float mask = max(smoothstep(1.0 - uGrain * 0.6, 1.0, cell), glitterCover);
    float angleOff = (hash(vec2(cell, cell + 3.0)) - 0.5) * 0.3;
    vec3 pN = normalize(N + vec3(angleOff, angleOff * 0.7, 0.0));
    vec3 PR = reflect(-V, pN);
    float spark = pow(clamp(dot(pN, V) * 0.5 + 0.5, 0.0, 1.0), 8.0);
    flakeEnv = envSample(PR, 0.15) * mix(vec3(1.0), filmColor(dot(pN, V), vUv, PR, smoothstep(0.25, 0.85, N.z)), 0.9);
    flakeI = clamp(mask * max(spark, 0.2) * 6.0, 0.0, 1.0) * max(min(uGrain * 2.0, 1.0), glitterCover);
  }

  // ---- environment reflection with fresnel ----
  // each layer gets its own finish: subtle roughness variation by seed
  float rough = mix(uRough, 0.9, flakeI) *
    mix(0.7, 1.45, fract(uSeed * 0.617));
  vec3 env = envSample(R, rough) * uEnvIntensity;
  env = mix(env, flakeEnv * uEnvIntensity, flakeI);

  float F0 = mix(0.05, 0.9, uMetal);
  float fres = F0 + (1.0 - F0) * pow(1.0 - cosT, 5.0);

  // ---- key light (follows the light position control) ----
  vec3 L = normalize(vec3((uLight.x - 0.5) * 2.2, (uLight.y - 0.5) * 2.2, 1.4));
  float dif = clamp(dot(N, L), 0.0, 1.0);
  float specKey = pow(clamp(dot(R, L), 0.0, 1.0), 60.0);

  vec3 diffuse = base.rgb * (1.0 - uMetal * 0.55) * (0.5 + 0.6 * dif);

  // two-layer laminate (konvert-style): the metallic base reflects in
  // the ink's own color, while the thin-film flare lives in the clear
  // laminate above the print, so rainbows stay vivid over dark ink
  float inkA = clamp(1.0 - brightness / 0.62, 0.0, 1.0);
  vec3 specTint = mix(vec3(1.0), base.rgb * 1.25 + 0.08, 0.8 * inkA * uHolo);
  // slight foil dim so the flares read brighter than the base
  diffuse *= 1.0 - 0.18 * uHolo * (1.0 - inkA);
  vec3 rawSpec = env * (1.0 - rough * 0.6) * 1.35 + vec3(specKey * 0.6);

  float pool = poolField(vUv);
  // 整体镭射: the rainbow bands spread over the whole covered surface
  float band = mix(smoothstep(0.35, 0.7, pool), 1.0, holoCover);

  // per-cell glitter twinkle: micro-facets light up as the angle sweeps
  float twk = 1.0 + pow(0.5 + 0.5 * sin(hash(floor(vUv * 950.0)) * 6.28318 +
                                        cosT * 48.0),
                        20.0) *
                    (max(uGrain, glitterCover) * 1.2);

  vec3 specCol = rawSpec * specTint * fres;
  specCol *= mix(1.0, 0.5, uHolo * band);
  // calm foil still whispers the film: soft pearly sheen everywhere
  specCol += rawSpec * mix(vec3(1.0), film, 0.75) * (0.3 * uHolo);
  specCol *= mix(0.3, 1.0, brightness);
  // metal-backed flare bypasses the dielectric fresnel: vivid head-on,
  // and it lives above the ink so it only softens slightly over darks
  vec3 flare = rawSpec * film * (2.3 * uHolo * band) *
               mix(0.55, 1.0, brightness);

  vec3 spec = (specCol + flare) * twk;
  // ink > 100%: dark ink covers the holo, reading as solid print
  float inkCover = max(uInk - 1.0, 0.0) * (1.0 - brightness);
  spec *= 1.0 - inkCover * 0.85;
  vec3 color = diffuse + spec + flakeEnv * flakeI * 0.5;

  // slight shadowing where the sheet curls up from the surface
  color *= mix(1.0, 0.88, (1.0 - vAO) * uPeelOn * step(0.02, vAO));

  outColor = vec4(lin2srgb(color), base.a);
}`

/** Uniform overrides per layer material preset. */
const LAYER_MATERIAL_PRESETS: Record<
  string,
  Record<string, number> | undefined
> = {
  auto: undefined,
  gloss: { uGrain: 0.0, uRough: 0.06, uMetal: 0.3, uHolo: 0.0 },
  glitter: { uGrain: 1.0, uRough: 0.45, uMetal: 0.8, uHolo: 1.0 },
  chrome: { uGrain: 0.0, uRough: 0.04, uMetal: 1.0, uHolo: 0.25 },
  matte: { uGrain: 0.08, uRough: 0.85, uMetal: 0.05, uHolo: 0.15 },
  prism: { uHolo: 1.0, uBands: 16, uOverlay: 1, uMetal: 0.7, uRough: 0.15 },
  satin: { uRough: 0.35, uMetal: 0.5, uHolo: 0.5, uGrain: 0.15 },
}

/**
 * Metal/roughness per finish preset. `brushed` adds the streak-tilted normal
 * of brushed metal, `tint` the reflection color of the bare metal, and
 * `inkTint` how much the reflection takes the printed ink color.
 */
const FINISH_PARAMS: Record<
  string,
  {
    metal: number
    rough: number
    brushed?: number
    liquid?: number
    tint?: [number, number, number]
    inkTint?: number
  }
> = {
  holo: { metal: 0.6, rough: 0.18 },
  glitter: { metal: 0.65, rough: 0.3 },
  gloss: { metal: 0.3, rough: 0.06 },
  matte: { metal: 0.05, rough: 0.8 },
  chrome: { metal: 1.0, rough: 0.045 },
  // brushed steel: streaked, slightly cool reflection; the print reads as
  // metallic ink because the reflection takes the ink color
  metal: {
    metal: 1.0,
    rough: 0.22,
    brushed: 1,
    tint: [0.92, 0.94, 0.97],
    inkTint: 0.85,
  },
  // plain metal: a polished sheet in the print's own colours; inkTint only
  // selects the branch, the reflection is modulated around the ink colour
  plain: {
    metal: 1.0,
    rough: 0.12,
    brushed: 0,
    tint: [1, 1, 1],
    inkTint: 1,
  },
  // liquid chrome: mirror reflection of a sky / ground horizon on a flowing
  // surface; the print tints the reflection only partly, so the chrome reads
  liquid: {
    metal: 1.0,
    rough: 0.04,
    liquid: 1,
    tint: [0.95, 0.96, 0.98],
    inkTint: 0.1,
  },
}

export type GifAnim = "sweep" | "peel"

/**
 * Peel pose over a loop: rest → peel fully → fly off out of frame →
 * fly back in → smooth back down → rest.
 */
export function gifPeelPose(t: number): { peel: number; fly: number } {
  const ease = (u: number) => 0.5 - 0.5 * Math.cos(u * Math.PI)
  const ramp = (a: number, b: number) =>
    ease(Math.min(1, Math.max(0, (t - a) / (b - a))))
  // one continuous motion: the exit overlaps the end of the fold travel,
  // so the sticker keeps moving out along the peel as it comes free
  if (t < 0.5) {
    return { peel: ramp(0.04, 0.42), fly: ramp(0.3, 0.5) }
  }
  // mirrored on the way back: slides in along the peel, then rolls down
  return { peel: 1 - ramp(0.6, 0.96), fly: 1 - ramp(0.5, 0.7) }
}

export class HoloRenderer {
  canvas: HTMLCanvasElement
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private geometry: THREE.PlaneGeometry
  private material: THREE.ShaderMaterial
  private mesh: THREE.Mesh
  private shadowMat: THREE.Material & { opacity: number }
  private shadowMesh!: THREE.Mesh
  private source: ImageBitmap | null = null
  private geomKey = ""
  private mapsKey = ""
  private layerMeshes: THREE.Mesh[] = []
  private mapAspect = 1
  /** liquid-metal preview clock: runs only while the flow switch is on */
  private liquidWasOn = false
  private liquidWasFlowing = false
  private liquidEpoch = 0
  private liquidPhase = LIQUID_REST_PHASE
  private tilt = new THREE.Vector2(0, 0)
  private tiltTarget = new THREE.Vector2(0, 0)

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.toneMapping = THREE.NoToneMapping

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(24, 1, 0.1, 20)
    this.camera.position.set(0, 0, 3.2)

    this.geometry = new THREE.PlaneGeometry(1, 1, SEGS, SEGS)

    this.material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: null },
        uEnv: { value: studioEnvTexture() },
        uCamPos: { value: this.camera.position },
        uMaxMip: { value: 8 },
        uMetal: { value: 0.6 },
        uRough: { value: 0.18 },
        uEnvIntensity: { value: 1.0 },
        uHolo: { value: 0.85 },
        uBands: { value: 9 },
        uHue: { value: 0 },
        uGrain: { value: 0.35 },
        uPattern: { value: 0 },
        uOverlay: { value: 0 },
        uInk: { value: 1 },
        uSeed: { value: 0 },
        uHeight: { value: null },
        uRelief: { value: 0 },
        uBackStyle: { value: 0 },
        uLift: { value: 0 },
        uPeelOn: { value: 0 },
        uLight: { value: new THREE.Vector2(0.65, 0.7) },
        uCurlH: { value: 0.1 },
        uAspect: { value: new THREE.Vector2(1, 1) },
        uPeelDir: { value: new THREE.Vector2(1, 0) },
        uFoldC: { value: 0 },
        uPeelR: { value: 0.2 },
        uPeelCone: { value: 0 },
        uPeelQc: { value: 0 },
        uPeelMaxTheta: { value: 0 },
        uPeelActive: { value: 0 },
        uFullHolo: { value: 0 },
        uFullGlitter: { value: 0 },
        uBrushed: { value: 0 },
        uTint: { value: new THREE.Vector3(1, 1, 1) },
        uInkTint: { value: 0 },
        uLiquid: { value: 0 },
        uPhase: { value: 0 },
        uBasin: { value: null },
        uBasinAxis: { value: new THREE.Vector2(0, 1) },
        uBasinRange: { value: new THREE.Vector4(-1, 2, -1, 2) },
      },
    })

    this.mesh = new THREE.Mesh(this.geometry, this.material)
    // the GPU bends the plane beyond its CPU bounds (peel, fly-off)
    this.mesh.frustumCulled = false
    this.scene.add(this.mesh)

    // soft blob shadow under the sticker
    const sc = document.createElement("canvas")
    sc.width = sc.height = 256
    const sctx = sc.getContext("2d")!
    const grad = sctx.createRadialGradient(128, 128, 30, 128, 128, 128)
    grad.addColorStop(0, "rgba(0,0,0,0.85)")
    grad.addColorStop(0.7, "rgba(0,0,0,0.35)")
    grad.addColorStop(1, "rgba(0,0,0,0)")
    sctx.fillStyle = grad
    sctx.fillRect(0, 0, 256, 256)
    this.shadowMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(sc),
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    })
    this.shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      this.shadowMat,
    )
    this.shadowMesh.position.z = -0.05
    this.scene.add(this.shadowMesh)
  }

  setImage(source: ImageBitmap | null) {
    this.source = source
    this.mapsKey = ""
  }

  /**
   * Pointer position in [-1, 1]; the sticker tilts toward it. `immediate`
   * skips the smoothing (the showcase drives the tilt frame by frame).
   */
  setTilt(x: number, y: number, immediate = false) {
    if (immediate) this.tilt.set(x, y)
    this.tiltTarget.set(x, y)
  }

  hasImage() {
    return this.source !== null
  }

  /** Build the albedo+shape texture from the artwork and its distance field. */
  private updateMaps(s: StickerSettings) {
    const src = this.source
    if (!src) return
    const key = `${s.border}|${s.cutTolerance}|${s.ink}|${s.layersOn}|${s.layerMaterials.join()}|${src.width}x${src.height}`
    if (key === this.mapsKey) return
    this.mapsKey = key

    const scale = Math.min(1024 / Math.max(src.width, src.height), 1)
    const w = Math.round(src.width * scale)
    const h = Math.round(src.height * scale)
    const canvas = document.createElement("canvas")
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!
    ctx.drawImage(src, 0, 0, w, h)
    const img = ctx.getImageData(0, 0, w, h)
    const tolPx = s.cutTolerance * 2.3 * w
    const { dist, W, pad } = distanceField(img.data, w, h, tolPx)

    const borderPx = s.border * 2.3 * w
    const off = Math.ceil(borderPx + 6)
    const ow = w + 2 * off
    const oh = h + 2 * off
    const out = new Uint8ClampedArray(new ArrayBuffer(ow * oh * 4))
    for (let y = 0; y < oh; y++) {
      for (let x = 0; x < ow; x++) {
        const ax = x - off
        const ay = y - off
        const o = (y * ow + x) * 4
        const inArt = ax >= 0 && ax < w && ay >= 0 && ay < h
        const d =
          ax >= -pad && ax < w + pad && ay >= -pad && ay < h + pad
            ? dist[(ay + pad) * W + ax + pad]
            : MAXD
        // antialiased die-cut shape edge
        const shape = Math.max(
          0,
          Math.min(255, Math.round((borderPx - d + 0.5) * 255)),
        )
        // silver foil base
        let r = 214
        let g = 216
        let b = 220
        if (inArt) {
          const i = (ay * w + ax) * 4
          // ink control: <1 fades ink into the foil, >1 densifies soft edges
          const a0 = img.data[i + 3] / 255
          const a =
            Math.min(1, s.ink) * Math.pow(a0, 1 / Math.max(s.ink, 1))
          r = Math.round(r * (1 - a) + img.data[i] * a)
          g = Math.round(g * (1 - a) + img.data[i + 1] * a)
          b = Math.round(b * (1 - a) + img.data[i + 2] * a)
        }
        out[o] = r
        out[o + 1] = g
        out[o + 2] = b
        out[o + 3] = shape
      }
    }
    const c = document.createElement("canvas")
    c.width = ow
    c.height = oh
    c.getContext("2d")!.putImageData(new ImageData(out, ow, oh), 0, 0)
    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 8
    tex.colorSpace = THREE.NoColorSpace
    tex.premultiplyAlpha = false

    const old = this.material.uniforms.uMap.value as THREE.Texture | null
    old?.dispose()
    this.material.uniforms.uMap.value = tex
    this.mapAspect = ow / oh

    // height map for the relief: the vinyl plateaus over the artwork and
    // ramps down across the border, reaching zero at the kiss-cut edge
    const hout = new Uint8ClampedArray(new ArrayBuffer(ow * oh * 4))
    // the vinyl plateau covers artwork AND border, stepping down with a
    // narrow rounded shoulder just inside the kiss-cut edge
    const shoulder = Math.min(9, borderPx * 0.3 + 3)
    for (let y = 0; y < oh; y++) {
      for (let x = 0; x < ow; x++) {
        const ax = x - off
        const ay = y - off
        const d =
          ax >= -pad && ax < w + pad && ay >= -pad && ay < h + pad
            ? dist[(ay + pad) * W + ax + pad]
            : MAXD
        // 1 across the sticker body, rolling to 0 at the cut line
        const t = Math.max(0, Math.min(1, (borderPx - d) / shoulder))
        const o = (y * ow + x) * 4
        hout[o] = Math.round(255 * t * t * (3 - 2 * t))
        hout[o + 3] = 255
      }
    }
    const hc = document.createElement("canvas")
    hc.width = ow
    hc.height = oh
    hc.getContext("2d")!.putImageData(new ImageData(hout, ow, oh), 0, 0)
    const htex = new THREE.CanvasTexture(hc)
    htex.colorSpace = THREE.NoColorSpace
    htex.generateMipmaps = true
    htex.minFilter = THREE.LinearMipmapLinearFilter
    const oldH = this.material.uniforms.uHeight.value as THREE.Texture | null
    oldH?.dispose()
    this.material.uniforms.uHeight.value = htex

    // basin floor for the liquid-metal finish: how deep each texel sits
    // inside the die-cut outline, 0 at the cut line and 1 at the deepest
    // point. A small blur rounds the creases the distance transform leaves
    // along the shape's medial axis, so the shoreline stays a smooth curve.
    const depth = new Float32Array(ow * oh)
    for (let y = 0; y < oh; y++) {
      for (let x = 0; x < ow; x++) {
        const ax = x - off
        const ay = y - off
        const d =
          ax >= -pad && ax < w + pad && ay >= -pad && ay < h + pad
            ? dist[(ay + pad) * W + ax + pad]
            : MAXD
        depth[y * ow + x] = Math.max(0, borderPx - d)
      }
    }
    const blurR = Math.max(2, Math.round(Math.max(ow, oh) / 170))
    const blurTmp = new Float32Array(ow * oh)
    boxBlur(depth, blurTmp, ow, oh, blurR)
    boxBlur(depth, blurTmp, ow, oh, blurR)
    let deepest = 1
    for (let i = 0; i < depth.length; i++) {
      if (depth[i] > deepest) deepest = depth[i]
    }

    // the floor's slope runs along the diagonal. Measure it over the sticker's
    // own extent, and find the lowest and highest floor for each tipping
    // direction, so the level sweep uses the whole cycle on any shape.
    const bAspect = ow / oh
    const bsx = bAspect >= 1 ? 1 : bAspect
    const bsy = bAspect >= 1 ? 1 / bAspect : 1
    const bLen = Math.hypot(bsx, bsy)
    const raw = blurTmp
    let aMin = Infinity
    let aMax = -Infinity
    for (let y = 0; y < oh; y++) {
      const v = (0.5 - (y + 0.5) / oh) * bsy
      for (let x = 0; x < ow; x++) {
        const i = y * ow + x
        if (depth[i] <= 0.5) continue
        const a =
          (((x + 0.5) / ow - 0.5) * bsx * (bsx / bLen) + v * (bsy / bLen)) /
          (0.5 * bLen)
        raw[i] = a
        if (a < aMin) aMin = a
        if (a > aMax) aMax = a
      }
    }
    const bu = this.material.uniforms
    if (aMax > aMin) {
      const aMid = (aMin + aMax) / 2
      const aInv = 2 / (aMax - aMin)
      let lo1 = Infinity
      let hi1 = -Infinity
      let lo2 = Infinity
      let hi2 = -Infinity
      for (let i = 0; i < depth.length; i++) {
        if (depth[i] <= 0.5) continue
        const a = (raw[i] - aMid) * aInv
        const wall = 1 - depth[i] / deepest
        const w2 = wall * wall
        const h1 = a + w2
        const h2 = -a + w2
        if (h1 < lo1) lo1 = h1
        if (h1 > hi1) hi1 = h1
        if (h2 < lo2) lo2 = h2
        if (h2 > hi2) hi2 = h2
      }
      ;(bu.uBasinAxis.value as THREE.Vector2).set(aMid, aInv)
      ;(bu.uBasinRange.value as THREE.Vector4).set(lo1, hi1, lo2, hi2)
    } else {
      ;(bu.uBasinAxis.value as THREE.Vector2).set(0, 1)
      ;(bu.uBasinRange.value as THREE.Vector4).set(-1, 2, -1, 2)
    }
    const bout = new Uint8ClampedArray(new ArrayBuffer(ow * oh * 4))
    for (let i = 0; i < depth.length; i++) {
      const v = Math.round((255 * depth[i]) / deepest)
      bout[i * 4] = v
      bout[i * 4 + 1] = v
      bout[i * 4 + 2] = v
      bout[i * 4 + 3] = 255
    }
    const bc = document.createElement("canvas")
    bc.width = ow
    bc.height = oh
    bc.getContext("2d")!.putImageData(new ImageData(bout, ow, oh), 0, 0)
    const btex = new THREE.CanvasTexture(bc)
    btex.colorSpace = THREE.NoColorSpace
    btex.generateMipmaps = true
    btex.minFilter = THREE.LinearMipmapLinearFilter
    const oldB = this.material.uniforms.uBasin.value as THREE.Texture | null
    oldB?.dispose()
    this.material.uniforms.uBasin.value = btex

    // ---- exploded production layers: backing / kiss-cut blank / art ----
    for (const m of this.layerMeshes) {
      this.mesh.remove(m)
      ;(m.material as THREE.ShaderMaterial).uniforms.uMap.value?.dispose?.()
      ;(m.material as THREE.ShaderMaterial).dispose()
    }
    this.layerMeshes = []
    if (s.layersOn) {
      const layers: Uint8ClampedArray<ArrayBuffer>[] = []

      // 1. backing: the kiss-cut silhouette seen from the liner side,
      // matte paper white in the exact die-cut shape
      const back = new Uint8ClampedArray(new ArrayBuffer(ow * oh * 4))
      for (let i = 0; i < ow * oh; i++) {
        back[i * 4] = 245
        back[i * 4 + 1] = 244
        back[i * 4 + 2] = 240
        back[i * 4 + 3] = out[i * 4 + 3] // same die-cut alpha
      }
      layers.push(back)

      // 2. kiss-cut blank: the die-cut shape in bare foil, no ink
      const blank = new Uint8ClampedArray(new ArrayBuffer(ow * oh * 4))
      for (let i = 0; i < ow * oh; i++) {
        blank[i * 4] = 214
        blank[i * 4 + 1] = 216
        blank[i * 4 + 2] = 220
        blank[i * 4 + 3] = out[i * 4 + 3] // same die-cut alpha as the base
      }
      layers.push(blank)

      // 3. the original artwork, printed alone
      const art = new Uint8ClampedArray(new ArrayBuffer(ow * oh * 4))
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4
          if (img.data[i + 3] === 0) continue
          const o = ((y + off) * ow + x + off) * 4
          art[o] = img.data[i]
          art[o + 1] = img.data[i + 1]
          art[o + 2] = img.data[i + 2]
          art[o + 3] = img.data[i + 3]
        }
      }
      layers.push(art)

      layers.forEach((lout, li) => {
        const lc = document.createElement("canvas")
        lc.width = ow
        lc.height = oh
        lc.getContext("2d")!.putImageData(new ImageData(lout, ow, oh), 0, 0)
        const ltex = new THREE.CanvasTexture(lc)
        ltex.anisotropy = 8
        ltex.colorSpace = THREE.NoColorSpace
        ltex.premultiplyAlpha = false
        // preset overrides get their own uniform objects so they hold
        // their value; everything else keeps tracking the sliders
        const preset =
          LAYER_MATERIAL_PRESETS[s.layerMaterials[li] ?? "auto"] ?? {}
        const overrides = Object.fromEntries(
          Object.entries(preset).map(([k, v]) => [k, { value: v }]),
        )
        const lmat = new THREE.ShaderMaterial({
          glslVersion: this.material.glslVersion,
          vertexShader: this.material.vertexShader,
          fragmentShader: this.material.fragmentShader,
          side: this.material.side,
          transparent: true,
          uniforms: {
            ...this.material.uniforms,
            ...overrides,
            uMap: { value: ltex },
            uSeed: { value: li + 1 },
            uBackStyle: { value: 1 },
            uLift: { value: 0 },
          },
        })
        const lmesh = new THREE.Mesh(this.geometry, lmat)
        lmesh.frustumCulled = false
        // remember the preset's holo level so render() can scale it by
        // the global intensity (a matte global must stay matte)
        lmesh.userData.presetHolo = preset.uHolo
        lmesh.renderOrder = li + 1
        this.mesh.add(lmesh)
        this.layerMeshes.push(lmesh)
      })
    }
  }

  /**
   * Peel + bow as shader uniforms: the vertex shader bends the plane on the
   * GPU (position, and normal by finite differences), so a drag costs no
   * per-frame JS or buffer uploads.
   */
  private updateGeometry(s: StickerSettings) {
    const aspect = this.mapAspect
    const key = `${s.peelAmount}|${s.peelDirection}|${s.curl}|${aspect}`
    if (key === this.geomKey) return
    this.geomKey = key

    const ang = peelAngles[s.peelDirection]
    const dx = Math.cos(ang)
    const dy = Math.sin(ang)
    const sx = aspect >= 1 ? 1 : aspect
    const sy = aspect >= 1 ? 1 / aspect : 1
    const ext = 0.5 * Math.hypot(sx, sy)
    // peel corner offset along the perpendicular axis (conical bend: tighter
    // near that corner, opening outward)
    const qc = Math.sign(-dx) * sx * 0.5 * -dy + Math.sign(-dy) * sy * 0.5 * dx
    const u = this.material.uniforms
    ;(u.uAspect.value as THREE.Vector2).set(sx, sy)
    ;(u.uPeelDir.value as THREE.Vector2).set(dx, dy)
    u.uFoldC.value = ext - s.peelAmount * 2 * ext
    u.uPeelR.value = Math.max(s.curl, 0.02) * 2.2
    u.uPeelCone.value = 2 * Math.abs(dx * dy) // 1 on diagonals, 0 on edges
    u.uPeelQc.value = qc
    // total fold-back angle: deepens slightly as the peel progresses
    u.uPeelMaxTheta.value = Math.PI * (0.55 + 0.28 * s.peelAmount)
    u.uPeelActive.value = s.peelAmount > 0.001 ? 1 : 0
    u.uCurlH.value = Math.max(0.15, ext * 0.7)
  }

  /**
   * While true, the public render() is a no-op so the preview loop can't
   * resize the canvas mid-export and crop the output.
   */
  private busy = false

  /** True while an export owns the canvas size. */
  get exporting(): boolean {
    return this.busy
  }

  /**
   * On-screen diagonal (CSS px) of the flat, untilted sticker at the
   * current size/aspect. Calibrates the peel drag gesture: dragging one
   * image diagonal = full peel. Uses the same sx/sy normalization as
   * updateGeometry and the live mesh scale, so it tracks size changes.
   */
  getStickerDiagonalPx(): number {
    const aspect = this.mapAspect
    const sx = aspect >= 1 ? 1 : aspect
    const sy = aspect >= 1 ? 1 / aspect : 1
    // visible world height at the z=0 plane (vertical fov, camera at z)
    const worldH =
      2 * Math.tan((this.camera.fov * Math.PI) / 360) * this.camera.position.z
    const pxPerWorld = this.canvas.clientHeight / worldH
    return (
      Math.hypot(this.mesh.scale.x * sx, this.mesh.scale.y * sy) * pxPerWorld
    )
  }

  render(input: {
    settings: StickerSettings
    imgAspect: number
    /** 0..1: slides the sticker out of frame toward the peel corner */
    flyOff?: number
    /** liquid-metal flow phase in radians; defaults to a running clock */
    phase?: number
  }) {
    if (this.busy) return
    this.renderInternal(input)
  }

  private renderInternal(input: {
    settings: StickerSettings
    imgAspect: number
    flyOff?: number
    phase?: number
  }) {
    const s = input.settings
    this.updateMaps(s)
    if (this.source) this.updateGeometry(s)

    this.mesh.visible = this.source !== null
    this.mesh.scale.set(s.size * 1.15, s.size * 1.15, 1)

    // layered construction: hide the flat composite; lift each layer
    // along the surface normal so the stack flips correctly on the peel
    this.material.visible = !s.layersOn || this.layerMeshes.length === 0
    for (let i = 0; i < this.layerMeshes.length; i++) {
      this.layerMeshes[i].position.z = 0
      const u = (this.layerMeshes[i].material as THREE.ShaderMaterial)
        .uniforms
      u.uLift.value = 0.004 + i * s.layerDepth
      const presetHolo = this.layerMeshes[i].userData.presetHolo as
        | number
        | undefined
      if (presetHolo !== undefined) {
        u.uHolo.value =
          presetHolo * Math.min(1, s.holoIntensity / 0.85)
      }
    }

    // fly-off: continue the peel motion out of frame, toward the peel
    // side and lifted off the surface
    const fly = input.flyOff ?? 0
    const flyAng = peelAngles[s.peelDirection]
    this.mesh.position.set(
      Math.cos(flyAng) * fly * 2.6,
      Math.sin(flyAng) * fly * 2.6,
      fly * 0.35,
    )

    // smooth pointer tilt: makes reflections and iridescence sweep
    this.tilt.lerp(this.tiltTarget, 0.09)
    this.mesh.rotation.set(-this.tilt.y * 0.38, this.tilt.x * 0.42, 0)

    const u = this.material.uniforms
    u.uHolo.value = s.holoIntensity
    u.uBands.value = s.bands
    u.uHue.value = s.hueShift
    u.uGrain.value = s.grain
    u.uPattern.value =
      s.pattern === "linear" ? 0 : s.pattern === "radial" ? 1 : 2
    u.uOverlay.value =
      s.overlay === "none"
        ? 0
        : s.overlay === "triangles"
          ? 1
          : s.overlay === "squares"
            ? 2
            : 3
    // smooth ramp so shading terms fade in with the peel instead of popping
    u.uPeelOn.value = Math.min(1, s.peelAmount / 0.05)
    u.uInk.value = s.ink
    u.uRelief.value = s.relief
    u.uFullHolo.value = s.fullHolo
    u.uFullGlitter.value = s.fullGlitter
    const fin = FINISH_PARAMS[s.finish] ?? FINISH_PARAMS.holo
    u.uMetal.value = fin.metal
    u.uRough.value = fin.rough
    u.uBrushed.value = fin.brushed ?? 0
    ;(u.uTint.value as THREE.Vector3).set(...(fin.tint ?? [1, 1, 1]))
    u.uInkTint.value = fin.inkTint ?? 0
    u.uLiquid.value = fin.liquid ?? 0
    // Preview: the water moves only while the flow switch is on. Off freezes
    // the frame where it stopped; before it has ever run, the water rests at
    // a phase that shows it. Exports with the switch on pass a phase that
    // loops over the animation; with it off they get the resting frame.
    const liquidOn = (fin.liquid ?? 0) > 0.001
    const now = performance.now()
    if (input.phase !== undefined) {
      u.uPhase.value = input.phase % (Math.PI * 2)
    } else if (liquidOn && s.liquidFlow) {
      // entering the finish starts on dry ground; switching the flow back on
      // resumes where it stopped
      if (!this.liquidWasOn) this.liquidPhase = 0
      if (!this.liquidWasOn || !this.liquidWasFlowing) {
        this.liquidEpoch = now - (this.liquidPhase / LIQUID_SPEED) * 1000
      }
      // one fill and one drain per cycle: wrap the clock so it repeats forever
      this.liquidPhase =
        (((now - this.liquidEpoch) / 1000) * LIQUID_SPEED) % (Math.PI * 2)
      u.uPhase.value = this.liquidPhase
    } else {
      u.uPhase.value = this.liquidPhase
    }
    this.liquidWasOn = liquidOn
    this.liquidWasFlowing = s.liquidFlow
    ;(u.uLight.value as THREE.Vector2).set(s.light.x, s.light.y)

    // blob shadow follows sticker size, offset away from the light
    const ba = this.mapAspect
    const bsx = ba >= 1 ? 1 : ba
    const bsy = ba >= 1 ? 1 / ba : 1
    this.shadowMesh.visible = this.source !== null
    this.shadowMesh.scale.set(
      s.size * 1.15 * bsx * 1.12,
      s.size * 1.15 * bsy * 1.12,
      1,
    )
    this.shadowMesh.position.set(
      -(s.light.x - 0.5) * 0.12,
      -(s.light.y - 0.5) * 0.12,
      -0.05,
    )
    this.shadowMat.opacity = 0.5 * s.shadow

    this.renderer.setSize(this.canvas.width, this.canvas.height, false)
    this.camera.aspect = this.canvas.width / this.canvas.height
    this.camera.updateProjectionMatrix()
    this.renderer.render(this.scene, this.camera)
  }

  async exportPNG(input: {
    settings: StickerSettings
    imgAspect: number
    /** Keep the current canvas tilt instead of facing straight on. */
    keepTilt?: boolean
  }): Promise<Blob> {
    const prevW = this.canvas.width
    const prevH = this.canvas.height
    this.busy = true
    // exports face straight on unless keepTilt bakes the current tilt
    const prevTilt = this.tilt.clone()
    const prevTarget = this.tiltTarget.clone()
    if (!input.keepTilt) {
      this.tilt.set(0, 0)
      this.tiltTarget.set(0, 0)
    }
    const size = input.settings.exportSize
    this.canvas.width = size
    this.canvas.height = size
    this.renderInternal(input)
    const blob = await new Promise<Blob>((resolve, reject) => {
      this.canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("export failed"))),
        "image/png",
      )
    })
    this.canvas.width = prevW
    this.canvas.height = prevH
    this.tilt.copy(prevTilt)
    this.tiltTarget.copy(prevTarget)
    this.busy = false
    this.render(input)
    return blob
  }

  /**
   * Export an animated GIF: a seamless loop where the sticker tilts in a
   * circle so the holofoil bands sweep, like turning it in your hand.
   */
  async exportGIF(input: {
    settings: StickerSettings
    imgAspect: number
    anim?: GifAnim
    background?: "transparent" | "white" | "black"
    /** Loop speed multiplier, 0.5–2; higher is faster */
    speed?: number
    onProgress?: (done: number, total: number) => void
  }): Promise<Blob> {
    const { GIFEncoder, quantize, applyPalette } = await import("gifenc")
    const anim = input.anim ?? "sweep"
    const bg = input.background ?? input.settings.background
    const speed = Math.min(2, Math.max(0.5, input.speed ?? 1))
    const size = Math.min(input.settings.exportSize, 800)
    const frames = Math.max(12, Math.round((anim === "peel" ? 48 : 40) / speed))
    const delay = 60 // ms per frame

    const prevW = this.canvas.width
    const prevH = this.canvas.height
    const prevTilt = this.tilt.clone()
    const prevTarget = this.tiltTarget.clone()
    this.busy = true
    this.canvas.width = size
    this.canvas.height = size

    const scratch = document.createElement("canvas")
    scratch.width = size
    scratch.height = size
    const sctx = scratch.getContext("2d", { willReadFrequently: true })!

    const gif = GIFEncoder()
    for (let f = 0; f < frames; f++) {
      const t = f / frames
      let frameSettings = input.settings
      let flyOff = 0
      if (anim === "sweep") {
        const a = t * Math.PI * 2
        this.tilt.set(Math.sin(a) * 0.85, Math.cos(a) * 0.55)
      } else {
        // full peel-off, out of frame, then back on
        this.tilt.set(0, 0)
        const pose = gifPeelPose(t)
        frameSettings = { ...input.settings, peelAmount: pose.peel }
        flyOff = pose.fly
      }
      this.tiltTarget.copy(this.tilt)
      this.renderInternal({
        settings: frameSettings,
        imgAspect: input.imgAspect,
        flyOff,
        // the water only moves in the export while the flow switch is on
        phase: frameSettings.liquidFlow ? t * Math.PI * 2 : undefined,
      })
      sctx.clearRect(0, 0, size, size)
      if (bg !== "transparent") {
        sctx.fillStyle = bg === "white" ? "oklch(1 0 0)" : "oklch(0 0 0)"
        sctx.fillRect(0, 0, size, size)
      }
      sctx.drawImage(this.canvas, 0, 0)
      const { data } = sctx.getImageData(0, 0, size, size)
      const format = bg === "transparent" ? "rgba4444" : "rgb444"
      const palette = quantize(data, 256, { format })
      const index = applyPalette(data, palette, format)
      // find a fully transparent palette slot if one exists
      let transparentIndex = -1
      for (let i = 0; i < palette.length; i++) {
        if (palette[i][3] === 0) {
          transparentIndex = i
          break
        }
      }
      gif.writeFrame(index, size, size, {
        palette,
        delay,
        transparent: bg === "transparent" && transparentIndex >= 0,
        transparentIndex: Math.max(transparentIndex, 0),
        dispose: 2,
      })
      input.onProgress?.(f + 1, frames)
      // yield so the UI can update between frames
      await new Promise((r) => setTimeout(r))
    }
    gif.finish()

    this.canvas.width = prevW
    this.canvas.height = prevH
    this.tilt.copy(prevTilt)
    this.tiltTarget.copy(prevTarget)
    this.busy = false
    this.render(input)
    return new Blob([gif.bytes() as unknown as BlobPart], { type: "image/gif" })
  }

  /**
   * Export a looping video (MP4 where the browser supports it, WebM
   * otherwise) by recording the canvas in real time - same animations as
   * the GIF export.
   */
  async exportVideo(input: {
    settings: StickerSettings
    imgAspect: number
    anim?: GifAnim
    background?: "transparent" | "white" | "black"
    speed?: number
    onProgress?: (done: number, total: number) => void
  }): Promise<{ blob: Blob; extension: string }> {
    const anim = input.anim ?? "sweep"
    const speed = Math.min(2, Math.max(0.5, input.speed ?? 1))
    const size = Math.min(input.settings.exportSize, 1024)
    const loopMs = (anim === "peel" ? 2880 : 2400) / speed

    const prevW = this.canvas.width
    const prevH = this.canvas.height
    const prevTilt = this.tilt.clone()
    const prevTarget = this.tiltTarget.clone()
    this.busy = true
    this.canvas.width = size
    this.canvas.height = size
    // video has no alpha channel: composite onto a solid background
    this.renderer.setClearColor(
      input.background === "black" ? 0x000000 : 0xffffff,
      1,
    )

    const stream = this.canvas.captureStream(30)
    const mimeType =
      [
        "video/mp4;codecs=avc1.42E01E",
        "video/mp4",
        "video/webm;codecs=vp9",
        "video/webm",
      ].find((m) => MediaRecorder.isTypeSupported(m)) ?? "video/webm"
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 10_000_000,
    })
    const chunks: BlobPart[] = []
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data)
    }
    const stopped = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }))
    })
    recorder.start()

    const t0 = performance.now()
    await new Promise<void>((resolve) => {
      const frame = () => {
        const elapsed = performance.now() - t0
        const t = Math.min(elapsed / loopMs, 1)
        let frameSettings = input.settings
        let flyOff = 0
        if (anim === "sweep") {
          const a = t * Math.PI * 2
          this.tilt.set(Math.sin(a) * 0.85, Math.cos(a) * 0.55)
        } else {
          this.tilt.set(0, 0)
          const pose = gifPeelPose(t)
          frameSettings = { ...input.settings, peelAmount: pose.peel }
          flyOff = pose.fly
        }
        this.tiltTarget.copy(this.tilt)
        this.renderInternal({
          settings: frameSettings,
          imgAspect: input.imgAspect,
          flyOff,
        })
        input.onProgress?.(Math.round(t * 100), 100)
        if (elapsed >= loopMs) resolve()
        else requestAnimationFrame(frame)
      }
      frame()
    })
    recorder.stop()
    const blob = await stopped

    this.renderer.setClearColor(0x000000, 0)
    this.canvas.width = prevW
    this.canvas.height = prevH
    this.tilt.copy(prevTilt)
    this.tiltTarget.copy(prevTarget)
    this.busy = false
    this.render(input)
    return { blob, extension: mimeType.includes("mp4") ? "mp4" : "webm" }
  }
}
