# Tidewater Delta: the whole region (tracks T21 and R1)

Source of the layout: `planning/world-regions.md` §9 (the Tidewater Delta sketch). Shots and
whole-area overviews are in `shots/` (`<area>.png` in game at 1280 × 720, `<area>-map.png` drawn
from the compiled areas at 12 px per tile: yellow dots items, blue dots people, white dots signs,
orange dots dig spots, red squares warps and gates, white outlines habitat zones). All colours
are flat placeholders from the legend until environment art follows the creature style (M2).

## Areas (25)

| Area                   | Kind, climate      | Size    | Role                                                                                                                                                                                                                                                           |
| ---------------------- | ------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cradlewater`          | town, coast        | 30 × 22 | Region gate (tracks ENTRY-tidewater, TOWNLIFE-tidewater): gate plaza, the nursery lagoon in its boardwalk ring between the mending house and the store, the green with the lower pool, the hatchery pool and the Old Hull; healer, store, Wren Alder. No hall. |
| `stiltmoor`            | town, coast        | 44 × 30 | Plank islands on open water (TOWNLIFE): Tide Square and gauge, boatyard (Reed Skiff), crooked pier to the net loft and fish market; hall island (south-west) and catacomb islet by skiff only.                                                                 |
| `glasswater-flats`     | route 1, coast     | 60 × 28 | First route [40, 120]. East edge continues on foot to the floodplain; the south channel (by water) leads to Eveningtide Flats.                                                                                                                                 |
| `rootwater-mangrove`   | route 2, forest    | 48 × 36 | Signature landscape. Glow Lantern; door to the catacombs; east edge into the Fogreed Maze.                                                                                                                                                                     |
| `fogreed-maze`         | route 3, forest    | 46 × 31 | Foggy reed maze (seeded perfect maze, fog as the zone weather). Leads to Lantern Market.                                                                                                                                                                       |
| `eveningtide-flats`    | route 4, coast     | 56 × 30 | Evening-flooded flats and lagoon. Sluice weir, the tidal lighthouse, the sunken customs house. By water from the flats.                                                                                                                                        |
| `ricegrass-floodplain` | route 5, plains    | 56 × 30 | Rice paddies and flooded plots, on foot from the flats.                                                                                                                                                                                                        |
| `headwater-pass`       | route 6, cold      | 44 × 40 | Snowfields, a meltwater tarn, the ice hall, and a cliff band (CLIMB) before Cinderfen.                                                                                                                                                                         |
| `cinderfen`            | route 7, hot       | 50 × 34 | Mud volcanoes and hot springs; the fire hall; a stair into the steam-vent tubes.                                                                                                                                                                               |
| `leeward-dunes`        | route 8, arid      | 60 × 30 | Deep sand (DEEP_SAND) behind the ridge, packed-sand track to Delta Crown.                                                                                                                                                                                      |
| `upriver-mill`         | town, plains       | 40 × 28 | Split by the diagonal mill race (TOWNLIFE): green and well, millwright (Grapple Line), footbridge and ford; doubles hall at the south end of the east bank; road north to the pass.                                                                            |
| `lantern-market`       | town, coast        | 44 × 28 | A ring of planks round a harbour basin (TOWNLIFE); the guild barge in the middle, moored barges all round; electric hall on the north-east barge.                                                                                                              |
| `saltreach`            | town, arid         | 40 × 30 | A walled adobe square with three gates (TOWNLIFE): brine well, hall court, salt pans and their sluice, salt trader (Dune Treads).                                                                                                                              |
| `delta-crown`          | town, coast        | 48 × 32 | One grand avenue from the dune gate to the arena (TOWNLIFE): the circle and fountain, west quay, canal, the surveyor's deep channel.                                                                                                                           |
| `delta-crown-arena`    | venue, coast       | 24 × 20 | The championship venue (the room only; the flow is later work).                                                                                                                                                                                                |
| `drowned-catacombs`    | underground, coast | 40 × 24 | T21's catacombs; R1 adds the mosaic wall (the clue site).                                                                                                                                                                                                      |
| `customs-cellars`      | underground, coast | 40 × 24 | Under the customs house: lit antechamber, dark gallery, flooded stretch, dig chamber, the lit room beyond.                                                                                                                                                     |
| `steamvent-tubes`      | underground, hot   | 40 × 24 | Lava tubes under Cinderfen: dark vent chamber, flooded stretch, dig room.                                                                                                                                                                                      |
| `tidal-lighthouse`     | interior, none     | 14 × 16 | Landmark: one room, the great lamp.                                                                                                                                                                                                                            |
| `stiltmoor-hall`       | hall               | 16 × 14 | Water/grass (T21).                                                                                                                                                                                                                                             |
| `lantern-market-hall`  | hall               | 16 × 14 | Electric barges.                                                                                                                                                                                                                                               |
| `saltreach-hall`       | hall               | 16 × 14 | Bug/poison.                                                                                                                                                                                                                                                    |
| `upriver-mill-hall`    | hall               | 16 × 14 | Doubles.                                                                                                                                                                                                                                                       |
| `headwater-hall`       | hall               | 16 × 14 | Ice.                                                                                                                                                                                                                                                           |
| `cinderfen-hall`       | hall               | 16 × 14 | Fire.                                                                                                                                                                                                                                                          |

Counts: 1 gate village, 5 towns, 8 routes, 3 underground areas, 6 hall buildings, 1 venue, 1 landmark interior.

Track TOWNLIFE-tidewater adds five rooms behind town doors (`TIDEWATER_AREAS.rooms`):
`stiltmoor-tide-office`, `lantern-market-guild`, `saltreach-panhouse`, `upriver-mill-millhouse` and
`delta-crown-survey-office`. Every mending house and store is now drawn by hand (`world/interiors.ts`).
The region's seven side quests are in `world/quests.ts` and `world/scripts.ts`. The route beats are
in `story/world.ts` (`TIDEWATER_ROUTE_BEATS`). Details are in `planning/townlife-tidewater/STATUS.md`.
The town overviews (`shots/<town>-map.png`) and the in-game town shots (`shots/<town>.png`) were
redone for the new maps. `shots/stiltmoor-north.png` still shows the old Stiltmoor.

## Climates

hot: Cinderfen, steam-vent tubes. cold: Headwater Pass. plains: Ricegrass Floodplain, Upriver Mill.
arid: Leeward Dunes, Saltreach. coast: Stiltmoor, Glasswater Flats, Eveningtide Flats, Lantern
Market, Delta Crown, the catacombs and customs cellars. forest: Rootwater Mangrove, Fogreed Maze.
Every climate has an Area (not only zones) and at least one habitat; the coast has two water
habitats. The mangrove delta (forest, with the coast around it) holds the most ground.

## Traversal and the order of items (rule D3)

| Capability | Item         | Where                          | Opens                                                                                  |
| ---------- | ------------ | ------------------------------ | -------------------------------------------------------------------------------------- |
| water      | Reed Skiff   | Stiltmoor boatwright           | Rootwater Mangrove, Eveningtide Flats, Lantern Market, Delta Crown, all water habitats |
| light      | Glow Lantern | Rootwater Mangrove path        | DARK galleries (catacombs, cellars, tubes)                                             |
| dig        | Survey Pick  | Catacombs antechamber          | dig spots                                                                              |
| climb      | Grapple Line | Upriver Mill counter (on foot) | the cliff band in Headwater Pass, so Cinderfen                                         |
| sand       | Dune Treads  | Saltreach trader counter       | DEEP_SAND at normal speed (the dunes can be crossed slowly without)                    |

Two on-foot chains leave the flats (floodplain → mill → pass) and one by water (mangrove → maze →
market → Delta Crown; flats → Eveningtide → Saltreach → dunes → Delta Crown). The sim test proves
all of it from the hub spawn through the region gate. No capability is needed that the region
does not give. The Dune Treads are not required to reach anything (sand only slows), but the
dunes' tiles declare the capability, so the region gives the item.

## Habitats and the stand-in type mix

Only the 12 pilot families exist, so every slot is a stand-in (see `STAND_IN_PROVENANCE`). The 19
types are all covered by pilot forms, so the diversity checks run on real facts. A real catalog
that keeps each slot's type mix keeps `validateRegion` green. Totals: 72 slots; 14 underground
(19%); water 19% of slots, the largest type (limit 20%); 19 types wild; before the first hall
(no item: the flats and the floodplain) 8 or more types in two climates.

| Habitat                       | Climate            | Method | Levels (‰ of the band) | Stand-in slots (types)                                                                                                         |
| ----------------------------- | ------------------ | ------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `glasswater-saltgrass`        | coast              | walk   | 40-120                 | dripseed (grass), slateling (normal), puffwick (water), zapsand (rock/electric, rain/storm), seedroller (bug/grass, rare)      |
| `glasswater-lagoon`           | coast              | water  | 60-140                 | puffwick (water), narwee (water/ice), beaconbill (water/light, rare)                                                           |
| `rootwater-reeds`             | forest             | walk   | 100-180                | dripseed (grass), nutgrub (bug), raggard (ghost, evening/night), seedroller (bug/grass, rare), stiltsprout (grass/water, rare) |
| `drowned-catacombs-galleries` | coast, underground | walk   | 150-240                | echolet (normal), raggard (ghost), brimbub (fire/poison), hushfang (dark, rare)                                                |
| `drowned-catacombs-dig`       | coast, underground | dig    | 150-240                | sandsift (terra), zapsand (rock/electric), duneloop (terra, rare)                                                              |
| `floodplain-ricegrass`        | plains             | walk   | 120-200                | slateling (normal), curlguard (fighting/metal), nutgrub (bug), ledgehorn (normal/rock, rare)                                   |
| `floodplain-ponds`            | plains             | water  | 130-210                | puffwick (water), nutgrub (bug)                                                                                                |
| `eveningtide-saltgrass`       | coast              | walk   | 200-280                | echolet (normal), raggard (ghost, evening/night), hushfang (dark, rare, night), pennantom (ghost/air, rare, evening/night)     |
| `eveningtide-lagoon`          | coast              | water  | 220-300                | puffwick (water), narwee (water/ice), beaconbill (water/light, rare)                                                           |
| `fogreed-maze`                | forest             | walk   | 260-340                | nutgrub (bug), dripseed (grass), raggard (ghost, evening/night), choirwing (psychic, rare, fog), hushfang (dark, rare, night)  |
| `customs-cellars-galleries`   | coast, underground | walk   | 300-380                | echolet (normal), raggard (ghost), nutgrub (bug), choirwing (psychic, rare)                                                    |
| `customs-cellars-dig`         | coast, underground | dig    | 300-380                | sandsift (terra), ledgehorn (normal/rock, rare), zapsand (rock/electric)                                                       |
| `leeward-dunes`               | arid               | walk   | 360-440                | sandsift (terra), zapsand (rock/electric), slateling (normal), starcoil (terra/astra, rare), hushfang (dark, rare, night)      |
| `headwater-snowfield`         | cold               | walk   | 440-520                | curlguard (fighting/metal), slateling (normal), kiteray (dragon), narwee (water/ice), raydrake (dragon/air, rare)              |
| `headwater-meltwater`         | cold               | water  | 450-530                | narwee (water/ice), puffwick (water), spirewhal (water/ice, rare)                                                              |
| `cinderfen-hotmud`            | hot                | walk   | 520-600                | brimbub (fire/poison), zapsand (rock/electric), sandsift (terra), brimboil (fire/poison, rare)                                 |
| `cinderfen-springs`           | hot                | water  | 530-610                | puffwick (water), brimbub (fire/poison), glasstorm (rock/electric, rare)                                                       |
| `steamvent-chamber`           | hot, underground   | walk   | 580-660                | brimbub (fire/poison), zapsand (rock/electric), curlguard (fighting/metal), platefist (fighting/metal, rare)                   |
| `steamvent-dig`               | hot, underground   | dig    | 580-660                | sandsift (terra), zapsand (rock/electric), duneloop (terra, rare)                                                              |

Levels rise with the order the layout suggests (delta routes, floodplain, mangrove, catacombs,
Eveningtide, maze, cellars, dunes, headwaters, Cinderfen, tubes) and stay under 66% of the band,
leaving the top for hall masters and the championship. Players may go in another order; the
levels are fixed per habitat, not per visit order.

## Story hooks (empty; no dialogue)

Named in `world/scripts.ts` as `TIDEWATER_HOOKS`, each with a kind and where it fires. The story
track (S4) attaches scripts; the names follow "The Sluice" in `planning/story.md` §3.6.

- Town arrivals (enter area): `tidewater-arrive-stiltmoor`, `-lantern-market`, `-saltreach`,
  `-upriver-mill`, `-delta-crown`.
- Factions: `tidewater-site-market-guild` (the guild barge, Lantern Market), `tidewater-site-order-cell`
  (the lit room in the customs cellars), `tidewater-site-sluice` (the weir shore, Eveningtide Flats),
  `tidewater-site-catacomb-flood` (the catacombs, for the escalation).
- Clue site: `tidewater-clue-mosaic` (the mosaic wall in the catacombs, sign `mosaic-wall`).
- Landmarks: `tidewater-landmark-customs-house` (the cellars), `-lighthouse`, `-mud-volcanoes`.
- Venue: `tidewater-venue-arena`.

The hooks are data, not wired into the slice entry: the story track wires them.

## Layout choices and weak spots

- **Seams between outdoor areas, doors only for interiors**, as in the slice.
- **Halls are one room plan** (T21's) with a themed feature and floor tile each; the interiors are
  placeholders until the hall tracks.
- **Lantern Market's barges are static.** The sketch has them rearrange by period; that needs a
  scripted tile swap and belongs with the story and the day/night pass.
- **Delta Crown is not locked** by geometry. The championship gate (all halls, story flags) is
  the story's and the travel system's, not a tile.
- **The maze is generated** (seeded recursive backtracker) and baked into the file as ASCII.
- **Dunes are one big open field.** Crossing without the Dune Treads is slow, as designed.
- **Routes are small** (around 1,100-2,000 tiles), enough to pass the checks and give the pacing
  room; more terrain detail waits for the environment art.
