# LEADERS-CORE status

Owner decision 2026-12-09 ("1+2"): the game is skill-based. Every hall master, rival, faction leader, councillor and champion runs a distinct game plan, and each hall's trial teaches the counter. This track owns the shared parts: the plan contract, plan-aware AI, the skill-gap harness, the rivals and the council.

## Commits for region tracks

- Contract and harness (milestone 1): `1247345a`.
- Rival and council plans, plan kits, weather renewal (milestone 2): `a3ef28c8`.
- Brace protection (milestone 3): `7d196b22`.
- Authored moves as a priority list (milestone 4): the head after `7d196b22` on `claude/leaders-core`.

## Harness convention (integrator ruling, provisional, 2026-12-09)

Implemented in `tests/sim/balance/skillGap.ts`:

1. **Party size 8**, the game's party (v0.65; `SKILL_GAP_PARTY`). Halls allow up to 8 (`HALL_PARTY_MAX`), but only Kindrels caught in the hall's region, so for a **hall master** the player's families come from the trainer's own region (`regionFamilies(def.regionId)`). For everyone else they come from every region played so far.
2. **Two paired player teams per run:**
   - `random`: random families (a casual player). Rows `masher`, `master`, ...
   - `counter`: the 8 families of the same pool that score best against the trainer's built team by type (`counterFamilies`). Score: summed over the foe's members, the family's best type multiplier on that member minus that member's best multiplier on it. Types are the family's first stage below story position 400, else its last stage. Ties go to the family id. This heuristic ignores moves and stats. Rows `masher@counter`, `master@counter`, ...
   - With `compareWithoutPlan`, each row also gets a `:noPlan` twin (for example `master@counter:noPlan`). `teams: ['random']` or `['counter']` plays one team only.
3. **Targets** (`SKILL_GAP_TARGETS`): `masher` (random team) ≤ 0.25, and `master@counter` (tier 4, counter team) ≥ 0.70. The other rows are reported without targets.
4. **Hall 1 of each region** (`SKILL_GAP_TARGETS_HALL1`): `masher` ≤ 0.50, `master@counter` ≥ 0.80.
5. `meetsTargets(result, hall1)` checks both. The champion8 pins (tier 3, party 8, 0.70–0.80) stay a separate metric. Where a leader cannot meet both, champion8 wins and the region track reports the gap.

Example (seed 3, 6 runs, no plans yet):

| Trainer | masher | master | masher@counter | master@counter |
|---|---|---|---|---|
| tidewater-master-garrow (hall 1, k 0) | 1.00 | 1.00 | 1.00 | 1.00 |
| tidewater-master-pask (hall 3, k 2) | 0.00 | 0.33 | 0.83 | 1.00 |

Counter-picking by type is worth more than tier 4's play. At hall 3 a counter team lifts even the masher from 0.00 to 0.83. A region track whose leader should test play rather than preparation needs the plan to work against counter-picks too: coverage moves, or a second type on the team.

## Milestone 4: authored moves scale with level (LEADERS-TERRACE's request, taken)

Authored `TeamMemberTemplate.moves` are now a **priority list** (`npcMoves` in `src/engine/trainers/buildTeam.ts`), from kit tier 2 as before. The builder drops an authored move the form learns only above its level, or one its anatomy forbids, and keeps the rest in order. Moves outside the learnset, such as manual or coverage moves, stay. The level moveset refills the slots of the dropped ones; the list's length (at most 4) is kept, so list four moves to get four. One list therefore scales from k 0 to k 7: a level-8 Kindrel never carries a level-50 move, and at high k it still gets four strong moves. No trainer authored moves before this change, so no existing battle moves. Test: `tests/sim/trainers/authored-moves.test.ts`.

Recommended for a plan: list the weather move and the sweeper's set-up move first in `moves`, or leave `moves` unset and let `planKitMoves` slot the plan's key moves. With authored moves, `planKitMoves` is not applied: the authored list is the plan's choice.

## Milestone 1: contract and harness

Done:

- `TrainerPlan` contract (`src/contracts/trainer.ts`), optional field `TrainerDef.plan`. Additive: a trainer without a plan battles exactly as before.
- Plan-aware AI (`src/engine/ai/plan.ts`), read by every tier from 1 to 4 (tier 0, wild, ignores it).
- The plan reaches the AI in every place that builds a trainer agent: the slice game, endgame battles, the worker protocol (`AiSpec.plan`), the balance tools (`agent(..., plan)`) and the difficulty curve.
- Skill-gap harness (`tests/sim/balance/skillGap.ts`) and its tests.
- Plan behaviour tests (`tests/sim/ai/plan.test.ts`).

