# GAP-PERFBAL status

Branch `claude/gap-perfbal`, based on `claude/integ-w28` (828aa709). It merges `origin/claude/starters-core` (at "DONE merge", d62db33f) and `origin/main`. Minor decisions are in `planning/decisions/gap-perfbal.md`.

## 1. Desktop world frame rate

**Gate:** `tests/e2e/world/world.spec.ts`, "runs a loop at 60 fps" (floor 58 fps, desktop, 960 × 540, `fx-big`). The gate, its timeouts and its CPU budget are unchanged.

**Profile.** A Chromium trace of the 6-second run loop showed the following:

- Main-thread game work was 0.5–0.6 ms per frame.
- The GPU process spent 13–15 ms per frame in WebGL. The main thread waited on it in `GLES2::ReadPixels`, the software compositor's readback.
- The scene draws very little: 4 ground chunk images, 10 water glints and 1 actor (15 objects).
- Actor count, NPC loops, text objects and per-frame allocations were not the cost. Hiding the camera gave 60 fps.

The cost was the canvas's 4× multisample buffer.

**What I tried** (each measured with the trace and the same run loop):

| Variant | GPU work per frame | fps |
|---|---:|---:|
| Base (multisampling on) | 13.1–15.2 ms | 55.7–58.7 |
| Multisampling off (`antialiasGL: false`) | **8.3–8.5 ms** | **59.7** |
| Stencil off | 12.6 ms | 58.8–59.2 |
| One texture unit per batch | 12.7–13.2 ms | 58.7–59.3 |
| World camera through its own framebuffer (`setForceComposite`) | — | 46.9–51.9 (worse) |

**Fix.** `src/game/boot/renderOptions.ts` sets `antialiasGL: false` on the game canvas. Texture filtering stays on.

**Results:**

| Run | Before | After |
|---|---:|---:|
| Gate alone, 3 runs | 55.2 fps (fail) | 59.7, 59.7, 59.3 fps (pass) |
| Gate with every world spec in parallel (34 passed) | — | 59.3 fps |

Main-thread p95 is 0.5–0.9 ms against the 8 ms budget.

**Test.** `src/game/boot/renderOptions.test.ts` pins the option. The e2e gate itself is the behavioural test.

**Visual cost.** Shapes drawn with Graphics now have hard edges: the battle pad ellipses, rings and portrait card corners. Compare `battle-pad-msaa-on.png` and `battle-pad-msaa-off.png` in this folder. Creature art and tiles are textures and do not change. See the integrator list below.

## 2. Starwell's first hall

**Target** (GDD §20 R01: Normal is "challenging but not punishing"; curve1): a naive first-time player wins the first hall within 2 tries in 87–100% of runs.

**Harness.** `node tools/balance/run.mjs full --only=naive`, 60 runs per region, using STARTERS-CORE's real regional trios.

**Diagnosis.** The per-starter, per-battle breakdown (a probe on the naive harness) showed two things:

- Starwell's first hall sat at band 240–260. That is higher than the other regions' first halls; Tidewater's juniors are at 130–180.
- The master lost the most runs for Hailcub and Gusherpup.

The route before the hall is also a heavy wall: 4.8 losses per run. Rope Hand alone beat Hailcub 26 times in 20 runs. I left the route alone (see the deferred list).

**Change.** `content/regions/starwell/trainers/progress.ts` moves the Canyonmouth Hall master's band from 240–260 to 200–220. The juniors follow automatically. Teams, starters, stats, learnsets and anatomy are unchanged.

| Region | Within 2 tries: before | After | Won on try 1: before | After | Master ace: before | After | Party level at the hall |
|---|---:|---:|---:|---:|---:|---:|---:|
| Starwell | 62% | **92%** | 58% | **85%** | 9.8 | 8.2 | 9.1 |
| Starwell, intermediate step (220–240) | — | 75% | — | 63% | — | 9.0 | 9.1 |

The other regions are unchanged (Tidewater 83%, Terrace 100%, Fjord 98%, Canopy 80%).

**Per starter**, within 2 tries. The methods differ, so this table is indicative only: "before" is STARTERS-CORE's separate run of 60 runs per starter, and "after" is my probe of 20 runs per starter on another seed.

| Starter | Before | After |
|---|---:|---:|
| Gusherpup | 62% | 95% |
| Cogwhorl | 75% | 100% |
| Hailcub | 53% | 90% |

**Test.** `tests/sim/balance/starwell-first-hall.test.ts` runs 60 naive runs with Starwell's trio and asserts at least 87%. With the old band it fails (72% on its seeds). It also pins the band.

