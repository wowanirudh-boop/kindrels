# LEADERS-fjord status

Branch `claude/leaders-fjord` (base `main` 9e8795e, with `claude/leaders-core` merged in for the `TrainerPlan` contract and harness, so this lands after LEADERS-CORE). Design: [PLAN.md](PLAN.md). Decisions: [`planning/decisions/leaders-fjord.md`](../decisions/leaders-fjord.md).

## Done

- **Eight plans, eight archetypes:**
  - Sigrun Vale: rain weather.
  - Halvard Mott: stall and status.
  - Brynja Fell: speed control.
  - Torvald Rask: entry hazards and walls.
  - Ottilie Brann: set-up sweeper.
  - Jens and Maren Arvik: doubles synergy.
  - Tamsin Hale: pivoting.
  - Ragna Solberg: status then combos.
- **What the plans are made of:**
  - authored movesets from each form's own learnset, checked by level at k = 3 and k = 4;
  - a `TrainerPlan` on each leader;
  - region species only, at the story stage, with no level changes.
- **Hall trainers:** each of the 18 shows one piece of its master's plan, and its after-battle line names the counter.
- **Trials:** `content/regions/fjord/world/hall-trials.ts`. In each hall a teacher NPC gives the lesson, then asks a three-way question about the counter. The right answer sets `fjord-trial-<hall>`. Trials never gate the master. They are registered with one line in `world/scripts.ts`.
- **Tests:** `tests/sim/regions/fjord/leaders.test.ts` checks:
  - learnset by level;
  - held items;
  - distinct plans;
  - plan consistency;
  - the build-up through the hall trainers;
  - the trials: placement, branches and tone.
- **Harnesses:** `tests/sim/regions/fjord/skillGap.ts` is this track's own harness (a party of eight, like the curve). It was used until LEADERS-CORE's landed.

## Results

### LEADERS-CORE harness

`tests/sim/balance/skillGap.ts`: k = 3, a party of six, 12 paired battles per row, seed 20261209. The champion row uses player position 1000.

12 battles give about ±14 points of noise.

| Leader | Masher (≤25%) | Masher, no plan | Masher +5 levels | Smart (tier 2) | Master (tier 4, ≥70%) | Targets |
|---|---:|---:|---:|---:|---:|---|
| Sigrun Vale (hall 1) | 100% | 100% | 100% | 100% | 100% | masher ✗ |
| Halvard Mott (hall 2) | 17% | 33% | 33% | 50% | 42% | master ✗ |
| Brynja Fell (hall 3) | 25% | 17% | 25% | 42% | 67% | at the edge |
| Torvald Rask (hall 4) | 67% | 75% | 67% | 75% | 67% | ✗ |
| Ottilie Brann (hall 5) | 50% | 67% | 83% | 92% | 92% | masher ✗ |
| Arviks (hall 6, doubles) | 17% | 17% | 42% | 50% | 67% | at the edge |
| Tamsin Hale | 0–11% | 0–6% | 8–17% | 0–6% | 25–39% | master ✗ |
| Ragna Solberg (champion) | 0% | 8% | 0% | 8% | 17% | master ✗ |

Hale's ranges come from two runs: 12 battles and 18 battles.

### Curve-style harness

This track's harness: a party of eight, expert = tier 3, 20 battles per row.

| Hall | Expert, main | Expert, this branch |
|---|---:|---:|
| 1 | 100% | 100% |
| 2 | 95% | 80% |
| 3 | 75% | 80% |
| 4 | 95% | 100% |
| 5 | 100% | 95% |
| 6 | 85% | 85% |

The curve1 band is 87–100%. Pinecrest (hall 2) regressed below it; Windroost and Northsound were below it on main already.

### Other checks

- **First-time player, Fjord first at k = 0** (naive player, 60 runs): won within two tries 95%, first try 85%. Main: 98% / 92%. Target 87–100% ✓.
- `tests/sim/balance/champion8.test.ts` passes, and so does LEADERS-CORE's `skill-gap.test.ts`.
- **e2e,** `world/fjord.spec.ts` and `campaign/regions.spec.ts` on desktop, phone-portrait and phone-landscape: 20 passed, 40 skipped by the specs themselves, 0 failed.

## Targets not met, and why (no test was loosened)

