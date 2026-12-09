# LEADERS-canopy: status

Branch `claude/leaders-canopy`, merged with `claude/integ-w37` (00d327fb, includes GDD v0.72: hall masters 3, 3, 6, 6, 8, 8). (`claude/leaders-canopy-w33` is a superseded copy; ignore it.) Plan and baseline: [PLAN.md](PLAN.md).

- [x] PLAN.md: baseline measured with LEADERS-CORE's harness, eight distinct plans.
- [x] Teams: six hall masters, Chief Surveyor Hask and the champion carry a `TrainerPlan`, pinned moves, order and profile; hall masters field 3, 3, 6, 6, 8, 8 in hall order (GDD v0.72) and Chief Hask eight, with no level offsets. Every hall trainer carries one piece of its master's plan (18 junior plans); each survey guard leans on one Call.
- [x] Hall trials: `content/regions/canopy/world/hall-trials.ts` (six stewards: lesson, one quiz, a prize that supports the counter, flag `canopy-trial-<hall>`), the steward objects in the six hall areas, one hook line in `world/scripts.ts`.
- [x] Tests: `tests/sim/regions/canopy/leader-plans.test.ts` (distinct archetypes, plan consistency, pinned moves legal at k = 4, trials) and `leader-skill.test.ts` / `leader-skill-champion.test.ts` (the k = 4 skill gap; conflicts as `it.fails`).
- [x] `npm run check` on the v0.72 merge: typecheck, lint, layers, purity, namescan pass; tests 355 files, 5774 passed, 45 expected fails, 0 failed. integ-w37's `tests/sim/trainers/hall-masters-eight.test.ts` failed lint as it came (its `PINNED` list was not formatted); this branch applies the formatter to that file only, with no other change (Canopy stays pinned there).
- [x] e2e on the integ-w37 merge (fresh `build:e2e`, stale `vite preview` killed): `campaign/canopy-grapple.spec.ts`, `world/canopy.spec.ts`, `world/canopy-entry.spec.ts`, `campaign/regions.spec.ts`, `campaign/championship.spec.ts` on desktop, phone-portrait and phone-landscape: 31 passed, 44 skipped by the specs' own rules (long walks are desktop-only), 0 failed.
- [x] The k = 0 problem (pins above a leader's level) is fixed by LEADERS-CORE milestone 4, merged here.

Research: `planning/research/leader-archetypes.md` (branch `claude/genre-research`) was read after the teams were drafted. Its strongest pattern, a trial whose rule is the master's mechanic in a smaller, safer form, is what the hall trainers do here (each carries one piece of the master's plan, and Caldera's are doubles pairs before the doubles master); the stewards' quizzes name the counter. Its A10 (rotating types) and A11 (scouting) are not used in Canopy. No franchise team, name or event is copied. `planning/skill-audit/REPORT.md` (`claude/skill-audit`) landed at the end: at par it agrees with this track's direction (tier 4 beats leaders far more often than the masher), and it finds that natural XP puts a non-grinding player about 21 levels above hall leaders at the door. Every number here is at par (the player at the leader's band position); the over-levelling is NO-GRIND's to fix, and until it is, these plans matter less in the real walk than the table suggests.

## Results at k = 4, masters 3, 3, 6, 6, 8, 8 (GDD v0.72)

Owner decision v0.72 replaces v0.71's eight for every master: in hall order Rootfall 3, Pyramid 3, Highbough 6, Reefmouth 6, Sinkward 8, Caldera 8. Chief Hask (faction boss) and the champion keep eight. Levels on the approved ladder, no offsets; each plan keeps its lead, win condition and key pieces:

| Hall (size) | Team | Plan core kept |
|---|---|---|
| Rootfall (3) | Mulchip, Oakshoot, Noxfuzz | Pivot: bug, grass/metal and poison/bug cover each other. **Changed core** (see Conflicts 1): lead Mulchip, win condition Oakshoot; Oxsickle left out. |
| Pyramid (3) | Marblenip, Moxidart, Threnwhelp | Set-up sweeper: the slowing wall, a dragon that roars (Battle Cry), the sweeper (Regal Poise). |
| Highbough (6) | Micaflit, Thrumbit, Riftspin, Noctkit, Tinsbill, Mesmit | Speed control: wind lead, paralysis and priority carriers, the closer. |
| Reefmouth (6) | Icequill, Mizzlet, Mortwig, Nettlepuff, Eeriefoal, Chasmseer | Stall: venom, sleep, Goad, poison, heals. |
| Sinkward (8) | as v0.71 | Hazards. |
| Caldera (8) | as v0.71 | Terrain. |

