# LEADERS-terrace status

Branch `claude/leaders-terrace`, on main 9e8795e with `claude/leaders-core` (565ecd78) merged in (it carries the `TrainerPlan` contract this track needs). The plan per leader is in [`PLAN.md`](PLAN.md).

## Done

- **Plans on every leader** (`content/regions/terrace/trainers/`): six hall masters, Halvard Ness and Tomas Hallin each carry a `TrainerPlan` with a distinct archetype: stall, set-up sweeper, hazards, speed control (doubles), weather, pivot, Call-driven, combo. Teams use only catalog species; no stats or learnsets changed. Key moves reach the kits through LEADERS-CORE's plan kits, so they arrive as the level allows at every k (tested at k 0 to 4: no move above a Kindrel's level).
- **Juniors build up to the plan:** all 18 hall juniors carry small plans of their master's archetype or key moves, one piece each (PLAN.md).
- **Held items** on leaders. Levels as authored before this track.
- **Standing hall weather** (environmental rule): Icefall snow, Ropehang wind, Cinder heat, each a climate zone over the hall's whole floor; the game's trainer battles read it.
- **Trials** (`content/regions/terrace/world/hall-trials.ts`): a trial keeper by each hall's door explains the plan and asks what to do; the right answer gives a held item that supports the counter and sets `terrace-trial-<hall>-passed`. Registered with one re-export line in `world/scripts.ts`. Hall signs name each hall's rule.
- **Harness** (`tests/sim/regions/terrace/skillGapTerrace.ts`, run with `node tools/leaders-terrace/ssr.mjs /tests/sim/regions/terrace/skillGapTerrace.ts 24 1`): LEADERS-CORE's skill-gap harness (same personas, teams, seeds), plus the hall's standing weather.
- **Tests**:
  - `tests/sim/regions/terrace/leaders.test.ts`: kits, plans, weather zones, trials (lint, box sizes, rewards, flag), and a CI skill-gap sample.
  - `tests/e2e/world/terrace-halls.spec.ts`: each hall's trial in the browser, on all three projects.

## Eight per master (GDD v0.71, owner decision)

Every Terrace hall master now fields eight, at the approved levels: no level offsets added or removed; Saltstair keeps the offsets it had on main. Members added, each fitting the plan:

| Hall | Added |
|---|---|
| Stepvale | drumspade (heal and sleep) |
| Mistcloister | dynaflit, dartmite, dimnook (each learns a set-up move: Battle Cry, Burnish or Swarm Signal) |
| Icefall | frostbur, drippoda, delfkid (speed drops, Frost Armour, Shard Scatter) |
| Ropehang | fenstilt as fengale (air, Favouring Wind), dunlurk (Favouring Wind, Buffeting Wind) |
| Cinder | dashember (fire, Searing Brand), aurapuff (a light special attacker the heat does not halve) |
| Saltstair | ferrumble (metal, Quick Step) |

Every added family is under the 12-trainer cap. Terrace's overlap count stays at 67, the baseline. Two picks were swapped for this:
- fanemoth gave way to dimnook;
- fifecada gave way to ferrumble.

Both had made route trainer Anouk overlap.

### Skill gap with eight (k = 1, 24 paired runs, hall weather; columns as below)

| Leader | Masher (random) | Masher +5 | Tier 4 (random) | Masher (counter) | Tier 4 (counter) | Masher, no plan | Tier 4 counter, no plan |
|---|---:|---:|---:|---:|---:|---:|---:|
| Marta Selkirk (hall 1) | **42%** | 100% | 88% | 96% | **100%** | 42% | 100% |
| Sorrel Vane | **13%** | 38% | 29% | 58% | **83%** | 4% | 83% |
| Ruta Kell | **4%** | 21% | 13% | 83% | **100%** | 0% | 100% |
| Wil Harrow | **0%** | 0% | 46% | 0% | **79%** | 0% | 88% |
| Hesper Coale | **0%** | 33% | 17% | 0% | **75%** | 0% | 63% |
| Corin Vasque | 58% | 75% | 88% | 83% | **100%** | 54% | 100% |
| Halvard Ness | **21%** | 75% | 75% | 67% | **100%** | 13% | 96% |
| Tomas Hallin (champion) | 79% | 96% | 96% | 100% | **100%** | 88% | 96% |

**Against the targets:**
- **Tier 4 (counter team):** at least 75% against every leader, so met everywhere.
- **Masher, met:** six leaders, including Marta against hall 1's 50%. Stepvale and Mistcloister moved from expected failures back to plain tests.
- **Masher, still open (pinned with `it.fails`):**
  - **Corin:** 58%.
  - **Tomas:** 79%. The champion is unchanged by v0.71.

### Conflict: no-grind arrival check (needs a ruling)

`tests/sim/no-grind/no-grind.test.ts` now fails, from eight-member masters alone. Natural route XP now includes the larger master teams, so:
- the player reaches Cinder at 62, not 61, against an ace of 55 (Masterful to Solid);
- the player reaches Saltstair at 74, not 72, against an ace of 60. That is Overpowered, past the Solid limit of 12 over.

Masterful falls from 42 to 41 of 47. Without changing levels, held items or the plan's members, the only lever left is lower-XP species for the added members. The 2-level gap at hall 6 is larger than that lever. The test was not touched. This is the owner's v0.71 rule against the v0.70 arrival band, and the other regions' masters going to eight will push the same way.