## 3. Speedrun-g findings

The report (`planning/playtest/speedrun-g/REPORT.md` on `origin/claude/speedrun-g`) was played on integ-w24. Most of its items were fixed after it by FIX3a, FIX3b and STARTERS-CORE. I triaged each item against the current code.

| Report item | Status |
|---|---|
| No directional guidance to hall 1; tracker stale at transitions; map marker (top 1, 13, 15; bugs 1) | Fixed earlier (FIX3a: walking router, skiff-first goal, live position, map marker) |
| Starter picked by an Enter burst; healer re-talk loop; battle focus on the foe panel or the Log (top 7, 8, 9; bugs 2, 3) | Fixed earlier (FIX3b) |
| Practice battle losable; orbs; shop not found (top 4, 11) | Fixed earlier (STARTERS-CORE welcome: fair practice, five orbs, "blue roof" store line) |
| **Default Enter repeats the last move even when it is Weak (top 6)** | **Fixed here.** The Fight list drops a last move tagged Weak or No effect against the foe now out, for the best tagged move (`defaultMoveId`, `src/game/battle/hints.ts`). Unit tests in `hints.test.ts`. The existing FIX2 focus e2e still passes on 3 viewports. |
| **Doubles move cards lose their Strong/Weak tags (§2, doubles)** | **Fixed here.** One tag against both foes, "▲ Strong vs one" when they differ (`combineHints`). Unit tests, plus a new e2e in `battle/battle.spec.ts` on 3 viewports. Before: no tag on any doubles card. After: every damaging card is tagged. |
| **Bug 8: "You dropped 82 marks while getting away" after a defeat** | **Fixed here.** The line is now "Your team is worn out. You lose N marks and hurry back to the mending house." (`src/game/slice/game.ts`). `tests/sim/slice/loop.test.ts` checks it. |
| Route-1 trainer wall (top 3), balance | Checked against the sims. curve1 changed the first leg after this report. With the new trios, Tidewater's first hall is at 83% within 2 tries, below the 87% band, with 2.4 route losses per run. Elmsprig is weakest at 67%. Not retuned here: my scope was Starwell. See the integrator list. |
| Wild-battle loss is a free warp home (§3), balance and economy | Not changed. This belongs to ECON. |
| Bug 4: heal ignores input for about 15 s | Not reproduced by FIX3b. Not checked again here. |
| Bug 6: skiff auto-embark on a Down step off a pier (top 10) | Deferred. It needs a movement rule (a confirm, or a bump before embarking). See the integrator list. |
| Bug 7 and top 12: Ricegrass meadow pocket; sparse grass | Deferred. This is map content (Tidewater world). |
| Bug 9 and top 15: defeated trainers block 1-tile paths | Deferred. This is NPC placement (NPC tracks). |
| Top 5: Cinderfen has no level warning | Deferred (content). |
| Top 14: hall 2 doubles have no intro | Deferred (hall content). The tags fix above makes doubles readable. |

## 4. The AI's prediction of foe switches (from SWITCH-K)

**Gap.** `foeOptions` predicted foe switches the switch rules forbid, because the view showed only the side's own limits.

**Fairness.** The foe's switches used, and the turns since each foe Kindrel came out, are both visible on the field. GDD §20's fair AI forbids unexecuted commands, secret stat changes and RNG manipulation. This information is none of those.

**Change:**

- `SideView.foe.switchLimit` is new. It is optional and additive in `src/contracts/battle.ts`, and the engine fills it from the same state as `own.switchLimit`.
- The prediction uses `foeMaySwitch` (`src/engine/ai/search.ts`).
- `determinize` gives the sampled foe side the same switch count and settle turns.

**Numbers.** Seeded Expert AI vs AI, seeds 7000+ (30 singles battles, 12 doubles). This counts the foe-slot turns where the old prediction expected a possible switch that the rules forbade:

| Format | Before | After |
|---|---:|---:|
| Singles | 598 of 1934 (30.9%) | 0 |
| Doubles | 150 of 283 (53.0%) | 0 |

**Tests.** `tests/sim/ai/foe-switch-limits.test.ts` checks four things:

- the watcher's `foe.switchLimit` equals the switcher's own, turn by turn;
- with no limits there is no data;
- the prediction agrees with the switcher's legal actions every turn;
- the sampled world blocks exactly when the real battle does.

`tests/sim/ai/fairness.test.ts` passes, along with all 75 AI, battle and engine test files (798 tests).

## Checks (v1)

