/**
 * Concentric tone-grid linework: smooth undulation + grit driven by pad (x, y) and time.
 * Coordinates: x 0 = smooth (left), 1 = gritty (right); y 0 = sharp (top), 1 = deep (bottom).
 */

const TONE_AMP_REST = 1.85;
const SWEEP_TURB = 6.25;
/** Max extra grit amp at x=1 — keep modest so vibration doesn’t dominate the linework. */
const GRIT_MAX = 1.05;
/** Scales grit displacement from pad (stronger buzz toward gritty / right). */
const GRIT_VIBRATION_SCALE = 1.65;
/** Grit layer baseline (scaled by `gritTurbulenceWeight` — zero at smooth / left). */
const GRIT_BASE_PX = 0.95;
/** Scales the grit field output (0–1) before `toneAmpGrit` — lower = calmer buzz. */
const GRIT_FIELD_SCALE = 0.52;
/** Legacy floor when raw curve dips (mid-pad); deep visibility uses `AMP_LOW_DEEP_VISIBLE_MIN`. */
const AMP_LOW_FLOOR = 0.42;
/**
 * Minimum low-frequency motion at Deep (y→1): keeps gentle ring undulation visible even when
 * grit is off (Smooth) and strokes are thick — without matching Sharp (top) wobble.
 */
const AMP_LOW_DEEP_VISIBLE_MIN = 1.82;

/**
 * Smooth (x→0): no high-frequency turbulence. Gritty (x→1): full grit.
 * Uses smoothstep so the transition is gradual across the horizontal axis.
 */
function gritTurbulenceWeight(x: number): number {
  const X = Math.min(1, Math.max(0, x));
  return X * X * (3 - 2 * X);
}

/** Peak low-frequency amp (px) at Sharp (top) — reference for “top-left” wave strength. */
const TONE_AMP_LOW_PEAK = TONE_AMP_REST + SWEEP_TURB;

/**
 * Low-frequency undulation amplitude (px). Stronger toward Sharp (top); Deep keeps visible calm waves.
 * When `x` is set (pad horizontal): at Smooth (left) blend toward the same wave strength as Sharp top,
 * so the left edge gets big gentle waves without adding spikiness (sharp is y-only in the canvas).
 */
export function toneAmpLow(y: number, x?: number): number {
  const Y = Math.min(1, Math.max(0, y));
  const raw = TONE_AMP_REST + (0.5 - Y) * 2 * SWEEP_TURB;
  const deepVisible = AMP_LOW_DEEP_VISIBLE_MIN * Y;
  let base = Math.max(AMP_LOW_FLOOR, raw, deepVisible);
  if (x !== undefined) {
    const X = Math.min(1, Math.max(0, x));
    const towardSmooth = (1 - X) * (1 - X);
    base += towardSmooth * (TONE_AMP_LOW_PEAK - base) * 0.94;
  }
  return base;
}

/** Grit / turbulence amplitude (px). Zero at smooth (left); low-frequency undulation uses `toneAmpLow` only. */
export function toneAmpGrit(x: number): number {
  return (
    gritTurbulenceWeight(x) *
    (GRIT_BASE_PX + x * x * GRIT_MAX) *
    GRIT_VIBRATION_SCALE
  );
}

/** 0 at Deep (bottom), 1 at Sharp (top) — scales angular “spike” profile. */
export function toneSharpWeight(y: number): number {
  const Y = Math.min(1, Math.max(0, y));
  return (1 - Y) * (1 - Y);
}

const SHARP_SPIKE_AMP_MAX = 5.4;

/** Amplitude (px) for angular spikes along the ring — distinct from gritty time-vibration. */
export function toneAmpSharp(y: number): number {
  return toneSharpWeight(y) * SHARP_SPIKE_AMP_MAX;
}

/**
 * High angular-frequency spikes along the ring (roughly -1…1). Reads as sharp edges, not buzz.
 */
