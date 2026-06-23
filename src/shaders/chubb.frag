#version 300 es
precision highp float;

// Chubb illusion: an identical low-contrast textured disc sits inside a
// neutral gray annulus, surrounded by a high-frequency texture field. The
// left panel's surround stays at a fixed low contrast baseline; the right
// panel's surround contrast is slider-controlled. The two discs are pixel
// for pixel the same, but the busier right-hand surround makes its disc
// read as lower contrast than the left one.
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_surroundColorAmt; // reused as surround texture contrast, 0..1
uniform float u_targetGray;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

vec3 texturedGray(vec2 p, float contrast, float freq) {
  float n = hash(floor(p * freq));
  float v = 0.5 + (n - 0.5) * contrast;
  return vec3(v);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  bool rightPanel = uv.x > 0.5;

  vec2 puv = rightPanel ? vec2((uv.x - 0.5) * 2.0, uv.y) : vec2(uv.x * 2.0, uv.y);
  vec2 pp = puv * 2.0 - 1.0;
  pp.x *= (u_resolution.x * 0.5) / u_resolution.y;

  float surroundContrast = rightPanel ? u_surroundColorAmt : 0.15;
  float freq = 18.0;
  vec3 surroundTex = texturedGray(pp, surroundContrast, freq);

  float discR = 0.32;
  float gapR = 0.42;
  float d = length(pp);

  vec3 col;
  if (d < discR) {
    vec3 targetTex = texturedGray(pp, 0.08, freq);
    col = targetTex;
  } else if (d < gapR) {
    col = vec3(u_targetGray);
  } else {
    col = surroundTex;
  }

  if (abs(uv.x - 0.5) < 0.0015) col = vec3(0.3);

  outColor = vec4(col, 1.0);
}
