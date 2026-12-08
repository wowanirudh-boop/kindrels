# First Wilds: layout and stand-in notes (track R8)

The primordial continent, the third advanced region (world-regions draft §9). Signature
landscape: the giant-tree forest. 26 areas: 6 towns (the gate village Wayhearth among them), the World Arena (venue), 8 routes, 3
landmarks, 3 underground areas and 5 hall interiors. `npm run areas` compiles all of them.
`shots/<area>.png` are in-game shots at desktop size (1280 × 720, `?scene=slice&quiet=1&area=…`).
`shots/<area>-map.png` are whole-area overviews at 12 px per tile, drawn from the ASCII sources
with the legend's placeholder colours: yellow dots are items, blue dots people, white dots
signs, orange dots dig spots, red squares warps, white outlines habitat zones. All colours are
placeholders until the environment art follows the creature style (owner gate M2).

## Areas

| Area                                                                                          | Kind, climate       | Size    | Role                                                                                                                                                                                                           |
| --------------------------------------------------------------------------------------------- | ------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `wayhearth`                                                                                   | town, hot           | 40 × 26 | Region gate (track ENTRY-first-wilds): a friendly village with no hall and no wild grass. Healer, shop, hot spring, ten people with lines; the region intro plays here once. Road east into Emberroot.         |
| `emberroot`                                                                                   | town, hot           | 48 × 32 | First hall town, east of Wayhearth: a forge town round the Old Hearth crater, a lava channel crossed by a causeway, the fire hall on a basalt shelf to the north-east (TOWNLIFE).                              |
| `cinderfall-road`                                                                             | route 1, hot        | 60 × 36 | First route, [40, 120]. East-west road; the Grapple Line lies in a cairn beside it. A climb wall in the north leads to the First Nest.                                                                         |
| `first-nest`                                                                                  | landmark, hot       | 40 × 30 | Caldera ring of twig-wall around a shell floor; open to the south. [180, 280].                                                                                                                                 |
| `dawnstep-plain`                                                                              | route 2, plains     | 60 × 36 | Ancient grassland: tall grass and a flower meadow, a pond in the north-east. [100, 180].                                                                                                                       |
| `stonecircle`                                                                                 | town, plains        | 48 × 34 | The crossroads. Standing stones round the plaza; the terra hall in the north-west; the ferrywright (Reed Skiff) and the sand trader (Dune Treads) in the east. Roads north (cold), south (arid), east (coast). |
| `rimewind-pass`                                                                               | route 3, cold       | 56 × 38 | Switchback up the primeval glacier. A cliff of rope-holds (climb) shuts the way to Mirror Lake. [200, 300].                                                                                                    |
| `mirror-lake`                                                                                 | town, cold          | 48 × 34 | Glacier-lake town; the lampwright gives the Glow Lantern; the lake is a cold water habitat; the ice hall on the north-east shore.                                                                              |
| `glacier-steps`                                                                               | route 4, cold       | 56 × 38 | Ice field above the lake with a tarn (water habitat). Dead end by design. [300, 420].                                                                                                                          |
| `redrock-mesa`                                                                                | route 5, arid       | 56 × 40 | Red-rock desert. A field of deep dunes (slow without Dune Treads) and a climb cliff to the Fossil Cliffs. [220, 340].                                                                                          |
| `fossil-cliffs`                                                                               | landmark, arid      | 48 × 34 | Bone beds, four surface dig spots, the cave mouth down into Echo Hollows. [320, 440].                                                                                                                          |
| `brackwater-estuary`                                                                          | route 6, coast      | 60 × 36 | Tidal estuary. A deep channel runs the full height; only the Reed Skiff crosses it. [240, 340].                                                                                                                |
| `reedmouth`                                                                                   | town, coast         | 44 × 30 | Estuary town; the water hall on the north side.                                                                                                                                                                |
| `greatroot-fringe`                                                                            | route 7, forest     | 60 × 36 | Giant-tree forest edge. A wall of roots (climb) splits it. [360, 480].                                                                                                                                         |
| `rootgather`                                                                                  | town, forest        | 44 × 30 | Village between the roots; the grass hall.                                                                                                                                                                     |
| `heartwood`                                                                                   | route 8, forest     | 60 × 38 | Deep forest, pools, the root-cellar stair down to Glowroot Caverns; north to the Origin Tree, east to the World Arena. [460, 600].                                                                             |
| `origin-tree`                                                                                 | landmark, forest    | 40 × 30 | The great tree and its root ring. [560, 720].                                                                                                                                                                  |
| `world-arena`                                                                                 | venue, plains       | 44 × 30 | Stadium ring with a west entrance; the global championship.                                                                                                                                                    |
| `cavern-hollows`                                                                              | underground, arid   | 44 × 30 | Echo Hollows: lit antechamber (Survey Pick), dark rubble gallery, dig chamber (5 spots), stair down. [280, 420].                                                                                               |
| `cavern-magma`                                                                                | underground, hot    | 44 × 30 | Magma Gallery: lava pools in the gallery, dig chamber (4 spots), stair down. [420, 560].                                                                                                                       |
| `cavern-glowroot`                                                                             | underground, forest | 44 × 30 | Glowroot Caverns: glow-moss entry, root pools (water), gallery, the stair up into Heartwood. [560, 720].                                                                                                       |
| `emberroot-hall`, `stonecircle-hall`, `mirror-lake-hall`, `reedmouth-hall`, `rootgather-hall` | hall                | 16 × 14 | Interior and door only: five themed floors (ember, terra, ice, wet, moss), the master's dais at the north end. Trainers and masters are a later track's.                                                       |

