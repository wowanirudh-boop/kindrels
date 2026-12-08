# BATTLE-INTRO: status

Branch `claude/battle-intro`, from `main` at 9e8795e5. State: **done**, ready for the integrator.

## What was asked

The pre-fight dialogue must not be repeated when the battle screen opens (an owner problem in the earlier build). The task was to:
- trace every battle start;
- fix any repeat, so each line is shown once;
- look for other repeats across the world and battle UI;
- add tests.

## Findings

See `AUDIT.md`. On `main` the exact owner problem does not occur. The battle screen's only trainer line is a framing line, "<Title> <Name> wants to battle." The trainer's intro is said once, in the world. Repeats that did exist, all around endgame battles:
1. The World Arena and facility boards toasted "Victory." right after the battle's own "Victory" end card.
2. Fallback World Council and champion staff read "Champion Champion of X" and "High Councillor Councillor N of X", both in the battle's opening line and on the board.
3. The Crown Circuit steward said "Lose once and you are out.", and then the panel's blurb said the same sentence.
4. An expedition's legendary was announced as "<Form> appears!" just before the battle said "A wild <Form> appeared."

## Changes

- **One challenge beat (integrator ruling, after the audit):** a trainer's challenge box is now just its own intro. The generic "Hey, you! Let’s battle!" only stands in for a trainer with no intro (`challengeLines` in `src/game/campaign/trainers.ts`; the slice's copy in `src/game/slice/world.ts`). Before, every fight announced the challenge twice: "Let’s battle!" in the world, then "… wants to battle." in the battle. FIX3a's warning still holds, because a box is always said before the battle. Its sim (`tests/sim/campaign/fix3a.test.ts`) now asserts the exact box, which is a stricter check than the old first-line check.
- **Opening line in one place:** `battleOpening()` in `src/game/battle/describe.ts`. It returns the framing line, or nothing for a wild battle. It also returns nothing when the world has just said that sentence.
- **What the world just said:** `src/game/ui/spoken.ts`. The world's text box (`kitUi.ts`) notes each box it shows (the last 4). A `BattleView` takes and clears those notes when it is created, or uses `BattleViewOptions.said` when given. This covers all three battle launchers: the play loop, the endgame and the fixture.
- **Names:** `titledName()` gives "<Title> <Name>", leaving the title out when the name already says it. Used for the battle's trainer name (`slice/game.ts`, `endgame/battles.ts`), the World Arena's "Next:" line, and world speaker labels (`speakerOf`).
- **Endgame lines:**
  - No "Victory." toast after a won World Arena or facility battle; the loss and end-of-run toasts stay.
  - The expedition legendary line is now "<Form> blocks the trail. One throw, no more."
  - The Crown Circuit steward now says "The board has the rules. Ready?" (`content/hub/world/horizonScripts.ts`, hub content, not a region file).
- **Test hooks:**
  - `&spot=hall` test start beside the region's first hall master (`hallSpot` in `src/game/campaign/testStart.ts`, `RegionTestInfo.hall`).
  - `window.__kindrelsPlay.battleLog()`: the log of the battle on screen, else of the last battle.

## Tests

- `src/game/battle/opening.test.ts` (unit): the framing line; nothing for wild battles; the line is dropped after the same sentence; `titledName`; the dialogue notes and how sentences are compared.
- `tests/sim/battle-intro/repeats.test.ts` (sim, all 689 trainers and every world, region, championship and story script). It fails if:
  - a trainer's intro equals the battle's opening line, or the challenge box says it;
  - a rival's championship intro says it;
  - the challenge box says one sentence twice;
  - a defeat or after line equals the battle's closing lines;
  - a name repeats its title;
  - a script says one box twice in a row;
  - a battle opens with the line just said.
- Mutation check: setting the opening string to "Hey, you! Let’s battle!" fails both test files. Restored afterwards.
- `tests/e2e/battle/intro.spec.ts` (e2e) on desktop, phone-portrait and phone-landscape: a real Tidewater trainer battle and a real hall-master battle. It asserts that:
  - the trainer's pre-battle box appears once;
  - the battle's first log line is the framing line, and it appears once in the log;
  - no sentence of the pre-battle box is in the battle log;
  - the world never says "wants to battle";
  - no box is said twice;
  - no post-battle sentence is in the battle log.
  6 of 6 passed locally.
- `npm run check` passed before the push: 299 test files, 0 failed.
- Browser runs, local:
  - `tests/e2e/endgame`, `tests/e2e/campaign` and `tests/e2e/battle`: 127 passed, 44 skipped by their own viewport rules. This was before the challenge-box change.
  - After the change: `battle/intro`, `campaign/sightCue`, `campaign/regions`, `slice/fix3a` and `slice/play`: 42 passed.

## Decided against: moving the defeat line onto the battle screen

The integrator's genre note puts the defeat line on the battle screen. It stays in the world (one place, as the brief allows) because:
- Story and faction scenes author their own `win` lines, and these often equal the trainer definition's `defeat` (for example `tidewater-confrontation` and `first-wilds-*`; see `AUDIT.md` path 7). Showing `defeat` in battle would say those lines twice.
- Telling a scripted story battle from a trainer-trigger battle needs a field on `BattleRequest`, which is a contract change, so it needs a `contract:` pull request.

If wanted, the follow-up is:
1. A `contract:` pull request adding `BattleRequest.foeLines?: { defeat?: string[] }`.
2. The trainer triggers, the hall master and the championship set it and drop their world `defeat` say.
3. The battle view shows it once before "You won.".

Not built either: mid-battle lines (last Kindrel, low health; these need content) and rematch lines (rematches are deferred to New Game Plus, design document §10, §23).

## For the integrator (not changed here: `content/regions/*` is being edited by TOWNLIFE tracks)

1. **Championship near-duplicates, not verbatim.** Each region's championship scene (`content/regions/*/story/spine.ts`) has the herald describe the 64-trainer bracket; the registrar's first-visit welcome (`championshipRun.ts:307-310`) then says much the same. The herald's title announcement also follows the registrar's. Suggest trimming the herald's lines in the spines, or dropping the registrar's second welcome line when the scene has just played.
2. **Two trainer `after` lines also used by signpost NPCs:** "The cave stair is on the south-east shore." (Terrace) and "Up top, north goes to the range. East goes to the lava fields." (Starwell). Different speakers, different visits; reword one of each pair if wanted.
3. **Defeat line again on a second visit** (also raised by the integrator's after-line rule). A beaten trainer with no `after` line repeats its defeat line when talked to again (NPC-CORE's rule). Region data could add `after` lines where this reads badly.
4. **Empty story hook on the same NPC as a trainer:** `starwell-hook-prospector-camp` and `claim-boss-moreno` share the NPC `prospector-boss`. Harmless (the hook's script is empty).
