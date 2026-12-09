# LEADERS-tidewater status

Branch `claude/leaders-tidewater`, base `main` 9e8795e, **merged with `claude/leaders-core`** (the `TrainerPlan` contract, the plan-aware AI and the skill-gap harness). **This branch must merge after LEADERS-CORE.**

Merged LEADERS-CORE up to milestone 4 (`5feb99af`, authored moves scale with level).

Plan and per-leader design: [PLAN.md](PLAN.md). Decisions: `planning/DECISIONS.md`, 2026-12-09 rows.

## Done

- **Plans for all eight leaders** (`content/regions/tidewater/trainers/leader-plans.ts`, on LEADERS-CORE's contract), carried by authored movesets in `halls.ts`, `factions.ts` and `championship.ts`. The six halls use six different archetypes: speed control, doubles synergy, pivot, stall, Call-driven, set-up sweeper. Teague: speed and accuracy disruption; the champion: combo exam.
- **Every authored move is legal** for its member at the level it is built at (learned, or teachable by the player's own manual rule), at k 0 on every difficulty and at k 1–4 (`tests/sim/regions/tidewater/leaders.test.ts`).
- **Hall trials** (`content/regions/tidewater/world/hall-trials.ts`): a trial guide inside each hall door explains the master's plan and asks how to beat it; the right answer sets `tidewater-trial-<area>-passed`. One import and one spread in `world/scripts.ts`; one NPC object per hall area file. The hall trainers' lines now name a piece of the counter.
- **Skill-gap harness of this track** (`tests/sim/regions/tidewater/skillgap.ts`) and a CI pin (`skillgap.test.ts`); LEADERS-CORE's harness used for the final numbers below.

## Results (final, 2026-12-09 rulings)

**Rulings applied.** The hall masher target is structural: a random party of eight beats masters of four to six at equal level whatever the plan (LEADERS-FJORD's re-measure; hall party size is an owner question). Until it is answered: do not chase the masher with numbers; meet the tier-4 target with a counter-picked team; keep the curve1 bands and `champion8`; make plans readable with trials that teach the counter; report the masher honestly. Hall 1 is measured off the eased first leg.

So every leader now uses the **default level spread** (the masher-chasing member offsets are removed). The one offset kept is the Vane twins' Bilgewig, which makes Hold Fast legal at level 15.

Measured with this track's harness (`tests/sim/regions/tidewater/skillgap.ts`): party of 8; the masher with a **random** team; tier 4 with a **counter-picked** team (the eight region families with the best type matchups against the leader's fielded team; LEADERS-CORE's counter-picked harness had not landed); plans passed to the leader's AI. 40 runs each (about ±8 points), k 0 Normal.

| Leader | Plan | Tier 4, counter-picked (binding, ≥ 70%) | Masher, random team (reported) |
|---|---|---:|---:|
| Garrow (hall 1) | speedControl | 100% | 100% (k 0 eased; 100% at k 1, 80% on Hard) |
| Vane (hall 2) | doublesSynergy | 90% | 20% |
| Pask (hall 3) | pivot | 100% | 13% |
| Quayle (hall 4) | stall | 100% | 88% |
| Kerrow (hall 5) | callDriven | 100% | 83% |
| Wickett (hall 6) | setupSweeper | 100% | 85% |
| Teague (lieutenant) | speedControl (disruption) | 100% | 35% |
| Sallow (champion) | combo | 100% | 100% (waits for the revised champion spread) |

CI pin: `tests/sim/regions/tidewater/skillgap.test.ts` plays the binding target (tier 4, counter-picked team, ≥ 70%) for halls 2–6 and Teague, 10 seeded runs each.

**Reading the masher column.** The plans that beat the masher at equal levels without extra numbers are the ones whose core punishes "hit the nearest foe with the biggest move": the doubles guard-and-strike (Vane) and the pivot with Static Hum (Pask). The guard-and-drop plans (Quayle, Kerrow, Wickett) only held the masher down with their whole team at the ace's level; at the default spread the masher's eight outlast them. Teague sits between.

## Earlier measurements (before the rulings, with member offsets)

Random team for every player. This track's harness, party 8, 60 runs (masher / expert / tier 4): Garrow 98/100/100, Vane 17/55/62, Pask 60/92/85, Quayle 78/92/90, Kerrow 18/73/77, Wickett 52/75/72, Teague 20/73/70, champion 100/100/100. LEADERS-CORE's harness, party 6, 40 runs (masher / master): 98/100, 18/60, 28/48, 38/55, 5/30, 23/48, 10/23, 100/100.

## Integrator scope additions (2026-12-09)

- **Duplicate teams (audit problem 9):** done for the region's own trainers. With the audit's measure (family Jaccard ≥ 0.5 between teams of 2+), the region had 11 near-identical own trainers; now 0, pinned in `leaders.test.ts`. Changed: Rook, Sorrel, Cinder (hall juniors), Merle and Pim (first-leg route trainers; the curve1 pin still passes), the Order sentry. The 15 remaining matches are rival career slots (LEADERS-CORE's content).
- **Light plan tags for route trainers and juniors (audit problem 1):** not done. LEADERS-CORE's light-plan contract and repetition validator have not landed.
- **Hall 1's signature mechanic:** Garrow keeps a real speed-control plan (Tide Pull, Sticky Sap, Burnish); see the table for the targets.

## Checks

- `npm run check` on the final head: exit 0, 303 files, 4,846 tests passed, 1 expected fail, 14 skipped. Includes `champion8`, the Tidewater region tests, LEADERS-CORE's plan-content validator, and this track's leader, trial and skill-gap tests.
- E2E after `npm run build:e2e` (stale `vite preview` killed): `tests/e2e/world/tidewater.spec.ts` and `tests/e2e/campaign/regions.spec.ts` on desktop, phone-portrait and phone-landscape: 26 passed, 40 skipped (per-viewport skips in the specs), 0 failed.

## Not done and open

- **Re-measure with LEADERS-CORE's counter-picked harness** when it lands; the table above uses this track's approximation.
- **Re-measure the champion** after the revised champion spread.
- **Light plan tags** for route trainers and juniors (waiting on LEADERS-CORE's contract).
- **Masher figures** above 25% (Quayle, Kerrow, Wickett, Teague, Garrow, the champion) are reported, not chased, per the ruling; hall party size is an owner question.
- **Hall juniors** keep provider moves: they are route-role trainers at kit 0, so authored moves do not apply; their teams and lines preview the master's plan.
- **Weather and hazards** are not Tidewater plans: at k 0 levels no setter is legal except Gale (one family). Regions entered higher in the band are better homes.
- The message to the integrator session could not be sent from this session (it needs a trusted device); this file is the report.
