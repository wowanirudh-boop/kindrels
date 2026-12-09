# TOWNLIFE-iron-capital: status

Branch `claude/townlife-iron-capital`, from `main` at `9e8795e`. Audit: `AUDIT.md` (all four
owner problems in scope were real here). Scope kept to `content/regions/iron-capital/`,
`planning/townlife-iron-capital/` and one new region test file
(`tests/sim/regions/iron-capital/townlife.test.ts`, see "Rulings").

## Towns

Every town now has a hand-authored layout with its own shape, a landmark and its own roof
palette (a town legend extending `IRON_CAPITAL_LEGEND` with existing tile names). No hall sits
in the top third on a straight path down, and no town has a full-width east–west road band. Map
sizes, seam openings, warp ids and destinations, and every object id are unchanged; positions
moved. Shots: `shots/<town>.png` (desktop, `?scene=slice&quiet=1`).

| Town | Shape and landmark | Enterable rooms beyond the services |
| --- | --- | --- |
| Cinder Gate | Village round the steaming cinder spring; the road comes in by the lift gantry, bends north round the spring and leaves south-east. Clay roofs, L-shaped bakery, the old smith's forge. | — (first town; services only) |
| Foundry Ward | Oval ring road round the Great Foundry (stacks, vents, casting yard with crane and ore); tenement rows and alleys outside; ore yard NE; hall SE off a brazier forecourt. | `foundry-ward-casting-floor` (molten channel, Foreman Brandt, Pourer Agata, shift board with names crossed out); `foundry-ward-tenement` (Hela's family, Bolt's tin draw tag by the door) |
| Canal Ward | Three canals cut four islands joined by four quay bridges; Lock Nine's gates across the East Cut with the inspector on the lower-gate walkway; a harbour between the bonded wharf (W) and the Ministry mole (E). | `canal-ward-lock-house` (levers, tide board, the Ministry seal on a lever); `canal-ward-boat-shed` (the boatwright who built the skiff, hulls "taken for the Iron Fleet") |
| Old Quarter | Crooked stone lanes; walled Clock Tower Square with four offset gates and the tower in the middle; the Citadel's steps NE; hall SW behind the row houses. | `old-quarter-clock-tower` (gears, the silent broadcast horn); `old-quarter-assembly-rooms` (benches, petitions board, Clerk Matej on the three-district rule) |
| Grainhold | One winding lane past the mill pond, through the orchard to the harvest-fair ground; farmsteads set back behind fences and hedges; the hall a red barn SE. | `grainhold-farmhouse` (Jana's: hearth, harness, fair rosettes, Grandad Vojta); `grainhold-mill` (water race, millstones, sacks chalked for the depot) |
| Quarrytown | Crescent under the quarry face: three benches with ramps, the mine door on the middle bench; adobe rows with flat roofs on the outer curve, a dry wash, the water tank and hall on the west horn. | `quarrytown-foremans-shed` (survey maps, the shift board with a name struck out and pencilled back); `quarrytown-canteen` (long tables, the Ministry's forty-wagon stone order) |
| Portwatch | Harbour crescent: breakwater to the lighthouse, the netmender's pier, a landing stage, the fenced Iron Fleet berth with three grey hulls; warehouses on the quay; streets climb east; hall on an east terrace. | `portwatch-lighthouse` (logbook of fleet arrivals, Keeper Arne); `portwatch-harbour-office` ("Every ship files its course", Clerk Wenna: sets up the handoff's charts) |
| Timberfall | Clearing town on a meandering river with three crossings; sawmill with mill race, weir and wheel on the west bank; timber houses among pines; the fire hall SE by three charcoal kilns. | `timberfall-sawmill` (saw benches, the loft ladder "Knock first."); `timberfall-lodge` (trail map with the net pins, ringed-Kindrel ledger) |

Measured with TOWNLIFE-CORE's checker (`tests/sim/townlife/analysis.ts` on
`claude/townlife-core`, run locally, not committed here): Iron Capital towns in pairs above 0.55
similarity went from 19 to 0; Iron Capital routes between towns without a beat from 2 (by its
definition) to 0; every Iron Capital mending house and store is now its own room.


## Interiors

- `world/interiors.ts`: region-local helpers `mendingHouse`, `store`, `room`. They build
  hand-authored rooms from ASCII with the shared ids (`SERVICE_NPCS`, `SERVICE_DOOR`,
  `SERVICE_ENTRANCE`, `mendingHouseId`, `storeId`), so `T.mendingHouse` / `T.store` triggers,
  the respawn ("wake beside the healer") and the heal command work unchanged. Every room tile is a
  tile name the environment art already paints (`content/art/environment/materials.ts`).
- Every town's mending house and store is now its own room (size, décor, arrangement, a local
  detail sign). Kept readable: the healer in a gap of a desk row facing the door with open floor
  in front; the clerk in a gap of the counter; the door on the bottom row.
- Each town's other enterable buildings: `world/<town>-<room>.area.ts`, listed in
  `world/rooms-<town>.ts` (`<TOWN>_ROOM_AREAS`, spread into `IRON_CAPITAL_AREAS`), with their
  people's lines in `<TOWN>_ROOM_FOLK` (re-exported from `scripts.ts`).