See milestone 2 below.

## Milestone 2 (this head): rivals, council, AI depth

Done:

- **Rival signature plans** (`content/story/rivalTeams.ts`, `RivalTeam.plans`), one per career stage: arrival, mid, preChampionship, championship. The story slots carry their stage's plan. Advanced-region story battles and championship or World Arena entrants carry the championship plan (`rivalStoryTrainerDef`, `careerTrainerDef`). Each rival's plan grows across the career:

  | Rival | arrival | mid | preChampionship | championship |
  |---|---|---|---|---|
  | Cassia | setup sweeper (torch kindles, never switches) | two setup sweepers | sun + tailwind weather | sun engine, dragon as second win condition, Focus |
  | Theo | speed control and stat drops | psychic terrain, pivots with Withdraw and Analyse | hazards + terrain | hazards, terrain and paralysis, Disrupt |
  | Nadia | speed control (sap) | pivot with Withdraw | rain behind a tailwind | rain, two sweepers, Recover |
  | Kasimir | stall wall | hazards, never switches | two hazards and a barrier | sand stall, Brace and Recover |
  | Rafe | Call-driven (Rally, Focus) | tailwind speed control | setup sweeper behind a wind | Call-driven engine, Disrupt |

- **High Council plans** (`content/story/councilPlans.ts`), attached in `regionPacks` (`withCouncilPlan`) unless a region track writes its own plan on the councillor. The four plans of a council are always different (tested). How they were made is in the file's header.
- **Team builder** (`src/engine/trainers/buildTeam.ts`), planned trainers only:
  - `planKitMoves`: a key move the member has learned by its level takes a status slot, then the weakest attack's slot, keeping 2 attacks. Attack, Special Attack and Speed raises go only to the win condition. Authored `moves` are never touched. Learnsets do not change.
  - `leadFirst`: the plan's `lead` goes out first, wherever the team lists it. Levels follow the listed order.
- **AI depth**: the agent remembers when its weather or terrain ends (`AgentMemory.fieldEnds`, from the public weather and terrain events) and renews the field on its last turn. A renewal is valued like setting the field when it is down. Offensive setup (Attack, Special Attack, Speed) is the win condition's; defensive raises suit any member of a stall team.
- **Validator** (`tests/sim/ai/plan-content.test.ts`), for every planned trainer in the region packs and every rival slot: every id exists; the lead and the win condition are on the team; a key move lands in some kit at the trainer's own band; the lead goes out first; every councillor has a plan; council plans are distinct.
- `compareWithoutPlan` now adds a `:noPlan` row for every persona.

Measured (skill-gap harness, starwell rival slots at k 2, preChampionship, 10 runs each, seed 11; 50 battles per row, so about ±0.07):

| Mean of the five rivals | with plan | without plan |
|---|---|---|
| masher | 0.14 | 0.26 |
| masher +5 levels | 0.36 | 0.40 |
| master (tier 4) | 0.64 | 0.66 |

The plans make the masher lose more while the tier-4 player wins about as often: the skill gap (master − masher) grows from 0.40 to 0.50. **Not met for rivals:** over-levelling helps the masher by +0.22 with plans against +0.14 without (the masher starts lower). This is a rival measurement, not a leader target. The region tracks own the leader targets.

High Council, the first councillor of each region (8 runs each, seed 11): masher 0.08 with or without plans, masher +5 0.22 either way, master 0.39. The council is already hard for every persona at the player's equal band position, so plans change little there. The council's job here is distinct play, which the validator pins. Balance of the council stage was not retuned.

The champion pins (`tests/sim/balance/champion8.test.ts`) pass unchanged. Champions are region content and carry no plan from this track.

Council plans:

| Councillor | Archetype | Lead | Win condition | Key moves | Switch rule |
|---|---|---|---|---|---|


## Milestone 3 (this head): protecting the win condition

- Brace (any Call with a damage-taken multiplier) aimed at the win condition is worth `BRACE_WINCON` (20) per unit of its knockout chance that turn. Expert and Master consider Brace in their Call variants. Smart's rule-based Calls do not include Brace, so Smart does not brace for the plan.
- No catalog move carries the ally guard (`guardAlly`), so a doubles plan protects its sweeper through Brace and the win condition's extra knockout weight. A doubles trainer that wants a guard move needs content first.

