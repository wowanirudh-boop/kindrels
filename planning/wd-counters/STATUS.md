# WD-COUNTERS status

Owner direction (2026-12-08): no starter should face a region's first hall without a catchable answer, and the first routes should not be full of species that wall a starter. Branch `claude/wd-counters`, based on main `eaf449b`. Only habitat files changed. Species data, trainer teams and levels, maps and hall order are unchanged.

The rules (first hall, main type, first leg, answer, bad wall) are in `planning/decisions/wd-counters.md` and in the header of `tests/content/earlyCounters.ts`. The test is `tests/content/earlyCounters.test.ts` (50 cases; on main `eaf449b` it fails 10: 3 for the missing 2× answer in Sky Shelf, 7 for bad walls).

Starters: Brimbub (fire/poison), Dripseed (grass), Puffwick (water), all at level 5. At level 5 they know: Brimbub Cinder Flick (fire) and Venom Prick (poison); Dripseed Frost Nip (ice) and Thorn Flick (grass); Puffwick Spray Shot (water) and Shoulder Bump (normal).

## Main finding

Under the brief's minimum rule (some catchable species hits the hall type at 1× or better), **every region already had an answer for every starter**. With the stricter 2× rule, every region except Sky Shelf already had one. The blind testers' walls in Tidewater (four Water Kindrels at level 10) and Canopy (five Rock Kindrels on the second hall trainer) come from trainer teams and levels, which track T25c owns. They do not come from missing wild counters. Tidewater's first route already gives Boughkin (grass, 41% of the saltgrass), which hits Water at 2× and which all three starters can hurt. What was missing:

1. Sky Shelf had no 2× answer to its Astra hall in its first leg. Added Leerpine.
2. Six regions had common first-leg species that resist everything a starter knows and hit it at 2× (see "Moved or reduced").

## Per region and starter: the best answer, before and after

Best = highest multiplier, then highest share. Weight is the slot weight; % is its share of daytime clear-weather encounters in its habitat. Levels at k = 0.