- `npm run check` (after the merges) is green: typecheck, lint, layers, purity, namescan; Vitest 263 files, 4105 passed, 1 expected fail, 14 skipped.
- E2E, full suite on desktop, phone-portrait and phone-landscape (`--trace off`): **424 passed, 0 failed**, 221 skipped (the skips are by project), in 22 min. The 60 fps gate measured 59.5 fps inside the full parallel run. Earlier runs: the world specs alone gave 34 passed and 59.3 fps; `battle/battle.spec.ts` with `battle/input.spec.ts` gave 54 passed.

## Deferred (v1, now closed in v2 below)

The Starwell route wall, the Tidewater and Canopy first halls, and the speedrun-g items deferred in §3 were closed in v2.

## Integrator rulings (v1 questions, answered 2026-12-08, provisional)

1. Canvas multisampling off is accepted. The battle look must keep smooth edges, so its shapes are baked to antialiased Canvas 2D textures (v2 §A).
2. Skiff: stepping off a pier onto water asks "Board the skiff?" (Yes/No). There is no auto-embark (v2 §B).
3. Tidewater and Canopy first halls go into the 87–100% band, the same way as Starwell (v2 §C).
4. The doubles "vs one" wording is approved.

## v1 final merge

`origin/main` at edda4559 (PR #121, integ-w28) merged cleanly. It changed only `tests/e2e/slice/fix3a.spec.ts`. After the merge, `npm run check` was green (263 files, 4105 passed) and `slice/fix3a.spec.ts` passed (3 passed).

# v2: integrator rulings and the deferred items

## A. Smooth battle shapes without multisampling

`src/game/battle/canvasShapes.ts` paints shapes with Canvas 2D, which antialiases, onto one texture each. The images are redrawn only when the layout or the targets change, never per frame. It covers:

- the field (sky, band, ground and the pads);
- the doubles target rings;
- the trainer portrait card and its frame.

The stub fixture art (test-only placeholder shapes) is unchanged.

**Smoothness.** I counted the pixels blended between the pad-edge colour and the ground or pad fill, at 1280 × 720:

| Build | Blended edge pixels |
|---|---:|
| Multisampling on (v0) | 1823 |
| Graphics, multisampling off (v1) | 479 |
| Canvas 2D (v2) | **1805** |

**Images** (in this folder):

| Image | Shows |
|---|---|
| `battle-pad-msaa-on.png` | v0, multisampling on |
| `battle-pad-msaa-off.png` | v1, aliased edges |
| `battle-pad-canvas2d.png` | v2, pads smooth again |
| `battle-bust-canvas2d.png` | v2, portrait card with smooth corners |

**Frame rate.** The world gate still passes: 59.7 fps.

**Tests:**

- `src/game/battle/canvasShapes.test.ts` checks the colour and path helpers.
- The new e2e `battle/smooth-shapes.spec.ts` (desktop) requires more than 1200 blended edge pixels.
- All battle e2e specs pass on 3 viewports (68 passed).

## B. "Board the skiff?"

- `WorldSim` has a new option, `askBoard`. A step by input from a dry tile onto water is blocked with reason `board`.
- The world systems then ask "Board the skiff?" with Yes and No:
  - **Yes** walks the one step. A scripted walk is never asked.
  - **No** keeps the player ashore. Holding the key at the same spot and facing does not ask again; moving or turning resets that.
- Only scenes with the world systems attached ask, so the world fixtures behave as before.
- The bump sound does not play for the question.

**Tests:**

- `worldSim.test.ts` has 4 new cases: no asking boards at once, a held Down reports `board`, No does not ask again, and Yes boards.
- The new e2e `world/skiff-board.spec.ts` covers No and Yes on desktop, phone-portrait and phone-landscape (6 of 6 pass).
- `slice/saveQuit.spec.ts` (save on water) now answers Yes. That is the only change to it.

## C. Tidewater and Canopy first halls

Same harness and method as Starwell: the hall first, then the route only where the hall alone could not reach the band.

| Region | Within 2 tries: before | After | Try 1: before | After | Master ace: before | After |
|---|---:|---:|---:|---:|---:|---:|
| Tidewater | 83% | **100%** | 45% | 95% | 7.7 | 7.0 |
| Canopy | 80% | **90%** | 68% | 77% | 5.4 | 5.0 |

**Tidewater** (Stiltmoor Hall):

- Master band 190–200 → 170–180, and the juniors 30 lower.
- Levels alone stopped at 88%. Grass starter Elmsprig kept losing to junior Osk's Folihop (Air/Grass) at any level, so Osk now leads with Langlet (Water, in the hall's theme). That team change gave the rest.
- The hall area's band window in `plan.ts` was widened to 100–200 to admit the juniors.

