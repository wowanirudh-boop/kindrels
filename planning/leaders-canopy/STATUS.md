# LEADERS-canopy: status

Branch `claude/leaders-canopy`, merged with `claude/integ-w37` (7b6d0714, GDD v0.71: every hall master fields eight). (`claude/leaders-canopy-w33` is a superseded copy; ignore it.) Plan and baseline: [PLAN.md](PLAN.md).

- [x] PLAN.md: baseline measured with LEADERS-CORE's harness, eight distinct plans.
- [x] Teams: six hall masters, Chief Surveyor Hask and the champion carry a `TrainerPlan`, pinned moves, order and profile; every hall master and the chief field eight (GDD v0.71), with no level offsets. Every hall trainer carries one piece of its master's plan (18 junior plans); each survey guard leans on one Call.
- [x] Hall trials: `content/regions/canopy/world/hall-trials.ts` (six stewards: lesson, one quiz, a prize that supports the counter, flag `canopy-trial-<hall>`), the steward objects in the six hall areas, one hook line in `world/scripts.ts`.
- [x] Tests: `tests/sim/regions/canopy/leader-plans.test.ts` (distinct archetypes, plan consistency, pinned moves legal at k = 4, trials) and `leader-skill.test.ts` / `leader-skill-champion.test.ts` (the k = 4 skill gap; conflicts as `it.fails`).
- [x] `npm run check` on the integ-w37 merge: 350 files, 5757 passed, 25 expected fails, 0 failed. `tests/sim/no-grind/no-grind.test.ts`, `champion8.test.ts` and `first-halls.test.ts` pass.
- [x] e2e on the integ-w37 merge (fresh `build:e2e`, stale `vite preview` killed): `campaign/canopy-grapple.spec.ts`, `world/canopy.spec.ts`, `world/canopy-entry.spec.ts`, `campaign/regions.spec.ts`, `campaign/championship.spec.ts` on desktop, phone-portrait and phone-landscape: 31 passed, 44 skipped by the specs' own rules (long walks are desktop-only), 0 failed.
- [x] The k = 0 problem (pins above a leader's level) is fixed by LEADERS-CORE milestone 4, merged here.

Research: `planning/research/leader-archetypes.md` (branch `claude/genre-research`) was read after the teams were drafted. Its strongest pattern, a trial whose rule is the master's mechanic in a smaller, safer form, is what the hall trainers do here (each carries one piece of the master's plan, and Caldera's are doubles pairs before the doubles master); the stewards' quizzes name the counter. Its A10 (rotating types) and A11 (scouting) are not used in Canopy. No franchise team, name or event is copied. `planning/skill-audit/REPORT.md` (`claude/skill-audit`) landed at the end: at par it agrees with this track's direction (tier 4 beats leaders far more often than the masher), and it finds that natural XP puts a non-grinding player about 21 levels above hall leaders at the door. Every number here is at par (the player at the leader's band position); the over-levelling is NO-GRIND's to fix, and until it is, these plans matter less in the real walk than the table suggests.

## Results at k = 4, every master at eight (GDD v0.71)

Owner decision on integ-w37: every hall master fields eight, levels on the approved ladder. Added members fit each plan and hall type and come from families under the repetition cap; every per-member offset is gone:

