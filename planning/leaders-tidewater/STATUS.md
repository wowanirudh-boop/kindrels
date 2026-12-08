# LEADERS-tidewater status

Branch `claude/leaders-tidewater`, base `main` 9e8795e, **merged with `claude/leaders-core`** (the `TrainerPlan` contract, the plan-aware AI and the skill-gap harness). **This branch must merge after LEADERS-CORE.**

Plan and per-leader design: [PLAN.md](PLAN.md). Decisions: `planning/DECISIONS.md`, 2026-12-09 rows.

## Done

- **Plans for all eight leaders** (`content/regions/tidewater/trainers/leader-plans.ts`, on LEADERS-CORE's contract), carried by authored movesets in `halls.ts`, `factions.ts` and `championship.ts`. The six halls use six different archetypes: speed control, doubles synergy, pivot, stall, Call-driven, set-up sweeper. Teague: speed and accuracy disruption; the champion: combo exam.
- **Every authored move is legal** for its member at the level it is built at (learned, or teachable by the player's own manual rule), at k 0 on every difficulty and at k 1–4 (`tests/sim/regions/tidewater/leaders.test.ts`).
- **Hall trials** (`content/regions/tidewater/world/hall-trials.ts`): a trial guide inside each hall door explains the master's plan and asks how to beat it; the right answer sets `tidewater-trial-<area>-passed`. One import and one spread in `world/scripts.ts`; one NPC object per hall area file. The hall trainers' lines now name a piece of the counter.
- **Skill-gap harness of this track** (`tests/sim/regions/tidewater/skillgap.ts`) and a CI pin (`skillgap.test.ts`); LEADERS-CORE's harness used for the final numbers below.

## Results

(filled in below)