Level ranges are per mille of the band; First Wilds is entered with seven regions completed
(`bandFor(7)` = 310–390), so the first route is levels 313–320.

## Layout choices

- **The spine runs west to east:** Wayhearth → Emberroot → Cinderfall Road → Dawnstep Plain → Stonecircle
  → Brackwater Estuary → Reedmouth → Greatroot Fringe → Rootgather → Heartwood → World
  Arena. Stonecircle is the crossroads with the cold branch to the north (Rimewind Pass →
  Mirror Lake → Glacier Steps) and the arid branch to the south (Redrock Mesa → Fossil Cliffs
  → the caverns). The caverns end in a stair up into Heartwood, a shortcut that closes the loop.
- **Items, in order (rule D3).** Nothing needs an item from another region.
  1. Grapple Line (`climb`): a cairn beside Cinderfall Road. Free.
  2. Reed Skiff (`water`) and Dune Treads (`sand`): handed over in Stonecircle. Free.
  3. Glow Lantern (`light`): Mirror Lake, behind the Rimewind cliff (climb).
  4. Survey Pick (`dig`): Echo Hollows' lit antechamber, behind the Redrock cliff and the
     Fossil Cliffs (climb).
     Without any item the player reaches Emberroot, Cinderfall Road, Dawnstep Plain, Stonecircle,
     Rimewind Pass, Redrock Mesa and the west half of Brackwater Estuary (hot, plains, cold, arid
     and coast habitats). The skiff opens the channel, so Reedmouth and the forest chain need
     skiff and line together.
- **Dune Treads gate nothing.** The step rule slows deep sand but never blocks it (it is not a
  gating flag), so the treads are a convenience, as the draft's table says.
- **Seams, not doors, between outdoor areas**, as in Tidewater. Doors and stairs only for
  the hall interiors and the caverns.
- **The signature landscape is forest**: the forest has the most outdoor walkable tiles (a sim
  test checks it), with the Origin Tree at its heart.
- **Hall themes (a proposal for the hall track, not binding):** Emberroot fire "kindling",
  Stonecircle terra "endurance", Mirror Lake ice "reflection", Reedmouth water "patience",
  Rootgather grass "origin". Five elders, each an ancient type with a philosophy, as in §9.

## Stand-in creatures

Only the twelve pilot families exist, so every habitat slot is a pilot form used as a
stand-in, chosen by type to fit the climate and to be replaced one for one by a real form of
the same types. Evolved forms are rare; the very rare slots are the terra/astra form. Provenance: `STAND_IN_PROVENANCE` in `habitats/first-wilds.ts`. The diversity rules
pass on these: all 19 types are wild, no type is above 20 % of the 110 slots (water is the
most, at 18 %), and the habitats reachable before the first hall cover 5 climates and
more than 8 types. Underground habitats hold 27 of the 110 slots.

