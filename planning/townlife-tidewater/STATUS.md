# TOWNLIFE-tidewater: status

Branch `claude/townlife-tidewater`, from `main` at `9e8795e`. The audit is in [AUDIT.md](AUDIT.md).
Only `content/regions/tidewater/` and `planning/townlife-tidewater/` were changed, plus the two
Tidewater tests noted under "Tests changed" (both are tests of this region).

## Towns: one shape each (goal A)

Each town keeps the rows or columns where its routes join it, so no route seam moved. Everything
inside those edges was redrawn by hand (`content/regions/tidewater/world/<town>.area.ts`). Before
this change all six towns had the same shape: a full-width east–west street with the hall centred on
its north side.

| Town | Shape | Theme and landmarks |
|---|---|---|
| Cradlewater (gate village) | A lagoon ring in the north between the mending house (west) and the store (east), the open shore along the north edge, a green with pools to the south; the straight boardwalk on row 11 stays (pinned by a test) | The nursery lagoon with its reed islets, the lower pool, the hatchery pool fed by the tide creek, mangrove clumps, the net-drying racks, the Old Hull (a barge stranded by a spring tide forty years ago) |
| Stiltmoor | Islands of planks over open water, joined by one crooked pier: Tide Square, then the net loft, the fish market and the east pier | The old tide gauge with its red line; the boatyard with its slipway and crane; the hall island (south-west) and the catacomb ruins (north-east), reached only by skiff; Gull Rock; the Wrack mud bar; the gatekeeper's little sluice |
| Lantern Market | A ring of planks around a harbour basin, with barges moored all round it | The guild barge in the middle of the basin (one gangway); lanterns on the ring; the stall barge, the hall barge, the galley and the lantern float |
| Saltreach | A walled adobe square on open sand, with three gates; the lane in climbs to the west gate | The brine well; the hall court through the north gate; the grid of salt pans with their brine channel and sluice, raked salt stacked along their edge; the trader's yard with stacked salt |
| Upriver Mill | Split by the mill race, which runs diagonally from the north-east corner to the south-west corner | The wheel on the race beside the mill house; the village green and well; the footbridge and the ford; hedged crop plots; on the east bank the herders' fold (north), the orchard and the doubles hall (south) |
| Delta Crown | One grand avenue from the dune gate straight to the arena, with a circle halfway up | The arena stand at the head of the avenue; the founders' fountain; the west quay; a canal under two bridges; the surveyor's deep channel; brick districts and gardens of mangrove cuttings |

Building exteriors vary through local legend entries that use the existing art kit:

- adobe houses with tiled roofs and sand-coloured walls (Saltreach);
- brick buildings with iron roofs (Delta Crown);
- stilt houses with thatch (the coast towns);
- crop rows, orchard trees, fences, cranes, docks, quays, a pillar for the tide gauge, fountains
  and lanterns.

The mending house and the store keep their red and blue roofs. Their footprint stays 5 × 4,
because the shared `withServices` fixes it (see "Needs from CORE").

### Measured against TOWNLIFE-CORE's checks

After the merge of `claude/townlife-core`, `tests/sim/townlife/analysis.ts` measures the towns.
Tidewater now has:

- **Hall position:** halls in the top third in two of its four hall towns (Lantern Market,
  Saltreach). The rule allows at most half. Stiltmoor's hall island moved to the south-west and
  Upriver Mill's hall to the south end of the east bank.
- **Road bands:** none, except Cradlewater's row-11 boardwalk, which a test and the region
  intro need. Saltreach's open rows were broken by the drying stacks and a moved well; Upriver
  Mill's by the farm hedge.
- **Shared templates:** no Tidewater town is in a template shared by more than three towns.
- **Gate villages:** Cradlewater is at most 0.39 similar to any other gate village; the limit is
  0.40. It got there by moving its store east, adding the lower pool, the tide creek, the shore
  strip and the mangrove clumps.
- **Similar towns:** no Tidewater town is in a pair above 0.55. The highest pair is under 0.47.
- **Route beats:** every route between towns has a beat.
- **Quest givers:** every town has one.
- **Interiors:** every mending house and store is its own room.

## Interiors (goal C)

The twelve service rooms are no longer the shared 13 × 10 template. Each one is drawn by hand with
the region's interior kit (`world/interiors.ts`: `careHouse`, `storeRoom`, `room`). The counter
still faces the door, the healer or clerk stands in its gap, and the door is in the bottom wall.
The shared ids stay (`healer`, `visitor`, `resident`, `coach`, `shop-clerk`, `shopper`, `notice`,
warp `entrance`), so the townsfolk builders, the wake tile and the coach work as before.

