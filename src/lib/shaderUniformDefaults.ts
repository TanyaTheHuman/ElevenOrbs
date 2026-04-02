/** Defaults for orb.frag.glsl + JS time scale */
export const shaderUniformDefaults = {
  /** Multiplies `delta` when advancing `uTime` (not a GPU uniform) */
  timeScale: 2.4,
  patchScaleMul: 1.0,
  driftMul: 1.35,
  warpMul: 1.0,
  contrastMul: 1.0,
  paletteRange: 3.55,
  rimStrength: 0.055,
  fresnelStrength: 0.075,
  grainMul: 1.0,
  exposureGamma: 1.06,
  exposureMul: 0.88,
} as const;

export type ShaderUniformControls = {
  [K in keyof typeof shaderUniformDefaults]: number;
};
