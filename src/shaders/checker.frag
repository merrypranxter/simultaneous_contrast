#version 300 es
precision highp float;

// Two surround illusions that share a "flat patch on a contrasty field" structure:
//   variant 0 — Adelson's checker shadow
//   variant 1 — Benary cross
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_surroundLum;  // 0..1, drives board/cross contrast strength
uniform float u_targetGray;   // literal value painted into every target patch
uniform int u_variant;

float sdBox(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return max(d.x, d.y);
}

vec3 checkerShadow(vec2 q) {
  float boardHalf = 0.8;
  float n = 8.0;
  float cell = (boardHalf * 2.0) / n;

  vec3 col = vec3(0.55);
  if (abs(q.x) < boardHalf && abs(q.y) < boardHalf) {
    vec2 g = (q + boardHalf) / cell;
    float colI = floor(g.x);
    float rowI = floor(g.y);
    float parity = mod(colI + rowI, 2.0);

    float contrast = u_surroundLum;
    float light = 0.5 + 0.4 * contrast;
    float dark = 0.5 - 0.4 * contrast;
    float base = parity < 0.5 ? light : dark;

    // Soft diagonal shadow band, same slider drives its depth.
    float shadow = smoothstep(0.1, 0.5, q.x + q.y) * (0.5 * contrast);
    base -= shadow;
    col = vec3(base);

    // Target A: light cell, outside the shadow. Target B: dark cell, inside it.
    vec2 cA = vec2(-boardHalf + cell * 1.5, -boardHalf + cell * 1.5);
    vec2 cB = vec2(-boardHalf + cell * 6.5, -boardHalf + cell * 5.5);
    float inset = cell * 0.3;
    if (sdBox(q - cA, vec2(inset)) < 0.0 || sdBox(q - cB, vec2(inset)) < 0.0) {
      col = vec3(u_targetGray);
    }
  }
  return col;
}

vec3 benaryCross(vec2 q) {
  float armHalf = 0.18;
  float crossValue = 1.0 - u_surroundLum; // surroundLum=0 -> white cross -> illusion destroyed
  bool onCross = abs(q.x) < armHalf || abs(q.y) < armHalf;

  vec3 col = onCross ? vec3(crossValue) : vec3(1.0);

  // Target A sits against the cross arm, target B sits in the open field.
  vec2 cA = vec2(-armHalf - 0.12, 0.0);
  vec2 cB = vec2(0.5, 0.5);
  float r = 0.07;
  if (length(q - cA) < r || length(q - cB) < r) {
    col = vec3(u_targetGray);
  }
  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 q = uv * 2.0 - 1.0;
  q.x *= u_resolution.x / u_resolution.y;

  vec3 col = (u_variant == 0) ? checkerShadow(q) : benaryCross(q);
  outColor = vec4(col, 1.0);
}