| Town | Mending house | Store |
|---|---|---|
| Cradlewater | 16 × 10, plank floor, a spring behind the desk, a nursery corner with hatchling baskets; local: Hatchling sitter Lou | 11 × 9 village shop with reed baskets |
| Stiltmoor | 18 × 9 long room on stilts, whale-bone arches, a healing pool, net racks; local: Net mender Gwen | 14 × 8 chandler's, crates of rope and floats |
| Lantern Market | 14 × 9 barge cabin, tide tiles, curtains and lanterns; local: Lamp tender Oona | 19 × 8 long trading cabin; local: Haggler Bess |
| Saltreach | 13 × 11 cool adobe, a basin, potted palms; local: Fan keeper Ilo | 12 × 9 adobe shop with a ring counter and salt crates |
| Upriver Mill | 15 × 9 farmhouse kitchen with a stove and rag rug; local: Baker Huw | 15 × 9 rope and grain store, counter to the right; local: Rope coiler Mags |
| Delta Crown | 21 × 10 tall hall with columns and a wide counter; local: Bracket medic Yara | 17 × 9 smart shop near the arena; local: Ticket tout Spiro |

Five new rooms you can enter (listed in `TIDEWATER_AREAS.rooms`):

| Room | Door | Who is inside |
|---|---|---|
| `stiltmoor-tide-office` | the net loft | Tide clerk Imre and the spring-tide chart |
| `lantern-market-guild` | the guild barge | Guild clerk Petrus, Gate engineer Sabine and the gate plans ("Where does the silt go?") |
| `saltreach-panhouse` | inside the walls | Ledger keeper Rhoda, Reeve's son Tomas and the pan ledger |
| `upriver-mill-millhouse` | beside the wheel | Miller Vane (the hall twins' father) and Sack hauler Ivo |
| `delta-crown-survey-office` | west of the circle | Survey clerk Dunstan and the berth plan with its blank line |

Cradlewater gets no extra door: `tidewater-entry.test.ts` requires its only doors to be its two
services.

## Quests (goal D)

Before this change there was one live quest. Fisher Arlo's float quest existed in `quests.ts` but
was never wired in; it now is. There are now seven quests, at least one in every town, each
started by a town person. The new kinds are built with `world/errands.ts` (a wild-battle step and
a trainer-battle step) on the same quest shape and flag names as `content/_lib/sideQuest.ts`, so
they show in the goal tracker in the same way.

| Town | Quest | Giver | Steps | Reward |
|---|---|---|---|---|
| Cradlewater | The lucky float (fetch) | Fisher Arlo, by the hatchery pool | pick up the float by the Glasswater lagoon → back | Keen Orb ×2 |
| Stiltmoor | Reeds in the gates (story step) | Gatekeeper Ilse, at her sluice | ask Reed cutter Tam on Glasswater Flats → back | Weighted Band (unchanged) |
| Stiltmoor | Something on the Wrack (catch) | Gauge keeper Fen, at the tide gauge | catch the bobspin at the gnawed stilt on the Wrack (beating it is not enough) → back | Bark Vest |
| Lantern Market | Lost in the fog (find a person) | Lantern seller Iri, on the stall barge | find Apprentice Wick at a dead end of the Fogreed Maze → back | Sight Lens |
| Saltreach | The seaward pans (battle) | Pan reeve Mott, at the pans | beat Cole the salt poacher on Eveningtide Flats (new placed route trainer) → back | Calm Pendant |
| Upriver Mill | The stopped wheel (wild battle) | Wheelwright Tamsin, by the mill house | beat or catch the tarnewtle jamming the race → back | Stamina Draught ×3 |
| Delta Crown | The blank line (story step) | Ship spotter Lark, on the harbour pier | ask Survey clerk Dunstan in the survey office what the berth is for → back | Keen Orb ×3 |

All rewards are orbs, salves and held items:

- no manual from `CREST_MANUALS`, and no other manual;
- no sellable find (mineral, catalyst or fossil), so the store's find cap is untouched;
- held items are store stock under owner answer M6, so a one-off held item adds no new source.

A test enforces all of this ("rewards quests without manuals or sellable finds").

Not built: an escort quest, and a "show a Kindrel" quest. The engine has no follow command and no
party check. "Find a person" and "catch a Kindrel" stand in for them (see "Needs from CORE").

## Routes: a beat on every leg (goal B)

Each route has a walk-in scene that plays once (`TIDEWATER_ROUTE_BEATS` in `story/world.ts`, added
to `tidewaterStoryTriggers`). It is gated on Tidewater flags and only says lines and shows emotes:
no choices and no battles. Each route also has a person or a clue that ties it to the region's
trouble. Eleven route trainers' after lines now talk about local events (`trainers/routes.ts`).

| Route | Walk-in beat | Person or clue added | Trainers' lines |
|---|---|---|---|
| Glasswater Flats | Snapped reeds tied with tar twine; Reed cutter Tam: "I cut, I don't snap." | the reed bundle; Fisher Arlo's float (quest) | Hob: reed-bundlers at night; Merle: Arlo's float |
| Rootwater Mangrove | Hatchlings cross the path; Nest counter Juna counts fewer nests | Nest counter Juna | Juno: fewer nests, less silt; Perrin: people get lost in the maze |
| Fogreed Maze | Someone humming, deep in the fog | Apprentice Wick (quest) | Ash: point a humming boy east |
| Eveningtide Flats | Boot prints with reed fibres lead to the customs cellars (between meeting the guild and the cellars) | Cole the salt poacher (new trainer); his cache by the sea-wall | Wynn: lights in the customs house |
| Ricegrass Floodplain | A broken stretch of dike; Dike farmer Ana: "Gates or silt, somebody had better decide." | Dike farmer Ana; the sandbags | Yusuf: the broken dike |
| Headwater Pass | A Ministry of Works stake measuring meltwater ("a long way up, for a ferry berth") | the survey stake (chalked 42) | Edvin: the meltwater reaches the delta on the spring tide |
| Cinderfen | A cart of guild gate pins, three snapped too cleanly | the pin cart | Tess: her kilns fire the guild's pins and someone snaps them |
| Leeward Dunes | An old channel marker: the delta mouth was here once | the marker | Lorne: old channel markers under the sand |

The Ministry threads (the surveyor's 42 feet, the stake, the berth plan's blank line, the clerk's
"the Ministry's own ships") only repeat what the spine already says: the Ministry wants a
deep-water berth, and Marsh finds that odd. They add no new fact about the Dominion. A story
owner should confirm this (see "Rulings").

## Smaller changes

- In Cradlewater, "Auntie Brae" is now **Auntie Mae** and "Captain Ysolde" is now
  **Captain Orla**. The old names collided with Steward Ysolde Brae of the story bible. The NPC ids
  and the gift lines are unchanged.
- The market guild's story hook now covers the guild barge's deck (`[16, 13, 12, 4]`), its new
  place.
- Town trainers moved to tiles on the new maps: Ada (Stiltmoor, the Wrack), Bertil (Upriver Mill,
  east bank), Tobiah and Ilka (Lantern Market), Petronel (Saltreach pans), Rosamund and Corin
  (Delta Crown).

## Merged from TOWNLIFE-CORE

`claude/townlife-core` (`bb193de9`) is merged into this branch.

- `giver` is now set on every quest definition. `errands.ts` passes the giver through;
  `sideQuest` already set it.
- `tests/sim/townlife/config.ts` `BASELINE` is lowered to this branch's counts and never raised:

  | Check | Before | After |
  |---|---|---|
  | similar town pairs | 65 | 48 |
  | towns in overused templates | 37 | 33 |
  | similar gate-village pairs | 21 | 15 |
  | halls at top over half | 18 | 16 |
  | routes without a beat | 35 | 31 |
  | towns without a quest giver | 39 | 34 |
  | cloned interiors | 100 | 88 |

  Some of the drop between `9e8795e` and this branch may come from CORE's own changes. Every
  number is the count measured on this branch.
- The quests are not rewritten as `questChain`. They already run, show in the quest log with
  their giver, and pass CORE's quest tests. CORE's `show` and `escort` step kinds now make the two
  missing quest kinds possible; they are a good follow-up for this region.

## Needs from CORE (delivered by TOWNLIFE-CORE unless noted)

1. **Conditional NPCs.** `when` / `unless` on `npc` objects (`src/contracts/area.ts`), so a person
   can arrive or leave after a story step. This would allow roadblocks that a story beat clears,
   which the owner's goal B lists as an example.
2. **A party check.** A script condition or command that tests "the party holds a form / a type",
   for "show me a Kindrel" quests.
3. **A follow command.** An NPC follows the player to a place, for escort quests.
4. **Quest key items.** Keepsakes for new fetch quests (a gate pin, the survey notes). These are
   defined in `content/items/` (CORE). Only `lucky-float` exists today.
5. **Service exteriors.** `withServices` fixes a 5 × 4 footprint and the two roof colours. An
   option for footprint and roof (within the art kit) would let towns vary their service fronts.
6. **Shared interiors.** `world/interiors.ts` (the hand-drawn service-room kit) could move to
   `content/_lib/` so other regions can draw their own rooms the same way. `services.ts` keeps
   its template for regions that do not.
7. **DECISIONS.md.** Please copy the minor decisions below into `planning/DECISIONS.md`. That
   file is outside this track's paths.

## Minor decisions (for `planning/DECISIONS.md`)

- **Cradlewater keeps its straight row-11 boardwalk.** A test and the region intro need it; the
  town reads differently through its lagoon ring and green.
- **Each town's route edges stay where they were.** No route seam moved, so the routes' maps and
  the walkthrough stay valid.
- **Route beats are walk-in scenes, not spine scenes.** They play once, say lines only, and read
  only `tidewater-` flags, so they cannot change a story run's choices or battles.
- **Quest rewards are orbs, salves and held items only.** Held items are already store stock.
- **The poacher quest's step is the trainer's own defeated flag.** It counts even if Cole was
  beaten before the quest began, because the giver asks first and then thanks.
- **Two cast names changed.** "Auntie Brae" and "Captain Ysolde" clashed with Steward Ysolde
  Brae.

## Rulings needed from the integrator

- **Ministry foreshadowing (story).** The survey clerk says the berth is for "the Ministry's own
  [ships], not the guild's". This repeats the spine's hint and names no faction. Please confirm,
  or strike the line in `world/quests.ts` (`BERTH_QUEST`).
- **Widened flag rule (test).** `tidewater-npcs.test.ts` let Tidewater people read only
  `tidewater-` and `hall-tidewater-` flags. It now also allows the region's own trainers'
  defeated flags (`trainer-tidewater-…`) and its own areas' picked-up items
  (`item-<tidewater area>-…`). The quest steps need both. The intent ("reads only this region's
  flags") is kept.

## Tests added

- `tests/sim/regions/tidewater/townlife.test.ts` runs every quest through the real script engine
  against a fake runtime:
  - ask → step → return → reward, with the reward given once;
  - the catch quest is not finished by a win or a flight;
  - the battle quest counts a poacher beaten before it was asked;
  - the spots stay quiet outside their errand.

  It also checks the route beats:
  - one beat per route, on walkable tiles;
  - each beat plays once and only says lines or shows emotes;
  - no beat plays before the player has arrived in the delta.

  Finally, no town but the gate village is built along a full-width street, three or more rows
  deep (the old shared layout).

## Tests changed

- `tests/sim/world/tidewater-npcs.test.ts`:
  - The test "runs one side quest" (exactly 1) is replaced by three stricter tests:
    - a quest giver in every town, with every quest showing two tracker stages;
    - a mix of quest kinds (fetch, trainer battle, catch, wild battle, find a person);
    - no manuals or sellable finds as rewards.
  - The own-flags rule is widened as described above.
- `tests/sim/world/hall-way.test.ts`: the guide line to Stiltmoor Hall now reads "steps south".
  The hall island moved south-west, out of the top third, for TOWNLIFE-CORE's hall-position
  check. The rest of the assertion is unchanged.
- `tests/sim/townlife/config.ts`: the baselines are lowered (see "Merged from TOWNLIFE-CORE").
- `tests/e2e/slice/play.spec.ts` ("a real wild battle in the flats"). The test used to cross
  Stiltmoor by holding Right along the old straight street. It now walks the crooked pier: a
  shortest path on the compiled map, planned again after every step. Fixed people are walls;
  wanderers swap places. Its assertions are unchanged. Held-key legs were tried first and failed
  3 times in 4 under a two-worker load, because the player overshoots by a tile or two. The planned
  walk passed 4 of 4 under the same load. Two people were moved off the walking lines (the
  lamplighter and the flats guide), and the piers were widened to three planks. The pins the
  other specs use stay in place:
  - Stiltmoor (16, 16) on planks with water south (skiff boarding);
  - the boatwright at (8, 18), with the player at (7, 18);
  - Cradlewater's mending door at (5, 6), with the tiles (5, 7) and (5, 8) in front;
  - Wren at (2, 9);
  - the salve gift at (16, 9);
  - inside the Cradlewater mending house: the healer at (6, 4), the door at (6, 9) and the
    coach at (10, 7).

## Tests run

All of the following ran on the final branch, which includes the merge of `claude/townlife-core`:

- **Baseline:** on `main` at `9e8795e`, before any change: 297 test files passed (4429 tests, 1
  expected failure, 14 skipped).
- **`npm run check`:** passed (typecheck, lint, layers, purity, name scan, unit tests). 304 test
  files passed: 4504 tests, 1 expected failure, 14 skipped. This includes `tests/sim/townlife`
  (52 tests).
- **`TOWNLIFE_ENFORCE=1`:** no check names a Tidewater town or route. The one exception is the
  hall-position rule, which is global: two of Tidewater's four hall towns have the hall at the
  top, within the half allowed.
- **E2E, on desktop, phone-portrait and phone-landscape** (`npm run build:e2e`, then
  `playwright test --trace off`): 183 passed, 0 failed, 93 skipped (tests that run on one project
  only). Specs:
  - `world/`: tidewater, npc-core, skiff-board, fast-travel, characters;
  - `campaign/`: econ, sightCue, regions (the `?test=1&region=tidewater` starts);
  - `slice/`: saveQuit, play, combos, fix3a, fix3b, classes;
  - `story/slice-story`;
  - `screens/`: catalog-map, shell, kindrel, quest-log;
  - `audio/render`.
- **The Stiltmoor crossing in `slice/play.spec.ts`,** under a two-worker load: 4 runs out of 4
  passed.
- **Frame rate:** no system code changed. The new rooms are small, and the towns hold about as
  many props as before (a few lanterns, trees and stacks each).

## Roadside healers (owner decision v0.73), after merging `claude/integ-w37` at `b589d2f3`

The integrator asked each region for a roadside healer on every route stretch more than 110
steps from a heal (`LONG_STRETCH_STEPS`). Tidewater had two: Fogreed Maze (188 steps) and
Cinderfen (128 steps). Two healers now bring every Tidewater route tile within reach. The worst
walk is now 105 steps. Both use `T.healFolk`, so they heal but are never a wake-up point.

| Route | Healer | Where | Rest spot |
|---|---|---|---|
| Fogreed Maze | Camp nurse Linnet (`camp-nurse`) | (14, 29) | The reed cutters' camp: six reed tiles at x 12–14, rows 28–29, cleared to mud, so she does not stand in the wild grass. She stands in its corner nook, which blocks no corridor. |
| Cinderfen | Spring medic Tovah (`spring-medic`) | (24, 16) | The warm ash between the mud cones and the springs: open ground, not hot mud, and no path's only lane. |

Each healer has a greeting and a farewell that points to the nearest mending house (Lantern
Market's, Upriver Mill's).

Both places were chosen by measuring, not by eye: for every open tile of each route, the region's
heal coverage was computed with a healer standing there, and the best rest spot was taken.

### Tests

- **`tests/sim/campaign/heal-coverage.test.ts`:** Tidewater's case is unpinned (`it.fails` →
  `it`) and passes.
- **`tests/sim/balance/starwell-first-hall.test.ts` (changed).** The test asserted that the
  other regions have no route medic at all (`medicBefore.size === 0`). Its comment says what
  it means: their first-leg numbers do not move. `firstLeg().medicBefore` counts trainers in any
  area with a medic, so Tidewater's later-route healers tripped it. It now asserts exactly the
  stated intent: no medic rests a trainer of that region's first leg. The assertion is no looser
  for the first leg, and it holds as every region adds v0.73 healers.
- **`npm run check`:** one failure,
  `tests/sim/no-grind/no-grind.test.ts` › "brings the hall team to every hall…" (41 Masterful
  arrivals, at least 42 wanted).
  - It fails the same way on `claude/integ-w37` (`b589d2f3`) itself, without these changes.
  - Roadside healers give no XP, so they cannot change it.
  - It belongs to the no-grind/balance track. **Integrator: please route it there.**

  Everything else passes: 355 of 356 test files, including the townlife checks.
- **E2E on desktop, phone-portrait and phone-landscape** (`world/tidewater`, which starts every
  Tidewater area including the cleared maze; `campaign/regions`; `world/fast-travel`): 29 passed,
  0 failed, 40 skipped by design.

### Addendum: merged `claude/integ-w37` at `5e41aaa3`

- **`starwell-first-hall.test.ts`:** I took the integrator's version, which lists per region how
  many trainers share an area with a roadside healer. That makes my earlier edit of this test
  obsolete. **Tidewater's count is now 5** (it was 0):
  - Fogreed Maze: Ash (`tidewater-maze-ash`) and Bree (`tidewater-maze-bree`);
  - Cinderfen: Hamid, Corwen and Tess (`tidewater-cinderfen-hamid`, `-corwen`, `-tess`).

  None of them is on Tidewater's first leg; the first leg ends at Stiltmoor's hall, story 100.
  The test now also lists those five ids and checks that no first-leg trainer is among them, as
  it does for Canopy.
- **`npm run check` on this merge:** it passes in full, 356 of 356 test files (5796 tests, 47
  expected failures, 14 skipped). The no-grind failure noted above is fixed on the new base.
