# MERGE-NG status

Branch `claude/merge-ng`, from `claude/integ-w27`. Merged `origin/claude/newgame` at its tip a6dabd39 (DONE). The brief named 6ffebe7. That commit is an ancestor of the tip. The two later commits are NEWGAME's own: they merge integ-w26 and add look names and "Tap to begin". Both are DONE work, so I merged the whole branch.

## Conflicts and how they were resolved (integrator rulings)

1. **Difficulty lives in the save.**
   - `difficulty` is removed from `PlayPrefs` (`src/game/ui/prefs.ts`). An old device pref that holds one is ignored and not migrated.
   - `SliceGame.difficulty()` reads the save's profile, as in NEWGAME. UX-W1's prefs-based `difficulty()` is gone.
2. **One Options panel** (`src/game/slice/optionsPanel.ts`), used by both the title and the in-game menu. The rows, in order:
   - Difficulty, with its one-line description.
   - Text speed, Text size and Type hints.
   - Battle speed (1×, 2×, Skip animations) and Battle animations (On/Off).
   - Menu animations (Full/Reduced; NEWGAME's "Animations", renamed so it is not confused with battle animations; `data-setting="animations"` is unchanged).
   - Sound.

   Difficulty row behaviour:
   - On the title with no save, the row shows disabled with "Chosen when you start a game".
   - With a save, it changes that save.
   - In the menu, it is disabled while the world is busy (UX-W1's reason is kept).

   Other details:
   - The title dialog scrolls back to its top after opening, so the title and the difficulty row stay in view. The focus otherwise lands on Text speed and hid them.
   - UX-W1's menu-local `optionsView` and its `DIFFICULTY_LABEL` are replaced by the panel.
3. **Kept from both sides:**
   - UX-W1: the Team, Storage, Bag and Catalog screens, the wallet toasts, statusChip and the menu tiles.
   - NEWGAME:
     - the name, look and confirm flow;
     - the Continue summary;
     - the `{player}` token;
     - play time;
     - the player card: name heading, Crests won, Play time, Caught · Seen, Crests here.
4. **`play.ts`:** both import lines are kept (`battleMotion`, `battleSpeedFactor`; `PLAYER_TOKEN`, `setTextToken`).

## Tests moved, none deleted

- `tests/e2e/screens/menu-w1.spec.ts`:
  - **Options:** also checks `animations`.
  - **Pref storage:** the stored prefs must no longer hold `difficulty`. The save's difficulty is now `hard`, checked through `__kindrelsPlay.state()`.
  - **Player card:** the old card check ("not 1 kinds") moved because the card's "N kinds" row is now NEWGAME's "Caught · Seen". The card's seen count must equal the Catalog's seen total.
- `tests/e2e/slice/newgame.spec.ts`, title Options:
  - UX-W1's controls are present;
  - difficulty shows "Chosen when you start a game" and is `aria-disabled` with no save.

## Verification

- `npm run check`: passes (typecheck, lint, layers, purity, namescan; vitest 4062 passed, 1 expected fail, 14 skipped). The title scroll fix came after it and was rechecked with typecheck and lint.
- `npm run build:e2e`: passes.
- Playwright (`--trace off`), desktop and phone-portrait:
  - Suites: `tests/e2e/slice/**` (fix2, fix3a, fix3b, look, newgame, play, saveQuit), `tests/e2e/touch`, `tests/e2e/screens/menu-w1`.
  - Result: **49 passed, 25 skipped** (single-viewport tests), 0 failed.
  - After the title scroll fix, the Options tests were run again on both projects: 3 passed, 1 skipped.
- Screenshots looked at (`planning/merge-ng/shots/`):
  - `title-options-{desktop,phone}.png`: difficulty is disabled with its reason, and all rows fit at phone width.
  - `options-{desktop,phone-portrait}.png`: in-game; Hard is selected from the save, and the other rows are UX-W1's.

## Not done / left
- Phone-landscape was not run (not asked; there was no time).
- Menu animations "Reduced" still affects CSS only (NEWGAME known limit).
