# Terrace Highlands: shots, layout and story hooks (track R2)

`<area>.png` are in-game shots at desktop size (1280 × 720, `?scene=slice&quiet=1&area=…`, which
starts at the area's spawn). `<area>-map.png` are whole-area overviews at 12 px per tile, drawn
from the ASCII sources with the legend's placeholder colours: yellow dots are items, blue dots
people, white dots signs, orange dots dig spots, red squares warps. All colours are placeholders
until the environment art follows the creature style (owner gate M2).

The areas are generated from layout recipes into plain `*.area.ts` files (ASCII layers, legend
characters, typed objects); the files are the source of truth, nothing generated is loaded at run
time. Proof of reach is `tests/sim/world/terrace.test.ts` (unit-level, no browser walks).

## Areas (22)

| Area                                                                                                   | Kind, climate       | Size    | Role                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------ | ------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stepvale`                                                                                             | town, plains        | 44 × 28 | Hub area: region gate on the west edge (to the hub's west arch). Rope-warden's counter with the **Grapple Line**. Stepvale Hall door (north). East road to the barley terraces, south road down the escarpment. |
| `barley-terraces`                                                                                      | route 1, plains     | 56 × 30 | [40, 120]. Three terrace tiers (ledges drop one way; the stair gap in the middle joins them). Habitats `barley-grass`, `barley-lower-meadow`.                                                                   |
| `prayer-flag-ridge`                                                                                    | route 2, plains     | 56 × 32 | [140, 220]. Landmark: the prayer-flag ridge. Cliff bands (Grapple Line) on the north way (cloud forest) and the east way (icefall pass).                                                                        |
| `broken-aqueduct`                                                                                      | route 3, coast      | 40 × 40 | [80, 160]. Landmark: the broken aqueduct. Escarpment stair road from Stepvale down to Saltstair; shingle (walking coast habitat). Open with no item.                                                            |
| `saltstair`                                                                                            | town, coast         | 44 × 28 | Harbour; boat-hand's counter with the **Reed Skiff**; harbour water habitat; Saltstair Hall door.                                                                                                               |
| `cloudwood`                                                                                            | route 4, forest     | 48 × 40 | [200, 280]. Cloud forest, fern beds, hatch into the cellars. Needs the Grapple Line (the ridge's north band).                                                                                                   |
| `mistcloister`                                                                                         | town, forest        | 40 × 30 | Monastery town. Monk's counter with the **Glow Lantern**. Cellar door, Mistcloister Hall door.                                                                                                                  |
| `monastery-cellars`                                                                                    | underground, forest | 40 × 24 | Lit antechamber with the **Survey Pick**; dark corridors; rubble gallery (walk), dig chamber (4 dig spots), inner cellar (clue site), hatch stair to Cloudwood.                                                 |
| `ropehang`                                                                                             | town, plains        | 44 × 26 | Bridge village on the gorge rim; the rope bridge east needs the Grapple Line. Ropehang Hall door.                                                                                                               |
| `cinder-gorge`                                                                                         | route 5, hot        | 48 × 40 | [340, 420]. Geothermal gorge: ember scrub, vents, hot springs. Cinder Hall door.                                                                                                                                |
| `dustwind-plateau`                                                                                     | route 6, arid       | 56 × 36 | [400, 480]. Rain-shadow plateau: scrub, a deep-sand field, mesas. Trader's counter with the **Dune Treads**.                                                                                                    |
| `icefall-pass`                                                                                         | route 7, cold       | 40 × 48 | [280, 360]. Landmark: the frozen waterfall. Snow fields; Icefall Hall door; ice-cave mouth. Needs the Grapple Line (the ridge's east band).                                                                     |
| `ice-caves`                                                                                            | underground, cold   | 48 × 28 | Lit antechamber, dark ice corridors, rubble gallery (walk), a flooded stretch (Reed Skiff), the deep chamber with 4 dig spots, stair to Glacier Lake.                                                           |
| `glacier-lake`                                                                                         | route 8, cold       | 56 × 40 | [460, 540]. A band of open water splits the south shore from the north bank: the Reed Skiff is needed to reach Mirrormere. Ice-cave exit on the south shore.                                                    |
| `mirrormere`                                                                                           | town, cold          | 44 × 30 | Lakeside town below the venue; the venue's great door opens on the north side.                                                                                                                                  |
| `mirrormere-court`                                                                                     | venue, cold         | 30 × 22 | The championship venue (building and door only): arena, stands, the High Council's dais.                                                                                                                        |
| `stepvale-hall`, `mistcloister-hall`, `icefall-hall`, `ropehang-hall`, `cinder-hall`, `saltstair-hall` | hall                | 16 × 14 | Six hall buildings: endurance, fighting/psychic, ice/terra, air, fire, adaptive. Interior and door only (themed floor tiles, pillars, the master's dais). Trainers and masters are T24's.                       |

## Layout choices

- **A tree, not a loop.** Stepvale is the root: east to the terraces and ridge, south to the
  aqueduct and harbour (both open with no item, so the early game has plains and coast habitats),
  and everything else behind a traversal item. Every link is two-way; no one-way warp is used.
- **Item order.** Grapple Line (Stepvale, at the start) → opens the cloud forest, Mistcloister,
  Ropehang, the gorge, the plateau and the icefall pass. Reed Skiff (Saltstair, early, open) →
  the lake crossing and the flooded stretch in the ice caves. Glow Lantern (Mistcloister) → the
  dark cellars and caves. Survey Pick (cellar antechamber, lit) → dig spots. Dune Treads
  (plateau, optional: deep sand only slows, it never blocks). Nothing needs another region's item
  (rule D3); the sim test proves it.
- **Terraces by ledges.** The one-way terrace ledges (`l`) always have a stair gap beside them, so
  a ledge can never trap the player.
- **Seams between outdoor areas**, doors and stairs only for halls, cellars, caves and the
  venue; shops are open counters (an item on the counter tile, the NPC beside it, as in Tidewater).
- **Halls on routes.** Icefall Hall and Cinder Hall stand on their routes (there is no town in
  the pass or the gorge); the other four stand in towns.

## Stand-in type mix per habitat

Every form is a pilot form, marked `stand-in` in `habitats/terrace.ts`; a real catalog replaces
them one for one if it keeps the type, the climate and the rarity. 75 slots in all, all 19 types
wild; the largest shares are water 19%, terra 15%, rock 13%, normal 12% (limit 20%).

| Habitat               | Climate, method          | Slots | Types assumed                                                                       |
| --------------------- | ------------------------ | ----- | ----------------------------------------------------------------------------------- |
| `barley-grass`        | plains, walk             | 5     | grass, bug, normal, terra, rock                                                     |
| `barley-lower-meadow` | plains, walk             | 5     | fighting, metal, rock, electric, normal (night), ghost (evening, night), bug, grass |
| `ridge-flags`         | plains, walk             | 5     | dragon, normal, rock, air, ghost                                                    |
| `aqueduct-shingle`    | coast, walk              | 5     | fire, poison, water, terra, grass, fighting, metal                                  |
| `harbour-water`       | coast, water             | 4     | water, ice, grass, light                                                            |
| `cloudwood-ferns`     | forest, walk             | 5     | bug, grass, ghost (evening, night), psychic                                         |
| `cinder-embers`       | hot, walk                | 5     | fire, poison, rock, electric, terra, fighting, metal                                |
| `dustwind-scrub`      | arid, walk               | 5     | terra, normal, rock, electric                                                       |
| `dustwind-dunes`      | arid, walk (deep sand)   | 5     | terra, rock, electric, dark (evening, night), astra                                 |
| `icefall-snow`        | cold, walk               | 5     | water, ice, fighting, metal, dragon, psychic                                        |
| `lake-shore`          | cold, walk               | 5     | fighting, metal, water, ice, normal, ghost (night)                                  |
| `glacier-water`       | cold, water              | 4     | water, ice, light                                                                   |
| `cellar-galleries`    | forest, underground walk | 5     | normal, ghost, bug, psychic, dark                                                   |
| `cellar-dig`          | forest, underground dig  | 3     | terra, rock, electric, astra                                                        |
| `ice-caves-galleries` | cold, underground walk   | 5     | water, ice, dark, psychic, fighting, metal, ghost                                   |
| `ice-caves-dig`       | cold, underground dig    | 4     | terra, rock, electric, fighting, metal                                              |

Before the first hall (areas open with no item: the terraces, the ridge's lower half, the
aqueduct): 8 or more types in plains and coast, counting walking habitats only (tested).
Underground habitats are 17 of 75 slots (23%, rule: at least 10%).

## Story hooks (named, empty; no dialogue)

All in `world/scripts.ts` as `TERRACE_HOOKS`, each with `script: []`:

| Hook id                                                                                  | Trigger                              | Where                                                                 |
| ---------------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------- |
| `terrace-arrive-stepvale` / `-mistcloister` / `-ropehang` / `-saltstair` / `-mirrormere` | `enterArea`                          | the five towns (town arrival)                                         |
| `terrace-site-elder-grove`                                                               | `interact` `elder-grove`             | Mistcloister, the elder's grove (the story bible's Elder)             |
| `terrace-site-extraction`                                                                | `interact` `extraction-site`         | ice caves, the deep chamber (the extraction rig's site)               |
| `terrace-site-ropehang-bridge`                                                           | `interact` `bridge-sign`             | Ropehang, the bridge (the evacuation)                                 |
| `terrace-clue-site`                                                                      | `interact` `clue-site`               | monastery cellars, the inner cellar (the clue: the Elder's resonance) |
| `terrace-venue-enter`, `terrace-venue-dais`                                              | `enterArea`, `interact` `venue-dais` | the championship venue                                                |

The sketch in §9 names no faction locations; the three sites follow `planning/story.md`
("The Patient One"). T12b can re-point or rename them.
