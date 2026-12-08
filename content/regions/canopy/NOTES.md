# Canopy Ruins: region world notes (track R5)

Source: `planning/world-regions.md` §3 and §9, `planning/tracks/R5.md`. All colours are placeholders
(flat legend colours) until environment art follows the creature style (owner gate M2). Shots are
in `shots/`: `<area>.png` is an in-game shot at desktop size (1280 × 720, `?scene=slice&quiet=1&area=…`),
`<area>-map.png` is a whole-area overview at 12 px per tile (yellow dots items, blue people, white
signs, orange dig spots, red squares warps and gates).

## Areas (23)

| Area                                 | Kind, climate       | Size         | Role                                                                                                                                                                                                                                              |
| ------------------------------------ | ------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mossgate`                           | town, forest        | 34 × 24      | Gate village from the hub (track ENTRY-canopy): no hall, no wild grass. Gate ranger (intro), mending house by the arch (red roof), store (blue roof) by the moss pond. A lane rings the pond; the trail runs east to Rootfall.                    |
| `rootfall`                           | town, forest        | 44 × 30      | First hall town, west end of the main street joins Mossgate. Ranger's rack: Grapple Line. Bug/grass hall door at the north end.                                                                                                                   |
| `fernroot-trail`                     | route, forest       | 56 × 26      | First route, [40, 100]. Three fern-undergrowth patches.                                                                                                                                                                                           |
| `broadgrass-savanna`                 | route, plains       | 60 × 28      | [60, 120]. Three tall-grass patches.                                                                                                                                                                                                              |
| `lianaway`                           | route, forest       | 56 × 32      | [100, 170]. Step-pyramid landmark with the ruin dragon hall door; two ruin thickets, two groves.                                                                                                                                                  |
| `highbough`                          | town, forest        | 44 × 34      | Canopy town, elevations 0–3. Ground trail and shops; vine-ladder column (x = 22) up to a lower walkway (elevation 2: lookout, warden lodge) and the canopy plaza (elevation 3: electric hall). East deck at elevation 3 leads on.                 |
| `aqueduct-run`                       | route, forest       | 60 × 28      | Vine-choked aqueduct landmark, [170, 240]. Elevated deck in from Highbough, stairs down to a stone walkway, east to Reefmouth. River below (water habitat, skiff) with a south bank.                                                              |
| `reefmouth`                          | town, coast         | 44 × 28      | Harbour at the river mouth. Boatwright's rack: Reed Skiff. Stealth/status hall. West street to the aqueduct, east to the reef, north road to the scrub.                                                                                           |
| `reef-shallows`                      | route, coast        | 54 × 30      | [240, 310]. Beach shore-scrub patches (walk) and the shallows (water habitat, the coast's required one). The islet's cave mouth leads to the river caves.                                                                                         |
| `scrubreach`                         | route, arid         | 56 × 28      | [330, 400]. Thorn patches, deep-sand belts. Nomad's rack: Dune Treads.                                                                                                                                                                            |
| `sinkward`                           | town, plains        | 40 × 28      | On the lip of the great sinkhole (landmark). Lamplighter's rack: Glow Lantern. Terra hall door.                                                                                                                                                   |
| `frostcap-ascent`                    | route, cold         | 44 × 36      | [440, 540]. Lower snowfield, icefall gorge crossed by rope slopes (climb), summit plateau, pass east.                                                                                                                                             |
| `caldera-rim`                        | route, hot          | 52 × 30      | [540, 600]. Ash fields between lava pools; terrain control hall; the tube mouth, the only way on to Sunspire.                                                                                                                                     |
| `sunspire`                           | venue, hot          | 44 × 30      | The championship venue: arena court, plaza, vent stair from the tubes.                                                                                                                                                                            |
| `great-sinkhole`                     | underground, forest | 44 × 30      | Lit antechamber (Survey Pick), dark rubble gallery, dig chamber (4 spots), loom chamber (clue site), passage to the river caves. [380, 450].                                                                                                      |
| `river-caves`                        | underground, coast  | 48 × 26      | Lit mouth chamber with a pool (water habitat), dark gallery, passage to the sinkhole. [290, 360].                                                                                                                                                 |
| `lava-tubes`                         | underground, hot    | 44 × 26      | Lit mouth chamber, dark rubble gallery, dig chamber (4 spots), vent stair up into Sunspire. [560, 640].                                                                                                                                           |
| `rootfall-hall` … `caldera-hall` (6) | hall                | 16 × 14 each | Interiors and doors only: bug/grass (Rootfall), ruin dragon (Pyramid, in Lianaway), electric (Highbough), stealth/status (Reefmouth), terra (Sinkward), terrain control (Caldera Rim). The dais at the north end is where each master will stand. |

Counts: 6 towns (Sunspire is kind `venue`), 8 routes, 3 underground areas, 6 halls. Forest is the
signature climate and has the most tiles. All six climates have an area (hot: caldera, Sunspire, tubes;
cold: Frostcap; plains: savanna, Sinkward; arid: Scrubreach; coast: Reefmouth, reef, river caves).

## Route and gating

```
hub ─ Mossgate ─ Rootfall ─ Fernroot ─ Savanna ─ Lianaway ─ Highbough ═(deck, climb)═ Aqueduct ─ Reefmouth ─ Reef Shallows ⇢ river caves (skiff)
                                                                                         │
                                                                                    Scrubreach ─ Sinkward ─ Frostcap (rope slopes) ─ Caldera Rim ⇢ lava tubes (lantern) ─ Sunspire
                                                                                                    └ great sinkhole (lantern) ⇢ river caves
