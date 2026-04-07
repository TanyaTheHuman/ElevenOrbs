uniform float uTime;
uniform float uTexture;
/** 0 = Sharp (top of pad), 1 = Deep (bottom) — matches tone grid y-axis */
uniform float uPadY;
uniform float uPatchScaleMul;
uniform float uDriftMul;
uniform float uWarpMul;
uniform float uContrastMul;
uniform float uPaletteRange;
uniform float uRimStrength;
uniform float uFresnelStrength;
uniform float uGrainMul;
uniform float uExposureGamma;
uniform float uExposureMul;

varying vec3 vNormal;
varying vec3 vWorldNormal;
varying vec3 vViewDir;

#include "./noiseCommon.glsl"

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Soft mesh-gradient + metaball accents on the sphere; motion scales with (1 - rasp).
// py: 0 Sharp (top) — livelier motion; 1 Deep (bottom) — calmer, softer.
vec3 meshGradientColor(vec3 wn, float t, float time, float driftMul, float py) {
  float s = clamp(1.0 - t, 0.0, 1.0);
  vec3 cDeep = vec3(0.0588, 0.1843, 0.2824);
  vec3 cMid = vec3(0.0902, 0.2588, 0.4784);
  vec3 cBright = vec3(0.2039, 0.6275, 0.8196);
  vec3 cSoft = vec3(0.4980, 0.6510, 0.7725);
  vec3 cPale = vec3(0.6863, 0.7373, 0.8275);

  float motion = time * driftMul * mix(0.36, 0.17, t);
  motion *= mix(1.18, 0.82, py);
  float m2 = motion * 0.74;
  float m3 = motion * 1.1;

  vec3 swirl = vec3(sin(motion * 0.41), cos(motion * 0.36 + 0.7), sin(motion * 0.33 + 1.1)) * 0.052 * s;
  vec3 w = normalize(wn + swirl);

  vec3 d0 = normalize(vec3(sin(motion * 0.91), cos(motion * 0.67) * 0.82, sin(motion * 0.55 + 1.3)));
  vec3 d1 = normalize(vec3(cos(m2 * 0.88 + 2.1), sin(m2 * 0.52) * 0.75, cos(m2 * 0.71)));
  vec3 d2 = normalize(vec3(sin(motion * 0.44 + 4.0) * 0.7, cos(motion * 0.95), sin(motion * 0.62 + 0.8)));
  vec3 d3 = normalize(vec3(cos(m2 + 1.7), sin(m2 * 1.1 + 3.0) * 0.68, sin(m2 * 0.59)));
  vec3 d4 = normalize(vec3(sin(motion * 0.38 + 5.5), sin(motion * 0.82 + 1.1) * 0.72, cos(motion * 0.48)));

  float sharp = mix(5.2, 8.8, s);
  float w0 = exp((dot(w, d0) - 1.0) * sharp);
  float w1 = exp((dot(w, d1) - 1.0) * sharp);
  float w2 = exp((dot(w, d2) - 1.0) * sharp);
  float w3 = exp((dot(w, d3) - 1.0) * sharp);
  float w4 = exp((dot(w, d4) - 1.0) * sharp);
  float sumW = w0 + w1 + w2 + w3 + w4 + 1e-5;
  vec3 base = (cDeep * w0 + cMid * w1 + cBright * w2 + cSoft * w3 + cPale * w4) / sumW;

  vec3 b0 = normalize(vec3(sin(m3), cos(m3 * 0.7), sin(m3 * 1.15 + 0.5)));
  vec3 b1 = normalize(vec3(cos(m3 * 0.9 + 1.0), sin(m3 * 0.55), cos(m3 * 0.48 + 2.2)));
  float mb0 = exp((dot(w, b0) - 1.0) * (sharp * 1.4));
  float mb1 = exp((dot(w, b1) - 1.0) * (sharp * 1.15));
  float blobField = (mb0 + mb1) * mix(0.42, 0.1, t);
  vec3 blobTint = mix(cBright, cPale, 0.5);
  base = mix(base, base + blobTint * 0.24, clamp(blobField, 0.0, 1.0));

  return base;
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);
  vec3 wn = normalize(vWorldNormal);

  float t = uTexture;
  float py = uPadY;
  float patchScale = mix(0.32, 0.68, t) * uPatchScaleMul;
  patchScale *= mix(1.06, 0.94, py);
  float drift = uTime * mix(0.0035, 0.008, t) * uDriftMul;
  drift *= mix(1.48, 1.0, t);
  drift *= mix(1.22, 0.82, py);

  vec3 warp = vec3(
    snoise(wn * 0.38 + vec3(drift * 0.6, drift * 0.45, 1.7)),
    snoise(wn * 0.38 + vec3(4.0, drift * 0.5, drift * 0.35)),
    snoise(wn * 0.38 + vec3(drift * 0.25, 2.0, drift * 0.55))
  ) * mix(0.32, 0.48, t) * uWarpMul;
  warp *= mix(1.14, 0.86, py);

  vec3 pMain = wn * patchScale + warp;
  float lowOct = mix(1.4, 2.1, t);
  float nA = fbm(pMain + vec3(drift * 0.55, drift * 0.4, drift * 0.35), lowOct) * 0.5 + 0.5;

  vec3 pSecond = wn * (patchScale * 0.62) + warp * 0.55 + vec3(9.0, 1.5, 3.0);
  float nB = fbm(pSecond + vec3(drift * 0.2, drift * 0.15, 0.0), mix(1.4, 1.9, t)) * 0.5 + 0.5;

  vec3 pHuge = wn * (patchScale * 0.38) + vec3(0.0, 18.0 + drift * 0.12, 0.0);
  float nC = fbm(pHuge + vec3(0.0, 0.0, drift * 0.08), 1.35) * 0.5 + 0.5;

  // Blend noise fields
  float n = mix(nA, nB, 0.38);
  n = mix(n, nC, 0.32);
  n = clamp(n, 0.0, 1.0);
  // Light contrast only — enough for visible patches, not posterised steps
  n = pow(n, mix(0.98, 1.06, t));
  float contrastMul = uContrastMul * mix(1.1, 0.92, py);
  n = (n - 0.5) * mix(1.18, 1.32, t) * contrastMul + 0.5;
  n = clamp(n, 0.0, 1.0);

  // Sampled palette (#0F2F48 → #17427A → #34A0D1 → #7FA6C5 → #AFBCD3)
  vec3 cDeep = vec3(0.0588, 0.1843, 0.2824);
  vec3 cMid = vec3(0.0902, 0.2588, 0.4784);
  vec3 cBright = vec3(0.2039, 0.6275, 0.8196);
  vec3 cSoft = vec3(0.4980, 0.6510, 0.7725);
  vec3 cPale = vec3(0.6863, 0.7373, 0.8275);

  float u = pow(n, 1.1) * uPaletteRange;
  vec3 col = cDeep;
  col = mix(col, cMid, smoothstep(0.0, 1.0, u));
  col = mix(col, cBright, smoothstep(1.0, 2.0, u));
  col = mix(col, cSoft, smoothstep(2.0, 3.0, u));
  col = mix(col, cPale, smoothstep(3.0, 4.0, u));

  vec3 colMesh = meshGradientColor(wn, t, uTime, uDriftMul, py);
  float meshBlend = pow(clamp(1.0 - t, 0.0, 1.0), 1.15) * 0.9;
  meshBlend *= mix(1.08, 0.78, py);
  col = mix(col, colMesh, meshBlend);

  float facing = max(dot(N, V), 0.0);
  float coreShade = mix(0.32, 0.92, pow(1.0 - facing, 0.38));
  coreShade *= mix(1.06, 0.94, 1.0 - py);
  col *= coreShade;

  float vertical = abs(wn.y);
  float polarRim = pow(vertical, 0.35);
  vec3 rimLight = mix(cMid, cBright, 0.55);
  float rimAmt = uRimStrength * mix(1.2, 0.78, py);
  col += rimLight * (1.0 - polarRim) * rimAmt;

  float fresnel = pow(1.0 - facing, 2.2);
  col += mix(cBright, cSoft, 0.4) * fresnel * uFresnelStrength;

  // Strongly darken towards Deep (pad bottom): lower brightness + extra tonal compression.
  float deepWeight = smoothstep(0.2, 1.0, py);
  float deepDarken = mix(1.0, 0.35, deepWeight);
  col *= deepDarken;
  float deepGamma = mix(1.0, 1.85, deepWeight);
  col = pow(max(col, vec3(0.0)), vec3(deepGamma));

  // --- Film grain: object-space (locked to surface, no time = no shimmer) + fine screen layer ---
  vec2 gBase = wn.xy * 420.0 + wn.yz * 260.0 + wn.xz * 180.0;
  float g1 = hash21(gBase);
  float g2 = hash21(gBase * 2.4 + vec2(3.1, 7.7));
  float g3 = hash21(gBase * 6.8 + vec2(11.0, 2.0));
  float grainObj = (g1 * 0.5 + g2 * 0.35 + g3 * 0.15) - 0.5;

  vec2 sc = gl_FragCoord.xy;
  float g4 = hash21(sc * 1.8);
  float g5 = hash21(sc * 9.2 + vec2(4.0, 9.0));
  float grainScr = (g4 * 0.65 + g5 * 0.35) - 0.5;

  float grainAmt = mix(0.05, 0.09, t) * uGrainMul;
  grainAmt *= mix(1.06, 0.88, py);
  col += grainObj * grainAmt;
  col += grainScr * (grainAmt * 0.35);

  col = clamp(col, 0.0, 1.0);
  col = pow(col, vec3(uExposureGamma));
  col *= uExposureMul;

  gl_FragColor = vec4(col, 1.0);
}
