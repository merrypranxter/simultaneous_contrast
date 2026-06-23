# Visual Targets: simultaneous_contrast

Every illusion in the gallery shares one constraint: the "target" patches a
viewer is meant to compare are painted with the exact same literal value,
`u_targetGray = 0.5` (`rgb(128, 128, 128)` / `#808080`). Nothing animates or
varies between targets — only the surround around them changes.

## Checker Shadow
- 8×8 checkerboard, light cells at `0.5 + 0.4·lum`, dark cells at `0.5 - 0.4·lum`.
- A soft diagonal shadow band (smoothstep along `x + y`) darkens the lower-right
  portion of the board, deepening with the same `lum` slider.
- Target A sits on a light cell outside the shadow; target B sits on a dark
  cell inside it. Both are flat `0.5` insets, 30% of a cell.
- `lum = 0` flattens the board to neutral gray and removes the shadow —
  the destroy point.

## Benary Cross
- White field with a black plus-shaped cross through the center.
- Cross value is `1 - lum`, so `lum = 0` turns the cross white (destroy point).
- Target A is a small disc touching the cross arm (mostly black surround);
  target B is a disc in the open white field. Both are flat `0.5`.

## Munker-White
- Horizontal black/white stripes at a fixed spatial frequency span the whole
  canvas.
- Bar A overwrites the *white* stripes inside its band with a tint color;
  Bar B overwrites the *black* stripes inside its band with the same tint.
- Tint strength is `colorAmt`; at `colorAmt = 0` the tint is white, i.e. no
  visible difference from the background grid (destroy point).
- No separate gray fill is drawn — the bars are entirely made of the tinted
  and untinted stripe segments, matching how the real assimilation effect
  is produced.

## Chubb Illusion
- Two side-by-side panels, divided by a thin gray line.
- Each panel contains a noise-textured disc inside a neutral gray annulus
  inside a noise-textured surround field.
- The disc texture contrast is fixed and identical (`0.08`) in both panels.
- The left panel's surround contrast is a fixed baseline (`0.15`); the right
  panel's surround contrast is the `colorAmt` slider. At `colorAmt = 0.15`
  both panels match and the illusion is destroyed.

## Hermann Grid / Scintillating Grid
- 9×9 grid of black squares on white, separated by thin white lattice lines.
- `lum` controls square darkness (`1 - lum`); `lum = 0` removes the squares
  entirely (destroy point).
- No gray blobs are ever rendered at the intersections — that perception is
  entirely the viewer's lateral inhibition response to the real pixels.
- The scintillating variant additionally draws a pulsing white dot at every
  intersection, phase-randomized per cell via a hash of its grid index, to
  make the ghost blobs flicker.