1. **Today's AI barely plays field and set-up moves.** On main, before LEADERS-CORE's plan-aware AI, in 20 battles per leader:
   - Rain Chant was used 3 times;
   - Favouring Wind 0 times;
   - Shard Scatter 2 times;
   - Kindle 5 times.
   
   Plans that depend on them (rain, hazards, Kindle) cannot punish a masher until the AI plays them. LEADERS-CORE's own notes list renewing weather, set-up turns and ally guards as milestone 2.
2. **Hall 1 at the band level is decided by the format, not the plan.** The hall is at story position 100, so its team is stage-1 forms against a full party of evolved Kindrels at the same level. Every persona wins 100%. The masher target is unreachable without bigger numbers, which the owner ruled out.
3. **The two harnesses disagree on the champion.**
   - champion8 pins the curve's expert (tier 3, a party of eight) at a 0.70–0.80 mean across regions. Here the Fjord champion gives that expert 63%.
   - LEADERS-CORE's harness (a party of six) gives the tier-4 player 17%.
   
   Making Ragna easy enough for the second target would move champion8. I left her where champion8 passes and report the conflict for LEADERS-CORE and the integrator.
4. **Hale has no team size that meets both targets.**

   | Members | Masher | Tier 4 |
   |---:|---:|---:|
   | 6 | 0–5% | 17–30% |
   | 5 | 0–11% | 25–39% |
   | 4 | 42% | 58% |

   Her difficulty comes mostly from the faction-leader role scaling (AI tier 4, kit 8, combos), which belongs to the engine.
5. **Torvald and Ottilie stay masher-friendly (67% and 50%).** Plate Up and Kindle are rarely used, as in point 1, and their walls resist only part of a random party.

## For LEADERS-CORE

- **Filter authored moves by learn level.** `npcMoves` uses authored moves from kit tier 2 regardless of the member's level. A k = 0 player would meet moves learned 50 levels above the team; this track worked around it for hall 1 only.
- **Make the AI value field and set-up moves:** weather, hazards, Following Wind, Kindle and Plate Up. Then re-measure halls 1, 4 and 5 with the plans in place.
- **Agree one harness convention with the integrator:** party size, and tier 3 versus tier 4 as the "smart" player. The champion's two targets conflict today.

## Not done

- **Gunnar Slag and Edda Krag (faction admins) are unchanged.** They are not leaders in the brief's sense.
- **The skill-audit report** (`planning/skill-audit/REPORT.md`) had not landed when this track finished. The genre research was read: the trials follow its "trial with a battle lesson" pattern (a lesson, then the hall trainers showing the mechanic in a smaller form). No franchise teams or events were copied.

## Addendum: skill-audit scope (integrator, 2026-12-08)

- **(a) Hall 1's signature mechanic.** Rain is now the plan and every member carries Rain Chant. The masher still wins 100% at the band level.
  - **Tried:** six rain members in place of four. Masher 75%, tier 4 100% (12 battles), with the k = 0 first hall unchanged by the first-leg cut.
  - **Reverted.** It only adds numbers, and it still misses the target.
  - **Why it's stuck:** story position 100 fields stage-1 forms against a full party at the same level. This needs an owner or integrator ruling on hall 1's format (party size or the band position), not more kit.
- **(b) Light plan tags for route trainers and hall juniors.** Waiting for LEADERS-CORE milestone 3, which has not landed. The hall juniors already author a piece of their master's plan (a test checks it).
- **(c) Repeated teams.**
  - **Result:** near-identical teams in the Fjord Isles (family Jaccard ≥ 0.5, the audit's measure) went from 16 of 75 multi-Kindrel trainers (21%) to 0. Exact duplicates were already 0.
  - **Validator:** `leaders.test.ts` pins `NEAR_IDENTICAL_MAX = 0`.
  - **Changed teams:** route trainers Oddvar, Petter and Nils; hall trainers Osvald and Tora; Halvard Mott (Threnwhelp replaces Kirkskate); Edda Krag; Gunnar Slag.
  - **Not touched:** the council's teams (LEADERS-CORE's). They no longer collide with any Fjord team.
  - **Halvard Mott after the change** (12 battles): masher 8%, tier 4 33%.
- **Owner decision on loaned teams:** respected. The trials lend nothing. They are NPC lessons, plus battles against the hall trainers with the player's own party.
