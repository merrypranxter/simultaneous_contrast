# Math Reference: simultaneous_contrast

## Lateral inhibition (simplified)

The perceived response of a center receptive field is modeled as:

```
R = C - k · S
```

where `C` is center luminance, `S` is surround luminance, and `k` is
inhibition strength. Two patches with identical `C` but different `S`
produce different `R`, and therefore different perceived brightness —
this is the mechanism every illusion in this gallery exploits, even
though none of the shaders compute `R` directly (it happens in the
viewer's visual system, not on the GPU).

## Coordinate system

Every fragment shader derives a centered, aspect-corrected coordinate `q`
from `gl_FragCoord`:

```glsl
vec2 uv = gl_FragCoord.xy / u_resolution;   // 0..1
vec2 q  = uv * 2.0 - 1.0;                   // -1..1
q.x    *= u_resolution.x / u_resolution.y;  // aspect correct on x
```

This keeps circles circular and grids square regardless of viewport shape,
without a projection matrix.

## Per-illusion parameters

| Illusion | Slider → meaning | Destroy condition |
|---|---|---|
| Checker Shadow | `lum` → board contrast & shadow depth | `lum = 0` (flat board, no shadow) |
| Benary Cross | `lum` → cross darkness (`1 - lum`) | `lum = 0` (white cross) |
| Munker-White | `colorAmt` → stripe tint strength | `colorAmt = 0` (no tint) |
| Chubb | `colorAmt` → right-panel surround texture contrast | `colorAmt = 0.15` (matches left panel) |
| Hermann Grid | `lum` → square darkness (`1 - lum`) | `lum = 0` (no squares) |
| Scintillating Grid | `lum` → square darkness; dots always pulse | `lum = 0` |

`D` (destroy mode) jumps the active slider(s) straight to the table's
destroy value and disables manual input until toggled off, restoring the
previous value.

## Hermann grid geometry

Grid spans `|p| < 0.9` in aspect-corrected space, divided into `n = 9`
cells of size `cell = 1.8 / n`. Lattice line half-width is `cell * 0.18`.
A cell is "on a line" when its fractional grid position falls within that
width of either edge — both conditions true at once means the pixel sits
at an intersection, which is where the scintillating dots are drawn.

## Chubb panel split

The canvas is divided at `uv.x = 0.5`. Each half is remapped to its own
local `0..1` range (`puv`) before being aspect-corrected, so the disc and
annulus geometry is identical in both panels regardless of overall canvas
aspect ratio.