Harness (LEADERS-CORE): masher on a random party of eight, tier 4 on a counter-picked party of eight; targets masher ≤ 25%, tier 4 ≥ 70% (hall 1: ≤ 50%, ≥ 80%). Seed 20261209, 24 battles (±20 points). Expert curve: `difficultyCurve`, expert persona, k = 4, 24 battles (curve1 band 87–100%).

| Hall (size) | Plan | Masher (random) | Tier 4 (counter) | Expert curve | v0.71 (eight): masher / tier 4 / curve |
|---|---|---:|---:|---:|---|
| Rootfall (3) | pivot | 100% ✗ | **100%** | **100%** | 50 / 100 / 71% |
| Pyramid (3) | setupSweeper | 96% ✗ | **100%** | **100%** | 17 / 100 / 50% |
| Highbough (6) | speedControl | **8%** | **79%** (67% in CI) | 67% | 0 / 50 / 29% |
| Reefmouth (6) | stall | 46% ✗ | **92%** | **88%** | 0 / 29 / 8% |
| Sinkward (8) | hazards | **8%** | **71%** (67% in CI) | 67% | 8 / 71 / 67% |
| Caldera (8) | terrain | **4%** | **100%** | 42% | 4 / 100 / 42% |
| Chief Hask (8) | callDriven | 0% | 100% | — | unchanged |
| Champion (8) | combo | 4% | 58% ✗ | — | unchanged |

- **Tier 4 (counter) meets its target at every hall** at 24 battles; Highbough and Sinkward sit just over the line and miss in the 12-battle CI sample, so they are pinned there.
- **The masher wins the three- and six-member halls** (Rootfall 100%, Pyramid 96%, Reefmouth 46%): three or six Kindrels against a random party of eight. Highbough (6), Sinkward and Caldera (8) hold the masher to 4–8%.
- **curve1's expert band** holds at halls 1, 2 and 4; halls 3, 5 and 6 sit at 67 / 67 / 42%.
- CI pins (`leader-skill.test.ts`, 12 battles): masher misses at Rootfall, Pyramid, Reefmouth; tier-4 misses at Highbough and Sinkward. The champion's tier-4 pin is unchanged. Nothing was tuned to move them.
- **No-grind** (`tests/sim/no-grind/no-grind.test.ts`): passes, Masterful ≥ 42 of 47. **champion8** and the **naive first hall** pass. **Repetition**: within the baseline.
- **Shared checks not on integ-w37 yet**: `tests/sim/trainers/hall-masters-eight.test.ts` still checks v0.71's eight, so Canopy stays in its `PINNED` list (its `it.fails` still holds); and `HALL_LEADER_TEAM_MIN` in `src/engine/halls` is still 4, so Canopy's validator case in `trainers.test.ts` is pinned until LEADERS-CORE allows three.

## Conflicts (reported, no test loosened)

1. **Rootfall's plan core in three.** With the v0.71 core (lead Oakshoot, win condition Oxsickle) the naive first-hall check (curve1, ≥ 87%) fell to 43%, and to 77–82% with other orders of the same species. curve1's own trio (Mulchip, Oakshoot, Noxfuzz), with Mulchip leading, passes; the pivot plan keeps working (three types that cover each other), but its lead and win condition changed. Oxsickle no longer appears in hall 1.
2. **Masher at the small halls**: Rootfall 100%, Pyramid 96%, Reefmouth 46%. Inherent in three or six against eight; pinned.
3. **Tier 4 at the line** at Highbough (79%, 67% in CI) and Sinkward (71%, 67% in CI); pinned in CI.
4. **Shared checks lag v0.72** (above): the validator pin and the `PINNED` entry come off when LEADERS-CORE lands its v0.72 sizes.
5. **Champion, tier 4 58%**: unchanged; champion8 wins (`leader-skill-champion.test.ts`).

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