| Leader | Added (now eight) | Why they fit |
|---|---|---|
| Rootfall (pivot) | Nookfern (slot 2, the original team's), Meltbead, Mazemite | More bodies that cover each other; Meltbead resists the swarm's Fire weakness. Nookfern in slot 2 keeps the first-leg cut (ace, Noxfuzz, Mulchip) at curve1's slots without offsets. |
| Pyramid (set-up sweeper) | Oldbrowse, Jaspling, Rheowyrm (pinned at the stage story gives) | Dragons that also bow (Regal Poise, Battle Cry). |
| Highbough (speed control) | Noctkit, Tinsbill, Ohmbarb, Tanglewisp | Electric; priority and paralysis carriers. |
| Reefmouth (stall) | Nettlepuff, Maltap, Cowlwhip | Poison and Goad carriers. |
| Sinkward (hazards) | Ridgetusk, Marblenip | Terra wall; a second Shard Scatter carrier. |
| Caldera (terrain) | Tickeen, Nectwade, Jadefrond | Mind Field and Silver Mist setters. |
| Chief Hask (Call-driven) | Rivlantern, Orbwade, Mythroll | Bulky bodies that buy turns for his Calls. |

Harness convention (LEADERS-CORE): masher on a random party of eight, tier 4 on a counter-picked party of eight; targets masher ≤ 25%, tier 4 ≥ 70% (hall 1: ≤ 50%, ≥ 80%). Seed 20261209, 24 battles (±20 points at 95%):

| Leader | Plan | Masher (random) | Tier 4 (counter) | Tier 4 (random) | Masher (counter) | Before (4–6 members): masher / tier 4 |
|---|---|---:|---:|---:|---:|---|
| Briony Marrow, Rootfall (hall 1) | pivot | **50%** | **100%** | 83% | 46% | 92% / 100% |
| Osric Teal, Pyramid | setupSweeper | **17%** | **100%** | 21% | 100% | 63% / 100% |
| Vesna Calloway, Highbough | speedControl | **0%** | 50% ✗ | 25% | 0% | 63% / 100% |
| Sabine Moor, Reefmouth | stall | **0%** | 29% ✗ | 50% | 0% | 71% / 96% |
| Garrick Dunn, Sinkward | hazards | **8%** | **71%** (67% in CI) | 75% | 38% | 54% / 83% |
| Mireille Okon, Caldera (doubles) | terrain | **4%** | **100%** | 54% | 63% | 67% / 100% |
| Chief Surveyor Hask (doubles) | callDriven | **0%** | **100%** | 63% | 71% | 58% / 100% |
| Solenne Aro, champion (eight) | combo | **4%** | 58% ✗ | 54% | 0% | unchanged |

- **The masher target is now met by every hall and the chief**, hall 1 included (its ≤ 50%). The masher `it.fails` rows were turned back into plain tests.
- **Four leaders meet both targets outright**: Rootfall, Pyramid, Caldera, Chief Hask. Sinkward is at the line (71% at 24 battles, 67% in the CI sample, pinned).
- **Tier-4 misses, pinned as `it.fails`** (not chased with levels, items or members): Highbough 50% (eight fast attackers that paralyse and strike first out-race even a counter team), Reefmouth 29% (eight status-and-heal bodies outlast it), Sinkward 67% in CI, and the champion 58% (unchanged; champion8 wins that conflict).
- **curve1 hall bands moved** (expert, `difficultyCurve`, k = 4, 24 battles): 71 / 50 / 29 / 8 / 67 / 42% against the 87–100% band (92–100% at 4–6 members). This is a direct consequence of eight-member halls at an unchanged ladder; reported, not offset. No test pins this curve.
- **No-grind** (`tests/sim/no-grind/no-grind.test.ts`): passes, Masterful ≥ 42 of 47. **Naive first hall** (k = 0, first-leg cut to three): passes. **champion8**: passes on integ-w37.
- **Repetition**: Canopy's overlap count and every family stay within `REPETITION_BASELINE`; no number raised.
- LEADERS-CORE's per-region eight-member check is not on this base yet, so there is no Canopy pin to remove.

## Conflicts (reported, no test loosened)

1. **Tier 4 at Highbough (50%) and Reefmouth (29%)** with a counter team, and Sinkward at the line: eight members of a working plan are hard even for a prepared tier-4 player. `it.fails` in `leader-skill.test.ts`. Options for the owner: a level ladder for eight-member halls, or accept that these two halls ask more of the player.
2. **curve1 expert hall bands** fall to 8–71% (see above).
3. **Champion, tier 4 58%**: unchanged; champion8 wins the conflict (`it.fails` in `leader-skill-champion.test.ts`).

## Integrator's scope additions (2026-12-09 messages)

- Done: hall trainers and survey guards carry plan tags that preview their master's plan; Pyramid's first junior no longer spikes (juniors ramp 150–180, 165–200, 180–215 per mille; speedrun-canopy playtest).
- Not done in this pass: plan tags for Canopy's route trainers (problem 1b), and lowering Canopy's repetition baselines by de-duplicating route teams (problem 9). Both are route-trainer content; Canopy's overlap count is back at its baseline (65), not below it.

## What each leader does now (one line each)

- **Rootfall, pivot**: five bodies that cover each other, pivot switch rule and Withdraw; counter: the type the whole swarm fears (Fire, Air, Rock).
- **Pyramid, set-up sweeper**: Marblenip slows and walls, Threnwhelp bows twice (Regal Poise) and sweeps; counter: strike while it bows, Light walls Dragon moves.
- **Highbough, speed control**: Following Wind, Numbing Pulse, Jolt Dash; counter: Terra, cure paralysis, outlast the four-turn wind.
- **Reefmouth, stall**: venom, sleep, Goad, guards and heals; counter: Recover, switch the sleeper, hit between guards.
- **Sinkward, hazards**: Oozeskip's Shard Scatter lead, five terra walls (Jotquoll, Fieldbore, Loamhulk, Clodcrater, Mudvault); counter: switch less, KO the setter, Water/Grass/Ice, flyers. (Caltrops are learned above the hall's level at k = 4.)
- **Caldera, terrain (doubles)**: mind field plus striker, Silver Mist second field; counter: KO the painter, Dark ignores psychic.
- **Chief Hask, Call-driven (doubles)**: Coordinate, Brace, Disrupt, Rally; counter: watch his CP, bait the Brace.
- **Solenne Aro, combo**: status openers feed her kit's conditional combos; counter: Disrupt and stamina pressure, cure the status, Brace the combo turn.

## Scope notes

- Edited only `content/regions/canopy/trainers/` (halls, faction: Hask and the guards' plans, championship: the champion only, `_build.ts`), the six hall areas (one steward object each), a new `world/hall-trials.ts`, one line in `world/scripts.ts`, new tests under `tests/sim/regions/canopy/`, `planning/leaders-canopy/` and `planning/DECISIONS.md` (four minor decisions). No engine, contract, species, stat or learnset change; no High Council or rival change.
- Not done: an e2e that talks to a steward (the trigger shape is checked in sim); trials do not gate the master (decision recorded).