```

- Before any item: Mossgate, Rootfall, Fernroot, the savanna, Lianaway, Highbough's ground level and the
  Rootfall and Pyramid hall buildings (forest and plains habitats: the early set for diversity rule 3).
- **Climb** (Grapple Line, Rootfall): Highbough's canopy and east deck (the only way to the aqueduct),
  and the rope slopes on Frostcap.
- **Water** (Reed Skiff, Reefmouth): the river and the reef shallows (water habitats), the islet and the
  river-cave mouth, the aqueduct's south bank.
- **Sand** (Dune Treads, Scrubreach): deep sand only slows (the step rule), so nothing is gated by it.
- **Light** (Glow Lantern, Sinkward): the great sinkhole's galleries, the river-cave gallery and the lava tubes (and with them Sunspire).
- **Dig** (Survey Pick, great sinkhole antechamber): the dig spots in the sinkhole and the tubes.
- Everything is local (rule D3). The sim test proves it from the hub gate.

## Stand-in creatures and the type mix assumed per habitat

Every slot is one of the 12 pilot families (`habitats/stand-ins.ts`, marked `// stand-in`). A real
catalog can replace each slot one for one by type. Types per slot (a dual type counts for both):

| Habitat (climate, method)                     | Types assumed (common → rare)                                             |
| --------------------------------------------- | ------------------------------------------------------------------------- |
| fernroot-undergrowth (forest, walk)           | bug, grass, normal, ghost (night); rare bug/grass                         |
| savanna-grass (plains, walk)                  | normal, terra, rock/electric, dragon (wind); rare normal/rock             |
| lianaway-ruins (forest, walk)                 | fighting/metal, ghost (night), dragon, normal; rare fighting/metal        |
| lianaway-grove (forest, walk)                 | grass, bug, normal (rain/fog); rare psychic, bug/grass                    |
| aqueduct-undergrowth (forest, walk)           | grass/water, normal, ghost (night); rare dragon/air, ghost/air            |
| aqueduct-channel (forest, water)              | water, water/ice, grass/water; rare water/light                           |
| reef-strand (coast, walk)                     | fighting/metal, normal, grass; rare dark                                  |
| reef-water (coast, water)                     | water, water/ice, grass/water; rare water/light                           |
| river-caves-pool (coast, underground water)   | water, water/ice; rare water/light                                        |
| river-caves-gallery (coast, underground walk) | normal, fire/poison, ghost; rare dark                                     |
| sinkhole-galleries (forest, underground walk) | bug, ghost, rock/electric; rare psychic, bug/grass                        |
| sinkhole-dig (forest, underground dig)        | terra, bug; rare terra, terra/astra                                       |
| scrubreach-thorns (arid, walk)                | terra, rock/electric, fire/poison; uncommon normal/rock; rare terra/astra |
| frostcap-snowfield (cold, walk)               | water/ice, normal, fighting/metal; rare dark                              |
| frostcap-summit (cold, walk)                  | water/ice, dragon, ghost; rare water/ice, psychic                         |
| caldera-ash (hot, walk)                       | fire/poison, rock/electric, terra; rare fire/poison, rock/electric        |
| lava-tubes-gallery (hot, underground walk)    | fire/poison, fighting/metal, ghost; rare fighting/metal                   |
| lava-tubes-dig (hot, underground dig)         | terra, rock/electric; rare terra, terra/astra                             |

