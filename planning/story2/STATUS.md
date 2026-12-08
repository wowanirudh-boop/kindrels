# STORY2 status

Track STORY2 (branch `claude/story2`, base `main` at b4b5da7). It replaces every placeholder rival beat and hub chapters 1–5 with written, staged scenes. It adds an overworld battle to every rival beat and a personal thread (Pip) that starts in the first minutes and has a beat in every region. Decisions are in `planning/DECISIONS.md` (four STORY2 rows).

## What changed

| Area | Files |
| --- | --- |
| Rival beats (15) | `content/story/rivalBeats.ts` |
| Rival battles (75 trainers) | `content/story/rivalTeams.ts`; `content/regions/{tidewater,terrace,starwell,fjord,canopy}/trainers/rivals.ts` |
| Hub chapters 1–5 | `content/story/hub/chapters.ts` |
| Pip's thread (opening + 8 region beats) | `content/story/pip.ts`; cues in `src/game/story/pipTriggers.ts` |
| Stage directions for content | `content/story/stage.ts` |
| Assembly | `src/game/story/hubScenes.ts` (was `placeholder.ts`), `data.ts`, `triggers.ts`, `runtime.ts` (`withRivalTrainers`) |
| Staging in the world | `src/game/world/WorldScene.ts` (camera pans, emote over the player, story actors, forced fades), `sim/npcWalk.ts` (`spawn`, `remove`, `entryPlan`), `render/actors/stage.ts`, `systems/WorldSystems.ts` (`stage.enter`, `stage.leave`, `camera`), `testApi.ts` (`pans()`) |
| Tests | `tests/sim/story/story2.test.ts` (23 tests); `tests/e2e/story/rival-battle.spec.ts`; `tests/e2e/story/region-story.spec.ts` and `tests/sim/story-runtime/story.test.ts` updated for the battles and the stage; `tests/e2e/helpers.ts` (`talkUntilBattle`, `fightToEnd`) |

## How it works

