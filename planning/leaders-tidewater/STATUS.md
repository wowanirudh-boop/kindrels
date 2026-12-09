# LEADERS-tidewater status

Branch `claude/leaders-tidewater`, base `main` 9e8795e, **merged with `claude/leaders-core`** (the `TrainerPlan` contract, the plan-aware AI and the skill-gap harness). **This branch must merge after LEADERS-CORE.**

Merged LEADERS-CORE up to milestone 4 (`5feb99af`, authored moves scale with level).

Plan and per-leader design: [PLAN.md](PLAN.md). Decisions: `planning/DECISIONS.md`, 2026-12-09 rows.

## Done

- **Plans for all eight leaders** (`content/regions/tidewater/trainers/leader-plans.ts`, on LEADERS-CORE's contract), carried by authored movesets in `halls.ts`, `factions.ts` and `championship.ts`. The six halls use six different archetypes: speed control, doubles synergy, pivot, stall, Call-driven, set-up sweeper. Teague: speed and accuracy disruption; the champion: combo exam.
- **Every authored move is legal** for its member at the level it is built at (learned, or teachable by the player's own manual rule), at k 0 on every difficulty and at k 1–4 (`tests/sim/regions/tidewater/leaders.test.ts`).
- **Hall trials** (`content/regions/tidewater/world/hall-trials.ts`): a trial guide inside each hall door explains the master's plan and asks how to beat it; the right answer sets `tidewater-trial-<area>-passed`. One import and one spread in `world/scripts.ts`; one NPC object per hall area file. The hall trainers' lines now name a piece of the counter.
- **Skill-gap harness of this track** (`tests/sim/regions/tidewater/skillgap.ts`) and a CI pin (`skillgap.test.ts`); LEADERS-CORE's harness used for the final numbers below.

## Results under the integrator's provisional convention (2026-12-09)

Convention: party of 8; the masher plays a **random** team (target ≤ 25%); tier 4 plays a **counter-picked** team (target ≥ 70%); hall 1: masher ≤ 50%, tier 4 ≥ 80%, measured at k ≥ 1 or on Hard (k 0 Casual/Normal: report only); `champion8` wins any conflict. LEADERS-CORE's counter-picked harness has not landed yet, so these come from this track's harness (`tests/sim/regions/tidewater/skillgap.ts`, `team: 'counter'`: the eight region families with the best type matchups against the leader's fielded team), with the plan passed to the leader's AI. 40 runs each (about ±8 points), k 0 Normal unless stated.

| Leader | Plan | Masher, random team | Tier 4, counter-picked | Verdict |
|---|---|---:|---:|---|
| Garrow (hall 1), k 0 Normal | speedControl | 100% | 100% | report only (first-leg ease) |
| Garrow (hall 1), k 1 Normal | | 100% | 100% | **misses** masher ≤ 50% |
| Garrow (hall 1), k 0 Hard | | 80% | 100% | **misses** masher ≤ 50% |
| Vane (hall 2) | doublesSynergy | 20% | 90% | meets |
| Pask (hall 3) | pivot | 38% | 100% | **misses** masher (gap 13 points) |
| Quayle (hall 4) | stall | 30% | 98% | **misses** masher (gap 5 points) |
| Kerrow (hall 5) | callDriven | 25% | 95% | meets (on the bound) |
| Wickett (hall 6) | setupSweeper | 25–43% (two seeds) | 100% | on the bound; one seed misses |
| Teague (lieutenant) | speedControl (disruption) | 15% | 98% | meets |
| Sallow (champion) | combo | 100% | 100% | **misses**; waits for the revised champion spread |

Before this track, for reference (random team for both, this harness): masher 100, 50, 40, 80, 55, 75, 65 and 5%; tier 4 100, 65, 65, 100, 75, 100, 95 and 35%.

**Pask and Quayle** (ruling: do not tune levels, sharpen the plan). Raising their members to the ace's level met both targets (13% and 23% for the masher); that was reverted. With the plans sharpened instead (Pask switches by plan, the pivot rule; Quayle's poisoners stay in, poison first) the masher still wins 38% and 30%. Reported as the gap.

**Garrow** (ruling: the first-leg ease stays). At k ≥ 1 or on Hard the masher wins 80–100%. Levers tried: members at the ace's level (masher 95%, and it broke the curve1 first-halls pin, 78% < 87%); two extra non-water members (breaks the hall's water specialisation rule, and a third water member would enter the k 0 first-leg cut). Reported.

**Champion** (ruling: the integrator is revising the CHAMP v4 spread so the plan core keeps full level; LEADERS-CORE builds it). Today the fielded champion is the ace plus seven members at levels 11–17, whatever the authored data says, so every player wins. Brawlhammer is now the ace (the set-up win condition). Re-measure when the revision lands.

## Earlier measurements (before the convention ruling)

Random team for every player. This track's harness, party 8, 60 runs (masher / expert / tier 4): Garrow 98/100/100, Vane 17/55/62, Pask 60/92/85, Quayle 78/92/90, Kerrow 18/73/77, Wickett 52/75/72, Teague 20/73/70, champion 100/100/100. LEADERS-CORE's harness, party 6, 40 runs (masher / master): 98/100, 18/60, 28/48, 38/55, 5/30, 23/48, 10/23, 100/100.

## Integrator scope additions (2026-12-09)

- **Duplicate teams (audit problem 9):** done for the region's own trainers. With the audit's measure (family Jaccard ≥ 0.5 between teams of 2+), the region had 11 near-identical own trainers; now 0, pinned in `leaders.test.ts`. Changed: Rook, Sorrel, Cinder (hall juniors), Merle and Pim (first-leg route trainers; the curve1 pin still passes), the Order sentry. The 15 remaining matches are rival career slots (LEADERS-CORE's content).
- **Light plan tags for route trainers and juniors (audit problem 1):** not done. LEADERS-CORE's light-plan contract and repetition validator have not landed.
- **Hall 1's signature mechanic:** Garrow keeps a real speed-control plan (Tide Pull, Sticky Sap, Burnish); see the table for the targets.

## Checks

- `npm run check` on the final head: exit 0, 303 files, 4,843 tests passed, 1 expected fail, 14 skipped. Includes `champion8`, the Tidewater region tests, LEADERS-CORE's plan-content validator, and this track's leader, trial and skill-gap tests.
- E2E after `npm run build:e2e` (stale `vite preview` killed): `tests/e2e/world/tidewater.spec.ts` and `tests/e2e/campaign/regions.spec.ts` on desktop, phone-portrait and phone-landscape: 26 passed, 40 skipped (per-viewport skips in the specs), 0 failed.

## Not done and open

- **Re-measure with LEADERS-CORE's counter-picked harness** when it lands; the table above uses this track's approximation.
- **Re-measure the champion** after the revised champion spread.
- **Light plan tags** for route trainers and juniors (waiting on LEADERS-CORE's contract).
- **Pask, Quayle, Garrow (k ≥ 1, Hard):** masher above target; reported per the ruling.
- **Hall juniors** keep provider moves: they are route-role trainers at kit 0, so authored moves do not apply; their teams and lines preview the master's plan.
- **Weather and hazards** are not Tidewater plans: at k 0 levels no setter is legal except Gale (one family). Regions entered higher in the band are better homes.
- The message to the integrator session could not be sent from this session (it needs a trusted device); this file is the report.
