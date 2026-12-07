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

## E1c: interiors, diagonals and overhead seams

- **Caves** take their look from their climate and their region (`content/art/environment/interiors.ts`).
  Wall tops and faces are textured, and the floors carry flat details. Shots of one cave per region,
  before and after, are in `interiors/` (`<region>-<area>-before.png`, `-after.png`), with every pair
  on one sheet in `interiors/all-caves-before-after.png`.
  - Ice caves have frost, cracks and icicles.
  - Lava tubes have glowing veins.
  - Tombs and catacombs are masonry.
  - Root caves have roots, moss and glowing fungi.
  - Sea caves have wet rock, barnacles and puddles.
  - Mines have timber props and ore.
  - Region flavours: Sky Shelf astra veins, First Wilds fossils, Starwell crystals.
- **Halls** take the region's materials for floor and walls, and the hall type's colour and motif.
  The type is read from the halls' declared identities, and a test keeps the table in step.
  - Floors: woven matting (Tidewater), lacquered boards (Terrace), mosaic (Starwell), timber (Fjord),
    carved slabs (Canopy), lattice panels (Sky Shelf), riveted plates (Iron Capital), packed earth
    (First Wilds).
  - Walls: reed, paper screens, sandstone, timber, carved stone, glass, brick, bone.
  - The type colour and motif appear as wall banners, cap trims, floor inlays and the dais emblem.
  - One hall per region, before and after: `interiors/`, and `interiors/all-halls-before-after.png`.
- **Diagonals.** A lower tile with the same higher ground on two perpendicular sides and the corner
  between draws one wavy diagonal instead of two square bands. That covers coastlines (with foam
  along the diagonal), path edges and snowfields. Cliff and cave-wall blocks round their outer
  corners. Example: `seams/glacier-steps-diagonal-before.png` and `-after.png`.
- **Overhead seams.** Roofs and canopies on the overhead layer join across area seams.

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
  Still not continuous: the tiles diagonal to an area's corner (no seam covers them).
- Halls whose plan uses its own themed floor (ember tiles, foundry lanes, stone-circle paving)
  keep that floor; only their walls, trims and dais change. Copper Mine, a plains-climate mine, is
  the plainest cave.
- Diagonals are drawn for ground meeting ground and land meeting water. Cliff masses get rounded
  corners, not true diagonal faces; a true diagonal face would draw rock over a walkable half tile.
- A multi-tile lighthouse block cannot draw as one tower, so Fjord shows a whitewashed block.
- The shared turf and hide roof styles are weak; Fjord and First Wilds avoid them.
- Content, not art: several districts, Iron Capital's most of all, are mostly open ground with
  few buildings in view.