## Hard and Master content (owner decision GDD v0.76; merged `claude/integ-w38` @ 4a7f31c5)

**Staged, not wired.** DIFFICULTY's milestone 1 (the builder and the world reading `difficulties`) is not on `claude/difficulty` yet (1dbc5773 only records the Casual/Normal digests). Until it is, the engine fields every member and every trainer on every difficulty, so any tagged member or Hard-only trainer added to the live data would change Casual and Normal. The data is therefore in `content/regions/canopy/trainers/hardMaster.ts`, which neither `trainers/index.ts` nor the region loader reads: Casual and Normal are untouched (the live trainer files did not change). `tests/sim/regions/canopy/hard-master.test.ts` checks it now, difficulty by difficulty. Wiring when milestone 1 lands: install `CANOPY_HARD_MASTER_TEAMS[id]` as each leader's team, append `CANOPY_HARD_MASTER_ROUTE` and `CANOPY_HARD_MASTER_PLACEMENTS`, then run DIFFICULTY's size and content-only checks, adjust the trainer count to its table, and unpin.

**Alternates** (a Casual/Normal member and a Hard/Master member in the same slot; plan members untouched; each alternate's fielded form has a higher base total at k = 4, checked):

| Leader | Normal → Hard/Master | Extra on Hard and Master | Extra on Master only | Built size Hard / Master |
|---|---|---|---|---|
| Rootfall (hall 1) | Noxfuzz → Oxsickle | Mudlid, Meltbead, Lyngdrone | Mazemite, Fifecada | 6 / 8 |
| Pyramid (hall 2) | Moxidart → Oldbrowse | Mossnip, Jaspling, Nacrab | Tuskboulder, Outcrag | 6 / 8 |
| Highbough (hall 3) | Noctkit → Rheowyrm | — | Cirrip, Tanglewisp | 6 / 8 |
| Reefmouth (hall 4) | Nettlepuff → Maltap | — | Cowlwhip, Newtflick | 6 / 8 |
| Sinkward (hall 5) | Marblenip → Hailcub | — | — | 8 / 8 |
| Caldera (hall 6) | Tickeen → Nebulmoth | — | — | 8 / 8 |
| Chief Hask | Lodestride → Oxsickle | — | — | 8 / 8 |
| Champion Aro | **none** | — | — | 6 authored (+2 by the championship) |

- **No alternate for the champion:** her only non-core member, Langrampart (base total 530), is stronger than every non-legendary Canopy family with repetition room; on Hard and Master she relies on the raised levels, Expertise and talents. (Moonwisp, Meandrel and Mantlegrip would be stronger but are legendary.)
- Type identity holds on Hard and Master (bug at Rootfall, dragon at Pyramid, electric at Highbough, terra at Sinkward: at least half the built team). Every built form is in the Canopy catalog at its story stage, with no legendaries.

**Trainers on Hard and Master only** (three Kindrels each, inside their area's story and level windows, below their hall's level, on checked tiles off the main paths; the integrator's estimate of one per hall from mid-region on, until DIFFICULTY's per-hall table):

| Trainer | Area, tile | Before | Team |
|---|---|---|---|
| Ilse Varga, Canopy runner | Highbough (10, 18) | Highbough Hall (3) | Lyngdrone, Cirrip, Tumbhare |
| Oskar Dunmore, Tide reader | Reefmouth (40, 11) | Reefmouth Hall (4) | Mimleaf, Lunspur, Obsipede |
| Petra Holm, Rim watcher | Sinkward (33, 23) | Sinkward Hall (5) | Nightgape, Oxsickle, Lockantler |
| Tomas Reyne, Ash guide | Caldera Rim (45, 21) | Caldera Hall (6) | Nivisnout, Nebulmoth, Lockantler |

**Repetition** on Hard and on Master (every family within its baseline or the cap; Canopy's overlap count at or under 65): checked in `hard-master.test.ts`. Two first picks were changed for it (the runner's Maulbruin and the watcher's Orbwade, Fifecada and Meltbead overlapped two-member teams or Rootfall's Master team).

The Highbough plank walker stays at (24, 13); the new Highbough trainer stands at (10, 18), away from the hall door.
