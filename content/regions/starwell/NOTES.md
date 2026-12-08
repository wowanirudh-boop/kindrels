# Starwell Desert: layout, stand-ins and hooks (track R3)

Source: `planning/world-regions.md` §9 (the Starwell sketch). All names are working names; none is a franchise term.
`shots/<area>.png` are in-game shots at desktop size (1280 × 720, zoom 2, `?scene=slice&quiet=1&area=…`), so each shows a
screen's worth plus the neighbour across any seam. `shots/<area>-map.png` are whole-area overviews at 12 px per tile drawn
from the ASCII sources with the legend's placeholder colours: yellow dots are items, blue dots people, white dots signs, orange
dots dig spots, red squares warps and gates, magenta outlines habitat zones. All colours are placeholders until the
environment art follows the creature style (owner gate M2).

## Areas (24)

| Area                | Kind, climate     | Size    | Role                                                                                                                                                                                   |
| ------------------- | ----------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `wayspring`         | town, arid        | 32 × 28 | Region gate (west) and the intro (track ENTRY-starwell): mending house by the arch, store, gate warden; no hall, no grass.                                                             |
| `oasis-rest`        | town, arid        | 40 × 28 | Road west to Wayspring, Dune Treads at the trader, Nightwatch Hall door; roads north, east and south.                                                                                  |
| `glass-dunes`       | route, arid       | 56 × 28 | First route, levels 3–6 on a first visit. Scrub, deep sand, an oasis pool with the moored Reed Skiff, sun-clock pillars, the tomb door.                                                |
| `canyonmouth`       | town, arid        | 40 × 28 | Grapple Line at the guide, Canyonmouth Hall (rock and terra).                                                                                                                          |
| `slot-canyon`       | route, arid       | 48 × 28 | Two-tile climb wall splits floor and rim; the rim forks to the range (north) and the lava fields (east).                                                                               |
| `salt-lake-shore`   | route, arid       | 40 × 30 | Salt crust, the brine lake and its island (skiff), a caravan camp, a stair into the sun tombs.                                                                                         |
| `steppe-road`       | route, plains     | 40 × 30 | Tall grass, a flower meadow, a second ring of sun-clock pillars.                                                                                                                       |
| `grassreach`        | town, plains      | 40 × 28 | Glow Lantern at the lamplighter, Grassreach Hall (precision).                                                                                                                          |
| `gallery-forest`    | route, forest     | 48 × 30 | A river splits it; the west bank is open on foot, the crossing needs the Reed Skiff.                                                                                                   |
| `fog-coast`         | route, coast      | 52 × 28 | Two dune-grass patches and the shallows (the coast's water habitat).                                                                                                                   |
| `fogwharf`          | town, coast       | 40 × 28 | Dead end of the coast road; Fogwharf Hall (coastal water).                                                                                                                             |
| `ember-fields`      | route, hot        | 48 × 28 | Cinder and ash patches, lava runs, the prospectors' camp, the fallen star-gate, Ember Hall (fire), two crater doors.                                                                   |
| `observatory-range` | route, cold       | 48 × 34 | Snowdrifts and a ridge; the starfall vault door; Starwell to the north.                                                                                                                |
| `starwell`          | town, cold        | 48 × 30 | The observatory dome, Starwell Hall (astra and light), the arena door.                                                                                                                 |
| `observatory-arena` | venue, cold       | 28 × 20 | The championship venue. Interior and door only.                                                                                                                                        |
| `sun-tombs`         | underground, arid | 36 × 26 | Lit antechamber with the Survey Pick, dark galleries, a dig chamber (5 spots), the guardian's chamber and a stair up to the salt lake.                                                 |
| `crater-core`       | underground, hot  | 40 × 26 | Dark lava tubes, a dig chamber (5 spots), two doors to the lava fields.                                                                                                                |
| `starfall-vault`    | underground, cold | 32 × 24 | Dark chambers and the archive with the star chart case and 3 dig spots.                                                                                                                |
| six hall interiors  | hall              | 16 × 14 | `canyonmouth-hall`, `ember-hall`, `starwell-hall`, `grassreach-hall`, `fogwharf-hall`, `nightwatch-hall`: interior and door only, each with a theme palette and a dais for the master. |

Climates: arid is the signature (six areas, the most tiles). Every other climate has at least one area and habitat; the coast has a water habitat.

## Walking order and items (rule D3, no riding)

Five traversal items, all local; reachability is proved by `tests/sim/world/starwell.test.ts`.

| Item (capability)      | Where                                 | Opens                                                                                                 |
| ---------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Dune Treads (`sand`)   | trader's crate, Oasis Rest            | deep sand in Glass Dunes (a slowdown only)                                                            |
| Reed Skiff (`water`)   | moored at the oasis pool, Glass Dunes | the river in Gallery Forest (so Fog Coast and Fogwharf), the salt lake and its island, the oasis pool |
| Grapple Line (`climb`) | guide's crate, Canyonmouth            | the slot canyon's red wall (so the lava fields, Observatory Range, Starwell, the arena, the vault)    |
| Glow Lantern (`light`) | lamplighter's crate, Grassreach       | the dark galleries of all three underground areas                                                     |
| Survey Pick (`dig`)    | sun tombs antechamber (lit)           | the 13 dig spots                                                                                      |

On foot from the gate: Oasis Rest, Glass Dunes, Canyonmouth, the steppe, Grassreach, the salt lake shore, the west bank of the forest, the canyon floor and the tomb antechamber. The ring of three hall doors there (Nightwatch, Canyonmouth, Grassreach) is open early; the others sit beyond the climb wall or the river. The hall order for the story is not fixed by the layout.

## Stand-in creatures

Every slot is one of the twelve pilot forms, used for its **types** so that a real family of the same types can replace it one for one (see `habitats/stand-ins.ts`; each slot has a `// stand-in: <types>` comment). Diversity checks run on these types and pass with all 19 types wild. The type mix assumed per habitat:

| Habitat                    | Climate           | Method | Stand-ins (types)                                                                                  |
| -------------------------- | ----------------- | ------ | -------------------------------------------------------------------------------------------------- |
| `glass-dunes-scrub`        | arid              | walk   | sandsift(terra); slateling(normal); zapsand(rock/electric); duneloop(terra)                        |
| `glass-dunes-drift`        | arid              | walk   | curlguard(fighting/metal); kiteray(dragon); sandsift(terra); ledgehorn(normal/rock)                |
| `glass-dunes-oasis`        | arid              | water  | dripseed(grass); nutgrub(bug); beaconbill(water/light); stiltsprout(grass/water)                   |
| `salt-lake-crust`          | arid              | walk   | zapsand(rock/electric); echolet(normal); raggard(ghost); pennantom(ghost/air)                      |
| `salt-lake-brine`          | arid              | water  | kiteray(dragon); dripseed(grass); beaconbill(water/light); stiltsprout(grass/water)                |
| `slot-canyon-floor`        | arid              | walk   | curlguard(fighting/metal); sandsift(terra); slateling(normal); ledgehorn(normal/rock)              |
| `slot-canyon-rim`          | arid              | walk   | brimbub(fire/poison); zapsand(rock/electric); curlguard(fighting/metal); glasstorm(rock/electric)  |
| `sun-tombs-galleries`      | arid, underground | walk   | raggard(ghost); echolet(normal); hushfang(dark); choirwing(psychic); pennantom(ghost/air)          |
| `sun-tombs-dig`            | arid, underground | dig    | sandsift(terra); zapsand(rock/electric); duneloop(terra); starcoil(terra/astra)                    |
| `steppe-road-tallgrass`    | plains            | walk   | slateling(normal); nutgrub(bug); kiteray(dragon); seedroller(bug/grass)                            |
| `steppe-road-flowers`      | plains            | walk   | dripseed(grass); puffwick(water); echolet(normal); stiltsprout(grass/water)                        |
| `gallery-forest-west`      | forest            | walk   | dripseed(grass); nutgrub(bug); raggard(ghost); seedroller(bug/grass)                               |
| `gallery-forest-east`      | forest            | walk   | puffwick(water); dripseed(grass); echolet(normal); grovescarab(bug/grass)                          |
| `fog-coast-dunegrass`      | coast             | walk   | puffwick(water); echolet(normal); kiteray(dragon); pennantom(ghost/air)                            |
| `fog-coast-reeds`          | coast             | walk   | raggard(ghost); nutgrub(bug); puffwick(water); beaconbill(water/light)                             |
| `fog-coast-shallows`       | coast             | water  | puffwick(water); narwee(water/ice); kiteray(dragon); beaconbill(water/light); spirewhal(water/ice) |
| `ember-fields-cinder`      | hot               | walk   | brimbub(fire/poison); curlguard(fighting/metal); zapsand(rock/electric); brimboil(fire/poison)     |
| `ember-fields-ash`         | hot               | walk   | brimbub(fire/poison); kiteray(dragon); slateling(normal); platefist(fighting/metal)                |
| `crater-core-tubes`        | hot, underground  | walk   | brimbub(fire/poison); raggard(ghost); curlguard(fighting/metal); brimboil(fire/poison)             |
| `crater-core-dig`          | hot, underground  | dig    | sandsift(terra); zapsand(rock/electric); starcoil(terra/astra); glasstorm(rock/electric)           |
| `observatory-range-drifts` | cold              | walk   | narwee(water/ice); echolet(normal); slateling(normal); spirewhal(water/ice)                        |
| `observatory-range-ridge`  | cold              | walk   | kiteray(dragon); narwee(water/ice); curlguard(fighting/metal); choirwing(psychic)                  |
| `starfall-vault-chambers`  | cold, underground | walk   | echolet(normal); raggard(ghost); narwee(water/ice); hushfang(dark); choirwing(psychic)             |
| `starfall-vault-dig`       | cold, underground | dig    | sandsift(terra); zapsand(rock/electric); starcoil(terra/astra); duneloop(terra)                    |

Slots: 99. Share of slots per type (a dual type counts for both; the limit is 20%): water:18(18%) normal:14(14%) terra:12(12%) rock:11(11%) grass:11(11%) electric:9(9%) ghost:9(9%) fighting:7(7%) metal:7(7%) dragon:7(7%) bug:7(7%) fire:6(6%) poison:6(6%) ice:6(6%) light:4(4%) air:3(3%) psychic:3(3%) astra:3(3%) dark:2(2%).

The validator's early set (rule 3) is by area, not by tile: every habitat in an area reached on foot counts, so the tomb galleries (dark, behind the lantern) and the forest's west bank count as early. Honest reading: early types are catchable on foot or after the first pickups, which the first ring of towns hands out.

## Story hooks (empty; for T12b)

`world/scripts.ts` exports `STARWELL_STORY_HOOKS`: named triggers with empty scripts. The story track fills `script` and keeps the ids.

| Hook id                                                                               | Where                              | For                               |
| ------------------------------------------------------------------------------------- | ---------------------------------- | --------------------------------- |
| `starwell-arrive-oasis-rest`, `-canyonmouth`, `-grassreach`, `-fogwharf`, `-starwell` | `enterArea` of each town           | town arrival                      |
| `starwell-hook-caravan-camp`                                                          | `caravan-lead`, salt-lake-shore    | the caravan camp that has to move |
| `starwell-hook-prospector-camp`                                                       | `prospector-boss`, ember-fields    | the prospectors at the crater     |
| `starwell-hook-observatory`                                                           | `astronomer`, starwell             | the observatory astronomers       |
| `starwell-hook-tomb-guardian`                                                         | `guardian-dais`, sun-tombs         | where the tomb guardian wakes     |
| `starwell-hook-clue-site`                                                             | `star-chart-case`, starfall-vault  | the clue: the star chart          |
| `starwell-arrive-observatory-arena`                                                   | `enterArea` of the venue           | championship venue                |
| `starwell-hook-arena-marshal`                                                         | `arena-marshal`, observatory-arena | the marshal who opens the bracket |

Other named NPCs without hooks: `oasis-keeper` (Oasis Rest), `harbourmaster` (Fogwharf). Functional lines only for the three item hand-overs (`STARWELL_TRIGGERS`); no dialogue otherwise.

## Layout choices

- **Seams, not doors, between outdoor areas**, so the towns and routes read as one landscape; doors only for halls, tombs, the crater, the vault and the arena.
- **Hub geometry**: Oasis Rest is a crossroads with one seam in each direction, so the first ring (dunes, steppe, salt lake) is open at once and the items then gate the second ring.
- **Habitat zones are rectangles over the patches**, disjoint within each area so no zone shadows another.
- **Underground areas** are 2 dark galleries plus one dig chamber each, with the lit antechamber only in the tombs (where the Survey Pick lies).
- **Town shapes (track TOWNLIFE-starwell)**: each town has its own plan. Wayspring is a walled caravanserai, Oasis Rest a ring round
  the pool, Canyonmouth a switchback street with a carved ledge, Grassreach a farm town round the sun-clock, Fogwharf a
  pier town and Starwell three terraces on one avenue. Each town has one more enterable building, hand-drawn service rooms
  (`world/interiors.ts`), a town quest (`world/quests.ts`) and a scene on every route (`world/events.ts`); see
  `planning/townlife-starwell/STATUS.md`. The `shots/` images predate this rework.
