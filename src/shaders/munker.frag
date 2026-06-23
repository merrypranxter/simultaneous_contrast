#version 300 es
precision highp float;

// Munker-White assimilation: a black/white grid of horizontal stripes runs
// across the whole field. Inside bar A, the WHITE stripes get tinted; inside
// bar B, the BLACK stripes get tinted, with the exact same tint color. The
// bars end up reading as two different colors even though the paint applied
// is identical — only the luminance of the stripe carrying it differs.
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_surroundColorAmt; // 0 = no tint (destroyed) .. 1 = full tint

vec3 tintColor(float amt, vec3 bg) {
  vec3 base = vec3(0.10, 0.65, 0.95);
  return mix(bg, base, amt);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 p = uv * 2.0 - 1.0;
  p.x *= u_resolution.x / u_resolution.y;

  float freq = 26.0;
  float phase = fract((p.y * 0.5 + 0.5) * freq);
  bool whiteStripe = phase > 0.5;
  vec3 col = whiteStripe ? vec3(1.0) : vec3(0.0);

  // Tint A fades toward white (matching bar A's white-stripe background);
  // tint B fades toward black (matching bar B's black-stripe background) —
  // otherwise destroy mode (amt = 0) would leave bar B a conspicuous white
  // rectangle instead of merging back into the grid.
  vec3 tintA = tintColor(u_surroundColorAmt, vec3(1.0));
  vec3 tintB = tintColor(u_surroundColorAmt, vec3(0.0));

  float barHalfH = 0.12;
  bool inBarA = abs(p.y - 0.35) < barHalfH;
  bool inBarB = abs(p.y + 0.35) < barHalfH;

  if (inBarA && whiteStripe) col = tintA;
  if (inBarB && !whiteStripe) col = tintB;

  outColor = vec4(col, 1.0);
}
