# TOWNLIFE-starwell: status

Branch `claude/townlife-starwell`, from `main` at 9e8795e. Audit: `AUDIT.md`, same folder.
Owner direction 2026-12-09. Goals A–E are below; goal 3 belongs to BATTLE-INTRO.

## A. Towns: six new layouts

Each town is hand-drawn as its own shape, tied to its story and climate. Every map keeps:

- its size;
- its seams, at the same edges and ranges;
- its spawn;
- its hall, every warp, every story NPC id and the item hand-overs.

| Town | Shape | Landmarks | Also enterable |
|---|---|---|---|
| Wayspring | A walled caravanserai: the road from the arch runs through the courtyard and out of its east gate | The way spring in its basin, with the dry stone channel that used to carry its overflow; braziers at both gates; market stalls; the drovers' pen outside the south gate | Spring keeper's house (the well stone scratched for every dry year) |
| Oasis Rest | A ring road round the broad shade pool and its palm island, with four roads off it like spokes | The pool and the keeper's well head; Nightwatch Hall between its lamps; the caravan market under bunting; the date grove | Well house (the gauge stick a hand lower) |
| Canyonmouth | Inside the canyon: the walls close in, and the street switchbacks across the floor; a ledge is cut into the north wall | Hall and guild door carved into the rock; red rocks the wall shed lie where they fell; the rockfall yard dug into the south wall | Rope guild hall (the tally of shed rocks) |
| Grassreach | A farm town round a great sun-clock: a round paved plaza ringed by 12 pillars round a gnomon; a hedged lane out east | The sun-clock and its lamps; barley strips; the goat paddock; target posts at the hall | Lamplighter's workshop (the almanac: "light lamps by hand") |
| Fogwharf | A pier town: a quay along the shore, piers into the sea, stilt houses | The hall on a platform out on the water; the lighthouse at the end of its pier; cranes; net racks | Lighthouse (the fog log: airships counted inland) |
| Starwell | Three terraces held by ice-stone walls; one straight avenue (the Star Walk) climbs through both walls to the dome | The dome; the arena gate and the hall face each other across the walk; lamps along the walk | Chart room (the seismograph counting blasts) |

New legend tiles: adobe wall, plaza, fence, brazier, stilt house, stone house, hedge, crop rows, red rock, sun plaza, astra paving, lighthouse, crane, fountain, stone channel, ore heap, bunting. Each uses a key the art kit already has (`content/art/environment/materials.ts`), so no art fell back.

The service buildings keep the shared 5 × 4 stamp and its red and blue roofs, so they stay instantly readable. Each one moved to a spot that suits its town's layout.

## C. Interiors

`world/interiors.ts` builds each room from a hand-drawn map.

- **All 12 service rooms are new: no two mending houses or stores are alike.** Every room keeps the readable parts:
  - the healer or clerk stands in the one gap of the counter, across from a bottom-wall door;
  - the tile in front is free, so a beaten player wakes there;
  - the coach and the folk are in the room.
- **What changes per town:**
  - size (9–12 rows, 11–15 columns) and shape (round, L-shaped, cave);
  - floor: sun plaza, terra, stone, tile, plank and ice;
  - décor: spring basins, shade pools, fossils, a floor sun-clock, whale bones, astra crystals and a floor lens;
  - a notice of the town's own, beside the usual notice.
- **The store regular** now stands at a spot chosen per room. `store-regular.ts` keeps only the id.
- **Six landmark rooms**, listed in the table above. Each has one or two people with their own lines.

## D. Quests: one per town, six kinds

`world/quests.ts` holds them. The fetch quest uses the shared `sideQuest` builder. The others use a small staged-errand builder in the same file:

- same flags (`starwell-quest-<id>-…`) and same quest shape;
- exported through `STARWELL_QUESTS`, so the goal tracker and quest log show them.

| Town | Quest | Kind | Giver → steps | Reward |
|---|---|---|---|---|
| Wayspring | Salt in the spring | fetch | Spring keeper Mirela (courtyard) → a salt crystal on the salt lake crust (appears once asked) → back | 3 Mending Salves |
| Oasis Rest | The well reading | talk | (NPC-REGION's, unchanged) | 5 Dune Orbs |
| Canyonmouth | The stone-shover | battle | Yard boss Ines (rockfall yard) → Rope hand Rook by the Slot Canyon's stone pocket: a wild Outcrag shoving rocks (win or catch) → back | 2 Stamina Draughts |
| Grassreach | The stray in the meadow | catch | Herd mother Briony (paddock) → Herd boy Tam at the steppe meadow: catch the stray Gazkin (only a catch counts) → back | 3 Keen Orbs |
| Fogwharf | Lost in the fog | find a person | Fisher Bram (quay) → his daughter Lio on the Fog Coast's far beach; she walks home → back | 2 Deep Salves |
| Starwell | The blast count | story steps (3) | Seismograph clerk Rosalind (chart room) → the claim's clerk in the Ember Fields (log: 41 charges, matching Quell's count) → Duneward's scribe at the salt lake (17 wells) → back | 1 Calm Pendant |

