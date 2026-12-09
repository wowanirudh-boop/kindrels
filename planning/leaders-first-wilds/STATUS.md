# LEADERS-first-wilds: status

Done. Branch `claude/leaders-first-wilds` (merges `claude/leaders-core` at 565ecd78, then `claude/integ-w37` at 7b6d0714).

## v0.76: harder Hard and Master (owner decision 2026-12-09, GDD §20; current)

Merged `claude/integ-w38` at 4a7f31c5 (the `difficulties` contract on trainers and team members). First Wilds is an advanced region (masters already field eight), so item 2 (bigger Hard and Master teams) does not apply.

**Staged, not wired in.** The team builder does not read `difficulties` yet (`grep` finds no reader in `src/`; track DIFFICULTY's milestone 1 is not on `claude/difficulty` at 1dbc5773). Wired in today, every alternate pair and every Hard-only trainer would also appear on Casual and Normal, and the masters would field nine or ten (failing the hall engine's maximum of eight, the size check and the champion's six-authored pin). So the content lives in `content/regions/first-wilds/trainers/hard.ts`, which `trainers/index.ts` does not re-export: **Casual and Normal are byte-for-byte unchanged**, and every trainer the region loader sees is as before. When milestone 1 lands, wiring is two steps: apply `withHardAlternates(def, slug)` to the authored leaders and add `FIRST_WILDS_HARD_ONLY` to `FIRST_WILDS_PLACED`. `tests/sim/regions/first-wilds/hard.test.ts` checks the staged content today, including the repetition and family caps as they will be once wired.

**1. Stronger alternates (Hard and Master; the authored member stays on Casual and Normal):**

| Leader | Casual, Normal | Hard, Master | Why |
|---|---|---|---|
| Imre | eeriefoal | crinoplume | a full-strength stall wall in place of a first-stage ghost |
| Imre | oasthatch | aurapuff | a single-stage healer-guard in place of a first-stage burner (fire stays 5 of 8) |
| Halma | veerpip (veercrag) | hailcub (hailbrawn) | a bulkier rock stone-layer with its own Star Alignment |
| Ylva | whirnymph (whirdart) | zoltpillar | a single-stage paralyser |
| Maelis | hopleaf | twigjab (twigmaul) | a third-stage grower (grass stays 6 of 8) |
| Kael | rivglim (rivlantern) | vanacurl (vanaguard) | a sturdier screen-setter that also Goads |

Plan members (lead, win condition) are never swapped (tested). Every alternate is in the region's catalog, at its story stage, at least as strong by base total as the member it replaces, with moves its form learns at its level on Hard and Master (tested).

**Leaders that take no alternate:**
- **Oswin:** the region's catalog has no stronger Water or rain family under the repetition caps (all Water families are on his team already or branch out of the region; noctvolt was weaker than rushgale by base total).
- **Champion Seren:** the region test pins her six authored members (ruling P6), and the region pack fills the champion to eight by counting members without reading `difficulties`, so an alternate pair would leave her at seven on Casual and Normal. It needs a `difficulties`-aware padding (LEADERS-CORE or DIFFICULTY) first.

**3. Hard- and Master-only route trainers** (`difficulties: ['hard', 'master']`, three Kindrels each, no authored kits). The count is the integrator's estimate (one per hall from mid-region on, more before the late halls) until DIFFICULTY's per-hall table lands:

| Trainer | Area, tile | Before hall | Team | Band, story |
|---|---|---|---|---|
| Sigrun, glacier climber | Glacier Steps (35, 16) | Mirror Lake | crinoplume, zenorbit, vigilpod | 380–410, 380 |
| Orrin, root warden | Greatroot Fringe (30, 15) | Reedmouth | whambud, algiloth, oldbrowse | 500–530, 520 |
| Maren, Heartwood ranger | Heartwood (22, 16) | Rootgather | velkit, vowpetal, veerpip | 620–650, 650 |
| Tolle, Glowroot delver | Cavern Glowroot (20, 4) | Rootgather | arcfledge, wallowmud, wispaw | 630–660, 700 |

Their families were chosen by a search so that, once wired, no team in the region overlaps another by half or more: First Wilds stays at 81 overlapping teams (baseline 81) and every family within its cap (tested). They stand on free, walkable, reachable tiles off the path, outside the halls (tested).

**Not done until DIFFICULTY milestone 1:** the wiring, the per-difficulty size and content-only checks, the trainer count against DIFFICULTY's table, and unpinning. No XP rate, Normal team or other region's file changed.

## v0.74: advanced regions field eight at every hall (owner decision 2026-12-09, GDD §17)

Merged `claude/integ-w37` at 4a1aae88. First Wilds is an advanced region, so all five masters field eight again: the v0.71 teams (commit 44e1f239) restored unchanged (members, kits, levels; the added members and their roles are in the v0.71 section below). Repetition re-checked on this integ-w37: First Wilds' overlap count is 81 (baseline 81), no family over its cap.

**Measured** (party of 8, k = 7, Normal, seed 20261209, 48 runs; nothing tuned):

| Master | masher (random) | tier 4 (counter) | tier 4 (random) | expert (curve) | Targets (masher ≤ 0.25 / tier 4 counter ≥ 0.70; hall 1 ≤ 0.50 / ≥ 0.80) |
|---|---:|---:|---:|---:|---|
| Imre (hall 1) | 0.00 | 0.56 | 0.42 | 0.42 | tier 4 under |
| Halma | 0.00 | 0.00 | 0.15 | 0.10 | tier 4 under |
| Ylva | 0.04 | 0.73 | 0.13 | 0.10 | met; expert far under 0.64 |
| Oswin | 0.00 | 0.10 | 0.27 | 0.19 | tier 4 under |
| Maelis | 0.19 | 1.00 | 0.71 | 0.71 | met |

- **Shared check:** `tests/sim/trainers/hall-master-ladder.test.ts` on this integ-w37 still expects the v0.72 ladder (3, 3, 6, 6, 8) for every region; LEADERS-CORE's change giving advanced regions eight is **not on integ-w37 yet**. First Wilds is in its `PINNED` list (an expected miss) until it is; unpin it then.
- **Engine floor:** `HALL_LEADER_TEAM_MIN` is now 3, so the region test expects no validator reports, as before v0.72.
- **No-grind arrival grades (First Wilds):** Emberroot, Stonecircle, Mirror Lake, Reedmouth and Rootgather all Masterful (grade 3). Game-wide on this integ-w37: 41 of 47, the separate regression NO-GRIND is fixing; First Wilds contributes none of it.
- **`npm run check`:** one failure, `tests/sim/no-grind/no-grind.test.ts` (Masterful 41, needs ≥ 42). It fails the same way on integ-w37 at 4a1aae88 without this branch's changes (checked by running it against that tree), so it is NO-GRIND's open regression, not loosened here. Everything else passes (354 files; 5,774 tests, 45 expected fails).

## v0.72 (superseded by v0.74): masters grow through the region

Merged `claude/integ-w37` at 00d327fb (contains 690699d0). Masters field 3, 3, 6, 6, 8 in hall order. Levels unchanged, no other region touched, overlap count 81 (baseline 81). Every plan keeps its lead, win condition and key pieces; none needed more than its size:

| Master | Size | Team | Plan core kept |
|---|---:|---|---|
| Imre (stall) | 3 | roastork, tombcarp, hexember | lead roastork (burn), win tombcarp (guard wall) and hexember (burn and heal) |
| Halma (hazards) | 3 | voidhatch, oozewade, jotstalk | lead voidhatch (shards), oozewade (caltrops), win jotstalk (Star Alignment) |
| Ylva (speed control) | 6 | firnhawk, eiderglide, zastrino, hexfrost, zircopine, algiloth | lead firnhawk (the one wind-caller), win zastrino, slows on four |
| Oswin (weather) | 6 | wobmaw, wetlancer, ebbcleaver, zestplate, oozebarrow, whirbolt | lead wobmaw (rain), win ebbcleaver and oozebarrow, storm caller |
| Maelis (set-up sweeper) | 8 | unchanged | unchanged |

**Measured** (LEADERS-CORE harness, party of 8, k = 7, Normal, seed 20261209, 48 runs; expert = difficulty curve tier 3, random team of 8). Nothing tuned.

| Master | masher (random) | tier 4 (counter) | tier 4 (random) | expert (curve) | Targets (masher ≤ 0.25 / tier 4 counter ≥ 0.70; hall 1 ≤ 0.50 / ≥ 0.80) |
|---|---:|---:|---:|---:|---|
| Imre (hall 1) | 0.67 | 1.00 | 0.92 | 0.85 | masher over |
| Halma | 0.88 | 1.00 | 0.96 | 0.90 | masher over |
| Ylva | 0.27 | 0.98 | 0.56 | 0.43 | masher just over; expert under 0.64 |
| Oswin | 0.31 | 0.72 | 0.94 | 0.89 | masher over |
| Maelis | 0.19 | 1.00 | 0.71 | 0.71 | met |

- Tier 4 with a counter team now meets its target on every master. The masher wins more than its target on four of five: a three-member master against a random party of eight loses to plain attacking (Imre 0.67, Halma 0.88), as LEADERS-FJORD's re-measure predicted for small masters.
- **Shared-check pin:** LEADERS-CORE's ladder version of `tests/sim/trainers/hall-masters-eight.test.ts` is **not on integ-w37 yet** (it still asserts eight). First Wilds is back in its `PINNED` list (an expected miss) until it checks the ladder; unpin it then.
- **Engine floor:** the hall engine still requires at least four (`HALL_LEADER_TEAM_MIN = 4` in `src/engine/halls/halls.ts`, LEADERS-CORE's), so it reports Emberroot and Stonecircle ("leader fields 3"). `tests/sim/regions/first-wilds/trainers.test.ts` expects exactly those two reports while the floor is above three, and none once it drops; any other report still fails it. The floor needs lowering to three for v0.72.
- **No-grind:** passes; Masterful 42 of 47, all five First Wilds halls Masterful (unchanged: the grade reads arrival levels, not team size).

## v0.71: hall masters field eight (the teams v0.74 restores) (owner decision 2026-12-09, GDD §17)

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
