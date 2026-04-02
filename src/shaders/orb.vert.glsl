uniform float uTime;
uniform float uTexture;

varying vec3 vNormal;
varying vec3 vWorldNormal;
varying vec3 vViewDir;

#include "./noiseCommon.glsl"

float surfaceDisp(vec3 dir, float t, float freq, float oct, vec3 drift) {
  vec3 np = dir * freq + drift;
  float raw = fbm(np, oct) * 0.5 + 0.5;
  float d = (raw - 0.5) * 2.0;
  float amp = mix(0.0, 0.092, pow(t, 1.15));
  return d * amp;
}

void main() {
  float t = clamp(uTexture, 0.0, 1.0);
  float R = length(position);
  vec3 dir = position / R;

  float freq = mix(2.1, 8.2, t);
  float oct = mix(1.15, 3.2, t);
  vec3 drift = uTime * mix(vec3(0.0), vec3(0.22, 0.18, 0.2), t);

  float eps = mix(0.012, 0.004, t);
  vec3 tangent = normalize(cross(dir, vec3(0.0, 1.0, 0.0)));
  if (length(tangent) < 0.08) {
    tangent = normalize(cross(dir, vec3(1.0, 0.0, 0.0)));
  }
  vec3 bitangent = cross(dir, tangent);

  float h0 = surfaceDisp(dir, t, freq, oct, drift);
  vec3 d1 = normalize(dir + tangent * eps);
  vec3 d2 = normalize(dir + bitangent * eps);
  float h1 = surfaceDisp(d1, t, freq, oct, drift);
  float h2 = surfaceDisp(d2, t, freq, oct, drift);

  vec3 P0 = dir * (R + h0);
  vec3 P1 = d1 * (R + h1);
  vec3 P2 = d2 * (R + h2);
  vec3 dPu = (P1 - P0) / eps;
  vec3 dPv = (P2 - P0) / eps;
  vec3 nDisp = normalize(cross(dPu, dPv));
  if (dot(nDisp, dir) < 0.0) nDisp = -nDisp;
  vec3 displacedNormal = normalize(mix(dir, nDisp, smoothstep(0.0, 0.22, t)));

  vec3 displaced = dir * (R + h0);
  vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
  vNormal = normalize(normalMatrix * displacedNormal);
  vWorldNormal = normalize(mat3(modelMatrix) * displacedNormal);
  vViewDir = -normalize(mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
}
