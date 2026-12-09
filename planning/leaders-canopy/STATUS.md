# LEADERS-canopy: status

Branch `claude/leaders-canopy`, based on `claude/leaders-core` (1247345, the `TrainerPlan` contract, plan-aware AI and skill-gap harness): **merge LEADERS-CORE first**. Plan and baseline: [PLAN.md](PLAN.md).

- [x] PLAN.md: baseline measured with LEADERS-CORE's harness, eight distinct plans.
- [x] Teams: six hall masters, Chief Surveyor Hask and the champion carry a `TrainerPlan`, pinned moves, order, profile and, where needed, offsets. Every hall trainer carries one piece of its master's plan (18 junior plans); each survey guard leans on one Call.
- [x] Hall trials: `content/regions/canopy/world/hall-trials.ts` (six stewards: lesson, one quiz, a prize that supports the counter, flag `canopy-trial-<hall>`), the steward objects in the six hall areas, one hook line in `world/scripts.ts`.
- [x] Tests: `tests/sim/regions/canopy/leader-plans.test.ts` (distinct archetypes, plan consistency, pinned moves legal at k = 4, trials) and `leader-skill.test.ts` / `leader-skill-champion.test.ts` (the k = 4 skill gap; conflicts as `it.fails`).
- [x] `npm run check`: 302 files, 4454 passed, 5 expected fails (4 of them the conflicts below), 0 failed.
- [x] e2e (fresh `build:e2e`, stale `vite preview` killed): `world/canopy.spec.ts`, `world/canopy-entry.spec.ts`, `campaign/regions.spec.ts`, `campaign/championship.spec.ts` on desktop, phone-portrait and phone-landscape: 27 passed, 42 skipped by the specs' own rules (long walks are desktop-only), 0 failed.
- [ ] **Blocker for the owner's intent at k = 0** (see "Conflicts", 1): needs a one-function engine change outside this track's scope.

Research: `planning/research/leader-archetypes.md` (branch `claude/genre-research`) was read after the teams were drafted. Its strongest pattern, a trial whose rule is the master's mechanic in a smaller, safer form, is what the hall trainers do here (each carries one piece of the master's plan, and Caldera's are doubles pairs before the doubles master); the stewards' quizzes name the counter. Its A10 (rotating types) and A11 (scouting) are not used in Canopy. No franchise team, name or event is copied. `planning/skill-audit/REPORT.md` (`claude/skill-audit`) landed at the end: at par it agrees with this track's direction (tier 4 beats leaders far more often than the masher), and it finds that natural XP puts a non-grinding player about 21 levels above hall leaders at the door. Every number here is at par (the player at the leader's band position); the over-levelling is NO-GRIND's to fix, and until it is, these plans matter less in the real walk than the table suggests.

## Results at k = 4 (the curve's Canopy k)

LEADERS-CORE's harness, 48 battles per persona, seed 20261209, party of six at the leader's top band position (the champion: party of eight at the band top, as `champion8.test.ts`). ±14 points at 95%. Targets: masher ≤ 25%, tier 4 ≥ 70%.

| Leader | Plan | Masher | Masher +5 levels | Tier 4 | Masher vs no plan | +5 gain with / without plan | Baseline (masher / tier 4, 16 battles) |
|---|---|---:|---:|---:|---:|---|---|
| Briony Marrow, Rootfall | pivot | **25%** | 29% | **83%** | 33% | 4 / 4 | 94% / 100% |
| Osric Teal, Pyramid | setupSweeper | 40% ✗ | 40% | **73%** | 42% | 0 / 0 | 31% / 69% |
| Vesna Calloway, Highbough | speedControl | **25%** | 38% | 69% ✗ (one battle short) | 25% | 13 / 21 | 6% / 25% |
| Sabine Moor, Reefmouth | stall | **17%** | 27% | **75%** | 17% | 10 / 15 | 19% / 69% |
| Garrick Dunn, Sinkward | hazards | **23%** | 38% | **81%** | 29% | 15 / 13 | 19% / 100% |
| Mireille Okon, Caldera (doubles) | terrain | 31% ✗ | 42% | **77%** | 21% | 10 / 15 | 6% / 50% |
| Chief Surveyor Hask (doubles) | callDriven | **25%** | 35% | **79%** | 31% | 10 / 2 | 69% / 94% |
| Solenne Aro, champion (eight) | combo | **2%** | 2% | 60% ✗ | 2% | 0 / 0 | 6% / 69% (72% at 32) |

Four leaders meet both targets (Rootfall, Reefmouth, Sinkward, the chief); Highbough misses tier 4 by one battle in 48. Before this track only Sinkward separated the two players; Highbough and Caldera were hard for everyone (tier 4 25% and 50%), Rootfall and the chief easy for everyone (masher 94% and 69%).