export function toneFieldSharp(theta: number, ringPhase: number, t: number): number {
  const th = theta * 36 + ringPhase * 4.2 + t * 0.33;
  const th2 = theta * 61 - ringPhase * 2.8 - t * 0.26;
  return (
    Math.sin(th) * 0.44 +
    Math.sin(th2) * 0.3 +
    Math.sin(th * 2.05 + th2 * 0.72) * 0.26
  );
}

/** Smooth layered field for large-scale ring undulation (roughly -1…1). `t` should vary over time / ring / angle for living profiles. */
export function toneFieldLow(u: number, v: number, t: number): number {
  const X = u + t * 0.28;
  const Y = v + t * 0.21;
  return (
    Math.sin(X * 1.1 + Y * 1.7) * 0.5 +
    Math.sin(X * 2.4 - Y * 1.9) * 0.28 +
    Math.sin(X * 4.0 + Y * 3.3) * 0.18
  );
}

/**
 * Grit: tight temporal buzz. `tRing` must be **only** global time + per-ring stagger — never `theta`
 * mixed into time (that made the pattern march around the ring = “spinning”).
 * `ringIndex` and `theta` add static phase/grain only (organic, not synchronized clones).
 */
export function toneFieldGrit(
  tRing: number,
  ringIndex: number,
  theta: number
): number {
  const tBuzz = tRing + 0.92;
  const gt = tBuzz * 14.2;
  const r = ringIndex;
  const off =
    r * 0.913 +
    Math.sin(r * 2.718) * 1.47 +
    Math.cos(r * 1.414) * 0.93;
  const off2 = r * 1.37 + Math.sin(r * 4.2) * 0.88 + Math.cos(r * 6.1) * 0.51;
  const along = Math.sin(theta * 11.7 + off * 0.11) * 0.11;
  const sum =
    Math.sin(gt * 11.3 + off) * 0.3 +
    Math.sin(gt * 17.7 + off2) * 0.27 +
    Math.sin(gt * 23.1 - off * 0.4) * 0.24 +
    Math.sin(gt * 29.4 + off * 0.7) * 0.2 +
    Math.sin(gt * 37.2 + off2 * 0.55) * 0.16 +
    Math.sin(gt * 43.8 - off) * 0.12;
  const amp = 0.92 + 0.08 * Math.sin(r * 4.91);
  return (sum + along) * amp * GRIT_FIELD_SCALE;
}

/** Per-ring time offset so rings don’t move in lockstep */
export const TONE_RING_TIME_STAGGER = 0.52;
/** Per-vertex (angle) time offset so line profiles change along the ring */
export const TONE_THETA_TIME_STAGGER = 0.14;

export const TONE_RING_SEGMENTS = 112;
/** Inner radius as a fraction of distance from pattern centre to nearest frame edge */
export const TONE_R_MIN_FRAC = 0.02;
/**
 * Constant radial spacing between rings (fraction of min grid side) so ripples stay even
 * as the pattern origin moves.
 */
export const TONE_RING_STEP_FRAC = 0.1;

const TONE_LINE_WIDTH_BASE = 0.92;
/** Extra stroke at Deep (y=1) vs Sharp (y=0) */
export const TONE_LINE_WIDTH_Y_MAX_BONUS = 1.65;

/** Stroke width (CSS px): thickest at bottom of pad (Deep), thinnest at top (Sharp). */
export function toneLineWidthFromY(y: number): number {
  const Y = Math.min(1, Math.max(0, y));
  const depth = Math.pow(Y, 0.9);
  return TONE_LINE_WIDTH_BASE * (1 + TONE_LINE_WIDTH_Y_MAX_BONUS * depth);
}
/** Multiply max corner distance so outer rings extend slightly past corners before clip */
const TONE_R_CORNER_EXTEND = 1.03;

/**
 * Option 1 — outward-moving ripples on linework (`toneRippleTravel`).
 * Option 2 — set `TONE_PATTERN_FIXED_CENTER` with `linework` mode.
 * Option 3 — `tapPulse`: expanding rings from the dot (Material-style).
 */
/** Off = no shared radial “breathing” on every ring; line motion comes from noise + time only. */
export const TONE_TRAVELLING_RIPPLE = false;

