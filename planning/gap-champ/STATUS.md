# gap-champ — STATUS (track CHAMP)

Branch `claude/gap-champ`, from `claude/integ-w28`. GDD §3 (v0.49), §5 (v0.8, v0.9, v0.10, v0.51, v0.56), §6 (v0.8, v0.20, v0.56), §23 (v0.46).

## Done

| # | Gap | What changed |
|---|---|---|
| 1 | Rivals in regional championships (§5 v0.9) | `ensureChampionship` feeds the five story rivals (`rivalEntrantsFor`, their real careers) into `generateEntrants`. The engine's `finalStageRivals`/`buildFinalOrder` then put the top-three rivals (else the best placed) before or after the champion by a simulated rival-vs-champion match. |
| 2 | Separate checkpoints (§5 v0.51) | `engine/competition/championship.ts`: every final-stage battle is a checkpoint. A loss restarts only the lost battle (`finalCheckpoint`, a new optional field, read as 0 in older saves); the champion or a rival already beaten is never fought again. The registrar's line now says so. |
| 3 | Endurance stages (§5 v0.10, v0.56) | **Leaving forfeits the run** (`forfeitStage`): "Leave for now" between two endurance battles warns first, then puts the High Council back to seat 1 (or the final stage back to its checkpoint, the next battle). The same happens when the game was closed mid-run (on the next talk), and when the party is healed at a mending house or healer while a run is open (`forfeitOpenRuns`). Between battles the registrar offers **"Heal with items"** (bag healing, v0.56); free recovery stays only at a stage start or restart. The Team and Kindrel screens get the real championship context (`championshipShellCtx`), so the locks show if a run is ever open. |
| 4 | Rival growth (§6 v0.8, v0.20) | New `src/game/competition/rivalCareer.ts`. The story rivals become `RivalDef`s (signature team as starting roster, own region order); the `rivals` slice is seeded on first use. Careers step at milestones derived from the save (region entered, each crest, a won championship, with every rival's finish) and applied in order, once (`syncRivalCareers`). A crest also gives one journey battle's expertise against a type of the rival's current region. Story rival battles field the career roster (lead, then the rest with the newest catch, same size and band offsets as authored) and the career's uids, capture regions, talents and expertise; levels stay the band's. After any battle with a rival, `applyPlayerBattle` stores what it learned and its record against the player. The World Arena uses the real careers (`endgameRivals` syncs; placeholders kept only as `placeholderRivalDefs`). |
| 5 | Lifetime records (§23 v0.46) | A won title is written with `recordChampionship` into every Kindrel of the winning (locked) team, once per title. New optional `History.movesMastered` (contract, codec position 9, left out when absent so older records round-trip), filled by `applyBattle` when a move reaches mastery rank 5; shown on the Kindrel record page ("Moves mastered"). |
| 6 | Team presets (§3 v0.49) | New `presets` save slice (additive, `PRESETS_MAX` 8 per kind); the menu's Team screen shows the expedition and championship preset tabs and writes back to the save. `loadPreset` caps at the host's party size, not the design constant. Locked inside an endurance stage (existing `partyLock`). |

## Numbers

- Sim tests added: `tests/sim/campaign/championshipChamp.test.ts` (9), `tests/sim/competition/rivalCareerGame.test.ts` (8), `tests/sim/campaign/presetsRecord.test.ts` (7), engine `tests/sim/competition/championship.test.ts` (+3, one rewritten for v0.51).
- E2E added: `tests/e2e/campaign/championship.spec.ts` (a whole Canopy championship through the real dialogue with a rival checkpoint; presets saved and kept), passing on desktop, phone-portrait and phone-landscape. `menu-w1.spec.ts` now expects the three Team tabs.
- Re-run e2e: story, endgame, championship screens, Kindrel, shell, slice menu: all pass (skips are the specs' own per-viewport skips).
- `npm run check` after `git merge origin/main` (no incoming changes): exit 0; 262 test files, 4162 passed, 1 expected fail, 14 skipped. (A first run beside parallel e2e timed out once in `tools/budget/budget.test.ts` at 5 s; it passes alone in 4.3 s and in the clean full run. No timeout was changed.)

## Decisions taken (minor, with rationale)

1. **Leave = forfeit, not persistent locks.** v0.10 calls both endurance stages "consecutive battles"; v0.10 locks hold "until completion or restart". Leaving between battles is read as ending the run, so it is treated as a loss would be (back to the last checkpoint) without counting a battle. Persistent locks would have needed guards across every menu, the mending houses, wild battles and level gain.
2. **Final stage: per-battle checkpoints plus endurance rules.** v0.51 makes champion and rival separate checkpoints; v0.56 still treats the final stage as an endurance stage with "battles" inside. So: a loss or a leave restarts at the lost battle (v0.51), while consecutive wins inside it get no free recovery or reconfiguration (v0.56). A restart releases the lock and gives free recovery (v0.10: "locked ... until completion or restart").
3. **Mending-house heals forfeit an open run** (only reachable if the game was closed between endurance battles).
4. **Rival starting rosters** are the five-member signature teams from `content/story/rivalTeams.ts`; region orders are the five standard regions rotated by roster position, then the three advanced regions in their fixed order; starting career scores 40/30/35/25/20 tenths (Cassia, Theo, Nadia, Kasimir, Rafe).
5. **Story rival battles keep band levels.** The career gives the roster, talents and expertise; the trainer's band window (`RIVAL_SLOT_WINDOWS`) still sets levels ("within band rules"). The lineup is the lead plus the rest in order, with the newest catch always in once the roster outgrows the slot.
6. **Rival expertise in battle** is the higher of the role's seeded NPC expertise and the career's points, per type (both under the same cap, v0.20).
7. **Journey expertise**: one counted pair per crest milestone, against the types of a seeded family of the rival's current region, ratio 1 (the player's rules). Keeps "across their journeys" without simulating battles (§6 "lightweight NPC career updates").
8. **Titles are recorded** on the roster locked for the last battle (the team that won it), else the party.

## v2 (integrator follow-up, 8 Dec)

Integrator rulings received (provisional): leaving forfeits the stage; recovery at a lost final-stage battle's restart; `History.movesMastered?`, `ChampionshipState.finalCheckpoint?` and the `presets` slice approved.

| # | Item | What changed |
|---|---|---|
| 1 | Rival championship lines | `content/story/rivalChampionshipLines.ts`: an intro and a defeat box (1–2 short lines each) for each of the five rivals in each of the eight regional championships and the World Arena, in the cast files' voices. Rival entrants carry them (`withRivalLines`, regional and global). The registrar plays a trainer's intro before the battle and its defeat lines after a win (any trainer with lines, so authored High Council and champion lines now show too). The World Arena panel shows the next rival's intro and its defeat line after a win. |
| 2 | Rival talents | `allocateRivalTalents`: each career Kindrel spends its points with the engine's `autoAllocation` (the NPC allocator in `talents/allocate.ts`) along its family root form's first path, keeping what it owns; run on every career sync. Battle teams (story, championship, World Arena) pass the talents through `buildNpcTeam`, whose kit gate (`npcTalents`) still decides what a rival may field at its band. World Arena battles now also use the career roster, expertise and learning (`endgame/battles.ts`). |
| 3 | Old saves | `addRivalEntrants` (engine) and `addRivalsToOldChampionship` (game): a championship saved without rivals takes them before the player's first match of a draw, at once if the player has not played in the current draw, else at the next bracket reset. Each rival replaces the lowest-rated generated entrant of its tier, so the field stays 63 with the same tier counts, and the bracket is drawn again for the same attempt. Not done once the player has played in the draw, or in the High Council or final stage: the bracket holds the player's results there, and the final stage is built from the bracket placings, so adding rivals would erase progress or invent a qualification rule. The World Arena is not upgraded (it is created from the rivals slice already). |

Tests: `tests/sim/competition/rivalChampV2.test.ts` (7); the championship e2e also checks that a rival speaks. `npm run check`: exit 0, 263 files, 4169 passed, 1 expected fail, 14 skipped. E2E (championship, endgame, story, menu, championship screens) on desktop, phone-portrait and phone-landscape: 45 passed, 21 per-viewport skips, 0 failed.

## Deferred / not done

- A championship already past its first played match of a draw, or in the High Council or final stage, keeps its field without rivals until its next bracket reset (never, once the bracket is cleared). The reason is in v2 item 3.
- Rival talents follow the family root form's first path; the evolved form in battle keeps only the nodes it offers (`npcTalents`).
- No new UI for item healing beyond the registrar's choice lists (Kindrel, then item).
- PENDING OWNER (integrator): whether regional champions field 8 Kindrels. Not changed.

## Integrator ruling needed (v1 items; provisional rulings received in v2)

1. **Leave = forfeit** (decision 1) versus persistent locks. If the owner prefers persistent locks, the guards would be: mending houses, the move/talent editors, party edits and wild battles while a run is open.
2. **Final stage after a loss**: free recovery at the lost battle's restart (decision 2). The alternative (no recovery, a loss continues with the hurt team) risks a soft lock with no items.
3. **Contract change**: `History.movesMastered?` (optional, additive) and `ChampionshipState.finalCheckpoint?` (engine state, additive). Both need the integrator's nod as contract owner.
4. **Save slice added**: `presets` (additive). PARTY8 will change the party size; `loadPreset` already follows the host's party size.
