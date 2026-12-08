# LEADERS-tidewater status

Branch `claude/leaders-tidewater`, base `main` 9e8795e, **merged with `claude/leaders-core`** (the `TrainerPlan` contract, the plan-aware AI and the skill-gap harness). **This branch must merge after LEADERS-CORE.**

Plan and per-leader design: [PLAN.md](PLAN.md). Decisions: `planning/DECISIONS.md`, 2026-12-09 rows.

## Done

- **Plans for all eight leaders** (`content/regions/tidewater/trainers/leader-plans.ts`, on LEADERS-CORE's contract), carried by authored movesets in `halls.ts`, `factions.ts` and `championship.ts`. The six halls use six different archetypes: speed control, doubles synergy, pivot, stall, Call-driven, set-up sweeper. Teague: speed and accuracy disruption; the champion: combo exam.
- **Every authored move is legal** for its member at the level it is built at (learned, or teachable by the player's own manual rule), at k 0 on every difficulty and at k 1–4 (`tests/sim/regions/tidewater/leaders.test.ts`).
- **Hall trials** (`content/regions/tidewater/world/hall-trials.ts`): a trial guide inside each hall door explains the master's plan and asks how to beat it; the right answer sets `tidewater-trial-<area>-passed`. One import and one spread in `world/scripts.ts`; one NPC object per hall area file. The hall trainers' lines now name a piece of the counter.
- **Skill-gap harness of this track** (`tests/sim/regions/tidewater/skillgap.ts`) and a CI pin (`skillgap.test.ts`); LEADERS-CORE's harness used for the final numbers below.

## Results (k 0, Normal, player at the leader's own band position)

Targets: masher ≤ 25%, tier-4 player ≥ 70%. **Kerrow and Teague meet both in this track's harness; no leader meets both in LEADERS-CORE's harness at either party size.** The numbers move with the harness's player model, so the yardstick needs an integrator ruling (below).

| Leader | Plan | This track's harness, party 8 (60 runs): masher / expert / tier 4 | LEADERS-CORE harness, party 8 (40 runs): masher / master | LEADERS-CORE harness, party 6 (default, 40 runs): masher / master |
|---|---|---|---|---|
| Garrow (hall 1) | speedControl | 98 / 100 / 100 | not run | 98 / 100 |
| Vane (hall 2, doubles) | doublesSynergy | 17 / 55 / 62 † | 53 / 70 | 18 / 60 |
| Pask (hall 3) | pivot | 60 / 92 / 85 † | 50 / 70 | 28 / 48 |
| Quayle (hall 4) | stall | 78 / 92 / 90 † | 57 / 73 | 38 / 55 |
| Kerrow (hall 5) | callDriven | 18 / 73 / 77 | 28 / 73 | 5 / 30 |
| Wickett (hall 6) | setupSweeper | 52 / 75 / 72 † | 53 / 85 | 23 / 48 |
| Teague (lieutenant) | speedControl (disruption) | 20 / 73 / 70 | 25 / 60 | 10 / 23 |
| Sallow (champion) | combo | 100 / 100 / 100 | not run | 100 / 100 |

† Measured before that leader's last retune (member level offsets). LEADERS-CORE's columns are on the current data.

Before this track (this track's harness, 40 runs): masher 100, 50, 40, 80, 55, 75, 65 and 5% for the same eight; tier 4 100, 65, 65, 100, 75, 100, 95 and 35%.

**What the sims show.** Plans built on Hold Fast plus stat drops open the widest gap between the masher and the thinking player (35–65 points in single-variable tests: guard and strike in doubles, the guard-and-drop wall). Pivot and poison-stall plans open only 22–28 points, so no level setting satisfies both bounds for Pask and Quayle; they sit at the midpoint. Over-levelling by 5 wins for the masher 88–100% of the time at k 0 levels, and LEADERS-CORE's "plan blunts over-levelling" check (`overLevelGain`) fails for Vane, Kerrow and Garrow (equal for Pask, passes narrowly for Quayle, Wickett and Teague). `champion8` passes unchanged.

## Conflicts and open questions for the integrator

1. **Which yardstick?** LEADERS-CORE's harness defaults to a six-member player; GDD v0.65 gives the player eight, and halls accept eight. The leaders were tuned at eight. At six every leader is too hard for the tier-4 player; at eight the masher wins too often in LEADERS-CORE's harness but not in this track's. A ruling on party size and player family pool is needed before more tuning.
2. **Hall 1 (curve1 first-leg ease, owner follow-up):** three Kindrels, AI tier 1, ×0.9 levels at k 0 Casual/Normal. The masher wins 98% (88% on Hard, which is not eased). The plan is in the data; the target needs an owner decision on the ease.
3. **Champion (CHAMP v4 integrator ruling):** the campaign fields eight with seven members pushed toward first-hall level (`championSpread`), so every player wins at band level. The exam plan is in the data; the targets need that ruling revisited.
4. **Authored moves freeze at every k** (contract proposal for LEADERS-CORE): keep an authored move only when legal at the built level and fill from the provider. Today a k 0-legal set stays 40–55 power when Tidewater is entered at k 3–4.
5. **Weather and hazards** are not Tidewater plans: at k 0 levels no setter is legal except Gale (one family). Better homes are regions entered higher in the band.

## Checks

- `npm run check` on the merged branch: exit 0, 302 files, 4,840 tests passed, 1 expected fail, 14 skipped. Includes `champion8`, the Tidewater region tests, LEADERS-CORE's plan-content validator, and this track's leader, trial and skill-gap tests.
- E2E after `npm run build:e2e` (stale `vite preview` killed): `tests/e2e/world/tidewater.spec.ts` and `tests/e2e/campaign/regions.spec.ts` on desktop, phone-portrait and phone-landscape: 26 passed, 40 skipped (per-viewport skips in the specs), 0 failed.

## Not done

- Final tuning to the skill-gap targets: waiting on the yardstick ruling (open question 1). A message to the integrator session could not be sent from this session (it needs a trusted device).
- Hall trainers' teams are unchanged except their lines: they are route-role trainers with kit 0 at k 0, so authored moves do not apply to them; each one's lines now name a piece of its master's counter.
