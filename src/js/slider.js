// Interactive surround parameter controls. Native range inputs are used
// deliberately: they're touch-friendly out of the box, accessible, and need
// zero extra dependencies for drag/keyboard handling.

export function createSliders(container, { onLumChange, onColorChange }) {
  const lumRow = buildRow('Surround Lum', (v) => onLumChange(v));
  const colorRow = buildRow('Surround Color', (v) => onColorChange(v));

  container.append(lumRow.row, colorRow.row);

  return {
    setLum(v) {
      lumRow.input.value = String(v);
    },
    setColor(v) {
      colorRow.input.value = String(v);
    },
    setLumVisible(visible) {
      lumRow.row.style.display = visible ? '' : 'none';
    },
    setColorVisible(visible) {
      colorRow.row.style.display = visible ? '' : 'none';
    },
    setLumEnabled(enabled) {
      lumRow.row.classList.toggle('disabled', !enabled);
      lumRow.input.disabled = !enabled;
    },
    setColorEnabled(enabled) {
      colorRow.row.classList.toggle('disabled', !enabled);
      colorRow.input.disabled = !enabled;
    },
  };
}

let nextSliderId = 0;

function buildRow(labelText, onChange) {
  const row = document.createElement('div');
  row.className = 'slider-row';

  const id = `slider-${nextSliderId++}`;

  const label = document.createElement('label');
  label.textContent = labelText;
  label.htmlFor = id;

  const input = document.createElement('input');
  input.id = id;
  input.type = 'range';
  input.min = '0';
  input.max = '1';
  input.step = '0.01';
  input.value = '0.5';
  input.addEventListener('input', () => onChange(parseFloat(input.value)));

  row.append(label, input);
  return { row, input };
}