Result with these stand-ins: 80 slots, all 19 types wild, no type above 18.8% of slots (water is the top
type), 30% of slots underground (24 of 80), and 11 types in two climates (forest and plains) catchable before any item (8 are needed).
No code is skipped in `validateRegion`.

## Story hooks (empty; `world/scripts.ts`)

Named hooks with `script: []`, no dialogue. Town arrival: `canopy-arrive-rootfall`, `-highbough`,
`-reefmouth`, `-sinkward`, `-sunspire`. Places (names are proposals until the story bible fixes them):
`canopy-faction-warden-lodge` (Highbough lower walkway), `canopy-faction-survey-camp` (aqueduct; the
global-faction foreshadowing), `canopy-clue-loom` (loom chamber in the great sinkhole),
`canopy-venue-gatekeeper` (Sunspire arena court). Four gift NPCs (`CANOPY_TRIGGERS`) have one
functional line each, as in the Tidewater slice.

## Not done here

- Hall definitions, trainers and masters (`hallIds` is empty), house interiors, shops, the story, the
  real creature catalog, environment art, music and the venue's arena interior.
- The travel desk lists only Tidewater (`content/hub/world/scripts.ts` is the hub's); the slice enters
  Canopy by `&area=<id>`, which books the expedition.
- Weather and climate zone overrides (each area uses its climate's defaults).

## Towns and people (track ENTRY-canopy)

Every town (Mossgate, Rootfall, Highbough, Reefmouth, Sinkward, and Sunspire the venue) has a healer
(`<town>-healer`, heals and sets the respawn), a shop clerk at a counter (`<town>-shop-clerk`) and at
least six townsfolk; every route has one traveller with tips. The lines are `CANOPY_TOWNSFOLK` in
`world/scripts.ts`; people who are story hooks (the lodge keeper, the venue gatekeeper) speak through
`CANOPY_STORY_FOLK` whenever their scene cannot play. The region intro (title card, the gate ranger
walking up, the arrival as the greeting) plays on the first entry to Mossgate (`story/world.ts`).
Shots: `planning/regions/canopy/entry-2026-12-08*.png`.

## Town life (track TOWNLIFE-canopy)

Every town map is hand-drawn around one idea (Mossgate: a ring round the moss pond; Rootfall: a
street over the Great Root; Highbough: a plank market under the canopy tiers; Reefmouth: the
quay and its piers; Sinkward: a crescent round the sinkhole; Sunspire: terraces round the
sun-dial). Every mending house and store has its own room (`world/rooms.ts`), and five more
rooms can be entered (`CANOPY_HOME_AREAS`). Each town has a side quest started by a local
(`world/quests.ts`) and each route a story beat. Details: `planning/townlife-canopy/STATUS.md`.