/** When true (and `linework` mode), rings are centred on the grid; the dot moves independently. */
export const TONE_PATTERN_FIXED_CENTER = true;

export type ToneVisualMode = "linework" | "tapPulse";

/** `tapPulse` = Option 3; `linework` = full noise rings + travelling ripple. */
export const TONE_VISUAL_MODE: ToneVisualMode = "linework";

/** Staggered expanding rings in tap mode */
const TONE_TAP_RIPPLE_COUNT = 4;
/** Scales accumulated `t` (lower = slower pulse, easier to follow) */
const TONE_TAP_PHASE_SCALE = 0.22;
const TONE_TAP_R_MAX_PAD = 1.06;

/**
 * Option 3: draw expanding, fading circles from `(cx, cy)` (usually the dot).
 */
export function drawToneTapPulse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  padY: number,
  t: number,
  reducedMotion: boolean
): void {
  const { rMax } = toneRingRadiiFromCenter(cx, cy, w, h);
  const rExpand = rMax * TONE_TAP_R_MAX_PAD;
  const speed = reducedMotion ? TONE_TAP_PHASE_SCALE * 0.12 : TONE_TAP_PHASE_SCALE;
  const baseLw = toneLineWidthFromY(padY);

  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  for (let i = 0; i < TONE_TAP_RIPPLE_COUNT; i++) {
    const stagger = i / TONE_TAP_RIPPLE_COUNT;
    const phase = ((t * speed + stagger) % 1 + 1) % 1;
    const r = phase * rExpand;
    const fade = Math.pow(1 - phase, 1.28);
    const alpha = 0.1 + 0.18 * fade;
    ctx.strokeStyle = `rgba(0, 0, 0, ${alpha})`;
    ctx.lineWidth = baseLw * (0.65 + 0.55 * fade);
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(r, 0.8), 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** ~How many wave cycles fit across rMin→rMax (higher = tighter rings of motion). */
const TONE_RIPPLE_WAVES_ACROSS_SPAN = 2.4;
const TONE_RIPPLE_AMP_FRAC = 0.012;
const TONE_RIPPLE_TIME = 2.35;
const TONE_RIPPLE_HARMONIC = 0.32;

/**
 * Outward-travelling ripple: peaks move to larger radius as t increases (Option 1).
 * Same value for every point on a given ring (true circular ripples).
 */
export function toneRippleTravel(
  baseR: number,
  rSpan: number,
  minSide: number,
  t: number
): number {
  if (!TONE_TRAVELLING_RIPPLE) return 0;
  const span = Math.max(rSpan, minSide * 0.12);
  const k = (Math.PI * 2 * TONE_RIPPLE_WAVES_ACROSS_SPAN) / span;
  const amp = minSide * TONE_RIPPLE_AMP_FRAC;
  const phase = baseR * k - t * TONE_RIPPLE_TIME;
  return (
    amp *
    (Math.sin(phase) +
      TONE_RIPPLE_HARMONIC * Math.sin(phase * 2.08 - t * 0.15))
  );
}

/**
 * Concentric radii when the pattern origin is at `(cx, cy)` (pixels), not necessarily the frame centre.
 * `rMax` reaches past the farthest corner so clipped arcs still fill the square.
 */
export function toneRingRadiiFromCenter(
  cx: number,
  cy: number,
  w: number,
  h: number
): { rMin: number; rMax: number } {
  const inset = Math.min(cx, cy, w - cx, h - cy);
  const rMin = Math.max(inset * TONE_R_MIN_FRAC, 1.5);
  const dMax = Math.max(
    Math.hypot(cx, cy),
    Math.hypot(w - cx, cy),
    Math.hypot(w - cx, h - cy),
    Math.hypot(cx, h - cy)
  );
  const rMax = dMax * TONE_R_CORNER_EXTEND;
  if (rMax <= rMin + 0.5) {
    return { rMin: rMax * 0.15, rMax: Math.max(rMax, 4) };
  }
  return { rMin, rMax };
}
