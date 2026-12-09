# FIX-DIALOGUE status

Source: the blind speedrun reports on `claude/speedrun-canopy`, `claude/speedrun-iron-capital` and `claude/speedrun-starwell` (`planning/playtest/speedrun-*/REPORT.md`, build 9e8795e5). Decisions are recorded in `planning/DECISIONS.md` (2026-12-09, FIX-DIALOGUE).

| # | Finding | Fix | Tests |
|---|---|---|---|
| 1 | Repeated Enter re-opens NPC dialogue (all three reports) | Cause: FIX3b's re-open guard held only 350 ms after the last box closed, and presses while the script finished (heal, glow) were dropped before they could extend it. Now a 900 ms pause is needed (`TALK_REOPEN_GAP_MS`), presses during the script's tail extend it, and it counts from the script's end. | `src/game/ui/kit/burst.test.ts`; e2e `fixDialogue.spec.ts` (a press every 500 ms, 12 presses, opens once); `fix3b.spec.ts` re-talk pause raised to the new gap |
| 2 | Long openings (intro 70–100 presses, healer ~10 after every whiteout) | Hold Confirm (or a finger) to fast-forward. "Skip scene" (button or Menu key) on boxes this device has read before; it never skips a box shown for the first time and never answers a choice. Healer: "you will wake up here" once per region (repeat heal = 2 boxes). Whiteout: the healer's greeting only after the first whiteout (later: 1 box). | `src/game/ui/seenLines.test.ts`; e2e: hold to the intro's first choice; a second new game skips to the choice; all three viewports |
| 3 | "Enter or Tap / Next line" chip over the dialogue text | The chip was the guide's hint panel, shown during chapter 0 at 18% from the bottom. Removed for dialogue (the box has its own cue). The box's own cue now sits under the text in the box's flow, so it cannot cover a line at any text size. | e2e: no "Next line" panel on the first box; cue and text boxes never intersect at 150% text |
| 4 | Four pop-ups after a catch | One catch summary (Kindrel, new-entry ribbon, where it went, growth, other lines); Continue focused; Nickname optional; Options → "Nickname after a catch: Offer / Always ask". | e2e `fixDialogue.spec.ts` (summary, Nickname, Always ask), `growth.spec.ts` (first catch) |
| 5 | Level-up confirm per level | All XP bars play, then one panel lists every Kindrel that grew. (One Kindrel's several levels were already one panel; the extra confirms were one per Kindrel.) | e2e: two Kindrels grow, one panel with two entries |
| 6 | "Save and leave" without confirmation | Asks first, "Keep playing" focused; no question when Save was pressed since the menu opened. | e2e `saveQuit.spec.ts` |
| 7 | Play-time clock slow | **Not reproduced.** Play time is `Date.now()` wall time since the session started (menus and dialogue included) in every start path (new game, Continue, region test starts), folded into the save on each save (`SliceGame.saveTo`); `tests/sim/slice/profile.test.ts` covers it. The report's own numbers disagree (6 min at ~15 real, then 60 at ~63), which fits a counting start a few minutes after the tester's clock plus one lost unsaved stretch (the tester restarted the browser at 0:02 and lost the first save). Unsaved time since the last save is lost on a reload, like the rest of unsaved progress. No change made. | existing unit test |

## Findings forwarded by the integrator

| Report | Finding | Done |
|---|---|---|
| speedrun-fjord 1, first-wilds 1–2 | After a whiteout the player wakes facing the healer; a stray Enter replays the healer's whole heal ("Welcome in! Long trip from the gate?" is that healer's greeting) | `WorldSystems.holdTalk()` after the wake boxes: the burst that read them opens no object until the player pauses (900 ms). The heal itself is also shorter (above). Turning the player away is movement (FIX-MOVEMENT), not done here. Unit test in `worldSystems.test.ts`. |
| speedrun-fjord 2 | Intro about 45 presses | Covered by item 2 (hold, skip on a second game). |
| speedrun-fjord 3 | Hall master's loss line is generic | FIX-GUIDANCE's; this branch does not touch that line. |
| speedrun-first-wilds 1 | Re-trigger with healer, shop and gate warden | The guard covers every object a Confirm opens (scripts and signs), not only healers. |
| speedrun-first-wilds 3 | The crest manual gift is a chain of boxes | All manuals given at once are named in one box (`giveCrestManuals`). |
| speedrun-terrace 1 | "registered as a Artificer" | `withArticle` (`src/game/ui/article.ts`, unit test). The only player-facing "a + name" template was the class offer; item and pickup lines name items without an article. |
| speedrun-terrace 2 | Re-trigger with the hall steward, healer heals again | Covered by the guard (every object). |
| speedrun-terrace 3 | "Hey, you! Let's battle!" before every trainer's own intro | Already fixed on `main` by BATTLE-INTRO (9798301e, after the playtest's build 9e8795e5): the generic line stands in only for a trainer with no intro. No change here. |

## Scope notes

- Changed outside the pure dialogue code, as the brief asked: `content/_lib/townsfolk.ts` (healer boxes), the whiteout greeting in `src/game/slice/play.ts`, the pause menu's leave tile (`src/game/slice/menu.ts`), the battle view's end on a catch (`src/game/battle/view.ts`, `growth.ts`).
- Endgame battles (`src/game/endgame/play.ts`) keep the old end flow; their legendary catches show the result card.
- E2E specs that walked through the old catch pop-ups were updated to the new flow (`helpers.ts` `dismissMoments`, `growth.spec.ts`, `party8.spec.ts`, `play.spec.ts`); no check was removed.

## Possible follow-ups (not done)

- Battle text has no hold-to-fast-forward (the battle's own text runs on the battle speed setting).
- A "forget read dialogue" option in Options, if testers want the first-time experience again.

## Verification (2026-12-09)

- `npm run check`: pass (310 test files, 4,602 tests).
- Desktop, full e2e suite: 223 passed, 31 skipped, 2 failed under load. Both passed when re-run alone: `npc-core.spec.ts` (its re-talk pause raised from 500 ms to 1,100 ms for the new 900 ms guard) and `battle.spec.ts` "motion minimal" (a timeout under load; the code it covers was not changed).
- Phone portrait and landscape: the touched specs (`fixDialogue`, `growth`, `party8`, `play`, `fix3b`, `saveQuit`, `touch/*`): 52 passed, 12 skipped (desktop-only checks).
- The full e2e suite was not run on the phone projects; CI covers that.