**Economy.**

- No crest manual is given as a reward.
- No sellable find is given: the salt crystal is taken back.
- No reward is more than 5 of one item.
- One held item, given once.

## B. Routes: a scene on every route

`world/events.ts` holds them. Each is an `enterTile` scene that plays once (`starwell-beat-<route>`). It sits on plain path tiles, never in grass, water or on a warp. The scenes ride with the story's world triggers (`story/world.ts`).

| Route | Scene | Leads to |
|---|---|---|
| Glass Dunes | A blast tremor rolls over the dunes; Hiker Rosa reacts | The crater |
| Slot Canyon | The red wall sheds a rock at your feet. **Side area:** the stone pocket on the rim is shut ("something keeps rolling rocks in") until the stone-shover is dealt with; a hidden Deep Salve lies inside | Canyonmouth's quest |
| Steppe Road | A herd bolts across the road; Tam's young one runs into the meadow | Grassreach's quest |
| Salt Lake Shore | Duneward's driver shows the old shore stakes: "we move again tomorrow" | The caravan story |
| Gallery Forest | An airship passes low over the canopy, every crate stencilled "S." | The buyer "S." (foreshadowing only, per the bible) |
| Fog Coast | Fog rolls in; a girl calls out for the bell | Fogwharf's quest |
| Ember Fields | A claim lookout holds you back while a charge goes off | The claim |
| Observatory Range | Quell's surveyors stake her no-digging line | The charter |

**Story consistency.**

- The blasting scenes stop once the charges are pulled (`starwell-guardian-calmed`), and the survey scene stops once the charter is signed (`starwell-story-done`).
- The fog scene stops once Lio is found.
- New route people: a wagon driver, a claim lookout, a claim clerk, a caravan scribe, a surveyor, the herd boy, the rope hand and the driftwood girl. Some react to story flags.

## E. No regressions: what moved and what was checked

**Moved.**

- **Hall doors:**
  - Oasis Rest: (31,6) → (32,6).
  - Canyonmouth: (23,6) → (21,5).
  - Grassreach: (25,6) → (31,6).
  - Fogwharf: (25,7) → (24,21).
  - Starwell: hall (37,14) → (38,17) and arena (9,14) → (8,17).
- **Trainer placements:**
  - Canyonmouth mason → (33,4).
  - Fogwharf dockhand → (30,24).
  - Fogwharf sailor → (10,22).
- **Townsfolk:** moved inside their own towns. No ids changed.

No test referenced any of these positions directly. The tests find doors and trainers from the data.

**Tests and checks run.**

- `npm run check`: passed. Typecheck, lint, layers, purity, namescan; 298 test files, 4457 tests passed, 1 expected fail, 14 skipped (all three unchanged from `main`).
- `tests/sim/regions/starwell/townlife.test.ts` (new, 22 tests). It checks:
  - town layouts are distinct, each town has its own landmark tiles and an extra enterable building;
  - service rooms: no two alike, counter-gap rule, free tile in front;
  - quests: one per town, mixed kinds, no crest manuals, own flags, every person exists;
  - route scenes: one per route, on path tiles, once each;
  - and it runs every quest through the script engine to the reward, plus the catch-only and the stone-pocket rules.
- Region and world suites, all green: `tests/sim/world/*` (Starwell, entry, towns, services, fast travel), `tests/sim/regions/starwell/*` (trainers, walk, wild) and `tests/sim/story/*`.
- E2E: see the end of this file.

## Checked against TOWNLIFE-CORE's measures

The integrator pointed me to TOWNLIFE-CORE's anti-sameness checks (`tests/sim/townlife/` on `claude/townlife-core`, not yet in `main`). I ran them on a scratch merge of this branch with that one. The merge was clean and was not committed.

- **Route beats:** Starwell has no route without a beat.
- **Quest givers:** Starwell has no town without one. The chart room counts as Starwell, through its door.
- **Service-room clones:** Starwell has none.
- **Town layouts:** the first run flagged Wayspring against Iron Capital's Cinder Gate at 0.57 (the limit is 0.55). Both plans were open sand round a road band. Wayspring now sits in a gully: cliff north and north-east, a palm grove south-west. After that change, every pair involving a Starwell town scores at most 0.52. The highest are Canyonmouth ~ Driftmere at 0.52, Canyonmouth ~ Lattice at 0.52 and Grassreach ~ Upriver Mill at 0.52.

When CORE lands in `main`, these follow-ups become possible. Each is small:

- the stone pocket becomes a CORE `roadblock`;
- Lio uses NPC `when`, so she is gone from the beach once found;
- the Wayspring fetch uses a Starwell keepsake instead of the Salt Crystal;
- a "show a Kindrel" step goes into one quest, through `townlife.showKindrel`;
- the errands move to `questChain`, so the quest log shows giver and story.

I did not build on CORE's branch, because it is not merged.

**Integrator's design notes, and where this region stands:**