- The seven halls kept one 18 × 14 plan; each now has a themed floor plan (casting floor, coil
  grid, vats, sparring rings, inner-wall maze, twin doubles courts, kilns). Trainer spots, door,
  spawn unchanged.

## Routes: one story beat each (at least)

| Route | Beat |
| --- | --- |
| Smelter Road | Scene `iron-capital-draw-notice`: the Ministry crier reads the draw notice at the road post; Matyas the vent tender (Cinder Gate's scouting errand) stands by the vents; a draw-notice sign. |
| Slagfield | (existing) the smokestack-yard scene; a drill trainer's line about the loud stacks. |
| Depot Row | (existing) the spine's depot scenes and the kennel keeper (Bolt). |
| Frostline Pass | Scene `iron-capital-frost-patrol` (after the depot visit, until draw night): the depot sergeant hunts a deserter, slowly; Private Lenz hides behind the rocks with his issued Kindrel, and his lines move on with the story. |
| Harvest Lane | Scene `iron-capital-draw-courier`: the courier's cart scatters the fields; Farmhand Vit and Grainhold's runaway Fieldbore (catch quest). |
| Quarry Track | Carter Bohus and the Citadel stone convoy sunk in the deep sand (lines change after the story); a surveyor trainer's line about it. |
| Tideway Cut | Scene `iron-capital-fleet-tender`: an Iron Fleet tender orders the channel clear; Piet on the sandbar counting "crates that breathe" (Portwatch's quest). |
| Sawmill Trail | Officer Pech's requisition crew netting the ferns for the draw quota (Timberfall's battle quest), with a warning sign. |

Six route trainers now open with a line about their road's events (`trainers/routes.ts`).

## Quests (`world/quests.ts`; Bolt's in `scripts.ts`)

| Town | Quest | Giver | Steps | Reward |
| --- | --- | --- | --- | --- |
| Cinder Gate | Is the road open? | Carter Hedvika (`cinder-carter`) | ask Matyas on Smelter Road whether the blown vents are sealed (scouting talk) → back | Keen Orb × 2 |
| Foundry Ward | Word from Bolt (existing) | Hela (`foundry-mother`) | ask the kennel keeper on Depot Row → back | Breath Bead |
| Canal Ward | Lock Nine | Lockkeeper Vesna (`canal-lockkeeper`) | battle Inspector Rauch on the lock quay → back | Sight Lens |
| Old Quarter | The Assembly petition | Petitioner Lida (`quarter-petitioner`) | names from the dockmaster (Canal Ward), the miller (Grainhold) and the sawyer (Timberfall) → back | Calm Pendant |
| Grainhold | The runaway plough-puller | Farmer Jana (`grainhold-ploughwife`) | on Harvest Lane, tire out or catch the runaway Fieldbore (wild battle; fleeing keeps it open; a catch keeps it) → back | Whole Tonic |
| Quarrytown | Kolja's long shift | Foreman Radek (`quarry-foreman`) | find Kolja past the Deep Mines' dark galleries (needs the lantern) → back | Keen Orb × 3 |
| Portwatch | The boy on the sandbar | Netmender Ola (`portwatch-netmender`) | find Piet on a Tideway Cut sandbar (needs the skiff) → back | Deep Salve × 2 |
| Timberfall | Nets in the ferns | Forester Hanka (`timberfall-forester`) | battle Officer Pech on Sawmill Trail → back | Bark Vest |

Kinds: scout a road ×1, find a person ×2, ask after a Kindrel ×1, battle ×2, catch ×1, multi-town story steps ×1.
Rewards are consumables or plain held items: no crest manual, nothing from
`CREST_MANUALS`, at most three of anything (the test checks). The two quest opponents are
script-only Dominion trainers (`IRON_CAPITAL_QUEST_TRAINERS`, `trainers/story.ts`), so the
"three per route, one per town" placement count is unchanged. Quests use the existing quest shape
(flag stages; `content/_lib/sideQuest.ts` for the talk errands) and show as side goals.

### After merging `claude/townlife-core` (516aacaf)

- `giver` added to the quests built in `world/quests.ts` (the `sideQuest` ones get it from CORE).
- Cinder Gate's middle rows and columns were almost all open ground, which put it in the
  overused "no hall, road both ways" gate-village template; steam vents and ore heaps now break
  those lines (placed on plain ground only, reachability checked). Its similarity to the other
  regions' gate villages is now 0.42–0.49 against CORE's 0.4 gate threshold; those pairs also
  need the other villages' tracks.
- `tests/sim/townlife/config.ts` BASELINE lowered to this branch's counts (never raised):
  similar town pairs 65 → 45, towns in overused templates 37 → 29, gate-village pairs 21 → 20,
  halls at top over half 18 → 11, routes without a beat 35 → 31, towns without a quest giver
  39 → 32, cloned interiors 100 → 84. In the checker's report no Iron Capital town is in a
  similar pair, an overused template or a cloned room, and no Iron Capital route lacks a beat.
- `npm run check`: exit 0; 304 files, 4515 passed, 1 expected fail, 14 skipped
  (`tests/sim/townlife` included).
- e2e rerun on the merged build, all three projects: 27 passed, 41 skipped by design, 1 failed:
  `story-trainer-ids.spec.ts` on desktop could not find "Kasimir" on the battle screen (the
  battle had started; the page text showed only "Go, Brimbub!" onwards, so the name had already
  left the screen at `speed=0`). The player does not walk in that spec, the arrival scene is
  unchanged by this track, and the spec passed on phone-portrait in that run and in 5 of 6
  completed desktop reruns (a seventh failed to start its web server). Reported as a flaky
  timing check, not loosened.

## Needs from CORE

- **Shared interiors API.** `world/interiors.ts` builds the service rooms in the region because
  `content/_lib/services.ts` has one hard-coded room. When CORE's per-town interior and exterior
  API for `withServices` lands, these rooms can move onto it; the ASCII and spots are ready.
  The service exteriors are still the shared 5 × 4 red- and blue-roofed boxes.
- **Store second tip giver.** As before (`world/services.ts`, `STORE_REGULAR`): a second store
  slot in `T.store` would remove the region workaround.
- **Quest step kinds.** Battles, the catch and the petition are built in `world/quests.ts` on the
  existing flag-stage quest shape. When CORE's multi-step quests (defeat a trainer, catch, show a
  Kindrel, bring an item) land, these can be rewritten on them. "Show a Kindrel" and new
  keepsake items (`content/items/keepsakes.ts`) were not possible without CORE, so no quest uses
  them.