**Canopy** (Rootfall Hall):

- Master band 130–150 → 110–130, and the juniors to 75–105.
- The region's own check says a master must top every trainer before it. That moved the trail's two top route trainers, Nightwalker and Scholar, to 80–105.

**Tests.** `tests/sim/balance/first-halls.test.ts` runs 60 naive runs per region and asserts at least 87%, and pins the retuned values. The region validators pass.

## D. Starwell's route wall

**Diagnosis.** Lowering route levels does not lower the losses, and it costs hall wins:

| Variant | Route losses per run | Hall within 2 tries |
|---|---:|---:|
| All 10 route trainers −20 | 4.1 | 85% |
| The 3 worst walls −20 | 4.1 | 90% |
| Smaller teams | 3.8 | 80% |
| A heal before each route trainer | 1.33 | — |

The heal result shows the wall is attrition. Per fight, Starwell's loss rate (about 0.48) is already below Tidewater's (0.6). Starwell simply has 10 route trainers, 4 of them in a row on the Glass Dunes with no mending house between Oasis Rest and Canyonmouth.

**Change.**

- A caravan medic, Idris, stands by the Glass Dunes oasis at (42, 10). This uses the existing `healFolk` (a full rest; it does not move the respawn point).
- The naive harness now heals before route trainers placed in an area with such a medic. It finds them as townsfolk triggers that run the heal command; mending house healers are not counted. No other region has one, so their numbers do not move (tested).

**Result.**

| | Before | After |
|---|---:|---:|
| Route losses per run | 4.8 | **3.7** (others: 1.3–4.4) |
| Grind battles | 15.5 | 13.5 |
| Hall within 2 tries | 92% | 92% |
| Hall on try 1 | 85% | 80% |

**Tests.** `starwell-first-hall.test.ts` now also asserts at most 4 route losses per run, and that the medic covers the three dunes trainers and no other region.

## E. Speedrun-g items, checked first

| Item | Still reproduced? | Change | Test |
|---|---|---|---|
| Ricegrass meadow pocket | **No.** The map is unchanged since the report, and every walkable tile reaches both exits on foot. | None | `tests/sim/world/speedrun-g.test.ts` (reachability over every tile) |
| Sparse grass | In part. The 400 encounter tiles are all inside habitats, but the road and its verges are plain grass, so a player who keeps to the road meets nothing. | Ricegrass verges along both sides of the road (rows 13 and 17), with habitat rects: 43 tiles | Same file (fails before, passes after) |
| Beaten trainers block 1-tile paths | Yes. Only wanderers swapped places. | A beaten trainer (flag `trainer-<id>-defeated`) swaps places with a player pushing into it, as a wanderer does (`NpcWalks.mayYield`) | `npcWalk.test.ts`, 3 cases |
| Cinderfen has no level warning | Yes | The Headwater Pass and Cinderfen signs, and the vent hiker, warn of strong wild Kindrels | Region tests pass. No dedicated test (sign text). |
| Hall 2 doubles have no intro | Yes | Before the player's first doubles trainer battle (talk, sight or hall master), a narrator line explains doubles once (flag `doubles-explained`) | `tests/sim/campaign/doubles-intro.test.ts` |

FIX3a's "every challenge opens with the battle line" check now reads the trainer's own last line, a `say` with a speaker. The narrator's doubles line has no speaker. The check is no looser: the challenge line must still come right before every battle.

## v2 checks

- `npm run check` is green: 267 files, 4123 passed, 1 expected fail, 14 skipped.
- Full E2E on desktop, phone-portrait and phone-landscape (`--trace off`): **431 passed, 0 failed**, 223 skipped (the skips are by project), in 21.5 min. The 60 fps gate measured 59.8 fps inside the full parallel run.
- `origin/main` is still edda4559 (fetched just before the push). Nothing new to merge.

## Integrator ruling needed (v2)

1. **Harness rule for route medics.** The naive player heals before every route trainer in an area with a camp medic. Is that model acceptable? A real player passes the medic once; the dunes trainers stand on both sides of it.
2. **Osk's team.** Folihop was swapped for Langlet, a hall-team change rather than a level change. Should the hall keep an Air answer to Grass starters elsewhere?
3. **Tidewater's first hall is now at 100%.** That is inside the band (Terrace is also at 100%). If the owner wants a challenge there, master 180–190 is the next notch to try.
