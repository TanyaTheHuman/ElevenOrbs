varying vec3 vNormal;
varying vec3 vWorldNormal;
varying vec3 vViewDir;

void main() {
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = -normalize(mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
}