- **Checker gap.** `allCmds` in CORE's `analysis.ts` walks `then`/`else`/`script` but not a
  `battle`'s `win`/`lose` or a `wildBattle`'s `caught`/`fled`, so a quest step that sets its flag
  after a battle does not count as a beat. Iron Capital no longer depends on it (each such road
  also has a scene), but other regions may.

## Rulings for the integrator

1. **A region test file outside the region folder.** `tests/sim/regions/iron-capital/townlife.test.ts`
   is new (the existing region tests live in that folder). No existing test was changed,
   loosened or skipped.
2. **Decisions log.** CLAUDE.md asks for minor decisions in `planning/DECISIONS.md`; the track
   brief limits this track to its own folders, so they are in
   `planning/townlife-iron-capital/DECISIONS.md` for the integrator to fold in.
3. **Hall and service positions moved** in most towns (hall doors, metro stairs, mending houses,
   stores, four town trainers). No test pinned them; e2e and sim tests pass.
4. **Cinder Gate's quest** is a road-scouting errand, not a "relative hasn't written" one, after
   the integrator's audit noted that shape in five regions.

## Tests run

- `npm run check` (typecheck, lint, layers, purity, namescan, all unit tests): exit 0; 298 files,
  4458 passed, 1 expected fail, 14 skipped.
- `npm run build:e2e`, then (stale `vite preview` killed first) `npx playwright test
  tests/e2e/world/iron-capital.spec.ts tests/e2e/world/fast-travel.spec.ts
  tests/e2e/campaign/regions.spec.ts tests/e2e/campaign/veteran.spec.ts
  tests/e2e/story/story-trainer-ids.spec.ts --trace off` on desktop, phone-portrait and
  phone-landscape: 28 passed, 41 skipped (the specs skip phone projects by design); exit 0.
  The area tour visits all 57 Iron Capital areas (14 new rooms).
- New `tests/sim/regions/iron-capital/townlife.test.ts` (9 tests): a quest per town started in
  town, mixed kinds, economy-safe rewards, a beat on every road, and the battle (won and lost),
  catch (fled then caught), petition and talk quests played through the script engine.
- Once, under parallel load, `endgame-tournament.test.ts` hit its 5 s timeout; it passes alone
  and in the full `npm run check`.

## Roadside healer (owner decision v0.73; merged `claude/integ-w37` @ b589d2f3)

- One roadside healer covers all three long stretches: Hut medic Irena (`depot-hut-medic`,
  Depot Row (24, 10)), at a warming hut where the depot road meets the north road to the cliff
  climb, beside the three-wide road, off the snowdrift habitat, with a `hut-sign`. Trigger
  `T.healFolk` in `world/roads.ts` (heals, never a wake-up point).
- Worst route tile after it: 88 steps (Slagfield, Smelter Road via Irena; Sawmill Trail,
  Tideway Cut via their towns), under `LONG_STRETCH_STEPS` = 110. Frostline Pass needed no
  second healer. Iron Capital's case in `tests/sim/campaign/heal-coverage.test.ts` is unpinned
  (`it.fails` → `it`) and passes.
- `npm run check`: typecheck, lint, layers, purity, namescan pass; tests 5781 passed, 51 expected
  fail, 14 skipped, **1 failed**: `tests/sim/no-grind/no-grind.test.ts` "brings the hall team to
  every hall … (never Overpowered)" (41 Masterful halls, wants 42). It fails the same way on a
  clean checkout of `claude/integ-w37` @ b589d2f3 with none of this track's changes, so it is
  pre-existing in the base; not touched here (balance is another track's).
