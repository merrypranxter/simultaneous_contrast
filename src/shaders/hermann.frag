#version 300 es
precision highp float;

// Hermann grid (variant 0) and its scintillating cousin (variant 1). The
// rendered pixels are only black squares and white lattice lines — the
// gray "ghost" blobs at the intersections are never drawn, they only exist
// in the viewer's lateral inhibition. The scintillating variant adds
// pulsing white dots at each intersection to make the blobs flicker.
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_surroundLum; // 0 = white field (destroyed) .. 1 = full black squares
uniform int u_variant;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 p = uv * 2.0 - 1.0;
  p.x *= u_resolution.x / u_resolution.y;

  float n = 9.0;
  float cell = 1.8 / n;
  float lineW = cell * 0.18;
  float lineFrac = lineW / cell;

  vec2 g = (p + 0.9) / cell;
  vec2 gi = floor(g);
  vec2 gf = fract(g);

  bool inBounds = abs(p.x) < 0.9 && abs(p.y) < 0.9;
  bool onLineX = gf.x < lineFrac || gf.x > 1.0 - lineFrac;
  bool onLineY = gf.y < lineFrac || gf.y > 1.0 - lineFrac;

  float black = 1.0 - u_surroundLum;
  vec3 col = vec3(1.0);
  if (inBounds) {
    col = (onLineX || onLineY) ? vec3(1.0) : vec3(black);
  }

  if (u_variant == 1 && inBounds && onLineX && onLineY) {
    vec2 intersectionId = gi + round(gf);
    float phase = hash21(intersectionId) * 6.2831;
    float pulse = 0.5 + 0.5 * sin(u_time * 6.0 + phase);
    float distToCenter = length(gf - round(gf)) / lineFrac;
    float dotMask = smoothstep(1.0, 0.0, distToCenter);
    col = mix(col, vec3(1.0), dotMask * pulse);
  }

  outColor = vec4(col, 1.0);
}
