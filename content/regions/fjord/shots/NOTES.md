# Fjord Isles: shots and layout notes (track R4)

`<area>.png` are in-game shots at desktop size (1280 × 720, `?scene=slice&quiet=1&area=…`, the
area's default spawn). `<area>-map.png` are whole-area overviews at 12 px per tile, drawn from
the ASCII sources with the legend's placeholder colours: yellow dots are items, blue dots
people, white dots signs, orange dots dig spots, red squares warps and gates. All colours are
placeholders until the environment art follows the creature style (owner gate M2).

## Areas

21 areas: 5 towns (one of them the venue), 8 routes, 2 underground areas and 6 hall interiors.
Levels are per mille of the region's band (first visit: 40 ‰ = level 3, 120 ‰ = level 6).

| Area                                                                                                      | Kind, climate       | Size    | Role                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------- | ------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `harrowhaven`                                                                                             | town, coast         | 44 × 28 | Region gate on the west end of the main street (leads to the hub's east arch); the boatwright's rack (Reed Skiff) just north of the gate; the water and ice weather hall faces the plaza; the street runs east onto the strand.                     |
| `harrow-strand`                                                                                           | route, coast        | 60 × 30 | First route, [40, 120]. Three thrift patches (walk), the open fjord and a tide pond (water). The channel in the north edge needs the skiff.                                                                                                         |
| `heather-moor`                                                                                            | route, plains       | 60 × 30 | [100, 200]. Heather patches and peat bog (the peat is nocturnal). Mine head in the north-east (door to the copper mine). Cliffs north (the Grapple Line). Link east to Pinecrest.                                                                   |
| `pinecrest`                                                                                               | town, forest        | 40 × 26 | Climbers' hut with the Grapple Line, the ghost hall, a trail north up the cliff wall to the glacier, the east dock to the pine islands.                                                                                                             |
| `pine-isles`                                                                                              | route, forest       | 56 × 30 | [150, 260]. Four islands: the first is on foot from the dock, the rest are skiff hops. Needle litter (walk, nocturnal slots) and channels (water).                                                                                                  |
| `kelp-sound`                                                                                              | route, coast        | 60 × 30 | [190, 320]. Open water (skiff). Three kelp beds (dive zones, Tide Lung), a whirlpool, the drowned church islet (walk), a cave mouth into the sea caves. Links south to the strand and north to Beaconholm's harbour.                                |
| `cliff-walk`                                                                                              | route, coast        | 60 × 30 | [240, 340]. A cliff wall from the moor (Grapple Line), the whale-bone arch over the path, the air hall on the west cliff, three thrift patches. Climb wall into Beaconholm.                                                                         |
| `beaconholm`                                                                                              | town, coast         | 40 × 26 | Lighthouse at the north-east (the spare Glow Lantern lies at its foot), the metal hall, a stair behind the boat sheds down to the sea caves, a harbour open to Kelp Sound.                                                                          |
| `sea-caves`                                                                                               | underground, coast  | 44 × 26 | [280, 380]. Lit antechamber (Tide Lung), DARK gallery room, quiet grotto (clue site), dark pool, dig chamber with five spots; a second way in by the cave mouth on Kelp Sound.                                                                      |
| `copper-mine`                                                                                             | underground, plains | 44 × 26 | [320, 440]. Lit antechamber (Survey Pick), DARK rail corridors, two galleries, dig chamber with five spots. One entrance (the mine head).                                                                                                           |
| `glacier-field`                                                                                           | route, cold         | 56 × 30 | [440, 580]. A cliff wall at the south end (Grapple Line), snow patches (walk), a meltwater lake (water). East to the vents.                                                                                                                         |
| `vent-fields`                                                                                             | route, hot          | 56 × 30 | [520, 660]. Steam grates and ash slopes (walk), hot springs (water). East into Steamholt.                                                                                                                                                           |
| `steamholt`                                                                                               | town, hot           | 40 × 26 | Spa town; the fire hall on the plaza; Dune Treads handed out by the spa; bath pools to the south.                                                                                                                                                   |
| `basalt-flats`                                                                                            | route, arid         | 60 × 30 | [620, 760]. Black sand and deep drifts (walk), lava gullies (walk, nocturnal). East to Northsound.                                                                                                                                                  |
| `northsound`                                                                                              | venue, coast        | 44 × 28 | The championship venue: the walled arena yard in the north (gate on the street), the doubles hall to the west, a closed harbour.                                                                                                                    |
| `harrow-hall`, `pinecrest-hall`, `beaconholm-hall`, `windroost-hall`, `steamholt-hall`, `northsound-hall` | hall                | 16 × 14 | Interior and door only: water and ice weather (pools, ice floor), ghost (dim floor, candles), metal (grates, pillars), air (wind-swept floor, pillars), fire (braziers), doubles (two daises side by side). Trainers and masters are later tracks'. |

## Layout choices

- **One loop with side branches.** Harrowhaven, strand, moor and Pinecrest are on foot. The
  Reed Skiff (in Harrowhaven) opens Kelp Sound and the island hops. The Grapple Line (in
  Pinecrest) opens the Cliff Walk, the glacier and, from the Cliff Walk, Beaconholm's cliff
  wall. Beaconholm is also reachable by skiff across Kelp Sound, but the Cliff Walk and the
  glacier are not, so climbing stays necessary. The Glow Lantern (Beaconholm) opens the dark
  galleries; the Tide Lung (sea-cave antechamber) opens the kelp beds; the Survey Pick
  (mine antechamber, on foot) opens digging; Dune Treads (Steamholt) are optional pace for
  the deep sand. Nothing needs an item from another region (rule D3).
- **Order of levels.** The bands rise along the intended route: strand, moor, Pinecrest and
  isles, Kelp Sound, Cliff Walk, caves and mine, glacier, vents, basalt flats. The venue has no
  wild habitat.
- **Climate map.** Hot: vent fields, Steamholt. Cold: glacier field. Plains: moor, copper
  mine. Arid: basalt flats. Coast: Harrowhaven, strand, Kelp Sound, Cliff Walk, Beaconholm,
  Northsound, sea caves (the signature, with the most walkable tiles). Forest: Pinecrest, Pine Isles.
- **Landmarks.** Whale-bone arch (Cliff Walk, solid ribs either side of the path), drowned
  church (Kelp Sound islet), whirlpool (Kelp Sound, a no-run water patch), lighthouse
  (Beaconholm), sea caves, old copper mine.
- **Gates.** Walls of CLIMB tiles close the Cliff Walk, the glacier and Beaconholm's west
  side; WATER closes the channels; DIVE (with WATER) closes the kelp beds; DARK closes the
  galleries and rails. Items lie in front of what they open.
- **Seams between outdoor areas, doors and stairs only** for halls, caves and the mine.
- **Habitat zones are rectangles over the patches**, ordered so no zone shadows another (the
  small zones come before the big water zones that contain them).
- **Region gate** (regions integration): Harrowhaven's `hub-gate` warp and `to-hub` gate lead to
  the hub's north-west arch, `campus#fjord-arch`, both ways.

## Stand-in creatures and the type mix assumed per habitat

Every form is one of the twelve pilot families (stand-ins, `FJORD_STAND_IN_PROVENANCE`). The
types, not the forms, are the plan: a real Fjord Isles catalog replaces a slot with a form of
the same types and the diversity checks keep passing. `*` marks rare (evolved) slots.

| Habitat                 | Area            | Climate             | Method | Level (‰) | Stand-ins (types)                                                                                         |
| ----------------------- | --------------- | ------------------- | ------ | --------- | --------------------------------------------------------------------------------------------------------- |
| `strand-shore`          | `harrow-strand` | coast               | walk   | 40–120    | slateling (normal), nutgrub (bug), zapsand (rock/electric), ledgehorn (normal/rock)*                      |
| `strand-tide`           | `harrow-strand` | coast               | water  | 60–140    | puffwick (water), narwee (water/ice), beaconbill (water/light)*                                           |
| `kelp-water`            | `kelp-sound`    | coast               | water  | 200–300   | narwee (water/ice), stiltsprout (grass/water), zapsand (rock/electric), spirewhal (water/ice)*            |
| `kelp-dive`             | `kelp-sound`    | coast               | dive   | 220–320   | narwee (water/ice), beaconbill (water/light), brimbub (fire/poison), spirewhal (water/ice)*               |
| `kelp-islet`            | `kelp-sound`    | coast               | walk   | 190–290   | raggard (ghost), echolet (normal), pennantom (ghost/air)_, choirwing (psychic)_                           |
| `cliff-thrift`          | `cliff-walk`    | coast               | walk   | 240–340   | kiteray (dragon), ledgehorn (normal/rock), pennantom (ghost/air), raydrake (dragon/air)*                  |
| `sea-cave-galleries`    | `sea-caves`     | coast, underground  | walk   | 280–380   | echolet (normal), raggard (ghost), hushfang (dark)_, choirwing (psychic)_                                 |
| `sea-cave-pools`        | `sea-caves`     | coast, underground  | water  | 280–380   | narwee (water/ice), beaconbill (water/light), hushfang (dark)*                                            |
| `sea-cave-dig`          | `sea-caves`     | coast, underground  | dig    | 280–380   | sandsift (terra), zapsand (rock/electric), starcoil (terra/astra)*                                        |
| `moor-heath`            | `heather-moor`  | plains              | walk   | 100–180   | slateling (normal), curlguard (fighting/metal), nutgrub (bug), seedroller (bug/grass)_, kiteray (dragon)_ |
| `moor-peat`             | `heather-moor`  | plains              | walk   | 120–200   | raggard (ghost), brimbub (fire/poison), dripseed (grass), hushfang (dark)*                                |
| `copper-mine-galleries` | `copper-mine`   | plains, underground | walk   | 320–420   | curlguard (fighting/metal), zapsand (rock/electric), echolet (normal), platefist (fighting/metal)*        |
| `copper-mine-dig`       | `copper-mine`   | plains, underground | dig    | 320–420   | sandsift (terra), brimbub (fire/poison), tierback (normal/rock)*                                          |
| `pine-floor`            | `pine-isles`    | forest              | walk   | 150–250   | dripseed (grass), nutgrub (bug), raggard (ghost), seedroller (bug/grass)_, hushfang (dark)_               |
| `pine-sound`            | `pine-isles`    | forest              | water  | 160–260   | stiltsprout (grass/water), dripseed (grass), mangrovern (grass/water)*                                    |
| `glacier-snow`          | `glacier-field` | cold                | walk   | 440–560   | slateling (normal), ledgehorn (normal/rock), kiteray (dragon)_, choirwing (psychic)_                      |
| `glacier-melt`          | `glacier-field` | cold                | water  | 460–580   | narwee (water/ice), spirewhal (water/ice)*, raggard (ghost)                                               |
| `vent-grate`            | `vent-fields`   | hot                 | walk   | 520–640   | brimbub (fire/poison), zapsand (rock/electric), sandsift (terra), brimboil (fire/poison)*                 |
| `vent-slope`            | `vent-fields`   | hot                 | walk   | 540–660   | curlguard (fighting/metal), duneloop (terra), brimbub (fire/poison), platefist (fighting/metal)*          |
| `vent-springs`          | `vent-fields`   | hot                 | water  | 530–650   | puffwick (water), brimboil (fire/poison)*                                                                 |
| `basalt-sand`           | `basalt-flats`  | arid                | walk   | 620–740   | sandsift (terra), duneloop (terra), zapsand (rock/electric), starcoil (terra/astra)*                      |
| `basalt-gully`          | `basalt-flats`  | arid                | walk   | 640–760   | hushfang (dark), raggard (ghost), ledgehorn (normal/rock), tierback (normal/rock)*                        |

Totals: 82 slots, 17 underground (21 %, the draft asks for at least 10 %), all 19 types wild.
The most common type is water at 16 of 82 slots (19.5 %): that is the headroom against the 20 %
cap, so a real catalog should not add water-bearing forms to the Fjord habitats without
removing others. Before any traversal item (the validator counts the habitats of every area reached on foot:
the strand, the moor, the copper mine's lit antechamber, Pinecrest and the first Pine Isle):
16 types in three climates (coast, plains, forest); the rule asks for 8 in two. The mine's
galleries are dark, so that count is generous; without the mine habitats the strand, moor
and pine habitats alone still give more than 8.

## Story hooks (empty, named; `content/regions/fjord/world/scripts.ts`, `FJORD_STORY_HOOKS`)

No dialogue was written. The story track binds scripts to these ids:

| Hook                          | Kind    | Where                                                                     |
| ----------------------------- | ------- | ------------------------------------------------------------------------- |
| `fjord.arrive.harrowhaven`    | arrival | `harrowhaven` (region gate)                                               |
| `fjord.arrive.pinecrest`      | arrival | `pinecrest`                                                               |
| `fjord.arrive.beaconholm`     | arrival | `beaconholm`                                                              |
| `fjord.arrive.steamholt`      | arrival | `steamholt`                                                               |
| `fjord.arrive.northsound`     | arrival | `northsound`                                                              |
| `fjord.faction.beacon`        | faction | `beaconholm`, the lighthouse keeper (Front frees the lighthouse Kindrels) |
| `fjord.faction.church`        | faction | `kelp-sound`, `church-sign` (the drowned church)                          |
| `fjord.faction.mine`          | faction | `copper-mine`, `rail-sign` (the cartel's workings)                        |
| `fjord.clue.isolated-lineage` | clue    | `sea-caves`, `clue-site` (the quiet grotto)                               |
| `fjord.venue.northsound`      | venue   | `northsound`, `arena-sign` (the arena yard)                               |

Functional lines exist for two helpers only (the boatwright, the lighthouse keeper); both are
placeholders.

## Town re-layout (track TOWNLIFE-fjord)

The six town shots and `-map.png` overviews (Gullwick, Harrowhaven, Pinecrest, Beaconholm,
Steamholt, Northsound) were redrawn after the towns were laid out again: each has its own shape
now (cove hamlet, harbour basin, ring road round a grove, headland switchback, spa ring, bunting
avenue). The town overviews show tiles only (red = mending house roof, blue = store roof), no
object dots. The table above still describes the original R4 layouts; the current town plans are
in `planning/townlife-fjord/STATUS.md`.
