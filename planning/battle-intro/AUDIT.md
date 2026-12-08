# BATTLE-INTRO audit: what the player reads before, at and after the start of a battle

Base: `main` at 9e8795e5. Owner problem from the earlier build: the pre-fight dialogue was shown again, word for word, when the battle screen opened. This audit traces every way a battle starts. For each path it lists what the world says before the battle, what the battle screen says, and what is said after, and whether any line repeats.

How it was checked:
- Code reading for every path.
- A scan over every world, region, championship and story script: the boxes said just before each `battle`, and boxes said twice in a row. It is now a permanent sim, `tests/sim/battle-intro/repeats.test.ts`.
- A string comparison of all 689 trainer definitions against every script line.
- Real browser runs of a route trainer (Tidewater, Terrace) and a hall master (Tidewater), with every world box and battle log line recorded.

## The battle screen (shared by every path)

- `src/game/battle/describe.ts`, case `battleStart` (now `battleOpening`): the only line the battle screen adds for a trainer is "<Title> <Name> wants to battle." For a wild battle it adds nothing; the first send-in says "A wild <name> appeared." (`describe.ts`, case `switchIn`).
- `src/game/battle/anim.ts:106`: the opening line goes to the ticker and the log, together with the trainer busts.
- The battle screen never shows a trainer's `intro`, `defeat` or `after` lines. Its closing lines are "You won." / "You lost." (log) and "Victory" / "Defeat" / "Captured" / "Escaped" (end card), from `src/game/battle/strings.ts`.
- `trainerName` comes from `SliceGame.prepare` (`src/game/slice/game.ts:684`), the endgame's `prepareEndgameBattle` (`src/game/endgame/battles.ts:365-379`) and trials (`src/game/endgame/trials.ts:138`).

## Paths