Type mix assumed per habitat (stand-in form, with its types):

| Habitat               | Climate             | Method | Area                 | Levels  | Stand-ins                                                                                                                      |
| --------------------- | ------------------- | ------ | -------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `cinderfall-ashscrub` | hot                 | walk   | `cinderfall-road`    | 313–320 | brimbub (fire/poison), sandsift (terra), zapsand (rock/electric), curlguard (fighting/metal), brimboil (fire/poison)           |
| `firstnest-embers`    | hot                 | walk   | `first-nest`         | 324–332 | brimbub (fire/poison), kiteray (dragon), zapsand (rock/electric), hushfang (dark), raydrake (dragon/air)                       |
| `dawnstep-longgrass`  | plains              | walk   | `dawnstep-plain`     | 318–324 | slateling (normal), dripseed (grass), nutgrub (bug), kiteray (dragon), ledgehorn (normal/rock)                                 |
| `dawnstep-meadow`     | plains              | walk   | `dawnstep-plain`     | 318–324 | nutgrub (bug), kiteray (dragon), raggard (ghost), curlguard (fighting/metal), seedroller (bug/grass)                           |
| `rimewind-snowdrift`  | cold                | walk   | `rimewind-pass`      | 326–334 | narwee (water/ice), slateling (normal), raggard (ghost), curlguard (fighting/metal), pennantom (ghost/air)                     |
| `glacier-icefield`    | cold                | walk   | `glacier-steps`      | 334–344 | narwee (water/ice), echolet (normal), kiteray (dragon), choirwing (psychic), spirewhal (water/ice)                             |
| `glacier-tarn`        | cold                | water  | `glacier-steps`      | 334–344 | puffwick (water), narwee (water/ice), raggard (ghost), spirewhal (water/ice)                                                   |
| `mirror-lake-water`   | cold                | water  | `mirror-lake`        | 329–337 | puffwick (water), stiltsprout (grass/water), narwee (water/ice), choirwing (psychic)                                           |
| `redrock-scrub`       | arid                | walk   | `redrock-mesa`       | 328–336 | sandsift (terra), zapsand (rock/electric), slateling (normal), brimbub (fire/poison), ledgehorn (normal/rock)                  |
| `redrock-dunes`       | arid                | walk   | `redrock-mesa`       | 329–337 | sandsift (terra), nutgrub (bug), kiteray (dragon), duneloop (terra)                                                            |
| `fossil-grit`         | arid                | walk   | `fossil-cliffs`      | 336–345 | echolet (normal), raggard (ghost), curlguard (fighting/metal), starcoil (terra/astra)                                          |
| `fossil-dig`          | arid                | dig    | `fossil-cliffs`      | 336–345 | sandsift (terra), zapsand (rock/electric), duneloop (terra), starcoil (terra/astra)                                            |
| `brackwater-reeds`    | coast               | walk   | `brackwater-estuary` | 329–337 | dripseed (grass), echolet (normal), nutgrub (bug), seedroller (bug/grass)                                                      |
| `brackwater-channel`  | coast               | water  | `brackwater-estuary` | 329–337 | puffwick (water), narwee (water/ice), dripseed (grass), beaconbill (water/light), mangrovern (grass/water)                     |
| `greatroot-ferns`     | forest              | walk   | `greatroot-fringe`   | 339–348 | nutgrub (bug), dripseed (grass), slateling (normal), raggard (ghost), seedroller (bug/grass)                                   |
| `heartwood-floor`     | forest              | walk   | `heartwood`          | 347–358 | seedroller (bug/grass), kiteray (dragon), raggard (ghost), echolet (normal), grovescarab (bug/grass)                           |
| `heartwood-pools`     | forest              | water  | `heartwood`          | 347–358 | stiltsprout (grass/water), puffwick (water), dripseed (grass), mangrovern (grass/water)                                        |
| `origintree-roots`    | forest              | walk   | `origin-tree`        | 355–368 | kiteray (dragon), seedroller (bug/grass), hushfang (dark), raydrake (dragon/air), starcoil (terra/astra)                       |
| `hollow-echoes`       | arid, underground   | walk   | `cavern-hollows`     | 332–344 | echolet (normal), raggard (ghost), zapsand (rock/electric), hushfang (dark), choirwing (psychic)                               |
| `hollow-dig`          | arid, underground   | dig    | `cavern-hollows`     | 332–344 | sandsift (terra), zapsand (rock/electric), duneloop (terra), starcoil (terra/astra)                                            |
| `magma-gallery`       | hot, underground    | walk   | `cavern-magma`       | 344–355 | brimbub (fire/poison), zapsand (rock/electric), curlguard (fighting/metal), brimboil (fire/poison), platefist (fighting/metal) |
| `magma-dig`           | hot, underground    | dig    | `cavern-magma`       | 344–355 | sandsift (terra), brimbub (fire/poison), platefist (fighting/metal), starcoil (terra/astra)                                    |
| `glowroot-hollow`     | forest, underground | walk   | `cavern-glowroot`    | 355–368 | echolet (normal), nutgrub (bug), raggard (ghost), choirwing (psychic), pennantom (ghost/air)                                   |
| `glowroot-pools`      | forest, underground | water  | `cavern-glowroot`    | 355–368 | stiltsprout (grass/water), puffwick (water), beaconbill (water/light), spirewhal (water/ice)                                   |

