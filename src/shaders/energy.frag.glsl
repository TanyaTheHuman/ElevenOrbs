uniform float uTime;
uniform float uParam;

varying vec3 vNormal;
varying vec3 vWorldNormal;
varying vec3 vViewDir;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);
  vec3 wn = normalize(vWorldNormal);

  float e = uParam;
  float pulse = sin(uTime * (3.2 + e * 2.0)) * 0.5 + 0.5;

  vec3 core = vec3(0.15, 0.65, 0.72);
  vec3 edge = vec3(0.55, 0.25, 0.85);
  vec3 hot = vec3(0.95, 0.85, 0.45);

  vec3 col = mix(core, edge, pulse * 0.55 + e * 0.25);
  float ripples = sin(wn.y * 18.0 + uTime * 2.1) * sin(wn.x * 14.0 - uTime * 1.6);
  col += hot * (0.08 + 0.12 * e) * ripples * 0.5;

  float facing = max(dot(N, V), 0.0);
  col *= mix(0.4, 1.0, pow(facing, 0.4));

  float fres = pow(1.0 - facing, 1.8);
  col += mix(vec3(0.4, 0.9, 1.0), vec3(1.0, 0.5, 0.9), e) * fres * 0.2;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