- **Theme.** One word, "Stone Rush", carried by water and blasting. It drives every town problem, quest and route scene.
- **Layouts follow trade:** caravanserai, oasis crossroads, canyon guild town, farm town, harbour and observatory city.
- **Gates fit the region:** the stone pocket is shut by a rock-shoving Kindrel the blasts disturbed.
- **Faction footprints on routes:** claim stakes and the lookout, Duneward's moving wagons, the "S." crates overhead.
- **Trainer after-battle lines** already exist (NPC-REGION).
- **Not done here:**
  - Rival scenes at route exits: the rival schedule is the story track's.
  - A mechanical route gimmick (fog, heat): it needs engine support. The fog and blast scenes are story only.

## Rulings needed from the integrator

1. **A test outside my folders.** Content files may not import `vitest` (the layer rule `content-imports-contracts-only`), so the region's new checks live at `tests/sim/regions/starwell/townlife.test.ts`. Only this track touches that folder, so it cannot collide with a sibling. If you want it elsewhere, it moves as one file.
2. **The fetch quest's found-flag.** The shared builder's flag is `item-salt-lake-shore-quest-salt-spring-taken`, not `starwell-…`. Tidewater's float quest works the same way. `towns.test.ts` does not cover Wayspring, so nothing fails today. A rule that every town flag starts with the region id would need to allow `item-<region area>-…`.

## Needs from CORE

Items 1–3 below are covered by TOWNLIFE-CORE's branch (`keepsakes`, `townlife.showKindrel`, NPC `when`). They stay listed until it is in `main`.

1. **Key items for quests.** Only one keepsake exists (`lucky-float`, Tidewater). The Wayspring fetch uses an existing mineral (Salt Crystal) instead. Starwell keepsakes would fit better: Spring keeper's sample jar, Lio's driftwood, the blasting log. They would go in `content/items/keepsakes.ts`.
2. **A "show a Kindrel" command** (a party check, e.g. `party.has { type | form }`). The catch quest covers catching, but "show me a Kindrel of type X" needs an engine command; none is registered.
3. **NPCs that appear or leave on a flag** (`when` on `npc` objects, as items have). The rescued girl walks off but stands on the beach again after a reload, and a roadblock can't be a person who steps aside for good. Today's pocket uses a push-back tile instead.
4. **A service-building stamp with other footprints.** Starwell can't vary the 5 × 4 mending house and store outside: `withServices` is shared. The roof colours must stay, for readability.

## E2E

Run after `npm run build:e2e`, with stale `vite preview` servers killed first. Command:
`npx playwright test tests/e2e/world/starwell.spec.ts tests/e2e/world/starwell-entry.spec.ts tests/e2e/world/fast-travel.spec.ts tests/e2e/campaign/regions.spec.ts -g "starwell|Starwell|fast travel" --trace off`, on all three projects (desktop, phone-portrait, phone-landscape).

**Result: 7 passed, 8 skipped.** The skips are the specs' own desktop-only rules (`test.skip` by project), not new ones. What passed:

- the area tour: every Starwell area, the 6 new rooms included, loads with no page errors;
- the Wayspring intro walk;
- the `?test=1&region=starwell` start, with a wild battle in the grass and a battle against a placed trainer;
- fast travel to a mending house.

**Screens.** I looked at screenshots of the six towns and two rooms in the real renderer (1280 × 720). They had no page errors and nothing visibly broken: Wayspring's courtyard, gates and spring; Fogwharf's quay and piers; Canyonmouth's mending house in the rock.

**Frame rate.** No new per-frame work: the changes are map data, rooms and triggers.

## Roadside healers (owner decision v0.73; integrator request on base `claude/integ-w37` @ b589d2f3)

- **Merge.** `claude/integ-w37` is merged into this branch. The merge was clean.
- **Before.** Starwell's only long stretch was the Ember Fields: 153 steps at the far south-east corner, and 793 of 1036 tiles over `LONG_STRETCH_STEPS` (110).
- **One healer added:** Claim medic Saffi (`camp-medic`, `T.healFolk`).
  - She stands on the basalt beside the claim camp at (43,20): open ground, not cinder grass, and not on a single lane.
  - Her farewell points back west to Canyonmouth's mending house.
  - She heals but is not a wake-up point (no `setRespawn`).
- **Unpinned.** Starwell's case in `tests/sim/campaign/heal-coverage.test.ts` is now `it`, and it passes. Glass Dunes was already covered by Caravan medic Idris.
- **`npm run check`.** Typecheck, lint, layers, purity and namescan pass. Tests: 355 of 356 files pass; 5781 tests passed, 51 expected fail, 14 skipped, 1 failed.
- **The one failure is not from this branch.**
  - Test: `tests/sim/no-grind/no-grind.test.ts`, "brings the hall team to every hall … (never Overpowered)". It expects at least 42 Masterful halls and gets 41.
  - It fails the same way on a clean checkout of `claude/integ-w37` @ b589d2f3 without this branch.
  - It is outside this track's folders, so I left it for the integrator.
