# LEADERS-first-wilds: status

Done. Branch `claude/leaders-first-wilds` (merges `claude/leaders-core` at 565ecd78, then `claude/integ-w37` at 7b6d0714).

## v0.71: hall masters field eight (owner decision 2026-12-09, GDD §17)

Every First Wilds master now fields eight (was 5, 5, 5, 6, 8). Plan members (lead, win condition, key pieces) are kept; levels are unchanged (no offsets on the new members); hall trainers, route trainers and the trials are unchanged. Added, each with moves its form learns at the master's level and a role in the plan:

| Master | Added | Role in the plan |
|---|---|---|
| Imre (stall) | rakulit, wickwing, eeriefoal | two more burners (Searing Brand), a ghost wall with drain and heal |
| Halma (hazards) | rubbun, tuffcub, veerpip | a caltrops layer, a back-up shard layer, a fast rock hitter that punishes switch-ins |
| Ylva (speed control) | algiloth, nivisnout, whirnymph | two slow ice hitters that need the wind; a paralyser (no second wind-caller: the counter stays "strike the caller") |
| Oswin (weather) | rushpip (rushgale), lampip | a rain sweeper (Deluge Beam, Undertow); a second rain-caller with a heal |
| Maelis | none | already eight |

Repetition: First Wilds' overlap count stays at 81 (baseline 81); every added family stays under its cap (rushpip 12, lampip 22 of 22, the rest ≤ 10). No other region's file touched.

**Re-measured** (same harness and seed as below, 48 runs per row):

| Master | masher (random) | tier 4 (random) | tier 4 (counter) | expert (curve) | Before (5–6 members): masher / tier 4 counter |
|---|---:|---:|---:|---:|---|
| Imre (hall 1) | 0.00 | 0.42 | 0.56 | 0.42 | 0.27 / 0.94 |
| Halma | 0.00 | 0.15 | 0.00 | 0.10 | 0.33 / 0.82 |
| Ylva | 0.04 | 0.13 | 0.73 | 0.10 | 0.50 / 1.00 |
| Oswin | 0.00 | 0.27 | 0.10 | 0.19 | 0.31 / 0.72 |
| Maelis | 0.19 | 0.71 | 1.00 | 0.71 | unchanged (already eight) |

- **The masher target is now met everywhere** (≤ 0.25; hall 1 ≤ 0.50).
- **The tier-4 target is now missed on Imre (0.56 < 0.80), Halma (0.00) and Oswin (0.10)**; Ylva (0.73) and Maelis (1.00) meet it. The expert persona falls to 0.10–0.42 on the four grown halls, far below the curve1 reading (≥ 0.64 per battle). Not tuned back: the ruling forbids levels, items or members beyond eight. Halma's 0.00 with a counter-picked team (below its 0.15 with a random one) suggests the counter-pick, which matches types, walks the player's grounded Water and Grass picks into her caltrops; the AI's switch search has no hazard term (gap 3 below).
- **No `it.fails` pins:** this track's skill-gap rows were never CI tests (measured with the harness, reported here), so there is nothing to flip or pin.
- **First hall for a new player:** First Wilds is never a first region (the earliest booking is k = 7, `tests/e2e/campaign/regions.spec.ts`), so Imre is never a new player's first hall and no starter meets him at a starter's recommended level. At k = 7 an eight-member Imre is beaten by tier 4 with a counter team 56% of the time and never by the masher: a hard first hall for this region.
- **No-grind:** `tests/sim/no-grind/no-grind.test.ts` passes; Masterful stays at 42 of 47 and all five First Wilds halls stay Masterful (the grade reads arrival levels, which a larger team does not change).
- **LEADERS-CORE's "every master fields eight" check** (`tests/sim/trainers/hall-masters-eight.test.ts`, merged from `integ-w37` at eaefac68): First Wilds is removed from `PINNED`; its case passes (eight authored, eight built at k = 1).
- **First-leg ruling (provisional: three members at k = 0 on Casual and Normal):** never applies here. First Wilds is an advanced region booked only at k = 7, so Imre is never met at k = 0 and there is no three-member hall 1 to report. All masters are measured at k = 7 (≥ 1, as the shared check asks).
- `npm run check` passes (350 files, 5,753 tests, 29 expected fails, 14 skipped).

The sections below describe the plans and the measurements before v0.71.

## What changed