## Measured before v0.71 (masters of 5–7)

LEADERS-CORE's harness convention (integrator ruling, 2026-12-09), with each hall's standing weather (`tests/sim/regions/terrace/skillGapTerrace.ts`):
- the player fields a party of 8;
- the masher plays a random team; tier 4 plays a counter-picked team;
- for hall 1 the targets are masher ≤ 50% and tier 4 ≥ 80%.

Run at k = 1 (the band the balance harness plays the Terrace at), 24 paired battles per row, seed 20261209, about ±10 points. Levels are those authored before this track: the offsets of the first pass were removed, as the integrator asked for plans, not levels.

| Leader | Plan | Masher (random) | Masher +5 | Tier 4 (random) | Masher (counter) | Tier 4 (counter) | Masher, no plan | Tier 4 counter, no plan |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Marta Selkirk (hall 1) | stall | 67% | 100% | 88% | 100% | **100%** | 67% | 100% |
| Sorrel Vane | set-up sweeper | 33% | 88% | 75% | 75% | **100%** | 42% | 100% |
| Ruta Kell | hazards | **4%** | 83% | 71% | 100% | **100%** | 13% | 100% |
| Wil Harrow | speed control (doubles) | **13%** | 21% | 67% | 79% | **100%** | 0% | 100% |
| Hesper Coale | weather (sun) | **21%** | 79% | 71% | 83% | **100%** | 21% | 100% |
| Corin Vasque | pivot | 58% | 92% | 96% | 100% | **100%** | 58% | 100% |
| Halvard Ness | Call-driven | **21%** | 75% | 75% | 67% | **100%** | 13% | 96% |
| Tomas Hallin (champion) | combo | 79% | 96% | 96% | 100% | **100%** | 88% | 96% |

**Results against the targets:**
- **Tier 4 (counter team):** at least 96% against every leader, so the target is met for all eight.
- **Masher, met (5 of 8):** Ruta, Wil, Hesper and Ness. Sorrel sits at 33% in this run and at or below 25% in the CI sample, so it is borderline.
- **Masher, not met:**
  - **Marta:** 67%, against hall 1's ≤ 50%.
  - **Corin:** 58%.
  - **Tomas:** 79%.

**Plan versus no plan:** against the masher, the plans help Sorrel (−9 points) and the champion (−9), and make no difference for Marta and Corin. They hurt Ruta (+9), Wil (+13) and Ness (+8). Ropehang's wind and Icefall's hazards reach the masher with or without the AI playing them, because the hall weather is in both rows.

**Earlier passes:**
- With 6-member teams and level offsets (the previous DONE, 2b996941), tier 4 stayed below 70% for most leaders.
- The party-of-8 convention made the offsets unnecessary.

**Integrator ruling (2026-12-09): the hall masher target is structural.** A random party of 8 beats masters of 4–6 at the same level, and hall party size is now an owner question. Until it is answered:
- this track does not chase the masher target with levels, held items or extra members (the three held items a re-measure pass added to Saltstair were taken out again);
- the tier-4 target is met with the counter team;
- the masher figures above are reported as they are.

## Other checks

- `npm run check`: see the final line of this file.
- `tests/sim/balance/first-halls.test.ts` (curve1's naive first-hall check) and `tests/sim/balance/champion8.test.ts` pass.
  - At k = 0, Stepvale's first-leg cut keeps furlcoil, fodderpip and dawnsprig; the ghosts sit later in the order so the naive player is not walled.
  - The Terrace champion at the band top (expert): 0.92 → about 0.9 in this track's measurement; the eight-region mean stays inside 0.70–0.80.
- Browser: `terrace-halls`, `terrace` and `terrace-entry` specs pass on desktop, phone-portrait and phone-landscape (the last two skip on phones by design).

## Conflicts and open items (for the integrator)

1. **The masher target is open for Marta, Corin and the champion** (Sorrel is borderline). The CI sample pins the misses as expected failures (`it.fails`), not loosened. When a change meets one, its case turns red until it moves to `MEETS`.
   - **Marta and Corin:** their key status and heal moves arrive only at level 50 and up, so at k = 1 the plan has little to work with.
   - **Corin's pivot:** it cannot fool a masher that re-reads type matchups every turn.
2. **First hall vs masher.** At k = 0, curve1 requires the naive player (a masher) to win Stepvale within two tries 87–100% of the time. That rules out masher ≤ 25% for hall 1 at k = 0 by construction.
3. **Champion.** The engine's champion spread (CHAMP v4) puts seven of eight members at the spread floor, about 30 levels under a band-level party. The masher's wins there come from levels this track cannot change without moving champion8.
4. **Weather and hazard moves arrive late.** Sun Call, Thread Trap and Hollowing Gaze are not learned by k = 4. The Cinder and Icefall plans rely on the hall weather and Shard Scatter instead.
5. **Hold Fast.** Both the NPC and the tier-4 player overuse Hold Fast (hundreds of uses per few battles in traces). Plans here avoid it as a key move except for Ropehang. That is for the AI owner.
6. **The council** was left to LEADERS-CORE (its plans apply to the Terrace council unchanged).
