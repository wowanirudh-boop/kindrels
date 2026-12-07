# Environment art: drawing conventions (track E1)

These shared conventions keep the world, its props and (next) the character sprites looking like
the creatures (`planning/creature-design.md` §3.2). The code lives in one file:
`src/game/world/render/paint/util.ts`.

| Convention | Value | Helper |
|---|---|---|
| Ink (outlines, dark end of shading) | `#0B1020` (`INK`), drawn at 85–90 % alpha | `css(INK, a)` |
| Outline | Drawn under the fill (stroke, then fill the same path); 2 px for props at 32 px tiles, 1.5–1.8 px for small parts, 2.2 px for large masses | `inked(ctx, fill, width)` |
| Light | From the upper left. Lit edges are on the top and left, shaded edges on the bottom and right | — |
| Volume | The same path again with a linear overlay: white at about 30 % (upper left), clear in the middle, ink at about 38 % (lower right) | `volume(ctx, x, y, w, h, strength)` |
| Highlight | A soft round catchlight on the lit side of rounded masses | `glint(ctx, x, y, r, a)` |
| Ground shadow | A soft ink ellipse under anything that stands, 25–40 % alpha, slightly right of centre | `groundShadow(ctx, cx, cy, rx, ry, a)` |
| Ground | No outline on walkable ground. Detail is low-contrast and sparse, so props, tufts and characters stay the strongest shapes | — |
| Blocked | Every solid tile has an outlined volume or a front face with an ink lip | — |
| Encounter | Dense tufts rising 8 px above the tile, with a dark base and lit tips, in every biome | `paint/tufts.ts` |
| Colour | The base colour comes from data (legend or region style). Shades are mixed toward white or ink (`lighten`, `darken`, `mix`), never hue-shifted at random | `mix`, `lighten`, `darken` |
| Scale | Painted at 1 px = 1 world px (32 px tiles), shown with nearest-neighbour filtering at whole-number zoom | — |
| Randomness | Seeded only (`Rng`, `hash`), so a tile looks the same on every run | `Rng`, `hash` |

For a character sprite, the parts to match are the ink outline under the fill, the 2 px outline
at 32 px scale, light from the upper left, the volume overlay and the ground shadow.
