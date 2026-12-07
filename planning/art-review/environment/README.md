# Environment art review (track E1)

These shots compare each region before E1 (placeholder flat-colour tiles, from
`content/regions/<region>/shots/`) with the code-drawn environment art. Each region folder holds:

- `<area>-before.png` and `<area>-after.png`: the same in-game view at desktop size (1280 × 720,
  zoom 2, `?scene=slice&quiet=1&area=…`, the player at the area's spawn).
- `all-areas-after.png`: every area of the region at the same view, reduced, for a quick scan.

The interim shots in `interim/` are what the integrator reviewed mid-track. The drawing
conventions are in `CONVENTIONS.md` and the decisions in `planning/decisions/E1.md`.

The player and NPC markers (white square, blue rectangle, yellow dot) are placeholders that
belong to the character track, not to this one.

## Judgment per region

These are honest one-line judgments, made after looking at every area's in-game shot and map.

| Region | Judgment |
|---|---|
| Tidewater | The strongest: stilt town on pilings, boardwalk market stalls, mangrove walls and reed mazes read as one delta. Caves and halls are plain. |
| Terrace | Routes read well: dry-stone terrace ledges, prayer-flag cairns, crags, lacquered hall columns. Towns are sparse (few buildings in the layouts), and the caves are generic. |
| Starwell | Deserts, salt lake and lava fields read clearly, with sandstone stacks, obelisks and star stones. Town streets are wide bare sand, and the caves are generic. |
| Fjord | A cold rocky coast: sea stacks, seracs, kelp beds, pine isles, sod-roofed timber houses. Towns sit on large grey shingle that is monotonous. |
| Canopy | Forest routes and towns read as rainforest with ruins: varied giant trees, vines, sinkholes. Caves, halls and the overhead canopy decks are generic. |
| Sky Shelf | Floating islands with rock undersides, hovering Astra stones and lab machines give it a clear identity. The pale sky reads close to snow at a glance, and the three hollow-core areas look alike. |
| Iron Capital | Stacks, cranes, steam pipes, ore yards and riveted halls read as industrial. The weakest overall: districts are large flat paving and cinder with few buildings in view. |
| First Wilds | Ancient trees, fossil cliffs, hoodoos and banded bedrock read as primordial. Settlements are mostly bare ground and the caves are generic. |
| Hub (campus) | A tidy campus with a hall, plaza, flowerbeds and a fountain. It is plain but coherent with the regions. |

## What holds across regions

- Encounter tiles carry dense tufts in every biome. Solid tiles are outlined volumes or faces with an ink lip.
- Weakest everywhere: caves (one dark rock look per region), battle-hall interiors (one plan,
  recoloured), and districts whose layouts are mostly open ground. More variety there needs content
  (props and layouts in the area files) as well as art.

## Known gaps

- **Area seams (fixed in E1b).** Each area's painter now reads its seam neighbours' edge tiles,
  so ground transitions, cliff joins and tree crowns continue across the line where two outdoor
  areas meet. Before/after shots are in `seams/`:
  - `lianaway`: the savanna-to-forest edge; `lianaway-crop-before-after.png` shows it at full size.
  - `stiltmoor`: the mangrove crowns at the Glasswater Flats seam.
  - `heartwood`: First Wilds trees at the seam to the arena's cliffs; `heartwood-crop-before-after.png`
    shows it at full size.
  Measured over 54 east-side seams of towns and routes, 37 change and 17 do not. The 17 have the
  same plain ground on both sides and nothing overhanging. A tree touching a seam may now pick a
  different variant, because its neighbour mask sees the next area.
  Still not continuous: roofs and canopies on the overhead layer, and the corner tiles diagonal to
  an area.
- Caves look alike within a region, and the battle-hall interiors are one recoloured plan.
- A multi-tile lighthouse block cannot draw as one tower, so Fjord shows a whitewashed block.
- The shared turf and hide roof styles are weak; Fjord and First Wilds avoid them.
- Content, not art: several districts, Iron Capital's most of all, are mostly open ground with
  few buildings in view.
