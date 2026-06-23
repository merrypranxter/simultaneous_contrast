# simultaneous_contrast

> the same gray. different surrounds. it looks different.

Interactive gallery of simultaneous contrast illusions. The target gray is identical in every presentation — only the surround changes. Adelson’s checker shadow, Munker-White, Chubb, and Hermann grid illusions are all implemented with draggable sliders to adjust surround parameters and watch identical colors diverge in real time.

## How to Run

The renderer loads its GLSL shaders with `fetch()`, which browsers block on
the `file://` origin. Serve the folder instead of double-clicking
`index.html` — no build step, just a static file server:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

(`npx serve` works equally well if you have Node installed.)

## Live Controls

| Key | Action |
|-----|--------|
| `Space` | Cycle illusion type |
| `S` | Show split-screen: target gray vs actual RGB value |
| `R` | Reveal target RGB values |
| `↑ / ↓` | Adjust surround luminance |
| `← / →` | Adjust surround color |
| `D` | Toggle "destroy illusion" mode (match surround to target) |

## Named Regimes

- **Checker Shadow** — Adelson's classic, two identical checker squares
- **Munker-White** — Colored bars with striped surround
- **Chubb** — Textured surround changes apparent contrast
- **Hermann Grid** — Black squares, gray blobs at intersections
- **Scintillating** — White dots at intersections make blobs sparkle
- **Benary Cross** — Black and white surround, same gray looks different

## The Math

Lateral inhibition model (simplified):
- Center neuron response: R = C - k · S
- Where C = center luminance, S = surround luminance, k = inhibition strength
- Identical C with different S → different R → different perceived brightness

Checker shadow:
- Target A on light checker, shadowed region → perceived as dark
- Target B on dark checker, lit region → perceived as light
- Both targets have identical reflectance (L = 0.5)

Hermann grid:
- Intersection receives inhibition from 4 flanking white regions
- Non-intersection receives inhibition from 2
- More inhibition → darker appearance → gray blobs

## Acknowledgments

Edward Adelson, *Perceptual Science*; Munker and White; Chubb, Sperling, and Solomon; Hermann grid tradition.