| Region | First hall (type, level) | Starter | Before | After |
|---|---|---|---|---|
| Tidewater | Stiltmoor (water, 10) | Brimbub | Boughkin, Glasswater Flats, w35, 41%, Thorn Flick grass ×2 | unchanged |
| Tidewater | | Dripseed | Boughkin, Glasswater Flats, w35, 41%, Thorn Flick ×2 | unchanged |
| Tidewater | | Puffwick | Boughkin, Glasswater Flats, w35, 41%, Thorn Flick ×2 | unchanged |
| Terrace | Stepvale (grass*, 8) | Brimbub | Folihop, Barley Terraces, w20, 18%, Breeze Cut air ×2 | unchanged |
| Terrace | | Dripseed | Folihop, Barley Terraces, w20, 18%, Breeze Cut ×2 | unchanged |
| Terrace | | Puffwick | Folihop, Barley Terraces, w20, 18%, Breeze Cut ×2 | unchanged |
| Starwell | Canyonmouth (rock, 10-11) | Brimbub | Hurlbur, Glass Dunes, w35, 35%, Thorn Flick grass ×2 | Gillsprig, Gallery Forest, w35, 39%, Thorn Flick ×2 (Hurlbur unchanged) |
| Starwell | | Dripseed | Hurlbur, Glass Dunes, w35, 35%, Thorn Flick ×2 | Gillsprig, Gallery Forest, w35, 39%, Thorn Flick ×2 |
| Starwell | | Puffwick | Hurlbur, Glass Dunes, w35, 35%, Thorn Flick ×2 | Gillsprig, Gallery Forest, w35, 39%, Thorn Flick ×2 |
| Fjord | Harrow (water, 8) | Brimbub | Cablefry, Heather Moor, w25, 19%, Static Nip electric ×2 (learned at 5) | unchanged |
| Fjord | | Dripseed | Cablefry, Heather Moor, w25, 19%, Static Nip ×2 | unchanged |
| Fjord | | Puffwick | Cablefry, Heather Moor, w25, 19%, Static Nip ×2 | unchanged |
| Canopy | Rootfall (bug, 6-7) | Brimbub | Rushpip, Broadgrass Savanna, w20, 19%, Breeze Cut air ×2 | Rushpip, same slot, 23% |
| Canopy | | Dripseed | Onyxcoil, Broadgrass Savanna, w30, 29%, Pebble Shot rock ×2 | Rushpip, Broadgrass Savanna, w20, 23%, Breeze Cut ×2 |
| Canopy | | Puffwick | Onyxcoil, Broadgrass Savanna, w30, 29%, Pebble Shot ×2 | Rushpip, Broadgrass Savanna, w20, 23%, Breeze Cut ×2 |
| Sky Shelf | Starstone (astra, 7-8) | Brimbub | **none at 2×**; best Nettlepuff, Orchard Rise, w30, 50%, Venom Prick poison ×1 | **Leerpine**, Orchard Rise (groves), w30, 17%, Sly Nip dark ×2 (added) |
| Sky Shelf | | Dripseed | none at 2× (Nettlepuff ×1) | Leerpine, w30, 17%, Sly Nip ×2 (added) |
| Sky Shelf | | Puffwick | none at 2× (Nettlepuff ×1) | Leerpine, w30, 17%, Sly Nip ×2 (added) |
| Iron Capital | Foundry (metal, 11-12) | Brimbub | Ignitad, Smelter Road, w25, 41%, Cinder Flick fire ×2 | Rubbun, Quarry Track, w30, 46%, Mud Fling terra ×2 |
| Iron Capital | | Dripseed | Rubbun, Quarry Track, w30, 33%, Mud Fling ×2 | Rubbun, w30, 46%, Mud Fling ×2 |
| Iron Capital | | Puffwick | Ignitad, Smelter Road, w25, 41%, Cinder Flick ×2 | Rubbun, w30, 46%, Mud Fling ×2 |
| First Wilds | Emberroot (fire, 8-9) | Brimbub | Wardnub, Cinderfall Road, w30, 31%, Pebble Shot rock ×2 | Wardnub, w40, 62%, Pebble Shot ×2 |
| First Wilds | | Dripseed | Wardnub, w30, 31%, Pebble Shot ×2 | Wardnub, w40, 62%, Pebble Shot ×2 |
| First Wilds | | Puffwick | Wardnub, w30, 31%, Pebble Shot ×2 | Wardnub, w40, 62%, Pebble Shot ×2 |

\* Stepvale has no `identity`; its trainers' teams are mostly Grass, and its intro says "Grass and Normal".

Other 2× answers kept: Iron Capital also has Loamsnout (terra, 20%) and Twigjab (fighting, 20%) on Depot Row, which is earlier than Quarry Track; Starwell has 11 or more for each starter. Iron Capital's Smelter Road fire forms (Ignitad, Tektibun) are still there, uncommon, but below the 15% bar they no longer count as answers.

First-leg areas found: Tidewater: Glasswater Flats, Ricegrass Floodplain. Terrace: Barley Terraces, Broken Aqueduct. Starwell: Glass Dunes, Salt Lake Shore, Steppe Road, Gallery Forest. Fjord: Harrow Strand, Heather Moor. Canopy: Fernroot Trail, Broadgrass Savanna. Sky Shelf: Meadow Steps, Orchard Rise. Iron Capital: Harvest Lane, Smelter Road, Depot Row, Slagfield, Quarry Track. First Wilds: Cinderfall Road, Dawnstep Plain.

## Moved or reduced (bad walls at 15% or more before)

