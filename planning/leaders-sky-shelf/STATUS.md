# LEADERS-sky-shelf: status

Branch `claude/leaders-sky-shelf`, on `main` 9e8795e plus `claude/leaders-core` (1247345, merged in
because this track uses its `TrainerPlan` contract and skill-gap harness). Plan: [PLAN.md](PLAN.md).

## Done

- **Nine plans, all distinct** (LEADERS-CORE's `PlanArchetype`), written as `TrainerDef.plan` with
  authored kits (moves the forms already learn at k = 5, held items, AI profile, lead order):

  | Leader | Plan | Lead | Team |
  |---|---|---|---|
  | Orla (Starstone, hall 1) | weather (Starfall Rite) | Tektibun | 5, astra |
  | Ilka (Updraft, hall 2) | speedControl (Favouring Wind ×4 users) | Rushpip | 5, air |
  | Aldo (Mindforge, hall 3) | setupSweeper (Bulwark screen, then Calm Focus Humseer) | Pangroll | 4 |
  | Marit (Twinstep, hall 4, doubles) | combo (rain caller, paralysis, water pair, Coordinate) | Plasmeda | 4 |
  | Wyn (Wyrmrest, hall 5) | pivot (metal dragon takes the hit, `switchRule: pivot`) | Lindhelm | 4 |
  | Liesl (provost) | stall (sleep, venom, heals) | Prowlasp | 4 |
  | Strand (Ascendancy head) | callDriven (Brace, Disrupt, Focus) | Ponderlet | 4 |
  | Brask (Dominion captain, doubles) | doublesSynergy (Storm Call, screens, Coordinate) | Rimspark | 6 |
  | Aurel (champion) | hazards (Shard Scatter, jagged ground, pivot) | Rockpika | 6 |

- **Hall juniors build up to the plan**: in each hall the first junior carries the setter, the
  second the users, the third the full loop (`trainers/halls.ts`).
- **Hall trials** (`world/hall-trials.ts`, partners in `trainers/trials.ts`): a guide inside each
  hall door gives the lesson, asks one question about the counter (a wrong answer is explained),
  then offers a mini-battle against the plan in miniature; a win sets `trial-<hall>-passed` and
  gives an item that helps with the counter. Optional: nobody is locked out of a hall. Hooked into
  the region loader by one re-export line in `world/scripts.ts`; one NPC object added to each of
  the five hall areas.
- **Tests**: `tests/sim/regions/sky-shelf/leaders.test.ts` (plans present and distinct, kits
  learned at level, items held, trials placed and registered, partners below their hall),
  `skill-gap.test.ts` (owner targets, CI-sized), `tests/e2e/world/sky-shelf-trials.spec.ts`
  (talk to the Starstone guide, wrong answer explained, all three projects).

## Results: current convention (integrator ruling, LEADERS-CORE c28c4109)

Party of 8; the masher plays a **random** team, tier 4 a **counter-picked** team (best type
matchups from the regions played; for a hall master, its own region's families). Hall 1 targets:
masher ≤ 0.50, tier 4 ≥ 0.80; others ≤ 0.25 and ≥ 0.70. k = 5, Normal, 30 battles, seed 20261209.

| Leader | masher (random 8) | tier 4 (counter 8) | curve expert (8, tier 3) |
|---|---:|---:|---:|
| Orla (hall 1) | 0.67 ✗ (≤ 0.50) | **1.00** | 0.90 |
| Ilka | 0.47 ✗ | **1.00** | 0.867 ✗ |
| Aldo | 0.43 ✗ | **0.90** | 0.93 |
| Marit | 0.80 ✗ | **1.00** | 0.90 |
| Wyn | 0.83 ✗ | **1.00** | 1.00 |
| Liesl | 0.50 ✗ | **1.00** | — |
| Strand | 0.77 ✗ | **1.00** | — |
| Brask | 0.80 ✗ | **1.00** | — |
| Aurel (champion) | **0.23** | **1.00** | — |

- **Tier 4 with a counter team meets the target for all nine**, hall 1 included.
- **The masher target is open for eight of nine.** The integrator ruled it structural (a random
  party of 8 against 4–6 at equal level) and asked tracks not to chase it with levels, items or
  extra members until the owner answers the hall party-size question. None was added; the rows
  are expected failures in `skill-gap.test.ts`. The champion meets it (0.23): his hazards charge
  every one of eight entries.
- champion8 (`tests/sim/balance/champion8.test.ts`) passes.

### Earlier convention (party 6, random team for both), kept for comparison

| Leader | masher | masher +5 | smart (t2) | master (t4) | masher, no plan | curve expert (8, t3) |
|---|---:|---:|---:|---:|---:|---:|
| Orla | 0.20 | 0.27 | 0.57 | **0.80** | 0.20 | 0.90 |
| Ilka | 0.23 | 0.33 | 0.50 | **0.77** | 0.23 | 0.867 ✗ |
| Aldo | 0.13 | 0.07 | 0.43 | 0.60 ✗ | 0.10 | 0.93 |
| Marit | 0.23 | 0.30 | 0.63 | **0.90** | 0.20 | 0.97 |
| Wyn | 0.23 | 0.43 | 0.77 | **0.83** | 0.20 | 1.00 |
| Liesl | 0.20 | 0.13 | 0.90 | **0.82** | 0.23 | — |
| Strand | 0.17 | 0.30 | 0.90 | **0.83** | 0.33 | — |
| Brask | 0.33 ✗ | 0.50 | 0.50 | **0.80** | 0.30 | — |
| Aurel | 0.03 | 0.00 | 0.23 | 0.60 ✗ | 0.07 | — |

Baseline before this track (12 battles): master 0.75 / 0.58 / 0.25 / 0.17 / 0.83 / 0.83 / 0.33 /
0.92 / 0.33 and masher 0.33 / 0.08 / 0.00 / 0.00 / 0.42 / 0.00 / 0.00 / 0.83 / 0.00 in the same
order. Six of nine now meet both owner targets; four of five halls keep curve1's expert band (Ilka is one battle short).

## Not met (earlier convention), kept for the record

1. **Aldo: tier-4 wins 0.60 (target 0.70).** Every set-up team tried (about 200 screened: two or
   one win conditions, screens or none, `setupStages` 1–3, five profiles) plateaued at 0.50–0.63
   for the tier-4 player while the masher stays ≤ 0.25. Reading: the tier-4 AI does not punish a
   boost turn (no Disrupt or status aimed at the booster), so a boosted psychic sweeps it as it
   sweeps the masher. This is AI depth (LEADERS-CORE milestone 2), not data.
2. **Aurel: tier-4 wins 0.60.** Lighter hazard teams that let the master win also let the masher
   win (five members: 0.27 / 0.77). The champion's 0.70–0.80 champion8 pin limits how far its
   numbers can drop.
3. **Brask: masher wins 0.33 (target 0.25)** in doubles; the masher hits two targets each turn.
   The alternative strategist team gave 0.30 / 0.77.
4. **Ilka: the curve's expert wins 26 of 30 (0.867)**, one battle under curve1's 87%. Written as
   an expected failure in `skill-gap.test.ts`, not rounded up.
5. **Over-levelling gain** (LEADERS-CORE's third check, masher +5 minus masher) is larger with the
   plan than without for Orla (+0.07 vs 0.00), Ilka (+0.10 vs +0.03), Strand (+0.13 vs −0.07) and
   Brask (+0.17 vs +0.10); smaller or equal for the other five. At 30 battles the noise is about
   ±0.1, so this is not yet a signal either way.
6. **Faction doctrine**: LEADERS-CORE's harness builds teams without the Ascendancy's forced
   evolution (`stageBias`), so Liesl's and Strand's numbers are for story-stage forms; the game
   fields them one stage up. The learnset and catalog checks use the doctrine.
7. **Trials** are a lesson, a question and a mini-battle. Environmental rules (a starfall floor, gust
   gates) need world-engine support owned by other tracks; PLAN.md's trial column describes the
   intent.

## Integrator scope additions (SKILL-AUDIT)

- **(a) Hall 1 signature mechanic:** Orla's Starfall weather, telegraphed by the Starstone trial.
- **(b) Light plan tags:** all fifteen hall juniors carry a tag previewing their master's plan
  (setter, user, full loop). **Route trainers are not tagged yet** (31 placed route trainers; left
  for a follow-up so this branch can be integrated).
- **(c) De-duplication:** Sky Shelf's overlapping-team count is 68, down from the baseline 69 (and
  73 mid-track); `repetitionBaseline.ts` lowered to 68. The only unused non-legendary families went
  to Rue and Hal and gate 3 (the other unused families are legendaries); gate 3, Kiln Ostrom, Core Sten, Corin, Brask, Aurel and
  Marit swapped families so no family exceeds its game-wide cap. Trials battle with the player's
  own party (no loaned teams; owner decision 2026-12-09).

## History (before LEADERS-CORE landed)

The first harness (`skillGap.ts` here, 8-member player, tier-1 Basic as "masher" with combos) found
the masher-to-expert gap stuck near 40 points for every plan tried at equal level: the Basic tier
uses two-move combos, so a "masher" there was far stronger than LEADERS-CORE's. That harness now
serves only the curve-expert column.

## Checks

- `npm run check` (after merging LEADERS-CORE c28c4109): 305 test files, 4905 passed, 10 expected
  failures (this track's open masher rows and Ilka's curve band, plus older ones), 14 skipped;
  `tests/sim/balance/champion8.test.ts` and the repetition check pass.
- e2e (`npm run build:e2e`, stale `vite preview` killed first), all three projects:
  `world/sky-shelf-trials.spec.ts`, `world/sky-shelf.spec.ts`, `campaign/regions.spec.ts`:
  23 passed, 40 skipped by the specs' own project and region rules, 0 failed.

## For the integrator

- This branch contains `claude/leaders-core` up to c28c4109 (merged, unchanged except Sky Shelf's
  repetition baseline, lowered 69 → 68). Merge leaders-core first; this
  branch then merges cleanly on top.
- `world/scripts.ts` (TOWNLIFE-sky-shelf's file) changes by one re-export line only.
- Owner input that would close the gaps: AI depth that punishes a boost turn (Aldo), and whether a
  champion may drop further below the champion8 pin (Aurel).
