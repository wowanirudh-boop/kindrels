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

## Checks

- `npm run check` (after the merges) is green: typecheck, lint, layers, purity, namescan; Vitest 263 files, 4105 passed, 1 expected fail, 14 skipped.
- E2E, full suite on desktop, phone-portrait and phone-landscape (`--trace off`): **424 passed, 0 failed**, 221 skipped (the skips are by project), in 22 min. The 60 fps gate measured 59.5 fps inside the full parallel run. Earlier runs: the world specs alone gave 34 passed and 59.3 fps; `battle/battle.spec.ts` with `battle/input.spec.ts` gave 54 passed.

## Deferred

- Starwell's route wall: 4.8 losses and 15.5 grind battles per run, near the 17-battle budget. Lowering route levels cost hall wins in curve1, so I left it.
- Tidewater (83%) and Canopy (80%) first halls are below the band with the new trios (STARTERS-CORE's table). Tuning them was outside this track's brief.
- Speedrun-g items marked deferred above.

## Integrator ruling needed

1. **Canvas multisampling off, game-wide.** It is the only change I found that clears the 58 fps gate with margin. Its cost is hard edges on drawn shapes in battle (pad ellipses, rings, portrait card corners); see the two PNGs here. If the battle look must keep smooth edges, the battle scene's Graphics shapes could be baked to Canvas 2D textures (antialiased) in a battle-owned change. Is the current look acceptable?
2. **Skiff auto-embark** (speedrun-g bug 6). Should stepping off a pier onto water need a bump first, or a confirm? Either is a movement-rule change.
3. **Tidewater and Canopy first halls** at 83% and 80%, below curve1's 87%. Which track retunes them, and should it act on the hall or on the route?
4. **Doubles tag wording.** When the foes differ, the card shows the best verdict with "vs one". Showing nothing would be the alternative.

## Final merge

`origin/main` at edda4559 (PR #121, integ-w28) merged cleanly; it changed only `tests/e2e/slice/fix3a.spec.ts`. After the merge: `npm run check` green (263 files, 4105 passed, 1 expected fail, 14 skipped); `slice/fix3a.spec.ts` 3 passed (6 skipped by project).
