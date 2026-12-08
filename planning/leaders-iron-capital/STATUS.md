# LEADERS-iron-capital: status

Branch `claude/leaders-iron-capital`, from `main` at 9e8795e. Plan: [PLAN.md](PLAN.md).

## Done

- **Nine distinct plans**, one per leader, authored as moves, held items, order, AI profile and ladder (no species, stat or learnset changes; only catalog species at the stage the story position gives; only moves each form learns by its level at k = 6):
  entry hazards (Kessel), speed control (Voss), stall and status (Fenk), set-up sweeper (Pflug), pivoting (Graue), doubles synergy (the Marrows), weather: sun (Brand), Call-driven (Kael), combo-driven (Stahl). Listed in `content/regions/iron-capital/trainers/plans.ts` for the trials, the tests and LEADERS-CORE's `TrainerPlan` contract.
- **Juniors build up to the plan**: each hall junior shows one piece of its master's plan (for example Pim lays caltrops, Hanne walls up, Joska traps).
- **Hall trials** (`world/hall-trials.ts`): a trial steward by each hall's door gives a short lesson on the master's plan, asks a three-way question on the counter (wrong answers explain why and can be retried), and gives a held item that is itself a counter tool for the right answer (Kite Feather against caltrops, Remedy Tonic against paralysis, Breath Bead against stall, Bark Vest against a physical sweeper, Sight Lens, Calm Pendant, Damp Moss against burns). Registered with one `export` line at the end of `world/scripts.ts`; the steward is one NPC object in each hall area.
- **Tests**: `tests/sim/regions/iron-capital/leader-plans.test.ts` (moves are learned at the bottom of each band window across six saves, items are held items, no duplicate items, nine different plans), `hall-trials.test.ts` (one trial per hall, steward on open floor, only the right answer rewards and sets the flag, tone lint, the region loader picks the stewards up). The skill-gap harness is `skillGap.ts` (masher = AI tier 1, smart = AI tier 4, same teams and seeds for both).
- `common.ts`: `MemberSpec` takes authored `moves` and `item`; `plan()` shorthand.

## Sim results (targets: masher ≤ 25%, smart ≥ 70%)

40 battles per leader and persona (one standard deviation ≈ 7–8 points), k = 6, Normal, the player's team as the difficulty curve builds it (eight random families from the regions played so far, at the leader's band top). Baseline: 16 battles, today's teams before this track.

| Leader | Plan | Baseline masher / smart | Now masher / smart | Masher ≤ 25% | Smart ≥ 70% |
|---|---|---|---|---|---|
| Kessel | entry hazards | 44 / 88 | 40 / 70 | no | yes |
| Voss | speed control | 44 / 75 | 30 / 75 | near (30) | yes |
| Fenk | stall and status | 81 / 94 | 40 / 80 | no | yes |
| Pflug | set-up sweeper | 19 / 63 | 25 / 65 | yes | near (65) |
| Graue | pivoting | 44 / 81 | 23 / 78 | yes | yes |
| Marrows | doubles synergy | 13 / 69 | 20 / 63 (30 battles, ladder 80) | yes | no |
| Brand | weather: sun | 25 / 88 | 43 / 78 | no | yes |
| Kael | Call-driven | 50 / 81 | 25 / 73 | yes | yes |
| Stahl | combo-driven | 19 / 69 | 13 / 48 | yes | no |

Both targets hold for **Graue and Kael**; Voss and Pflug are within one standard deviation on the side they miss. The gap between the two personas grew for most leaders (Fenk from 13 to 40 points, Graue 37 → 55, Kael 31 → 48), but for five leaders I found no setting that meets both thresholds at once.

`tests/sim/balance/champion8.test.ts` passes (the expert's mean against the eight champions stays in 0.70–0.80). The region tests pass.

## Target conflict (reported, no test loosened)

What I measured while tuning:
- **Strength moves both rates together.** Steeper ladders, fewer items or weaker moves raise the smart rate and the masher rate by roughly the same amount; stronger teams lower both. For Kessel, Fenk, Brand, Pflug and Stahl the gap stays at about 30–40 points, so the two thresholds (a 45-point gap at a fixed place) cannot both be met by tuning strength.
- **The masher is not as weak as its name.** AI tier 1 picks the best expected damage every turn and is type-aware; against walls, stall and weather it grinds through with raw damage. Stat-drop stacking (Foul Mist, Sneer, Stare Down), which should punish a Kindrel that never switches, did not lower the masher's rate in the sims.
- **The smart player meets an equal at equal levels.** The leaders also play at AI tier 4 at k = 6, and the harness puts the player at the leader's own band top. Moving the leader down the band (−150‰, about 11 levels) raised the smart rate to 75–90% for most leaders, but raised the masher too (35–45%) for the stall, hazard and weather plans.
- **The Marrows** reach both targets only with a 120‰ ladder, which puts their lead pair about 45 levels under the ace: a win by numbers, not by reading the plan, so I did not ship it. **Stahl** likewise needs a 100–140‰ ladder to reach 60–67% smart, with the masher rising to 25–33%.

What would likely close it (decisions for LEADERS-CORE, NO-GRIND or the owner, not this track):
1. A masher definition that cannot grind: AI tier 0 (weighted random), or tier 1 without Rally.
2. Engine hooks that reward reading a plan: a way to clear hazards, Goad that blocks set-up as the counter for the sweeper, a visible weather or wind timer.
3. LEADERS-CORE's `TrainerPlan` with plan-aware AI (for example a sweeper that sets up only when it is safe, which a smart player can deny).
4. The shared skill-gap harness, so every region is measured the same way.

## Checks

- `npm run check`: passes (299 test files, 4437 tests).
- e2e on desktop, phone-portrait and phone-landscape (`build:e2e`, stale `vite preview` killed first): `world/iron-capital.spec.ts`, `campaign/regions.spec.ts` (including the Iron Capital placed-trainer battle) and `campaign/championship.spec.ts`: 26 passed, 40 skipped by the specs' own desktop-only rules, none failed. The region has no separate hall or walkthrough spec.

## Not done or open

- Research branches (`claude/genre-research`, `claude/skill-audit`) and LEADERS-CORE's `TrainerPlan` contract (`claude/leaders-core`) were not on the remote during this track, so nothing was read from them and no `TrainerPlan` was added. `plans.ts` holds the data to fill it in.
- The High Council is LEADERS-CORE's and is unchanged.
- The curve1 hall targets (87–100% within two tries) are checked by `first-halls.test.ts` for the k = 0 first halls; Iron Capital is played at k = 6 and has no first-leg ease, so they do not apply here. That suite passes.
- The trial flag (`iron-capital-<hall>-trial-passed`) gates nothing yet; the master can be fought without the trial.
