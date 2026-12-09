# LEADERS-starwell status

Branch `claude/leaders-starwell` (base `main` 9e8795e, with `claude/leaders-core` merged in for the `TrainerPlan` contract and the skill-gap harness). Plan: [`PLAN.md`](PLAN.md).

## Done

- **Plans on every leader** (`TrainerDef.plan`, LEADERS-CORE's contract), one archetype each:

  | Leader | Archetype | Team (lead first) | Lead's held item |
  |---|---|---|---|
  | Canyonmouth (hall 1, rock) | `hazards`: shards behind healing walls | Hailcub, Outcrag, Fossipinch, Lockantler | Rock Charm |
  | Grassreach (precision) | `speedControl`: paralyse, slow, outpace | Gelmoth, Ferrumble, Jetwisp, Lockantler, Gristkit | Sight Lens |
  | Nightwatch (night) | `stall`: sleep, confusion, healing | Hurlbur, Gloamray, Gravebat, Cloakit, Hopleaf | Sight Lens |
  | Fogwharf (water, doubles) | `doublesSynergy`: rain and thunder pairs | Halnip, Gelmoth, Cymbolt, Galafin, Ebbpinch, Gristkit | Water Charm |
  | Ember (fire) | `combo`: burn, venom and Brand and Lash | Charlug, Jadebud, Gnawchick, Gusherpup, Oasthatch, Lampip | Sight Lens |
  | Starwell Dome (astra) | `setupSweeper`: paralysis buys the set-up turn | Gelmoth, Galafin, Lampip, Jemscope, Jotquoll, Chasmole | Sight Lens |
  | Dez Moreno (Claim Boss) | `pivot`: claim stakes and switching | Hailcub, Gritfluff, Outcrag, Zincoil, Hearthorn | Rock Charm |
  | Soraya Vantis (champion) | `callDriven`: Calls, combos and healing | Jemscope, Rusefist, Galafin, Glimbush, Heedkit, Lampip | six, as before |

  Team sizes, levels, band positions and the number of held items are as authored on `main` (integrator ruling: no number levers). Elemental halls keep at least half their element (the halls validator). Canyonmouth's first three are exactly today's first-leg trio, so the k = 0 first hall is unchanged.
- **Moves:** no team pins `moves`. Key moves reach the kit through LEADERS-CORE's plan kit once the member has learned them, so each plan works from k = 0 (levels 5–20) to k = 4 (about 200).
- **Juniors:** all 18 carry a plan that shares their master's archetype or key moves, and their "after" lines teach the counter.
- **Hall trials** (`content/regions/starwell/world/hall-trials.ts`; one re-export line in `world/scripts.ts`; a trial keeper NPC and a rule sign in each hall): a lesson, a three-answer question about the counter, and a counter item given once (Focus Prism, 2 Clearwater Drops, Bell Earring, Grass Charm, Damp Moss, Weighted Band). Optional; they never gate the master.
- **Tests:**
  - `tests/sim/regions/starwell/plans.test.ts`: plans, distinct archetypes, learnable key moves, juniors build up, trials.
  - `tests/sim/regions/starwell/trials.test.ts`: keepers placed, one right answer, a real item, box sizes, tone lint, and a play-through on the script engine (a wrong answer explains, the right one rewards once, a repeat visit only advises).
  - `tests/sim/regions/starwell/skillGap.test.ts`: a CI sample on the shared harness.

## Measured

LEADERS-CORE's harness and convention (`tests/sim/balance/skillGap.ts`: party of 8, hall teams from the region only, the masher on a random team, tier 4 on a counter-picked team, hall 1's own targets). k = 2, the band the balance harness plays Starwell at. 24 paired battles per row, seed 20261209, so about ±10 points.

