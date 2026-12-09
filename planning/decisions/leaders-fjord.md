# Decisions: track LEADERS-fjord

Minor decisions taken by this track, with their reasons (CLAUDE.md). Major ones (scope, core rules, art, story) were none.

1. **Eight plans, eight archetypes.** Halls: rain weather, stall and status, speed control, entry hazards and walls, set-up sweeper, doubles synergy. Faction leader Hale: pivoting. Champion Ragna: status then combos (`combo`). Call-driven is the one archetype from the owner's list not used here, left for other regions so the plans spread out. Reason: owner decision 2026-12-09; each pick follows the hall's existing identity and philosophy.
2. **Gunnar Slag and Edda Krag (faction admins) keep their teams.** They are not leaders in the brief's sense. A follow-up if the owner wants every named faction trainer on a plan.
3. **Authored moves must be learned by the member's level at k = 3 and k = 4.** The Fjord Isles are the fourth standard region in the curve (k = 3). The engine does not check learn levels for authored NPC moves (`npcMoves`); a test here does.
4. **Hall 1 uses early-learned attacks (Current Ram, Spray Shot, Scale Swipe, Snap Jab) plus Rain Chant.** When the Fjord Isles are played first (k = 0), authored moves apply at level 7 regardless of learn level. Stronger moves took the naive first-time player's first-try win rate from 92% to 63%. With the early moves it is 85% first try and 95% within two tries (main: 92% / 98%; curve1 target 87–100% within two tries).
5. **No new levels and no extra members.** `relLevel` is unchanged everywhere. Held items were added and then removed where they only made a leader harder for everyone (Pinecrest, Northsound, Hale, champion). Northsound went from 6 to 5 members (Lunswell out) and Hale from 6 to 5 (Firnlammer out): smaller numbers, not bigger.
6. **Trials are a lesson and a question, never a lock.** Gating the master on a quiz would change player-facing progression (an owner decision). The teacher's question sets `fjord-trial-<hall>` for later use (for example an owner-approved reward).
7. **Registered with one line in `world/scripts.ts`** (`...FJORD_HALL_TRIALS`), so TOWNLIFE-fjord's edits to that file do not conflict.
8. **Merged `claude/leaders-core` into this branch** to use the `TrainerPlan` contract and the shared skill-gap harness. This branch's pull request must land after LEADERS-CORE's.
