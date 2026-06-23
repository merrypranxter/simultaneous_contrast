#version 300 es

// Fullscreen triangle-strip quad. All scene geometry is built procedurally
// in the fragment shader from gl_FragCoord, so no varyings are needed here.
layout(location = 0) in vec2 a_position;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