| Region | Species (types) | Walled | Habitat | Before | After |
|---|---|---|---|---|---|
| Starwell | Charlug (normal/fire) | Dripseed | gallery-forest-west | w20, 18% | **moved** to gallery-forest-east (later, levels 290-360), w20 |
| Iron Capital | Tuffcub (rock) | Brimbub | quarry-scrub | w25, 28% | **moved** to mines-galleries (underground, later), w25 |
| Iron Capital | Jotquoll (astra/terra) | Brimbub | quarry-scrub | w20, 22% | **removed**; it already lives in the mines and the metro |
| Iron Capital | (added) Lycespin (bug) | | quarry-scrub | | w20, fills the scrub; walls no starter |
| Iron Capital | Ignitad (psychic/fire) | Dripseed | smelter-ash | w25, 41% | w7 uncommon, 13% (no later hot habitat) |
| Iron Capital | Tektibun (astra/fire) | Dripseed | smelter-ash | w6 rare, 10% | unchanged weight, 11% |
| Iron Capital | Impkin (normal) | | smelter-ash | w30 | w40 |
| Iron Capital | Tektibun, Ignitad | Dripseed | slagfield-ash | w25 (40%), w20 (32%) | w8 uncommon each, 14% |
| Iron Capital | Impkin (normal) | | slagfield-ash | w15 | w40 |
| First Wilds | Charlug (normal/fire) | Dripseed | dawnstep-longgrass | w25, 16% | **moved** to greatroot-ferns (later, levels 360-480), w20 |
| First Wilds | Onyxcoil (rock) | Brimbub | dawnstep-longgrass | w20, 13% | w15 uncommon, 12% (it reached 15% once Charlug left) |
| First Wilds | Oasthatch, Hexember (fire) | Dripseed | cinderfall-ashscrub | w35 (36%), w25 (26%) | w8 uncommon each, 12.5%; both still live in later hot habitats |
| First Wilds | Wardnub (rock/metal) | | cinderfall-ashscrub | w30 | w40 (the 2× answer to the fire hall) |
| Canopy | Onyxcoil (rock) | Brimbub | savanna-grass | w30, 29% | w12 uncommon, 14% (no later plains habitat) |
| Terrace | Cobblecalf (rock) | Brimbub | aqueduct-shingle | w20, 20% | w12 uncommon, 13% (no later coast walking habitat) |
| Sky Shelf | Charlug (normal/fire) | Dripseed | orchard-groves | w30, 18% | w15 uncommon, 8% (no later forest or plains habitat) |
| Sky Shelf | (added) Leerpine (normal/dark) | | orchard-groves | night only, in the deep wood | also w30 by day in the groves, 17% |

Remaining bad walls, all under 15% each and under 30% per habitat: the highest are Iron Capital's ash fields for Dripseed (27.6% in Slagfield, 24.5% on Smelter Road together), First Wilds' Cinderfall for Dripseed (25%), and Fjord's Fossipinch for Brimbub (14.8% of the moor peat, unchanged).

## Not covered by this rule (for the owner)

- **Stats, not types.** Clackpip walled the fire starter by its Defence (68), not by type (Cinder Flick is 1× on it). This test is type-based and does not catch such cases. Clackpip is still 15% of Terrace's Broken Aqueduct shingle.
- **Hall eligibility.** Halls take only Kindrels caught in their region (GDD section 3). The starter counts as caught in the first region entered, so in every later region the player's hall team is wild catches only. That makes these counters more important after the first region.
- **Trainer teams.** The Tidewater, Canopy and Starwell tester reports are about trainer teams and levels (T25c, `claude/curve1`). This track did not change them.

## Checks

- `tests/content/earlyCounters.test.ts`: 50 passed.
- Region tests (`tests/sim/regions`, `tests/sim/world`): 975 passed after the changes.
- Campaign simulation and slice tests (`tests/sim/campaign`, `tests/sim/slice`): 61 passed on main `eaf449b` and 61 passed on this branch. No change. These simulations model hall battles from trainer teams and do not read the wild tables, so no change was expected.
- `npm run check` (typecheck, lint, layers, purity, namescan, tests): exit 0. 241 test files passed: 3709 tests passed, 1 expected fail and 14 skipped. None of the skips is in this track's files; the counts are from the existing suite.
