// Simultaneous contrast gallery renderer. WebGL2, no frameworks: one
// fullscreen quad, one fragment shader program per illusion family, swapped
// on the fly. Procedural geometry, no textures, no build step.

import { ILLUSIONS, TARGET_GRAY, targetRgbLabel } from './illusions.js';
import { createSliders } from './slider.js';

const SHADER_DIR = new URL('../shaders/', import.meta.url);
const VERT_FILE = 'checker.vert';

const canvas = document.getElementById('gl');
const gl = canvas.getContext('webgl2', { antialias: true });

const titleEl = document.getElementById('hud-title');
const captionEl = document.getElementById('hud-caption');
const revealEl = document.getElementById('hud-reveal');
const splitPanel = document.getElementById('split-panel');
const sliderContainer = document.getElementById('sliders');

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

let index = 0;
let lum = 0.5;
let colorAmt = 0.5;
let revealOn = false;
let splitOn = false;
let destroyOn = false;
let preDestroy = { lum, colorAmt };

const startTime = performance.now();
const programs = new Map(); // fragFile -> { program, uniforms }

let sliders;
let vao;

function currentIllusion() {
  return ILLUSIONS[index];
}

async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
  return res.text();
}

function compileShader(type, source, label) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error (${label}):\n${log}`);
  }
  return shader;
}

function createProgram(vertSrc, fragSrc, label) {
  const vert = compileShader(gl.VERTEX_SHADER, vertSrc, `${label} vert`);
  const frag = compileShader(gl.FRAGMENT_SHADER, fragSrc, `${label} frag`);
  const program = gl.createProgram();
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program link error (${label}):\n${log}`);
  }
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  return program;
}

function collectUniforms(program) {
  const names = [
    'u_resolution',
    'u_time',
    'u_surroundLum',
    'u_surroundColorAmt',
    'u_targetGray',
    'u_variant',
  ];
  const uniforms = {};
  for (const name of names) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  return uniforms;
}

async function loadPrograms() {
  const vertSrc = await fetchText(new URL(VERT_FILE, SHADER_DIR));
  const fragFiles = [...new Set(ILLUSIONS.map((i) => i.frag))];

  await Promise.all(
    fragFiles.map(async (fragFile) => {
      const fragSrc = await fetchText(new URL(fragFile, SHADER_DIR));
      const program = createProgram(vertSrc, fragSrc, fragFile);
      programs.set(fragFile, { program, uniforms: collectUniforms(program) });
    })
  );
}

function setupQuad() {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.floor(canvas.clientWidth * dpr);
  const h = Math.floor(canvas.clientHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
  }
}

function applyIllusion(i, { resetValues = true } = {}) {
  const cfg = ILLUSIONS[i];
  destroyOn = false;
  if (resetValues) {
    lum = cfg.lum ? cfg.lum.default : 0.5;
    colorAmt = cfg.color ? cfg.color.default : 0.5;
  }
  titleEl.textContent = cfg.label;
  captionEl.textContent = cfg.caption;
  sliders.setLumVisible(!!cfg.lum);
  sliders.setColorVisible(!!cfg.color);
  if (cfg.lum) sliders.setLum(lum);
  if (cfg.color) sliders.setColor(colorAmt);
  sliders.setLumEnabled(true);
  sliders.setColorEnabled(true);
  if (revealOn) updateRevealLabel();
}

function updateRevealLabel() {
  revealEl.textContent = `target = ${targetRgbLabel()}`;
}

function onLumChange(v) {
  if (destroyOn) return;
  lum = clamp(v, 0, 1);
  sliders.setLum(lum);
}

function onColorChange(v) {
  if (destroyOn) return;
  colorAmt = clamp(v, 0, 1);
  sliders.setColor(colorAmt);
}

function setDestroy(on) {
  const cfg = currentIllusion();
  destroyOn = on;
  if (on) {
    preDestroy = { lum, colorAmt };
    if (cfg.lum) lum = cfg.lum.destroy;
    if (cfg.color) colorAmt = cfg.color.destroy;
  } else {
    lum = preDestroy.lum;
    colorAmt = preDestroy.colorAmt;
  }
  if (cfg.lum) sliders.setLum(lum);
  if (cfg.color) sliders.setColor(colorAmt);
  sliders.setLumEnabled(!on);
  sliders.setColorEnabled(!on);
}

function bindInput() {
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    const isArrowKey = key.startsWith('arrow');
    if (isArrowKey && e.target instanceof HTMLInputElement && e.target.type === 'range') {
      return;
    }
    switch (key) {
      case ' ':
        e.preventDefault();
        index = (index + 1) % ILLUSIONS.length;
        applyIllusion(index);
        break;
      case 's':
        splitOn = !splitOn;
        splitPanel.classList.toggle('visible', splitOn);
        break;
      case 'r':
        revealOn = !revealOn;
        revealEl.classList.toggle('visible', revealOn);
        if (revealOn) updateRevealLabel();
        break;
      case 'd':
        setDestroy(!destroyOn);
        break;
      case 'arrowup':
        onLumChange(lum + 0.02);
        break;
      case 'arrowdown':
        onLumChange(lum - 0.02);
        break;
      case 'arrowleft':
        onColorChange(colorAmt - 0.02);
        break;
      case 'arrowright':
        onColorChange(colorAmt + 0.02);
        break;
      default:
        break;
    }
  });
}

function frame() {
  const cfg = currentIllusion();
  const { program, uniforms } = programs.get(cfg.frag);
  gl.useProgram(program);

  if (uniforms.u_resolution) gl.uniform2f(uniforms.u_resolution, canvas.width, canvas.height);
  if (uniforms.u_time) gl.uniform1f(uniforms.u_time, (performance.now() - startTime) / 1000);
  if (uniforms.u_surroundLum) gl.uniform1f(uniforms.u_surroundLum, lum);
  if (uniforms.u_surroundColorAmt) gl.uniform1f(uniforms.u_surroundColorAmt, colorAmt);
  if (uniforms.u_targetGray) gl.uniform1f(uniforms.u_targetGray, TARGET_GRAY);
  if (uniforms.u_variant) gl.uniform1i(uniforms.u_variant, cfg.variant);

  gl.bindVertexArray(vao);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  requestAnimationFrame(frame);
}

async function main() {
  if (!gl) {
    captionEl.textContent = 'WebGL2 is not supported in this browser.';
    return;
  }

  sliders = createSliders(sliderContainer, { onLumChange, onColorChange });

  try {
    await loadPrograms();
  } catch (err) {
    captionEl.textContent =
      'Could not load shaders. If you opened this file directly (file://), ' +
      'serve the folder instead, e.g. `python3 -m http.server` then open localhost.';
    console.error(err);
    return;
  }

  setupQuad();
  resize();
  window.addEventListener('resize', resize);
  bindInput();
  applyIllusion(index);
  requestAnimationFrame(frame);
}

main();