- **Rival battles.** A beat may play in any standard region and slot, so its battle names a marker (`rival-battle:<id>`). The story runtime swaps the marker for `<region>-rival-<id>-<slot>` when the slot plays. Each standard region holds 15 such trainers. Levels come from the engine's own rules:
  - the band fixed when the region was entered;
  - one slot table: arrival at 20–60 per mille of the band (story position 50), mid at 420–480 (420), pre-championship at 740–790 (800);
  - the first-leg ease in the first region: 90% levels, AI tier at most 1;
  - the engine's opening rule (one Kindrel for a trainer met before the player can have caught anything), which now covers rivals as well as route trainers. The first region's first rival fields one Kindrel, minutes after the first partner.

  Each rival keeps one signature team of five and fields 2, 4 or 5 of it by slot. With no partner yet (under STARTERS-CORE the arrival can come before the guide's offer), the rival puts the battle off with one line ("No partner yet? Then we battle next time.") and the beat still plays. Every battle has a `win` and a `lose` branch, so the beat finishes either way. A lost trainer battle still costs the normal small whiteout fee afterwards; that is the engine's existing rule.
- **Staging.**
  - `stage.enter` brings a story actor (dressed by its id, so `cassia` wears Cassia's look) along the longest clear line on one side of the player. It walks up beside the player, and both turn to face each other. `stage.leave` walks it off and removes it.
  - `camera` pans to an actor or tile and holds the camera there until a reset. As a safety net, if no script is running, the camera goes back to the player.
  - `emote` now also works over the player.
  - Headless interpreters register no-op stage commands (`registerHeadlessStage`).
- **Fades.** A fade a script starts is now forced, and a timer backs up its completion event. Before this, a chapter that opened with a fade while the scene's own entry fade was still running waited forever. The e2e run on this branch found it.
- **Pip's cues.**
  - The opening plays right after chapter 0's last scene has played (`hub-chapter-0-done` and `hub-chapter-0-departure-seen`), with no edit to `chapter0.ts`. Test starts and generated saves that only set `hub-chapter-0-done` skip it.
  - Each region's Pip beat plays when that region's second story scene sets its flag.
  - Each also plays on entering its area, for a save made in between.

## Beat list

Staging key: **E** an actor walks in and off (`stage.enter`/`leave`), **P** a camera pan and its reset, **!?♥…** emotes, **F** a fade, **K** a Kindrel shown beside the dialogue.

### Rival beats: any standard region, any slot

The region and slot are set by the save's rival schedule. Three beats play in every standard expedition (bible §5.2), so every standard region gets three staged scenes with a battle.

| Scene | Rival | Why they're here | Battle (trainer, by slot) | After the battle | Staged |
| --- | --- | --- | --- | --- | --- |
| `rival-cassia-beat-1` | Cassia | sizing up the new student | `<region>-rival-cassia-<slot>` | "Next hall. Next crest. First place." | E, … |
| `rival-cassia-beat-2` | Cassia | trained since last time; first loss or first "close" | same | (rankings line if ch. 3) | E, ! |
| `rival-cassia-beat-3` | Cassia | overtraining; the player makes her rest a Kindrel | same | "Thank you. For stopping me." | E, … |
| `rival-theo-beat-1` | Theo | logging every battle for data | `<region>-rival-theo-<slot>` | Pip note; "I'll bring charts." | E, ! |
| `rival-theo-beat-2` | Theo | read the paper's citations; "never sooner" | same | (theft line if ch. 2) | E |
| `rival-theo-beat-3` | Theo | his theory of the theft, 60% wrong | same | (Strand line if ch. 4) | E, ? |
| `rival-nadia-beat-1` | Nadia | asks her Kindrels first | `<region>-rival-nadia-<slot>` | Pip note | E, ?, ! |
| `rival-nadia-beat-2` | Nadia | the Front's pamphlet: can you own a Kindrel? | same | (pickets line if ch. 2) | E, ♥ |
| `rival-nadia-beat-3` | Nadia | argued with a Front member; won't quit | same | "Choose a fight without quitting one." | E, … |
| `rival-kasimir-beat-1` | Kasimir | explains hall eligibility, by the book | `<region>-rival-kasimir-<slot>` | (win/lose line) | E |
| `rival-kasimir-beat-2` | Kasimir | home, the depot, "the Dominion keeps people safe" | same | "I will show you the clocks." | E |
| `rival-kasimir-beat-3` | Kasimir | the lottery widened (his family if ch. 4) | same | "Someone should ask why." | E, … |
| `rival-rafe-beat-1` | Rafe | new, cheerful, takes notes | `<region>-rival-rafe-<slot>` | "Every day a bit better." | E, ! |
| `rival-rafe-beat-2` | Rafe | won a hall on the fourth try; was it luck? | same | "Small wins. I count every one." | E, ♥ |
| `rival-rafe-beat-3` | Rafe | beat Cassia in a bracket; battles as an equal | same | "Thanks for battling me like it mattered." | E, ! |

### Hub chapters

| Scene | Content | Staged |
| --- | --- | --- |
| `hub-chapter-1` | First symposium. Theo asks about the Ashdown–Strand paper and Ashdown changes the subject. Pip is a little better. | F, E (Theo, Cassia), P (Ashdown), … |
| `hub-chapter-2` | The empty drawer. The archive is broken into and the paper is gone ("Like Pip"). Nadia goes to talk to the pickets. | F, P (archivist), !, E (Nadia), ? |
| `hub-chapter-3` | The first rankings. A protest stops the ceremony; Nadia answers it. | F, P (news board), E (Cassia, Nadia), ! |
| `hub-chapter-4` | The confession: Ashdown and Strand's paper, and the shard as Strand's message. Kasimir's family is on the lottery list. | F, P (Ashdown), E (Kasimir), … |
| `hub-chapter-5` | Convergence. The five clues point up, the islands are sinking, and the Sky Shelf crossing opens. | F, P (Ashdown), !, E (Theo) |

### Pip's thread: the personal hook

| Region | Scene | Plays | Content | Staged |
| --- | --- | --- | --- | --- |
| hub | `hub-pip-opening` | right after chapter 0 | Nadia runs up ("It's the professor's Pip"). Pip doesn't know Ashdown; a star-stone shard was in its bed; someone forced it. "Will you help?" | !, E (Nadia), F, P (Ashdown), K, … |
| Tidewater | `tidewater-pip` | after `tidewater-guild` | Ashdown's letter (by count); Marsh: shards sold at the night market | !, (♥ at count 4) |
| Terrace | `terrace-pip` | after `terrace-keepers` | letter; Varrow: the Elder's crystal grew slowly, "Rushed, the stone takes" | ! |
| Starwell | `starwell-pip` | after `starwell-caravan` | letter; caravan lead: a crate went to "an island university" | !, ? |
| Fjord | `fjord-pip` | after `fjord-dark-beacon` | letter; Tallow: what a Kindrel lives through, it keeps | ! |
| Canopy | `canopy-pip` | after `canopy-council` | letter; Amaro: "what is pushed forgets" | ! |
| Sky Shelf | `sky-shelf-pip` | after `sky-shelf-academy` | Theo: the academy's Kindrels are blank like Pip; he'll get into the lab | E (Theo), ! |
| Iron Capital | `iron-capital-pip` | after `iron-capital-depot` | Kasimir: "Meridian. One test, by courier. Paid." | E (Kasimir), ! |
| First Wilds | `first-wilds-pip` | after `first-wilds-first-nest` | Ashdown in the field with Pip; Pip chooses her again | F, E (Ashdown), !, K, ♥ |

Ashdown's letter moves Pip forward with the count, so it reads right in any order:

| Count | Pip |
| --- | --- |
| 0 | still hides |
| 1 | eats from her hand |
| 2 | follows her to a lecture |
| 3 | hums its old tune |
| 4 | "chooses me again" |

## Screenshots (e2e, desktop 1280 × 720)

1. `screenshots/staged-rival-walk-in.png`: the Terrace arrival slot. The scheduled rival (Cassia in this run) has walked in from the right and faces the player, with her portrait over the box.
2. `screenshots/staged-chapter-1.png`: hub chapter 1. Theo and Cassia have walked up, and the camera has panned towards the professor while Theo asks about the paper.

The e2e spec writes both on every run (`tests/e2e/story/rival-battle.spec.ts`).

## Checks

- `npm run check`: passed on the final code: 245 files, 3,908 tests, 1 expected failure, 14 skipped.
- `npm run build:e2e`, then the whole Playwright suite on desktop: 152 passed, 28 skipped, 1 failed.
  - The failure is `world.spec.ts`, "runs a loop at 60 fps", which measured 52–57 fps against a minimum of 58.
  - It fails on `main` (b4b5da7) in this container too. Three alternating runs each: `main` 54.9 / 56.3 / 56.5 fps, this branch 54.2 / 55.2 / 57.3 fps.
  - The container renders without a GPU, and the spec asserts the frame rate only off CI.
- The story specs:
  - `tests/e2e/story/rival-battle.spec.ts`: the first rival battle in the Terrace starts and ends; hub chapter 1 pans to the professor and back.
  - `tests/e2e/story/region-story.spec.ts`;
  - `tests/e2e/world/*-entry.spec.ts`;
  - `tests/e2e/slice/*.spec.ts`;
  - all of them pass.
- `tests/sim/story/story2.test.ts`, 25 tests:
  - no placeholder markers;
  - every beat, chapter and Pip scene is played in all 120 orders × 3 seeds, and with rival battles lost;
  - all 75 rival trainers build valid teams at k = 0–4;
  - staging, lines and the any-order rules;
  - the Pip cues and the arrival rival battle on the world interpreter.

## The `{player}` token (track NEWGAME)

`claude/newgame` was not on the remote when this was written, so no line uses the token and every line reads well without a name. Good places for it, once it lands:

- `hub-pip-opening`, Nadia: "There you are! Come quick." → "There you are, {player}! Come quick."
- `rival-cassia-beat-1`: "You. The new one from Meridian." → "You. {player}. The new one from Meridian."
- `rival-theo-beat-1`: "Oh good, it's you!" → "Oh good, {player}!"
- `rival-rafe-beat-1`: "Hey! Classmate!" → "Hey! {player}!"
- `rival-cassia-beat-2` (lose): "That was close." → "That was close, {player}."
- `hub-chapter-4`, Ashdown: "Sit with me a moment." → "Sit with me a moment, {player}."
- `first-wilds-pip`, Ashdown: "Hello." → "Hello, {player}."
- Ashdown's letters (`pip.ts`, `letter()`): open with "Dear {player},".

## Coordination

- **STARTERS-CORE** (`claude/starters-core`, one commit when checked): no file of theirs is edited.
  - `content/story/hub/chapter0.ts` is untouched. The Pip opening is cued by the `hub-chapter-0-done` flag (`pipStoryTriggers`), so it plays after their reworked chapter 0, which still sets that flag.
  - The regional welcome comes before each region's second scene, so Pip's region beats follow it.
  - `src/game/story/triggers.ts` changes only at `gameStoryTriggers` and one import. Their branch edits that file's header and the `withStarterOffer` lines, so expect at most a small import-line merge.
  - `src/game/story/lateSave.ts`: one import path changed (`./placeholder` → `./hubScenes`).
- **NPC-CORE**: `content/_lib/townsfolk.ts` and `src/contracts` are untouched.
- `tests/e2e/story/region-story.spec.ts` now fights the arrival slot's rival battle. STARTERS-CORE's change to that test (no partner from the arrival) will need merging with it.

## Open points and limits

- **Duplicate Theo on campus.** Story actors are extra sprites, so a scene that brings Theo or Ashdown in where their campus NPC already stands would show two of them. The hub chapters only pan to `campus-ashdown`, and Theo enters as a story actor while `campus-theo` stands at (11, 16), usually off screen. A hide-NPC stage command would remove the risk.
- **Rival slot levels.** One slot table is shared by all five regions instead of each region's own hall plan. The rival trainer test confirms that every team builds and stays inside the band for k = 0–4. It does not measure win rates: that belongs to balance (T25). The first e2e runs lost the first-region arrival battle with a fresh level-5 starter at the earlier, higher window, so the arrival slot was lowered. A lost rival battle still costs the normal whiteout fee and wakes the player at the mending house.
- **Engine rule touched.** `npcTeamSize` (`src/engine/trainers/buildTeam.ts`): rivals now follow the first-leg opening rule with route trainers. This is one line, recorded in DECISIONS.md.
- **Other tests changed for the battles.** `tests/e2e/world/{canopy,starwell,terrace}-entry.spec.ts` and `tests/e2e/slice/play.spec.ts` talk through region arrivals with `talkThrough`, which fights a story battle on the way. play.spec now compares marks from before the wild battles, because a won rival battle pays a prize.
- **Illustrated cutscenes.** None. The `cutscene` command still only waits, so the scenes are staged in the overworld instead.
- **Choices.** Choices in the beats only change the next line. Regard moves by 1 per beat, as before.
