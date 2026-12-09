# LEADERS-canopy: status

Branch `claude/leaders-canopy`, merged with `claude/integ-w35`. (`claude/leaders-canopy-w33` is a superseded copy built on integ-w33; ignore it.) Plan and baseline: [PLAN.md](PLAN.md).

- [x] PLAN.md: baseline measured with LEADERS-CORE's harness, eight distinct plans.
- [x] Teams: six hall masters, Chief Surveyor Hask and the champion carry a `TrainerPlan`, pinned moves, order, profile and, where needed, offsets. Every hall trainer carries one piece of its master's plan (18 junior plans); each survey guard leans on one Call.
- [x] Hall trials: `content/regions/canopy/world/hall-trials.ts` (six stewards: lesson, one quiz, a prize that supports the counter, flag `canopy-trial-<hall>`), the steward objects in the six hall areas, one hook line in `world/scripts.ts`.
- [x] Tests: `tests/sim/regions/canopy/leader-plans.test.ts` (distinct archetypes, plan consistency, pinned moves legal at k = 4, trials) and `leader-skill.test.ts` / `leader-skill-champion.test.ts` (the k = 4 skill gap; conflicts as `it.fails`).
- [ ] `npm run check` on the integ-w35 merge: 342 files, 5417 passed, 12 expected fails, **4 failed, all failing on integ-w35 itself**: champion8's mean (0.667 on integ-w35 alone; this branch leaves it at 0.667) and the three repetition counts the integrator listed as known (Tidewater 71 > 70, First Wilds 82 > 81, Tuskpup 15 > 14). Canopy's own repetition counts are within baseline. `tests/sim/no-grind/no-grind.test.ts` passes (Masterful ≥ 42 of 47).
- [x] e2e (fresh `build:e2e`, stale `vite preview` killed): `campaign/canopy-grapple.spec.ts`, `world/canopy.spec.ts`, `world/canopy-entry.spec.ts`, `campaign/regions.spec.ts`, `campaign/championship.spec.ts` on desktop, phone-portrait and phone-landscape: 31 passed, 44 skipped by the specs' own rules (long walks are desktop-only), 0 failed.
- [x] The k = 0 problem (pins above a leader's level) is fixed by LEADERS-CORE milestone 4, merged here.

Research: `planning/research/leader-archetypes.md` (branch `claude/genre-research`) was read after the teams were drafted. Its strongest pattern, a trial whose rule is the master's mechanic in a smaller, safer form, is what the hall trainers do here (each carries one piece of the master's plan, and Caldera's are doubles pairs before the doubles master); the stewards' quizzes name the counter. Its A10 (rotating types) and A11 (scouting) are not used in Canopy. No franchise team, name or event is copied. `planning/skill-audit/REPORT.md` (`claude/skill-audit`) landed at the end: at par it agrees with this track's direction (tier 4 beats leaders far more often than the masher), and it finds that natural XP puts a non-grinding player about 21 levels above hall leaders at the door. Every number here is at par (the player at the leader's band position); the over-levelling is NO-GRIND's to fix, and until it is, these plans matter less in the real walk than the table suggests.

## Results at k = 4 (harness convention of LEADERS-CORE 565ecd78 and later)

Branch merged with `claude/integ-w35` (8062b1c5: integ-w34 plus `claude/leaders-core-w33`, LEADERS-CORE milestones 2–5 on the integration line); the shared core files are integ-w35's, and only Canopy files differ from it. The Highbough plank walker stays at (24, 13) by the redrawn hall door. Figures below re-measured on that merge (identical to the run before it). Convention: party of eight; the **masher** plays a random team (for a hall master, families of the hall's own region), **tier 4** a counter-picked team; targets masher ≤ 25%, tier 4 ≥ 70% (hall 1: ≤ 50% and ≥ 80%); champion8 wins any conflict. Seed 20261209, 24 battles (±20 points at 95%).

| Leader | Plan | Masher (random) | Tier 4 (counter) | Tier 4 (random) | Masher (counter) |
|---|---|---:|---:|---:|---:|
| Briony Marrow, Rootfall (hall 1) | pivot | 92% ✗ | **100%** | 100% | 100% |
| Osric Teal, Pyramid | setupSweeper | 63% ✗ | **100%** | 96% | 100% |
| Vesna Calloway, Highbough | speedControl | 63% ✗ | **100%** | 88% | 100% |
| Sabine Moor, Reefmouth | stall | 71% ✗ | **96%** | 96% | 54% |
| Garrick Dunn, Sinkward | hazards | 54% ✗ | **83%** | 92% | 42% |
| Mireille Okon, Caldera (doubles) | terrain | 67% ✗ | **100%** | 100% | 100% |
| Chief Surveyor Hask (doubles) | callDriven | 58% ✗ | **100%** | 100% | 75% |
| Solenne Aro, champion (eight) | combo | **4%** | 58% ✗ | 54% | 0% |

- **Tier-4 target met by every hall master and the chief.** The champion's plan core is now one (lead Moxidart only, no win condition): tier 4 58% (counter team). A core of two gave 50%, three gave 21%; LEADERS-CORE's no-plan baseline was 33%.
- **champion8 on integ-w35:** the mean is 0.667 on integ-w35 itself (below 0.70, before any Canopy change). With a core of two this branch made it 0.625; with the core of one it is 0.667, the base's own figure, so Canopy no longer moves it. The shortfall is the base's (other regions' champions); reported, not loosened.
- **The masher target is not met by any hall**, as the integrator's ruling expects: a masher with a random party of eight beats a master of 4–6 at the same level. Per that ruling this was not chased with levels, items or members. It is an owner question (hall party size).
- **k = 0** (12 battles): tier 4 with a counter team wins 100% against all six halls; the masher 58–100%. The level-scaled pins (LEADERS-CORE milestone 4) removed the k = 0 problem this track reported earlier (tier 4 had dropped to 8% at Highbough).
- Earlier convention (party of six, both personas on random teams, 48 battles), kept for reference: masher 25 / 40 / 25 / 17 / 23 / 31 / 25 / 2%, tier 4 83 / 73 / 69 / 75 / 81 / 77 / 79 / 60% (Rootfall … champion).

Other targets:
- **curve1 hall bands** (expert, `difficultyCurve`, k = 4, 24 battles, measured before the merge): 100 / 92 / 96 / 92 / 92 / 100% (target 87–100%; before this track Caldera was 71%).
- **Naive first hall** (`first-halls.test.ts`, k = 0) and **champion8**: pass on the merged branch.
- **Plan tags and repetition** (LEADERS-CORE milestone 5): hall trainers and survey guards carry light plan tags only (`archetype`, `lead`, `keyMoves`, `counter`); `plan-content.test.ts` and `repetition.test.ts` pass within Canopy's baselines (Onyxcoil was taken back out of Pyramid and Sinkward; Lys fields three).

## Conflicts (reported, no test loosened)

1. **Masher target, every hall and the chief** (structural; owner question on hall party size). Documented as `it.fails` in `leader-skill.test.ts`.
2. **Champion, tier 4 58%** (counter team), plan core of one. champion8 wins the conflict; `it.fails` in `leader-skill-champion.test.ts`. champion8 itself fails on integ-w35 (0.667) without this branch's help.
3. **Hall 1 (Rootfall), masher 92%** against hall 1's own ≤ 50%: at k = 4 the swarm is five first-stage bugs against eight; at k = 0 the first-leg cut keeps it at three, as curve1 requires.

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
