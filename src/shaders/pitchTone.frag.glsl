uniform float uTime;
uniform float uParam;

varying vec3 vNormal;
varying vec3 vWorldNormal;
varying vec3 vViewDir;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);
  vec3 wn = normalize(vWorldNormal);

  float t = uParam;
  float flow = uTime * mix(0.35, 0.9, t);

  float band = sin(wn.y * 14.0 + flow) * sin(wn.x * 9.0 + flow * 0.7) * 0.5 + 0.5;
  float swirl = sin((wn.x + wn.z) * 11.0 + flow * 1.1) * 0.5 + 0.5;

  vec3 cool = vec3(0.12, 0.22, 0.55);
  vec3 mid = vec3(0.35, 0.42, 0.72);
  vec3 warm = vec3(0.72, 0.38, 0.28);

  vec3 base = mix(cool, warm, t);
  base = mix(base, mid, band * 0.45);
  base = mix(base, base * (0.88 + 0.12 * swirl), 0.35);

  float facing = max(dot(N, V), 0.0);
  base *= mix(0.35, 1.0, pow(facing, 0.45));

  float fres = pow(1.0 - facing, 2.0);
  base += vec3(0.55, 0.62, 0.95) * fres * 0.12;

  gl_FragColor = vec4(clamp(base, 0.0, 1.0), 1.0);
}