| # | Path | Before the battle (world) | Battle opens | After | Verbatim repeat on `main`? |
|---|---|---|---|---|---|
| 1 | Route, town or faction trainer, talked to | `src/game/campaign/trainers.ts:67-69` `challenge()`: one box, "Hey, you! Let’s battle!" (`src/game/slice/world.ts:25`) followed by `def.intro`. Doubles: the doubles explanation, once (`trainers.ts:79-91`). | "<Title> <Name> wants to battle." | Marks line (`src/game/slice/play.ts:407`, from `game.ts:839`); `def.defeat` (`trainers.ts:149`) or "Better luck next time." (`:150`); on a loss, the whiteout line and the healer (`play.ts:381-405`). | **No.** Seen in the browser: "Hey, you! Let’s battle! Ah, the springs. Nothing a battle cannot improve." → "Spring bather Hamid wants to battle." |
| 2 | Same trainer, spotting the player | `trainers.ts:255-288` `campaignSightTriggers`: "!" emote, then the same `challenge()` box. | Same | Same | **No.** |
| 3 | Same trainer, talked to after being beaten | `afterLine()` (`trainers.ts:127-132`): its `after`, else its `defeat` again. | No battle | — | Not a battle repeat. A trainer with no `after` says its defeat line again on a later visit; that is NPC-CORE's rule ("never a generic line") and is left as it is. |
| 4 | Hall trainers (juniors) | As path 1: hall juniors are placed trainers. | Same | As path 1, plus "The hall steward patches up your team." (`game.ts:876`). | **No.** |
| 5 | Hall master | `src/game/campaign/play.ts:116-149` `campaign.hall`: refusal or `master.intro` (`:132`). No "Hey, you!". | "Hall master <Name> wants to battle." | Marks line; `master.defeat` (`:139`); "You received the <crest>." (`:140`); manual gifts; "Every hall of …" | **No.** Seen in the browser: "The tide turns twice a day here. Let us see if you can turn with it." → "Hall master Nell Garrow wants to battle." → "You read the water better than I did today. Take the Tide Crest." |
| 6 | Rival beats | `content/story/rivalBeats.ts:36-48`: the beat's `before` lines, then `battle(rival-battle:<id>)`, which `src/game/story/runtime.ts:81-117` resolves to that region's rival trainer. | "<Name> wants to battle." (a rival has no title) | The beat's `win` / `lose` lines, then `after`. The rival definition's `intro` / `defeat` are not said on this path. | **No.** The scan found no beat whose last line is the opening line. |
| 7 | Faction and story battles (region spines) | `content/regions/*/story/spine.ts` via `content/story/hub/script.ts:56-76`: the scene's lines, then `battle`. | "<Title> <Name> wants to battle." | The scene's `win` lines. | **No.** Several scenes say the trainer definition's intro or defeat text themselves (for example `tidewater-order-cell` says "Lieutenant says you go. My Kindrels agree.", the sentry's intro). Those trainers are not placed in the world, and the battle never shows an intro, so each line shows once. The scan checks that no scene's last two boxes say the battle's opening line. |
| 8 | Cutscene ending in a battle | As path 7: the cutscene's last line is a world box. | The framing line, never the cutscene's text | — | **No.** Checked for all 51 story and region battles; now enforced by the sim and by the runtime guard below. |
| 9 | Regional championship stages, High Council, champion | `src/game/campaign/championshipRun.ts`: registrar welcome (`:307-310`, first time), "Next: <round> against <title name>." (`:342-346`), then `foe.intro` (`:362`). Entrants have no intro (`src/engine/competition/entrant.ts:125`); rivals get championship lines (`rivalCareer.ts:337-341`). | "<Title> <Name> wants to battle." | Marks line; `foe.defeat` on a win (`:364`); registrar result line (`:376-410`); "Ready for the next battle?" | **No verbatim repeat.** Near duplicates, both outside the battle screen: the region's herald (spine) and the registrar's first welcome both describe the 64-trainer bracket, and on a title both announce the champion. Left for the integrator: the herald lines live in `content/regions/*` (see STATUS). |
| 10 | World Arena (World Council, world number one) | Story chapter 9 narrator; the Atlas board panel (`src/game/endgame/hub.ts:245-249`): round, "Next: <title name>", the foe's intro in quotes. | "<Title> <Name> wants to battle." | Toasts: `foe: defeat` on a win (`:261`), level lines, then on `main` "Victory." / "Defeat: the stage starts over." (`:263`). | **Yes, fixed.** (a) "Victory." repeated the battle's end card "Victory" word for word. (b) The fallback staff (`placeholderStaff`, `src/game/endgame/global.ts:129-157`) are titled "Champion" / "High Councillor" with names "Champion of X" / "Councillor N of X", so the battle opened "Champion Champion of X wants to battle." and the panel said "Next: Champion Champion of X". |
| 11 | Endgame facilities (Spire and others) | Attendant lines (`content/hub/world/horizonScripts.ts:33-60`), then the board panel. | "<Title> <Name> wants to battle." | Toast "Victory." or "The run ends at N." (`hub.ts:437`), rewards. | **Yes, fixed:** "Victory." after the end card's "Victory". |
| 12 | Crown Circuit | The steward says "Sixteen trainers, one cup." / "Lose once and you are out. Ready?" (`horizonScripts.ts:62-67`); the panel then shows the cup's blurb, which ends "Lose once and you are out." (`content/endgame/tournaments.ts:53-54`). | "<Title> <Name> wants to battle." | Round toasts (`hub.ts:558`). | **Yes (one sentence), fixed.** |
| 13 | Grandmaster trials | Grandmaster lines (`horizonScripts.ts:73-80`), panel brief and hint (`hub.ts:659-661`). | "<foeTitle> <foeName> wants to battle." (`trials.ts:138`) | Cleared / not yet toasts. | **No.** |
| 14 | Expeditions (journey and board) | `src/game/endgame/journey.ts:80-84`: "Something stirs on the trail." or "<Form> appears! One throw, no more." | Wild: "A wild <Form> appeared." | After lines, "<Form> joins you.", finds, the end line. | **Near repeat, fixed:** "<Form> appears!" was followed at once by "A wild <Form> appeared." |
| 15 | Wild encounters (grass, dig, welcome practice) | No line before a step or dig encounter (`WorldSystems.ts:418-424`, `:576-587`); the practice tip over the battle (`welcome.ts:43`). | "A wild <name> appeared." | "Caught X!" or marks; the guide's practice line. | **No.** "Captured" (card), "Caught X!" (world) and "You caught it!" (guide) say the same thing in different words; none repeats another's sentence. |

## Other repeats looked for (task part 3)

- **Hall welcome:** halls have no separate welcome line. `HallDef.philosophy` and `teaches` only feed the trainer look (`trainerIndex.ts:57`). No repeat.
- **Rival taunts:** five rival intros are shared by 15 or 16 regional rival definitions ("Winning proves everything." and others). They are never said on the rival beat path, and a championship rival uses its per-region championship lines. No on-screen repeat.
- **Shared interact target:** `starwell-hook-prospector-camp` (a region story hook) and the campaign trigger for `claim-boss-moreno` both target `prospector-boss`. The hook's script is empty, so nothing is said twice. Noted only.
- **Defeat line on a second visit:** see path 3.
- **Two trainer `after` lines reused by signpost NPCs** ("The cave stair is on the south-east shore." in Terrace, "Up top, north goes to the range. East goes to the lava fields." in Starwell). These are separate people giving the same directions on separate visits, not a battle repeat. They live in `content/regions/*` and are left alone (see STATUS).

## Change after the audit: one challenge beat

The integrator pointed out that every trainer fight announced itself twice: "Hey, you! Let’s battle!" in the world, then "<Title> <Name> wants to battle." in the battle. These are not word for word, but they are the same beat. The challenge box is now the trainer's own intro; the generic line is used only for a trainer with no intro (paths 1, 2 and 4).

## Conclusion

On `main` the owner's exact problem (the pre-battle line shown again when the battle screen opens) does not occur on any path. The battle screen's only trainer line is its framing line. The verbatim repeats that did exist were around endgame battles ("Victory." twice, a doubled title, a Crown Circuit sentence, the expedition's "appears!"). All are fixed. The rule is now held by a runtime guard and by tests, so a future change cannot bring the problem back unnoticed.
