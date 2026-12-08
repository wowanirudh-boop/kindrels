# Sky Shelf: layout and content notes (track R6)

The first advanced region (entered with five regions complete: band 195–265). Islands floating
on Astra stone, linked by fixed gondolas and wind lifts. Source: `planning/world-regions.md` §9.
`shots/<area>.png` are in-game shots at desktop size (1280 × 720, zoom 2,
`?scene=slice&quiet=1&area=<id>`, standing on the spawn tile). `shots/<area>-map.png` are
whole-area overviews at 12 px per tile, drawn from the ASCII sources with the legend's placeholder
colours: yellow = item, blue = person, white = sign, orange = dig spot, red = warp or gate. All
colours are placeholders until environment art follows the creature style (owner gate M2).

## Areas (22)

| Area                                                                                 | Kind, climate                   | Size         | Role                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------ | ------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tethergreen`                                                                        | town, plains                    | 32 × 30      | Gate village (track ENTRY-sky-shelf): the hub arch `sky-shelf-arch` lands here. No hall, no wild ground. Healer, shop, seven villagers; the region intro plays here once. East seam into Anchorrest. The hub area for the validators. |
| `anchorrest`                                                                         | town, plains                    | 44 × 30      | The Wardens' town. West seam from Tethergreen. Starstone Hall (astra). Healer and shop stalls. East path into Meadow Steps.                                                                                                           |
| `meadow-steps`                                                                       | route, plains                   | 56 × 30      | Route 1, [0, 120]. Two meadow patches. Meadow gondola east, Kiln wind lift south.                                                                                                                                                     |
| `driftmere`                                                                          | town, forest                    | 44 × 30      | Gondola platform west, Updraft Hall (air), the rigger (Grapple Line). East path into Orchard Rise.                                                                                                                                    |
| `orchard-rise`                                                                       | route, forest                   | 56 × 32      | Route 2, [80, 200]. A grove and a deep wood (nocturnal slots). Orchard gondola east; the Frostcap wind lift north, behind a climb wall.                                                                                               |
| `kiln-atoll`                                                                         | route, hot                      | 56 × 30      | Route 3, [140, 260]. Basalt and steam vents. Survey Pick on the west island; a climb-wall isthmus to the east islet and the hollow core's mouth.                                                                                      |
| `lee-scrub`                                                                          | route, arid                     | 56 × 30      | Route 4, [160, 280]. Rain-shadow scrub and dunes. Dune Treads from the sand-walker. Dead end.                                                                                                                                         |
| `frostcap-reach`                                                                     | route, cold                     | 56 × 32      | Route 5, [300, 440]. High snowfield and starfall ice field (a zone overriding the cold weather table). Frostcap lift in the south, ice road east into Lattice, stair at the north rim down the Gravity Falls.                         |
| `lattice`                                                                            | town, cold                      | 40 × 30      | Mindforge Hall (psychic and metal), the Lattice Works door, the engineer (Glow Lantern).                                                                                                                                              |
| `gravity-falls`                                                                      | route, coast                    | 40 × 36      | Route 6 (the gravity waterfall landmark), [420, 540]. A water column that falls upward into a pool (the coast's water habitat) and a spray bank. Clue stone. South edge runs into Undershore.                                         |
| `undershore`                                                                         | town, coast                     | 44 × 30      | Twinstep Hall (combo), the dockmaster (Reed Skiff), the door up to the hollow core's roots, a shingle beach and the sea. The wind lift to the Shattered Isle stands on an islet across the water.                                     |
| `shattered-isle`                                                                     | route, cold                     | 56 × 32      | Route 7 (the shattered island landmark), [680, 820]. Five fragments joined by ice roads. Wyrmrest Hall (dragon). The Halo Spire wind lift.                                                                                            |
| `halo-spire`                                                                         | venue, cold                     | 40 × 30      | The championship venue: a plaza under the spire. The wind lift arrives from the Shattered Isle.                                                                                                                                       |
| `starstone-hall`, `updraft-hall`, `mindforge-hall`, `twinstep-hall`, `wyrmrest-hall` | hall                            | 16 × 14      | The five hall buildings (astra, air, psychic and metal, combo, dragon): interior and door only, a dais for the master. Hall definitions and trainers are T24's.                                                                       |
| `lattice-works`                                                                      | interior                        | 30 × 24      | A forced-evolution laboratory (story dungeon): shell, door and hooks only.                                                                                                                                                            |
| `hollow-core-upper`, `hollow-core-heart`, `hollow-core-root`                         | underground, hot / cold / coast | 40 × 28 each | The stone's hollow core: lit antechamber, DARK galleries, a rubble gallery (walking habitat), a dig chamber (four dig spots each; dig habitat). Upper opens from Kiln Atoll; the root opens to Undershore.                            |

## Town life (track TOWNLIFE-sky-shelf)

Each town has its own plan and landmark; the overview maps in `shots/<town>-map.png` were redrawn
(12 px per tile, legend colours; red = mending house, blue = store, red outline = door or warp).

| Town          | Plan                                                  | Landmark                                           | Extra building (enterable) | Quest                                           |
| ------------- | ----------------------------------------------------- | -------------------------------------------------- | -------------------------- | ----------------------------------------------- |
| `tethergreen` | Ring village round a green                            | The First Tether (standing stone), the kite field  | Kite loft                  | Lio's kite (catch)                              |
| `anchorrest`  | Garrison street with a terrace and a grand stair      | The sink posts, the drill yard                     | Wardens' watch-house       | The sink posts (find a person)                  |
| `driftmere`   | One winding lane through apple rows                   | The mist pond and its updraft spout                | Cider press                | The pickers' word (battle)                      |
| `lattice`     | Street grid, brick blocks                             | The Works' yard: crane, ore heaps, smokestacks     | Haulers' bunkhouse         | Too big, too quiet (story step, then fetch)     |
| `undershore`  | Waterfront in three bands: ledge, sea wall, boardwalk | Engine house over the root door, piers, lighthouse | Net loft                   | Down the root door (find a person, underground) |
| `halo-spire`  | Radial: avenue and colonnade plaza                    | The spire, the academy's observatory domes         | Academy lecture hall       | The slow way (battle)                           |

Every mending house and store is hand-drawn (`world/interiors.ts`, one area file each): its own
size, tint, décor and a local sign; the counter always runs across the room facing the door. Every
route has a person who shows the plot there (`world/townlife.ts`, `ROUTE_BEATS`).

## Progression and rule D3

Everything is reachable with items found in the region (`checkReachability`, and the sim test from
the university hub's north gate).

- **Open from the start:** Anchorrest, Meadow Steps, Driftmere, Orchard Rise, Lee Scrub, Kiln
  Atoll's west island, Starstone Hall, Updraft Hall. Gondolas and lifts are warps, never items.
- **Grapple Line** (`climb`, the rigger in Driftmere): the Orchard Rise wall (to Frostcap Reach,
  Lattice, the falls, Undershore, Mindforge Hall, Twinstep Hall, the Lattice Works) and the Kiln
  Atoll wall (to the hollow core's mouth).
- **Glow Lantern** (`light`, the engineer in Lattice): every hollow-core gallery and dig chamber.
- **Reed Skiff** (`water`, the dockmaster in Undershore): the lift islet, hence the Shattered Isle,
  Wyrmrest Hall and Halo Spire; also the water habitats.
- **Survey Pick** (`dig`, Kiln Atoll) and **Dune Treads** (`sand`, Lee Scrub): the dig spots and
  deep sand. Neither closes anything (the step rule never blocks on sand).
- **Gondolas and wind lifts:** `SKY_SHELF_TRANSPORT` (six lines: two gondolas, four wind lifts).
  Each stop stands on a warp, and each pair of warps links both ways, so the validators and a
  plain walk treat a ride as a link. The ride animation and the destination menu come from the line
  data once the world systems are given it (not wired here).

## Stand-in creatures

STAND-INS: every slot is a pilot family (the only families that exist), marked in
`habitats/sky-shelf.ts` and in `STAND_IN_PROVENANCE`. The real catalog replaces them one for one:
a real slot must have the same type (or types), the same rarity and, for night and starfall slots, the
same period or weather. 85 slots in 21 habitats; all 19 types are wild; no type is on more than 18% of
slots (normal and water, 15 each); the four climates open from the start (plains, forest, hot, arid)
satisfy the early-types rule (`validateRegion` runs with no skipped code).

| Habitat (climate, method)                        | Types assumed (× = slots)                               |
| ------------------------------------------------ | ------------------------------------------------------- |
| `meadow-tallgrass` (plains, walk)                | normal×3, bug, grass, rock                              |
| `meadow-blooms` (plains, walk)                   | grass×2, bug×2, dragon, fighting, metal                 |
| `orchard-groves` (forest, walk)                  | bug, grass×2, normal, psychic, water                    |
| `orchard-deepwood` (forest, walk; night)         | bug×2, ghost, dark, grass                               |
| `kiln-basalt` (hot, walk)                        | fire, poison, terra, rock, electric, fighting, metal    |
| `kiln-steamvents` (hot, walk)                    | fire×2, poison×2, rock, electric, normal                |
| `lee-scrub` (arid, walk)                         | terra×2, normal, dragon                                 |
| `lee-dunes` (arid, walk; evening and night)      | terra×2, fighting, metal, ghost, astra                  |
| `frost-snowfield` (cold, walk)                   | water, ice, normal×2, fighting, metal, rock             |
| `frost-icefield` (cold, walk; starfall)          | water×2, ice, psychic, normal, light                    |
| `shard-fields` (cold, walk)                      | rock, electric, fighting, metal, dragon×2, ghost, air×2 |
| `falls-spraybank` (coast, walk)                  | water×2, grass×2, normal                                |
| `falls-pool` (coast, water)                      | water×3, ice, light                                     |
| `undershore-shingle` (coast, walk)               | water, normal×2, bug, rock                              |
| `undershore-sea` (coast, water)                  | water×4, ice×2, grass, dragon, air                      |
| `core-upper-galleries` (hot, underground, walk)  | normal, ghost, fire, poison, dark                       |
| `core-upper-dig` (hot, underground, dig)         | terra×2, rock, electric                                 |
| `core-heart-galleries` (cold, underground, walk) | normal, dark, psychic, terra, astra                     |
| `core-heart-dig` (cold, underground, dig)        | terra, rock×2, electric×2                               |
| `core-root-galleries` (coast, underground, walk) | normal, ghost×2, water, air                             |
| `core-root-dig` (coast, underground, dig)        | terra×2, rock, electric                                 |

Underground habitats hold 6 of 21 habitats (§3.7 asks for at least 10% of wild forms). Evolved forms
are all `rare`. Dig and water slots exist; night slots are in `orchard-deepwood` and `lee-dunes`.

## Script hooks (named, empty; no dialogue)

`world/scripts.ts` lists them with the shape of the engine's `TriggerDef`; nothing runs them yet.
Town arrival: `arrive-anchorrest`, `arrive-driftmere`, `arrive-lattice`, `arrive-undershore`,
`arrive-halo-spire`. Faction location (the Ascendancy laboratory): `lab-entry` (enter the Lattice
Works), `lab-core` (the core NPC on the dais). Clue site: `clue-site` (the `clue-stone` marker in
Gravity Falls). Championship venue: `championship-venue` (the `venue-gate` NPC in Halo Spire).
The silent `arrival-warden` NPCs in each town are placeholders for the arrival speakers.

## Layout choices

- **Void is solid.** Islands are separated by `^` (solid sky); only seams, doors, gondolas and lifts
  cross it. Seams are used where islands touch (town to its route), warps for gondolas, lifts and
  doors.
- **Two walls, two lifts.** The two `climb` walls (Orchard Rise, Kiln Atoll) are the only
  Grapple-Line gates; the Undershore islet is the only skiff gate. Nothing needs an item from
  another region.
- **Habitat zones are rectangles over the wild patches**, listed so no zone shadows another.
- **Interiors are not separate areas** for houses: houses are solid blocks. Only halls and the
  laboratory have interiors.
