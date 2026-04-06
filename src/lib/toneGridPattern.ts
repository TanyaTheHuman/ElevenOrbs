/**
 * Concentric tone-grid linework: smooth undulation + grit driven by pad (x, y) and time.
 * Coordinates: x 0 = smooth (left), 1 = gritty (right); y 0 = sharp (top), 1 = deep (bottom).
 */

const TONE_AMP_REST = 1.85;
const SWEEP_TURB = 6.25;
const GRIT_MAX = 6.2;
const AMP_LOW_FLOOR = 0.42;

/** Low-frequency undulation amplitude (px). Resting motion at centre; stronger toward Sharp (top). */
export function toneAmpLow(y: number): number {
  return Math.max(AMP_LOW_FLOOR, TONE_AMP_REST + (0.5 - y) * 2 * SWEEP_TURB);
}

/** High-frequency grit amplitude (px). Stronger toward Gritty (right). */
export function toneAmpGrit(x: number): number {
  return x * x * GRIT_MAX;
}

/** Smooth layered field for large-scale ring undulation (roughly -1…1). */
export function toneFieldLow(u: number, v: number, t: number): number {
  const X = u + t * 0.22;
  const Y = v + t * 0.16;
  return (
    Math.sin(X * 1.1 + Y * 1.7) * 0.5 +
    Math.sin(X * 2.4 - Y * 1.9) * 0.28 +
    Math.sin(X * 4.0 + Y * 3.3) * 0.18
  );
}

/** Higher-frequency field for gritty micro-wobble (roughly -1…1). */
export function toneFieldGrit(u: number, v: number): number {
  return (
    Math.sin(u * 17.3 + v * 12.1) * 0.5 +
    Math.sin(u * 23.0 - v * 19.2) * 0.28 +
    Math.sin(u * 31.1 + v * 27.5) * 0.18
  );
}

/** Rings span centre to past the square’s corners so arcs clip in the corners (no empty wedges) */
export const TONE_RING_COUNT = 24;
export const TONE_RING_SEGMENTS = 112;
/**
 * Radii are `frac * half` where `half` is centre → side midpoint.
 * `1` = inscribed circle (touches sides). `√2` = passes through corners.
 * Slightly above √2 so outer rings extend past corners and clip against the frame.
 */
export const TONE_R_MIN_FRAC = 0.02;
export const TONE_R_MAX_FRAC = Math.SQRT2 * 1.03;