Other targets:
- **curve1 hall bands** (expert persona, `difficultyCurve`, k = 4, 24 battles): halls 1–6 at 100 / 92 / 96 / 92 / 92 / 100% (target 87–100%; before: 100 / 96 / 88 / 88 / 96 / **71**%).
- **Naive first hall** (`first-halls.test.ts`, k = 0): passes (≥ 87%). Rootfall's Noxfuzz and Mulchip carry a −30 offset so the first-leg cut fields them at the levels curve1 tuned.
- **champion8** (expert mean over eight regions 0.70–0.80): passes.
- Region tests (`tests/sim/regions/canopy/*`, story, world, halls): pass.

Spot checks, 24 battles (direction only): at **k = 7** tier 4 wins 42–67% against the halls (kit 9 and AI tier 3–4 leaders), masher 4–29%. At **k = 0**, see conflict 1.

## Conflicts (reported, no test loosened)

1. **Pinned moves at low k are "bigger numbers" (blocker).** A pinned moveset is fixed for every k, but levels are not: at k = 0 a Highbough master of level ~13 fields Arc Lance (learned at 113). Measured at k = 0 (24 battles), tier 4 against halls 1–6: **original teams 100 / 96 / 67 / 88 / 46 / 88%, this branch 100 / 79 / 8 / 4 / 21 / 46%.** The fix belongs in the shared team builder, not in content: in `npcMoves` (`src/engine/trainers/buildTeam.ts`), keep only the pinned moves the form has learned by the member's level and fill the rest from its level moveset. Prototyped locally (not committed): k = 0 returns to 100 / 96 / 88 / 83 / 38 / 83% and k = 4 is unchanged (every Canopy pin is legal at k = 4, as the test checks). It affects every region that pins moves (Iron Capital too), so it is for LEADERS-CORE or the integrator. **Recommendation: land that change before or with this branch.**
2. **Pyramid (set-up sweeper): masher 40%.** Every variant tried (4–6 members, offsets, items, sleep-enabled set-up, two sweepers, setup stages 1–3; about 25 variants) kept the masher/tier-4 gap near 25–30 points: masher 25% came only with tier 4 under 50%. Today's AI rarely spends turns on Regal Poise against a player who hits back, so the plan seldom shows. Likely fixed by LEADERS-CORE milestone 2 (set-up turns) rather than more data.
3. **Caldera (terrain doubles): masher 31%.** Tier 4 is 77% (was 50%). One more member pushes tier 4 under 65%.
4. **Highbough: tier 4 69%**, one battle short; masher at 25%.
5. **Champion: tier 4 60%** (baseline about 60–72% at 32–48 battles, within noise). Her strength is pinned by `champion8` (CHAMP v4, expert mean 0.70–0.80), which this track must not move; making her easier for tier 4 needs an integrator ruling on both targets together.

## What each leader does now (one line each)

- **Rootfall, pivot**: five bodies that cover each other, pivot switch rule and Withdraw; counter: the type the whole swarm fears (Fire, Air, Rock).
- **Pyramid, set-up sweeper**: Marblenip slows and walls, Threnwhelp bows twice (Regal Poise) and sweeps; counter: strike while it bows, Light walls Dragon moves.
- **Highbough, speed control**: Following Wind, Numbing Pulse, Jolt Dash; counter: Terra, cure paralysis, outlast the four-turn wind.
- **Reefmouth, stall**: venom, sleep, Goad, guards and heals; counter: Recover, switch the sleeper, hit between guards.
- **Sinkward, hazards**: Shard Scatter lead, five walls; counter: switch less, KO the setter, Water/Grass/Ice, flyers. (Caltrops are learned above the hall's level at k = 4.)
- **Caldera, terrain (doubles)**: mind field plus striker, Silver Mist second field; counter: KO the painter, Dark ignores psychic.
- **Chief Hask, Call-driven (doubles)**: Coordinate, Brace, Disrupt, Rally; counter: watch his CP, bait the Brace.
- **Solenne Aro, combo**: status openers feed her kit's conditional combos; counter: Disrupt and stamina pressure, cure the status, Brace the combo turn.

## Scope notes

- Edited only `content/regions/canopy/trainers/` (halls, faction: Hask and the guards' plans, championship: the champion only, `_build.ts`), the six hall areas (one steward object each), a new `world/hall-trials.ts`, one line in `world/scripts.ts`, new tests under `tests/sim/regions/canopy/`, `planning/leaders-canopy/` and `planning/DECISIONS.md` (four minor decisions). No engine, contract, species, stat or learnset change; no High Council or rival change.
- Not done: an e2e that talks to a steward (the trigger shape is checked in sim); trials do not gate the master (decision recorded).