## Open items and notes for the integrator

- **Overlap with SKILL-AUDIT.** `claude/skill-audit` has its own measurement tools (`tools/skill-audit/`). This track's harness (`tests/sim/balance/skillGap.ts`) is the API the region tracks were told to use. If the two masher definitions differ, merging them is the integrator's call.
- **Leader targets.** The region tracks own the leader targets. A first-hall master at k 0 is cut to three low-level Kindrels on AI tier 1 (the first-leg easing), so the masher wins there (baseline 1.00). The masher target cannot hold for first halls without changing the approved first-leg easing, which is an owner decision.
- **Over-levelling target.** For the rivals, the masher's gain from +5 levels is larger with plans (+0.22 against +0.14). The plan lowers the masher's base rate more than its over-levelled rate. Sample: 50 battles per row.
- Not done: combo set-up turns (the AI already values key combos, but it does not plan a turn ahead to enable one), and a `doublesSynergy` pass beyond Coordinate and key combos.


## API for region tracks

### 1. Write a plan on the trainer

```ts
import type { TrainerDef } from '../../../../src/contracts/trainer';

const def: TrainerDef = {
  // ...the usual fields...
  team: {
    members: [
      // The plan's lead goes out first (the team builder moves it to the front).
      { familyId: 'drizzlet' as FamilyId, moves: ['rain-chant', 'spray-shot', 'undertow', 'tide-pull'] as MoveId[] },
      { familyId: 'surgefin' as FamilyId, moves: ['undertow', 'dark-scheme', 'spray-shot', 'current-ram'] as MoveId[] },
      // ...
    ],
  },
  plan: {
    archetype: 'weather',
    lead: 'drizzlet' as FamilyId,        // sent out first
    winCondition: ['surgefin' as FamilyId],
    keyMoves: ['rain-chant', 'dark-scheme'] as MoveId[], // most important first
    setupStages: 2,                      // stages the win condition gathers before it sweeps
    switchRule: 'preserveWinCondition',
    keyCalls: [],                        // Calls the plan spends CP on
    keyCombos: [],                       // combos the plan builds toward
    counter: 'Break the rain: switch in a Grass or Electric answer and remove the setter first.',
  },
};
```

The family and move ids above are placeholders for the shape. Use your own region's families. A key move only does something if the member knows it. Two ways to get it into the kit:

- Leave `moves` unset: the team builder slots each key move the member has learned by its level (`planKitMoves`). This is the easiest route and adapts to every k.
- Pin `moves`: authored moves apply only from kit tier 2 (`KIT_UNLOCK.authoredMoves`). Below that the builder's own kit is used, plus the slotted key moves. Pinned moves must be in the form's learnset (learnsets do not change).

`tests/sim/ai/plan-content.test.ts` checks every planned trainer in the region packs automatically: ids, lead and win condition on the team, at least one key move in a kit at the trainer's own band.

Fields:

| Field | Meaning |
|---|---|
| `archetype` | `weather`, `terrain`, `hazards`, `setupSweeper`, `stall`, `doublesSynergy`, `speedControl`, `pivot`, `callDriven`, `combo`. Nudges the AI profile (`PLAN_PROFILE`). |
| `lead` | The setter or opener's family. The team builder sends it out first wherever the team lists it (levels follow the listed order). The AI values the lead's key move more on turns 1 and 2. |
| `winCondition` | The families the plan wins with. Only they set up. Their knockout counts extra. They are held back as replacements while the player's front is healthy and come in to clean up once it is at or below 50%. |
| `keyMoves` | Weather and terrain setters (used when the field is down, never again while it is up), hazards (`shard-scatter`, `thread-trap`, `jagged-ground`: laid while the foe has Kindrels still to come in, never twice), screens and wind (`favouring-wind`, `lumen-ward`, `crystal-ward`, `bulwark-plating`), setup (`dark-scheme`, `battle-cry`, `swarm-signal` and others: the win condition uses them while safe, up to `setupStages`, and then attacks), status and stage drops (speed control: `tide-pull`, `sticky-sap`, `quicksand-trap`), healing (below 60% HP). |
| `setupStages` | Default 2. |
| `switchRule` | `stay` (never by choice), `threatened` (default, today's gate), `preserveWinCondition` (pull a hurt, threatened win condition out), `pivot` (prefer switching, Withdraw where the side has it). No rule loosens the v0.64 switch gate. |
| `keyCalls`, `keyCombos` | Repay 75% of a key Call's CP worth, and add a bonus for a key combo. The Call overuse brake still applies. |
| `counter` | One sentence: what the hall's trial teaches. Documentation only. |

How each tier reads the plan:

- **Basic (tier 1)** opens with its first affordable key move whose field is down, or sets up its win condition while it is above 70% HP and under target. Otherwise it plays as before.
- **Smart, Expert and Master (tiers 2 to 4)** add the plan term (`planBonus`) to every payoff the search scores, use plan-aware replacements, and use the profile with the archetype's nudge.

The tuning numbers are in `PLAN_VALUE` and `PLAN_PROFILE`, in the payoff's HP-per-cent units (a knockout is worth 30 more than its HP). Confidence in them is low. Measure with the harness before asking for changes.

### 2. Measure the skill gap

```ts
import { describe, expect, it } from 'vitest';
import { overLevelGain, rateOf, renderSkillGap, SKILL_GAP_TARGETS, skillGap } from '../balance/skillGap';

it('hall 3 is won by understanding, not by levels', () => {
  const r = skillGap({ def: MY_HALL_MASTER, k: 2, runs: 6, seed: 20261209, compareWithoutPlan: true });
  console.log(renderSkillGap(MY_HALL_MASTER, r));
  expect(r.errors).toEqual([]);
  expect(rateOf(r, 'masher')).toBeLessThanOrEqual(SKILL_GAP_TARGETS.masherMax);   // ≤ 0.25
  expect(rateOf(r, 'master')).toBeGreaterThanOrEqual(SKILL_GAP_TARGETS.masterMin); // ≥ 0.70
  const gain = overLevelGain(r);
  expect(gain.withPlan).toBeLessThanOrEqual(gain.withoutPlan ?? 1);
}, 300_000);
```

`skillGap(options)`:

| Option | Default | Meaning |
|---|---|---|
| `def` | required | The authored `TrainerDef`. |
| `k` | required | Completed regions when its region was entered. This picks the band. |
| `runs`, `seed` | required | Battles per persona, and the seed. Each run is one player team and one trainer team, shared by every persona (paired). |
| `players` | all four | `masher`, `masherOver`, `smart` (tier 2), `master` (tier 4). |
| `overLevel` | 5 | Levels added to every member of the masher's team for `masherOver`. |
| `compareWithoutPlan` | false | Adds a `<persona>:noPlan` row for every persona played (`masher:noPlan`, `master:noPlan`, ...): the same battles against the trainer with its plan removed. |
| `masher` | `'strongest'` | `'first'` picks the first affordable damaging move (the naive player's rule). |
| `playerSize` | 6 | The player's team size. |
| `playerPos` | the trainer's top band position | The player's band position. |
| `difficulty` | `'normal'` | The trainer team's difficulty. |

The player team uses random families of the regions played so far, built like the difficulty curve's player (`npcTeam`, role `story`, uncut), at the trainer's band position. The masher never switches and uses no items, Calls or combos. The smart personas carry the side's Calls and one heal item, like every balance battle.

Owner targets for leaders: the masher wins at most 25%, tier 4 wins at least 70%, and over-levelling by 5 helps the masher less with the plan than without it (`overLevelGain`).

Cost: measured in this track's container, about 0.1 to 0.3 s per battle (later regions and tier 4 cost more). Six runs of all rows with `compareWithoutPlan` is 36 battles, about 5 to 15 s. Keep CI cases under the default timeout, or give the case an explicit timeout as above. Never loosen an assertion.

Baseline, no plans yet (seed 1, 6 runs, k 2, this harness):

| Trainer | masher | masher +5 | smart | master |
|---|---|---|---|---|
| tidewater-master-pask (hall 3) | 0.17 | 0.33 | 0.50 | 0.33 |
| tidewater-master-wickett (hall 6) | 0.50 | 0.67 | 0.83 | 1.00 |
| tidewater-champion-sallow | 0.17 | 0.33 | 0.50 | 0.67 |

These six-run numbers are noisy. Use them only for direction.

## Not done / limits

- Doubles synergy relies on the existing guard-ally and Coordinate logic plus `keyCombos`. There is no ally-specific protection of the win condition yet.