Night-only slots (evening and night): the dark and ghost forms in the nest, the meadow, the
root ferns, the forest floor and the Origin Tree roots.

## Script hooks (named, empty)

`world/scripts.ts` exports `FIRST_WILDS_HOOKS`: `enterArea` triggers with empty scripts,
for the story track (T12b) to fill. No dialogue is written here.

| Hook id                          | Area            | For                               |
| -------------------------------- | --------------- | --------------------------------- |
| `first-wilds-arrive-emberroot`   | `emberroot`     | region arrival                    |
| `first-wilds-arrive-stonecircle` | `stonecircle`   | town arrival                      |
| `first-wilds-arrive-mirror-lake` | `mirror-lake`   | town arrival                      |
| `first-wilds-arrive-reedmouth`   | `reedmouth`     | town arrival                      |
| `first-wilds-arrive-rootgather`  | `rootgather`    | town arrival                      |
| `first-wilds-site-first-nest`    | `first-nest`    | faction location                  |
| `first-wilds-site-origin-tree`   | `origin-tree`   | faction location, the full reveal |
| `first-wilds-clue-fossil-cliffs` | `fossil-cliffs` | the clue site                     |
| `first-wilds-venue-world-arena`  | `world-arena`   | the championship venue            |

NPC objects that story can attach scripts to (ids exist, no triggers yet): `emberroot-keeper`,
`ember-wayfarer`, `nest-watcher`, `stonecircle-keeper`, `mirror-lake-keeper`,
`fossil-warden`, `reedmouth-keeper`, `rootgather-keeper`, `origin-keeper`, `arena-marshal`.
The three item hand-overs (`ferrywright`, `sand-trader`, `lampwright`) are functional and
need no story.

## Weak spots

- Route maps are generated and then hand-checked: readable and fully connected but broad.
  Towns were redrawn by hand in track TOWNLIFE-first-wilds (`planning/townlife-first-wilds/`):
  each has its own shape, landmark, building kit, mending house, store and one enterable home
  (`world/interiors.ts`); each route has a person and a one-time beat (`world/beats.ts`); each
  town has a quest (`world/quests.ts`).
- The hub's travel desk does not book a First Wilds expedition yet: advanced regions unlock
  by order, which the desk script (the hub's, not this track's) must handle.
- `src/game/world/sliceEntry.ts` registers only Tidewater's habitats, triggers and travel
  items, so wild battles and the Grapple Line are not live when teleporting into these areas
  (the e2e check uses `quiet=1`). The integrator wires every region's habitats there.
- Hall counts, names, levels and the hall definitions are a later track's.
