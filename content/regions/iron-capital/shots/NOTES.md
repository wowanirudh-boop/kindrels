# Iron Capital: shots, layout and hook notes (track R7)

`<area>.png` are in-game shots at desktop size (1280 × 720, `?scene=slice&quiet=1&area=…`).
`<area>-map.png` are whole-area overviews at 12 px per tile, drawn from the ASCII sources with the
legend's placeholder colours: yellow dots are items, blue dots people, white dots signs, orange
dots dig spots, red squares warps and gates, white outlines habitat zones. All colours are
placeholders until environment art follows the creature style (owner gate M2).

The region is the second advanced one (`ADVANCED_REGION_IDS` index 1, so k = 6 on a first visit,
band 250–325). Signature landscape: the geothermal field that powers the forges, so **hot** holds
the most tiles. Twenty-six areas, all compiled by `npm run areas`.

## Areas

| Area                                                                                                                   | Kind, climate     | Size    | Role                                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------- | ----------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cinder-gate`                                                                                                          | town, hot         | 32 × 24 | The region gate since track ENTRY-iron-capital: a friendly village with a healer, a shop, a greeter and townsfolk, and no hall, grass or trainers. The hub arch leads here; the road runs east into the Foundry Ward. |
| `foundry-ward`                                                                                                         | town, hot         | 44 × 30 | The forge district (Cinder Gate on its west edge). Metal hall, the first (north-east), metro stair (south). Seams: north to Smelter Road, east to the Old Quarter, south to the Canal Ward.                           |
| `canal-ward`                                                                                                           | town, coast       | 44 × 30 | Quay and canal basin; the Reed Skiff crate on the quay. Doubles hall, metro stair. The open basin leads out to Tideway Cut.                                                                                           |
| `old-quarter`                                                                                                          | town, plains      | 44 × 30 | Clock tower with the Grapple Line crate at its foot; dark tactical hall; the Citadel door; metro stair.                                                                                                               |
| `citadel-arena`                                                                                                        | venue, hot        | 40 × 30 | The championship venue: stands round a sand floor, entered from the Citadel door.                                                                                                                                     |
| `grainhold`                                                                                                            | town, plains      | 44 × 30 | Farm town; the co-op's Dune Treads crate; fighting hall.                                                                                                                                                              |
| `quarrytown`                                                                                                           | town, arid        | 44 × 30 | Quarry settlement; the foreman's Survey Pick; metal hall; the mine door.                                                                                                                                              |
| `portwatch`                                                                                                            | town, coast       | 44 × 30 | Harbour; the lighthouse's Glow Lantern crate; electric hall; metro stair.                                                                                                                                             |
| `timberfall`                                                                                                           | town, forest      | 44 × 30 | Logging town; poison hall.                                                                                                                                                                                            |
| `smelter-road`                                                                                                         | route, hot        | 44 × 34 | First route north of the Foundry Ward: ash flats, steam vents.                                                                                                                                                        |
| `slagfield`                                                                                                            | route, hot        | 44 × 34 | Second geothermal route under the great smokestacks; runs east to the depots.                                                                                                                                         |
| `depot-row`                                                                                                            | route, cold       | 44 × 34 | The conscription depots; snowbanks; the cliff band to Frostline Pass (climb); the bunker door.                                                                                                                        |
| `frostline-pass`                                                                                                       | route, cold       | 44 × 40 | Northern mountains, frozen tarn (water habitat), the bunker hatch.                                                                                                                                                    |
| `harvest-lane`                                                                                                         | route, plains     | 56 × 30 | Farm road between the Old Quarter and Grainhold; branch road south to the forest.                                                                                                                                     |
| `quarry-track`                                                                                                         | route, arid       | 56 × 30 | Desert road with a deep-sand belt at its west end; the adit stair into the mines.                                                                                                                                     |
| `tideway-cut`                                                                                                          | route, coast      | 56 × 30 | Open water and sandbars between the Canal Ward and Portwatch (all water: needs the skiff).                                                                                                                            |
| `sawmill-trail`                                                                                                        | route, forest     | 56 × 34 | Pine forest below the ravine wall (climb); runs east into Timberfall.                                                                                                                                                 |
| `deep-mines`                                                                                                           | underground, arid | 44 × 30 | Lit antechamber, dark galleries (walk habitat), dig chamber (6 spots), adit stair up to Quarry Track.                                                                                                                 |
| `metro-concourse`                                                                                                      | underground, hot  | 48 × 26 | Four stops (Foundry Ward, Old Quarter, Canal Ward, Portwatch) joined by a dark tunnel; dig chamber (6 spots).                                                                                                         |
| `bunker-complex`                                                                                                       | underground, cold | 40 × 30 | Old depot bunkers: lit entry, dark halls, vault (5 dig spots), hatch up to Frostline Pass.                                                                                                                            |
| `foundry-hall`, `old-quarter-hall`, `canal-hall`, `grainhold-hall`, `quarry-hall`, `portwatch-hall`, `timberfall-hall` | hall              | 18 × 14 | The seven hall interiors, one theme colour each; door and dais only (hall trainers are T24's).                                                                                                                        |

Halls, in story order (the sketch's): metal (Quarry Hall, Quarrytown), electric (Portwatch),
poison (Timberfall), fighting (Grainhold), dark tactical (Old Quarter), doubles (Canal Ward),
fire endurance (Foundry Ward). Which town holds which hall is a working choice.

## Traversal and gating (rule D3)

Every item lies in the region, in the free part of the map; nothing needs another region's item.

| Capability | Item         | Where                                | Opens                                                                                              |
| ---------- | ------------ | ------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `climb`    | Grapple Line | Old Quarter, foot of the clock tower | cliff band into Frostline Pass; ravine wall into Sawmill Trail (and so Timberfall)                 |
| `water`    | Reed Skiff   | Canal Ward quay                      | the basin, Tideway Cut, Portwatch, the tarn                                                        |
| `light`    | Glow Lantern | Portwatch lighthouse                 | dark galleries of the mines, the metro tunnel, the bunker halls                                    |
| `dig`      | Survey Pick  | Quarrytown, foreman's shed           | the dig spots (mines, metro, bunker)                                                               |
| `sand`     | Dune Treads  | Grainhold co-op                      | removes the slowdown on the quarry road's sand belt (a soft gate: the engine only slows deep sand) |

Order of first use: Grapple Line (city), Reed Skiff (city), then Dune Treads, Glow Lantern and
Survey Pick as the player reaches the hinterland towns. The pickups are plain ground items (not
NPC hand-overs), so the game gives them without a script; the NPCs standing by them are
placeholders for the story track.

## Stand-in creatures and the type mix assumed

Every form is a `standin-iron-*` stand-in (`habitats/stand-ins.ts`), with the types a real family
would have, so that the real catalog can replace each one for one. 17 habitats, 82 slots, all 19
types wild, no type above 17% of slots (limit 20%). Early habitats (no item needed: the two hot
routes, Depot Row snowbanks, Harvest Lane meadows) give 14 types in 3 climates.

| Habitat           | Climate | Method            | Types assumed                                             |
| ----------------- | ------- | ----------------- | --------------------------------------------------------- |
| `smelter-ash`     | hot     | walk              | fire, bug, terra, normal, metal                           |
| `slagfield-ash`   | hot     | walk              | fire, metal, terra, air, dark, dragon                     |
| `depot-snowbank`  | cold    | walk              | ice, normal, fighting, psychic, air, light, bug           |
| `frostline-drift` | cold    | walk              | ice, fighting, metal, rock, psychic, ghost, light, dragon |
| `frostline-tarn`  | cold    | water             | water, ice, electric                                      |
| `harvest-meadow`  | plains  | walk              | grass, air, electric, bug, fighting, psychic              |
| `quarry-scrub`    | arid    | walk              | terra, bug, rock, fighting, dark, normal, astra           |
| `canal-basin`     | coast   | water             | water, electric, poison, terra                            |
| `tideway-flats`   | coast   | walk              | grass, bug, electric, air, light, poison, dark            |
| `tideway-channel` | coast   | water             | water, electric, poison, terra, air, fire                 |
| `sawmill-fern`    | forest  | walk              | grass, dark, poison, bug, ghost, fighting, normal         |
| `mines-galleries` | arid    | walk, underground | metal, bug, fighting, rock, psychic, terra                |
| `mines-dig`       | arid    | dig, underground  | terra, bug, rock, astra                                   |
| `metro-tunnel`    | hot     | walk, underground | electric, metal, bug, ghost, dark                         |
| `metro-dig`       | hot     | dig, underground  | bug, metal, electric, dark                                |
| `bunker-halls`    | cold    | walk, underground | ghost, metal, dark, normal, fighting, psychic, poison     |
| `bunker-dig`      | cold    | dig, underground  | rock, fighting, astra                                     |

Share per type over all slots (a dual-type form counts for both): metal 17%, bug 15%, fighting
13%, rock 12%, water 12%, terra 11%, fire 10%, electric 10%, normal 9%, dark 9%, grass 7%,
poison 7%, air 6%, ice 6%, psychic 6%, ghost 5%, light 4%, astra 4%, dragon 2%.

Level placements (per mille of the band; band 250–325 on a first visit): Smelter Road
`[40, 110]`, Harvest Lane `[60, 130]`, Depot Row `[90, 160]`, canal basin `[110, 180]`, Slagfield
`[140, 210]`, Quarry Track `[180, 250]`, metro `[200, 270]`, Tideway Cut `[230, 300]`, Sawmill
Trail `[270, 340]`, mines `[300, 380]`, Frostline Pass and tarn `[340, 420]`, bunker `[380, 460]`.
Night and evening slots: Slagfield, Quarry Track, Sawmill Trail, Tideway sandbars, Frostline
(night). Water habitats: canal basin, Tideway channel, Frostline tarn.

## Story hooks (empty, for the story track)

All are `enterArea` triggers with an empty script in `world/scripts.ts` (`IRON_CAPITAL_HOOKS`);
no dialogue is written.

- Town arrival: `ironcap-arrive-foundry-ward` (also the region gate), `-canal-ward`,
  `-old-quarter`, `-grainhold`, `-quarrytown`, `-portwatch`, `-timberfall`.
- Faction locations from the sketch: `ironcap-conscription-depots` (`depot-row`),
  `ironcap-smokestacks` (`slagfield`), `ironcap-clock-tower` (`old-quarter`).
- The metro: `ironcap-metro-line` (`metro-concourse`). The four stops are plain two-way warps; the
  story track decides when the line counts as restored and fast travel opens.
- The clue site: `ironcap-clue-site` (`bunker-complex`; a working choice).
- The championship venue: `ironcap-championship-venue` (`citadel-arena`).

## Layout choices and weak spots

- **Seams between outdoor areas**, doors and stairs only for halls, the Citadel, the mines, the
  bunker and the metro. One long east–west chain: Foundry Ward, Old Quarter, Harvest Lane,
  Grainhold, Quarry Track, Quarrytown. Branches north (the two hot routes, then Depot Row and the
  cold pass), south (Canal Ward, Tideway Cut, Portwatch) and south-east (Sawmill Trail, Timberfall).
- **The region gate** (regions integration): `foundry-ward#hub-gate` and its gate lead to the
  hub's south-east arch, `campus#iron-capital-arch`, both ways. The slice entry now reads the
  region from the start area, so encounters, traversal items and digs work here in the browser.
- **`hallIds` is empty**, as in the other regions, until the hall track defines the halls; the
  working ids stay in `IRON_CAPITAL_HALLS`.
- **Metro and Citadel are hot** (they sit on the geothermal heat): this keeps hot the largest
  climate by walkable tiles, as the draft's signature rule asks.
- **Sand is a soft gate.** The engine only slows deep sand without the Dune Treads, so the quarry
  road is open on arrival; the treads and the belt are there for when the rule hardens.
- **Dark tiles gate only the interiors** of the mines, the metro tunnel and the bunker; their
  lit entry rooms and stairs are open, so every underground area is reached without the lantern.
