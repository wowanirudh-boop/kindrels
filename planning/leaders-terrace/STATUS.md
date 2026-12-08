# LEADERS-terrace status

Branch `claude/leaders-terrace`, on main 9e8795e with `claude/leaders-core` merged in (it carries the `TrainerPlan` contract this track needs). The plan per leader is in [`PLAN.md`](PLAN.md).

## Done

- **Plans on every leader** (`content/regions/terrace/trainers/`): six hall masters, Halvard Ness and Tomas Hallin each carry a `TrainerPlan` with a distinct archetype: stall, set-up sweeper, hazards, speed control (doubles), weather, pivot, Call-driven, combo. Teams use only catalog species; no stats or learnsets changed. Key moves reach the kits through LEADERS-CORE's plan kits, so they arrive as the level allows at every k (tested at k 0 to 4: no move above a Kindrel's level).
- **Juniors build up to the plan:** all 18 hall juniors carry small plans of their master's archetype or key moves, one piece each (PLAN.md).
- **Held items** on leaders, and per-member level offsets below the ace (the numbers lever used for tuning).
- **Standing hall weather** (environmental rule): Icefall snow, Ropehang wind, Cinder heat, each a climate zone over the hall's whole floor; the game's trainer battles read it.
- **Trials** (`content/regions/terrace/world/hall-trials.ts`): a trial keeper by each hall's door explains the plan and asks what to do; the right answer gives a held item that supports the counter and sets `terrace-trial-<hall>-passed`. Registered with one re-export line in `world/scripts.ts`. Hall signs name each hall's rule.
- **Harness** (`tests/sim/regions/terrace/skillGapTerrace.ts`, run with `node tools/leaders-terrace/ssr.mjs /tests/sim/regions/terrace/skillGapTerrace.ts 24 1`): LEADERS-CORE's skill-gap harness (same personas, teams, seeds), plus the hall's standing weather.
- **Tests**:
  - `tests/sim/regions/terrace/leaders.test.ts`: kits, plans, weather zones, trials (lint, box sizes, rewards, flag), and a CI skill-gap sample.
  - `tests/e2e/world/terrace-halls.spec.ts`: each hall's trial in the browser, on all three projects.

## Measured

Skill gap, k = 1 (the band the balance harness plays the Terrace at), 24 paired battles per persona, seed 20261209, player team of 6 from the regions played so far, hall weather on. About ±10 points at this sample size.

| Leader | Archetype | Masher | Masher +5 | Tier 2 | Tier 4 | Masher, no plan | Tier 4, no plan |
|---|---|---:|---:|---:|---:|---:|---:|
| Marta Selkirk | stall | 33% | 88% | 58% | 67% | 38% | 63% |
| Sorrel Vane | set-up sweeper | 46% | 79% | 71% | 79% | 46% | 71% |
| Ruta Kell | hazards | 29% | 75% | 50% | 58% | 33% | 46% |
| Wil Harrow | speed control (doubles) | **8%** | 25% | 38% | **71%** | 8% | 58% |
| Hesper Coale | weather (sun) | 33% | 79% | 42% | 46% | 25% | 46% |
| Corin Vasque | pivot | 29% | 75% | 71% | 63% | 29% | 58% |
| Halvard Ness | Call-driven | **21%** | 71% | 63% | 54% | 21% | 50% |
| Tomas Hallin | combo | 46% | 83% | 67% | 79% | 50% | 79% |

Targets: masher at most 25%, tier 4 at least 70%.

- **Met:** Wil Harrow, both targets. Ness meets the masher target only.
- **Not met:** the other six leaders miss one or both. The plans move the tier-4 rate up by 0–12 points over the same teams without a plan, and the masher rate by −5 to +8. The gap between the masher and tier 4 is mostly the AI's, not the plan's.
- **Tuning:** level offsets moved masher and tier 4 together. Cinder: offsets −30…−90 gave 13%/33%, −80…−200 gave 54%/67%, −50…−140 gave 33%/46%. That points to the harness's masher choosing the best expected hit (type-aware) and making no other choices the plans can punish.

Earlier, my own harness used a type-blind masher and 8-player teams, without plans. There every hall from 2 to 6 and Ness met both targets after tuning, and Marta and the champion missed only the masher target (22%/97% and 31%/97%). The official harness is stricter; the numbers above are the ones that count.

## Other checks

- `npm run check`: see the final line of this file.
- `tests/sim/balance/first-halls.test.ts` (curve1's naive first-hall check) and `tests/sim/balance/champion8.test.ts` pass.
  - At k = 0, Stepvale's first-leg cut keeps furlcoil, fodderpip and dawnsprig; the ghosts sit later in the order so the naive player is not walled.
  - The Terrace champion at the band top (expert): 0.92 → about 0.9 in this track's measurement; the eight-region mean stays inside 0.70–0.80.
- Browser: `terrace-halls`, `terrace` and `terrace-entry` specs pass on desktop, phone-portrait and phone-landscape (the last two skip on phones by design).

## Conflicts and open items (for the integrator)

1. **Masher ≤ 25% and tier 4 ≥ 70% are not met for six of eight leaders** in LEADERS-CORE's harness. The CI sample pins them as expected failures (`it.fails`), not loosened. When a change meets one, its case turns red until it moves to `MEETS`.
   - Likely levers, outside this track: the AI's plan weights (`PLAN_VALUE`), a masher that does not read type matchups, or the player team's size.
2. **First hall vs masher.** At k = 0, curve1 requires the naive player (a masher) to win Stepvale within two tries 87–100% of the time. That rules out masher ≤ 25% for hall 1 at k = 0 by construction.
3. **Champion.** The engine's champion spread (CHAMP v4) puts seven of eight members at the spread floor, about 30 levels under a band-level party. The masher's wins there come from levels this track cannot change without moving champion8.
4. **Weather and hazard moves arrive late.** Sun Call, Thread Trap and Hollowing Gaze are not learned by k = 4. The Cinder and Icefall plans rely on the hall weather and Shard Scatter instead.
5. **Hold Fast.** Both the NPC and the tier-4 player overuse Hold Fast (hundreds of uses per few battles in traces). Plans here avoid it as a key move except for Ropehang. That is for the AI owner.
6. **Set-piece timing.** `tests/sim/story/set-pieces.test.ts` (the boss battles are winnable) plays Ness's boss battle. With the new Ness it takes about 3 s alone, against 1.7 s on main, under the default 5 s timeout. It passed alone and in one full check, and timed out once while the browser build ran beside it. That test is ENDGAME's; worth an explicit timeout there if CI shows it.
7. **The council** was left to LEADERS-CORE (its plans apply to the Terrace council unchanged).

`npm run check` on the final commit: 301 files, 4878 tests passed, 8 expected failures (7 of them this track's open skill-gap cases), 0 failed.
