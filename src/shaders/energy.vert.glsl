uniform float uTime;
uniform float uParam;

varying vec3 vNormal;
varying vec3 vWorldNormal;
varying vec3 vViewDir;

void main() {
  float R = length(position);
  vec3 dir = position / R;
  float beat = sin(uTime * (2.8 + uParam * 1.5)) * 0.055 * uParam;
  float slow = sin(uTime * 0.9 + dir.y * 6.0) * 0.02 * uParam;
  vec3 displaced = dir * (R + beat + slow);

  vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = -normalize(mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
}