| Leader | Masher | Masher +5 | Tier 4 (random) | Masher (counter) | **Tier 4 (counter)** | Masher, no plan | Tier 4 counter, no plan | Targets |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Canyonmouth (hall 1) | **46** | 75 | 79 | 71 | **100** | 38 | 100 | met (hall 1: ≤ 50, ≥ 80) |
| Grassreach | **0** | 17 | 13 | 0 | **88** | 4 | 88 | met |
| Nightwatch | **0** | 4 | 54 | 0 | **96** | 8 | 100 | met |
| Fogwharf | **50** | 67 | 92 | 21 | **79** | 46 | 46 | tier 4 met; masher open |
| Ember | **38** | 71 | 100 | 71 | **100** | 58 | 100 | tier 4 met; masher open |
| Starwell Dome | **29** | 50 | 79 | 0 | **79** | 17 | 63 | tier 4 met; masher open (25 or less in the CI sample) |
| Moreno | **8** | 33 | 54 | 0 | **88** | 4 | 83 | met |
| Champion | **46** | 71 | 63 | 29 | **100** | 38 | 100 | tier 4 met; masher open |

Targets: masher ≤ 25%, tier 4 on a counter team ≥ 70% (hall 1: ≤ 50% and ≥ 80%).

**Open: the masher target for Fogwharf, Ember, the Dome and the champion.** Per the integrator's ruling this is structural (a random party of 8 against a team of 4–6 at the same level) and is reported, not chased with levels, items or members. Specifics:

- **Ember:** every team found that keeps Fire at half the team (the approved identity, M4a, and the halls validator) leaves the masher above 25% on both harnesses. The best team found with only two Fire members was 42% on my stand-in probe. Dropping the identity is the owner's call.
- **Fogwharf:** its rain caller leads. The genre research (`planning/research/leader-archetypes.md`, A1) names this as the weather plan's known weakness: knocking the setter out first undoes it. That is also what its trial teaches, so a masher who happens to hit the lead first wins.
- **Champion:** measured as the harness builds it. champion8 (tier 3 at the band top, mean 0.70–0.80) passes unchanged in its range.

**What the plans change** (masher with plan against masher without): lower for Ember (58 → 38), Grassreach and Nightwatch; within the noise or higher for Canyonmouth, the Dome, Moreno and the champion. The plan AI's tuning (`PLAN_VALUE`) is LEADERS-CORE's. Over-levelling (masher +5 with and without plan) was not measured per leader.

**Other k.** On my stand-in probe at k = 4 (before the plan contract), the k = 2 teams lost much of their edge, because the level moveset swapped plan moves out at higher levels. The plan kit now keeps key moves in the kit at every k, but k = 0, 1, 3 and 4 were not re-measured on the shared harness.

**Before this track** (stand-in probe with stage parity, k = 2, 120 battles per tier, masher then smart): Canyonmouth 100/100, Grassreach 48/81, Nightwatch 40/83, Fogwharf 60/94, Ember 98/100, Dome 33/83, Moreno 65/95, champion 36/78. `main`'s teams were stat checks: Canyonmouth and Ember were won by any player, masher or not.

## Checks

- `tests/sim/balance/starwell-first-hall.test.ts` (curve1, naive first hall ≥ 87%) and `tests/sim/balance/first-halls.test.ts`: pass.
- `tests/sim/balance/champion8.test.ts`: pass.
- `tests/sim/ai/plan-content.test.ts` (LEADERS-CORE's plan validator): pass for every Starwell plan.
- Starwell region and world tests: pass.
- Browser checks (`tests/e2e/world/starwell.spec.ts`, `starwell-entry.spec.ts`, `campaign/regions.spec.ts`) on desktop, phone-portrait and phone-landscape: see the last line of this file.
- `npm run check`: see the last line of this file.

## Notes for the integrator

- This branch contains `claude/leaders-core`; merge that first.
- `world/scripts.ts` (TOWNLIFE-starwell's) gains only one re-export line at its end.
- `planning/DECISIONS.md` gains four LEADERS-starwell rows.

Last run (2026-12-09, head before this commit): `npm run check` exit 0 (304 test files, 4,893 passed, 4 expected failures, 14 skipped); browser checks 21 passed, 0 failed, 42 skipped by design (desktop-only specs) on desktop, phone-portrait and phone-landscape.
