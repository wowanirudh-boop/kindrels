# Tidewater slice: shots and layout notes (track T21)

`<area>.png` are in-game shots at desktop size (1280 × 720, zoom 2, `?scene=slice&quiet=1&area=…`).
`<area>-map.png` are whole-area overviews at 12 px per tile, drawn from the ASCII sources with
the legend's placeholder colours: yellow dots are items, blue dots people, white dots signs,
orange dots dig spots, red squares warps and gates. All colours are placeholders until the
environment art follows the creature style (owner gate M2).

| Area                 | Kind, climate      | Size    | Role                                                                                                                                                                                                                                 |
| -------------------- | ------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `campus` (hub)       | town, plains       | 36 × 22 | Travel desk at the plaza's north edge (clerk at 21, 7); east gate into Tidewater, closed until the desk books an expedition.                                                                                                         |
| `stiltmoor`          | town, coast        | 44 × 30 | Region gate on the west end of the main boardwalk; the boatwright's counter with the Reed Skiff just south of it; the boardwalk runs east into the flats. The north quarter (hall, catacomb stair) is across water.                  |
| `glasswater-flats`   | route, coast       | 60 × 28 | First route, `relLevel` [40, 120]. Three saltgrass patches (walk habitat); the lagoon and the tidal channel (water habitat, the coast's required one). The channel mouth in the north edge is the only way on.                       |
| `rootwater-mangrove` | route, forest      | 48 × 36 | Second route, [100, 180]. Enters from the channel in the south; a mud path north through two reed beds (walk habitat, a nocturnal slot) to the rock outcrop. The Glow Lantern lies on the path before the catacomb door.             |
| `drowned-catacombs`  | underground, coast | 40 × 24 | Lit antechamber (Survey Pick, sign), then DARK corridors: the rubble gallery (walk habitat), a flooded stretch, the dig chamber with four dig spots (dig habitat), and the east stair up into Stiltmoor's north quarter. [150, 240]. |
| `stiltmoor-hall`     | hall               | 16 × 14 | The water/grass hall: pools, moss mats and the master's dais. Interior and door only; trainers are T24's.                                                                                                                            |

Layout choices:

- **One loop, items in order.** Stiltmoor → flats → mangrove → catacombs → back up into
  Stiltmoor by the hall. The Reed Skiff opens the channel into the mangrove, the Glow Lantern
  (found before the catacomb door) opens the dark galleries; nothing needs an item from
  another region (rule D3). Without the skiff only the town's boardwalk and the flats are open.
- **The hall closes the loop.** It stands on Stiltmoor's north quarter, reached through the
  catacombs or by paddling across, so the R-pilot walk ends at its door.
- **Seams, not doors, between outdoor areas**, so the town and both routes read as one place;
  doors and stairs only for the catacombs and the hall.
- **Habitat zones are rectangles over the patches**, ordered so no zone shadows another.
- **Interiors are not separate areas** for the boatwright and the travel desk (open counters),
  to keep the slice small; houses are solid blocks with roofs on the overhead layer.

The slice's notes above describe the six areas of track T21. Track R1 completed the region (24
areas); see `../NOTES.md` for the whole region, and `<area>.png` / `<area>-map.png` here for each.