- **Plans:** every First Wilds hall master, the faction leader and the champion carries a `TrainerDef.plan` (LEADERS-CORE's contract); details in `PLAN.md`.

  | Leader | Plan | Counter the trial teaches |
  |---|---|---|
  | Elder Imre (fire, singles, 5) | stall: burns, then guards and heals | Recover the burn, hit with special moves, grow while he guards |
  | Elder Halma (terra, singles, 5) | hazards: shards and two layers of caltrops | switch less, strike the stone-layer first |
  | Elder Ylva (ice, doubles, 5) | speed control: one tailwind caller, slows | Brace through four turns of wind, then strike the caller |
  | Elder Oswin (water, singles, 6) | weather: rain, renewed, a storm caller | resist Water, replace the weather, or outlast five turns |
  | Elder Maelis (grass, doubles, 8) | set-up sweeper behind screens and sleep | both slots strike the grower the turn it starts |
  | Marshal Kael (faction leader) | layered: every hall's lesson in one team | all of the above, in the order he lays them |
  | Champion Seren | pivot on Withdraw, Brace and Recover | do not chase switches; hazards make each pivot pay |

- **Kits:** four authored moves per member (only moves the form learns by its level; `tests/sim/regions/first-wilds/leaders.test.ts` checks it), no held items (they were pure numbers), no accuracy drops or confusion (luck, not skill). Seren keeps builder kits (see below).
- **Hall trainers** each carry a plan of their master's archetype and preview one part of it.
- **Trials:** `content/regions/first-wilds/world/hall-trials.ts`: a trial keeper by each hall's door (added to each hall's area file) explains the plan in three boxes and asks one question; the right answer sets `first-wilds-<town>-trial-read`. No loaned teams (owner decision 2026-12-09). Registered with a one-line re-export in `world/scripts.ts`.
- **Sizes:** halls 5, 5, 5, 6, 8 (Halma and Ylva 6 → 5). Decisions in `planning/DECISIONS.md`.

## Measurements

LEADERS-CORE's harness (`tests/sim/balance/skillGap.ts`, convention of 565ecd78: party of 8; masher on a random team, tier 4 on a counter-picked team), k = 7, Normal, seed 20261209, 48 runs per row (about ±0.14). Expert = the difficulty curve's tier-3 persona (random team of 8), 48 runs.

| Leader | masher (random) | tier 4 (counter) | tier 4 (random) | expert (curve) | Targets |
|---|---:|---:|---:|---:|---|
| Imre (hall 1) | 0.27 | 0.94 | 0.81 | 0.79 | met (hall 1: ≤ 0.50, ≥ 0.80) |
| Halma | 0.33 | 0.82 | 0.75 | 0.67 | tier 4 met; masher over |
| Ylva | 0.50 | 1.00 | 0.83 | 0.60 | tier 4 met; masher over; expert just under 0.64 |
| Oswin | 0.31 | 0.72 | 0.94 | 0.89 | tier 4 met; masher over |
| Maelis | 0.19 | 1.00 | 0.71 | 0.71 | met |
| Kael | 0.23 | 1.00 | 0.71 | — | met |
| Seren (champion) | 0.02 | 0.24 | 0.35 | 0.15 | tier 4 **not** met (see below) |

Before this track (main at 9e8795e, 8 runs, this track's first harness): every leader played big attacks with no plan; Imre was beaten 100% by every persona.

`npm run check`: passes (302 files, 4,869 tests), including `tests/sim/balance/champion8.test.ts` (eight-region mean 0.708; First Wilds 0.00 on its three seeds, unchanged) and the region tests.

## Open gaps, reported, not loosened

1. **Masher over 0.25 on Halma, Ylva and Oswin.** The integrator's ruling (via LEADERS-FJORD's re-measure): a random party of 8 against a master of 5–6 at equal level is a structural masher win; a hall party-size rule is an owner question. Not chased with levels, items or members.
2. **Champion: tier 4 at 0.24 against 0.70.** Seren with authored kits was 0.28; with the builder's kits 0.24–0.37 (noise). Even the pre-track team with no plan gave tier 4 only 0.44. Raising her to 0.70 would very likely put First Wilds' champion8 rate at 1.0 and the pinned mean over 0.80. champion8 wins the conflict (ruling); an owner or integrator call.
3. **AI blind spot for LEADERS-CORE:** the search does not count entry-hazard damage when it values a switch (`src/engine/ai/search.ts`, no hazard term; medium confidence from reading the code), so stand-in players keep switching into Halma's stones. A human who read the trial would not.
4. **Levels are not a lever in this region:** member levels clamp at the band floor (310 at k = 7), so offsets of −200 to −350 per mille changed nothing for Imre and Halma.
5. **Not done:** the commanders (Marr, Holt, Ferrow) keep their old teams; the skill audit's scope additions (route-trainer light plans, team de-duplication) wait on LEADERS-CORE milestone 3. Hall 1 (Imre) already has its signature mechanic.

## e2e

`tests/e2e/world/first-wilds.spec.ts` and `tests/e2e/campaign/regions.spec.ts` on desktop, phone-portrait and phone-landscape: 21 passed, 42 skipped by the specs' own rules (the campaign walkthrough runs on desktop only), 0 failed.
