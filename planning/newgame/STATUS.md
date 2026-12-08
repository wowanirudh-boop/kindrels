# NEWGAME: status

Branch `claude/newgame`, based on `main` at b4b5da7. FIX3b (`claude/fix3b`, DONE) is merged in, and its `ConfirmBurst` guard is reused.

## What changed

**Title** (`src/game/boot/title.ts`, `titleArt.ts`)
- Each button has a one-line subtitle:
  - Continue: "<name> · <n> crests · <play time>", read from the save.
  - New game: "Begin your journey".
  - Options: "Text speed, difficulty, animations".
- A controls hint at the bottom. It is hidden on touch screens (`pointer: coarse`).
- Options opens from the title. It holds text speed, Animations (Full / Reduced, new), difficulty, type hints and sound.
  - With a save, the difficulty control changes that save and saves it.
  - Without a save, a note says the difficulty is chosen at new game.
- Continue on an old save (one with no name) asks once: "What should we call you?". The player can choose a name (with the kit's text editor and its on-screen keyboard) or keep "Traveller". Either answer is saved, so the question never comes back.

**New-game flow** (`src/game/boot/newGame.ts`)
- The steps are laid over the title, with a "Step n of 3" header, progress dots and Back:
  1. **Difficulty.** Four large coloured tiles: Casual, Normal (tagged Recommended), Hard and Master. Each has a plain line on what changes. Below them: "You can change this later in Options."
  2. **Name.**
     - A text field of up to 12 characters. Typing on a physical keyboard works anywhere on the step: printable keys and Backspace go into the field.
     - 8 name chips and "🎲 Surprise me", which picks from 46 names.
     - An on-screen keyboard: A–Z, abc/ABC, Space, ⌫ Delete and Done. It works by touch, arrows and gamepad.
     - Names are trimmed. An empty name, a name with no letters, or one of a few whole-word English swear words is refused with a message.
  3. **Look.** The existing look presets, drawn by `lookCanvas`, with the name in the title ("Choose how Kenji looks"). Arrows choose, and Enter on a card goes on (the same behaviour as FIX3b's picker).
  4. **Confirm.** "Begin your journey as <name>?", the look drawing, the difficulty and the look, and [Change] [Start!]. Change returns to step 1 with every choice kept.
- Esc, B and Back go one step back at every step; from step 1 they return to the title.
- Keyboard Confirm waits FIX3b's burst gap when each step opens, so a burst of Enter presses cannot skip steps. Taps and clicks are never held back.
- Checked at desktop, Pixel 7 portrait and Pixel 7 landscape. In landscape the card scrolls.

**Save** (`src/game/slice/profile.ts`, `game.ts`)
- The name, `named`, difficulty and play time are stored in the `trainer` slice as `profile`. The playable game now registers this slice as `PLAYER_SLICE`.
- An old save has no `trainer` slice. It loads as "Traveller" on Normal with no play time, and Continue offers to set the name.
- Play time counts from load and is added to the total at every save.
- Difficulty is now live: `SliceGame.difficulty()` replaces the constant Normal for trainer teams and AI, the economy context and endgame battles.

**Pause menu** (`src/game/slice/menu.ts`)
- The player card shows the name, region, marks, crests won, play time, Caught · Seen, the region's crests, horizons, team and the next goal.
- Options uses the shared panel (`src/game/slice/optionsPanel.ts`), so difficulty can be changed there too.

**`{player}` dialogue token** (`src/game/ui/kit/textTokens.ts`)
- The kit's text box fills `{player}` in every line and every choice. `startPlay` registers the name.
- Unknown `{tokens}` are left as they are.
- The token is used in two places:
  - the first meeting with each rival (the S7 placeholder beats, `src/game/story/placeholder.ts`);
  - the first mending-house healer of each region, once per region (`content/_lib/townsfolk.ts`, flag `<region>-healer-met`).

## For STARTERS-CORE (`claude/starters-core`)
- **The `{player}` token exists.** Write it in any `say` line or choice (for example "Welcome to Meridian, {player}!") and the player's name is shown. Nothing else needs registering.
- **Lines left for you:** I did not edit the professor's greeting (`content/story/hub/chapter0.ts`) or the regional greeters (`welcome.ts`), because you are rewriting them. Please use `{player}` in Ashdown's first greeting and in each region's welcome.
- **Merge note for `src/game/boot/title.ts`:** the new-game body is unchanged around your `&partner` edit. `chooseLook()` became `chooseSetup()`, and `g.setPlayerLook(look)` became `g.setPlayerLook(playerLook(setup.look).id)` plus the name and difficulty setters. The conflict should be small.

## Test-build parameters
- When `&look=<n>` or any `TEST_START_PARAMS` key is present, the flow is skipped, as the look picker was before. These parameters also apply:
  - `&name=` (default "Traveller");
  - `&difficulty=` (default Normal).
- Plain `?test=1` opens the flow. "Surprise me" uses a fixed sequence seeded by `&seed`.

## Checks
- `npm run check`: typecheck, lint, layers, purity, namescan and vitest. All pass (246 files, 3896 tests).
- `npm run build:e2e`: passes.
- Playwright (`--trace off`):
  - New: `tests/e2e/slice/newgame.spec.ts`. It covers:
    - the whole flow by keyboard, typing a name;
    - an empty name refused and the 12-character limit;
    - Esc back from the confirmation and Change back to step 1 with choices kept;
    - a burst of Enter that stays on step 1;
    - Esc on step 1 back to the title;
    - mouse with a name chip;
    - name and difficulty kept across reload and Continue;
    - touch on Pixel 7 portrait and landscape: Surprise me, Delete, typing on the on-screen keyboard with abc, and no horizontal overflow;
    - the pause card with `&name`;
    - an old-save migration: the trainer slice is removed and the checksum recomputed, Continue asks once, and only once;
    - the title's subtitles and Options.
  - Updated: `tests/e2e/slice/look.spec.ts` now runs through the flow.
  - Results:
    - slice, screens, story, touch, smoke and saves at all three viewports: 230 passed, 97 skipped, 0 failed.
    - newgame, look, fix2 and fix3b after the FIX3b merge: 22 passed.
    - world, campaign, endgame, battle, audio, art, heldRun and gallery: 130 passed, 100 skipped, 1 failed. The failure is `world.spec.ts` "runs a loop at 60 fps" (55 fps against a floor of 58), in a run that shared the CPU with vitest.
      - Rerun alone, this branch passed 5 of 5 and `main` (b4b5da7) passed 4 of 5 (57.8 fps on the failure).
      - So it is a pre-existing local timing flake, and the frame rate is not asserted in CI anyway (`KINDRELS_STRICT_FPS`). No timeout was changed.
- Unit tests: `tests/sim/slice/profile.test.ts` covers names, cleaning, the swear-word guard, play-time format, the `{player}` token, profile save and load, and old-save migration.

## Screenshots (`planning/newgame/shots/`)
- Before: `before-{desktop,pixel7}-{1-title,2-look}.png`.
- After: `after-{desktop,pixel7,pixel7-land}-{0-title,1-difficulty,2-name,3-look,4-confirm,5-world}.png`, plus `after-{desktop,pixel7}-{6-pause-card,7-title-continue,8-options}.png`.

## Known limits
- Animations: Reduced stops the CSS animations of the title and the kit. It does not yet calm Phaser-drawn world or battle effects; battle effects already follow battle speed.
- The swear-word guard is a short English list of whole words only. It is meant as a courtesy, not as moderation.
- The profile sits in the `trainer` slice as a provisional field, like the shell's. A later `contract:` pull request can add it to `TrainerState`.
- The MVP repository was not visible to this session. The flow follows the integrator's description of the MVP's screenshots.

## Integrator follow-ups (messages at 16:44 and 16:49)
- **The shell's New Game (`src/game/ui/screens/shell/title.ts`) is not wired in.** I read it before building, and the playable flow reuses its rules: the 12-character `NAME_MAX`, the four difficulties with Normal preselected, "change it later", and step numbering. I did not mount the shell screen itself, for these reasons:
  - It runs on the shell's screen host and `ShellEnv` (shell save slots and a separate save system), which the playable title (`boot/title.ts`) does not use.
  - Its name step is the kit's plain `textInput` editor, with no name chips, no Surprise me and no field that takes typing from anywhere on the step.
  - Its look step is 8 text buttons, not the drawn presets.
  - It has no confirmation step, and it adds a class step and a text-speed step that the brief does not ask for.
  - Wiring it in would have meant porting the shell's save model into the playable game.
  - The shell screen is left untouched for `?scene=shell`.
- **Pause card:** the name is the card's heading, and the region ("University") moves to the right of it.
- **Look names:** the presets have short names instead of "Look 1–4": Field explorer, Coastal walker, Hill rambler and Workshop tinkerer (`LOOK_NAMES`, from the descriptions in `content/art/characters/looks.ts`). They show on the look cards and in the confirmation.
- **Title cue:** a touch screen shows "Tap to begin" even before its first touch (`pointer: coarse`).
- **Merge:** `origin/claude/integ-w26` is merged into this branch with no conflicts.
- **Checks after the merge:**
  - `npm run check` passes (249 test files, 4025 tests).
  - `npm run build:e2e` passes.
  - Playwright for slice, screens, story, touch and smoke at three viewports: 237 passed, 0 failed.
