# LEADERS-CORE status

Owner decision 2026-12-09 ("1+2"): the game is skill-based. Every hall master, rival, faction leader, councillor and champion runs a distinct game plan, and each hall's trial teaches the counter. This track owns the shared parts: the plan contract, plan-aware AI, the skill-gap harness, the rivals and the council.

## Milestone 1 (this head): contract and harness

Done:

- `TrainerPlan` contract (`src/contracts/trainer.ts`), optional field `TrainerDef.plan`. Additive: a trainer without a plan battles exactly as before.
- Plan-aware AI (`src/engine/ai/plan.ts`), read by every tier from 1 to 4 (tier 0, wild, ignores it).
- The plan reaches the AI in every place that builds a trainer agent: the slice game, endgame battles, the worker protocol (`AiSpec.plan`), the balance tools (`agent(..., plan)`) and the difficulty curve.
- Skill-gap harness (`tests/sim/balance/skillGap.ts`) and its tests.
- Plan behaviour tests (`tests/sim/ai/plan.test.ts`).

Next (milestone 2 and later): more AI depth (renewing weather before it runs out, protecting the sweeper in doubles with ally guards, combo set-up turns), signature plans for the five rivals across their careers, and the council's plans. The champion8 balance pins must stay inside 0.70–0.80.

## API for region tracks

### 1. Write a plan on the trainer

```ts
import type { TrainerDef } from '../../../../src/contracts/trainer';

const def: TrainerDef = {
  // ...the usual fields...
  team: {
    members: [
      // The lead first. The engine sends out members[0] first, and a team cut keeps team order.
      { familyId: 'drizzlet' as FamilyId, moves: ['rain-chant', 'spray-shot', 'undertow', 'tide-pull'] as MoveId[] },
      { familyId: 'surgefin' as FamilyId, moves: ['undertow', 'dark-scheme', 'spray-shot', 'current-ram'] as MoveId[] },
      // ...
    ],
  },
  plan: {
    archetype: 'weather',
    lead: 'drizzlet' as FamilyId,        // must be members[0].familyId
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

The family and move ids above are placeholders for the shape. Use your own region's families. A key move only does something if the member knows it, so pin it in that member's `moves`. Pinned moves must be in the form's learnset (learnsets do not change).

Fields:

| Field | Meaning |
|---|---|
| `archetype` | `weather`, `terrain`, `hazards`, `setupSweeper`, `stall`, `doublesSynergy`, `speedControl`, `pivot`, `callDriven`, `combo`. Nudges the AI profile (`PLAN_PROFILE`). |
| `lead` | The setter or opener's family. Put it first in the team. The AI values the lead's key move more on turns 1 and 2. |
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
| `compareWithoutPlan` | false | Adds `masher:noPlan` and `masherOver:noPlan` rows: the same battles against the trainer with its plan removed. |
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

- Weather is renewed when it is down, not just before it runs out: the view does not show the turns left. A memory of when the agent set it would fix this (milestone 2).
- Doubles synergy relies on the existing guard-ally and Coordinate logic plus `keyCombos`. There is no ally-specific protection of the win condition yet.
- The plan does not check its own consistency (a key move nobody knows simply never fires). A validator test for authored plans comes with the rivals work.
