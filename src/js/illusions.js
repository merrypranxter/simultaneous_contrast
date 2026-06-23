// Illusion gallery configuration. Each entry maps a named regime onto a
// fragment shader (+ optional variant) and declares which surround sliders
// apply, along with their default and "destroy the illusion" values.

export const TARGET_GRAY = 0.5;

export const ILLUSIONS = [
  {
    key: 'checker',
    label: 'Checker Shadow',
    caption: "Adelson's checker shadow — squares A and B are the same gray.",
    frag: 'checker.frag',
    variant: 0,
    lum: { default: 0.85, destroy: 0.0 },
  },
  {
    key: 'benary',
    label: 'Benary Cross',
    caption: 'Two identical gray patches read lighter or darker against the black cross.',
    frag: 'checker.frag',
    variant: 1,
    lum: { default: 0.9, destroy: 0.0 },
  },
  {
    key: 'munker',
    label: 'Munker-White',
    caption: 'The same tint, carried by different stripes, reads as two different colors.',
    frag: 'munker.frag',
    variant: 0,
    color: { default: 0.6, destroy: 0.0 },
  },
  {
    key: 'chubb',
    label: 'Chubb Illusion',
    caption: 'Same low-contrast disc, lower apparent contrast inside the busier surround.',
    frag: 'chubb.frag',
    variant: 0,
    color: { default: 0.7, destroy: 0.15 },
  },
  {
    key: 'hermann',
    label: 'Hermann Grid',
    caption: 'Ghost gray blobs appear at the intersections of a black grid.',
    frag: 'hermann.frag',
    variant: 0,
    lum: { default: 0.92, destroy: 0.0 },
  },
  {
    key: 'scintillating',
    label: 'Scintillating Grid',
    caption: 'White dots at every intersection make the ghost blobs sparkle.',
    frag: 'hermann.frag',
    variant: 1,
    lum: { default: 0.92, destroy: 0.0 },
  },
];

function toHex(v) {
  return Math.round(v * 255).toString(16).padStart(2, '0');
}

export function targetRgbLabel() {
  const c = Math.round(TARGET_GRAY * 255);
  const hex = toHex(TARGET_GRAY);
  return `rgb(${c}, ${c}, ${c}) · #${hex}${hex}${hex}`;
}
