/**
 * Dot-only tactile energy: pad speed → small amp / width nudges only.
 * Noise time is NOT scaled by touch — idle undulation stays full-speed.
 */

/** Multiplies smoothEnergy before boosts so drag never dominates the look */
const TOUCH_INFLUENCE_MAX = 0.28;

export const TOUCH_ENERGY_DECAY = 0.86;
export const TOUCH_SPEED_SCALE = 2.2;
export const TOUCH_SPEED_INJECT_CAP = 0.035;
export const TOUCH_ENERGY_SPRING = 0.07;

const AMP_LOW_BOOST_MAX = 0.012;
const AMP_GRIT_BOOST_MAX = 0.04;

export const TOUCH_LINE_WIDTH_BOOST = 0.012;

function effectiveTouch(smoothEnergy: number): number {
  return Math.max(0, smoothEnergy) * TOUCH_INFLUENCE_MAX;
}

function ampCurve(e: number): number {
  return Math.pow(Math.min(1, Math.max(0, e)), 1.35);
}

export function touchAmpBoostLow(smoothEnergy: number): number {
  const e = effectiveTouch(smoothEnergy);
  return 1 + ampCurve(e / TOUCH_INFLUENCE_MAX) * AMP_LOW_BOOST_MAX;
}

export function touchAmpBoostGrit(smoothEnergy: number): number {
  const e = effectiveTouch(smoothEnergy);
  return 1 + ampCurve(e / TOUCH_INFLUENCE_MAX) * AMP_GRIT_BOOST_MAX;
}

export function touchLineWidthBoost(smoothEnergy: number): number {
  const e = effectiveTouch(smoothEnergy);
  return 1 + Math.pow(e / TOUCH_INFLUENCE_MAX, 1.15) * TOUCH_LINE_WIDTH_BOOST;
}

export function stepTouchEnergy(
  px: number,
  py: number,
  lastPx: number | null,
  lastPy: number | null,
  energy: number,
  smoothEnergy: number,
  reducedMotion: boolean
): {
  energy: number;
  smoothEnergy: number;
} {
  if (reducedMotion) {
    return { energy: 0, smoothEnergy: 0 };
  }
  let nextE = energy * TOUCH_ENERGY_DECAY;
  if (lastPx !== null && lastPy !== null) {
    const speed = Math.hypot(px - lastPx, py - lastPy);
    nextE += Math.min(speed * TOUCH_SPEED_SCALE, TOUCH_SPEED_INJECT_CAP);
  }
  nextE = Math.min(1, nextE);
  const se = smoothEnergy + (nextE - smoothEnergy) * TOUCH_ENERGY_SPRING;
  return { energy: nextE, smoothEnergy: se };
}
