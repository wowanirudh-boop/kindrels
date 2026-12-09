# FIX-MENUS status

Track FIX-MENUS, branch `claude/fix-menus`, base `main` at c9126585. Source: the blind speedrun playtests on `claude/speedrun-canopy`, `claude/speedrun-iron-capital` and `claude/speedrun-starwell`, plus the later reports on `claude/speedrun-first-wilds`, `-fjord`, `-terrace` and `-tidewater` (their menu findings only).

Every item was reproduced in the built game (`npm run build:e2e`, `vite preview`, Chromium at 1280×720, 390×844 and 844×390) before it was changed, and checked there afterwards.

## Done

| # | Brief item | What changed | Tests |
|---|---|---|---|
| 1 | Menu keyboard and gamepad focus | A layer opened by a key or pad press shows its focus ring at once (before: no ring until the first arrow). Escape within 600 ms of Escape closing the in-world menu does not reopen it; M and Start always do. A dialog starts on its first body control (Options opened on Back, scrolled to the bottom). Spatial navigation needs a candidate's near edge past the source's centre. "Title screen" in the menu asks first, focused on Stay (speedrun-starwell: a blind Down, Right, Enter left the game). | `focus.test.ts`; e2e 1 (keyboard: every tile reachable by arrows, ring, Escape, title confirm) and 1 by gamepad |
| 2 | Bag | Focus starts on the chosen item; Right reaches Use; Q/E from the list puts the focus in the new pocket. In battle the Bag, the orbs, the Call list and an item's targets get the party picker's height fitting (the cards were cut in phone landscape). The battle Bag button says "Items are not allowed in this battle" or "You have no healing items" instead of "None left". | `commands.test.ts` (`bagButtonReason`); e2e 2 and battle bag |
| 3 | Options at 720p | Dialog bodies scroll with the title and buttons fixed, so the dialog always fits; Options starts on Difficulty. A line under Battle animations says what is in effect (including "off, because Battle speed is set to Skip animations"); every segmented control marks its chosen option with ✓. | e2e 3 |
| 4 | Storage | After "Add to team" the focus goes to the card that took the added one's place (Enter opens it; it adds no one), and the toast names who joined with their level. A filter stays shown as applied after its last match leaves storage. | e2e 4 |
| 5 | Shop | Its own screen: sections by kind (Healing, Orbs, Battle items, catalysts, manuals, other), one row per item with price and how many the bag holds, a quantity of 1 up to what the player can afford (at most 99) with Left/Right, −/+ or PageUp/PageDown, Confirm buys and the focus stays. The HUD is hidden while it is open. "Sell finds" keeps its dialogue flow. | `econ.test.ts` (sections, cap, screen flow); e2e 5; updated econ, FIX2 and FIX3b shop checks |
| 6 | Battle switch list | Each card shows types, level and an HP bar with numbers (also in the replacement pick and the switch offer). A settle-in or switch-cap lock opens the list, which states the rule above the bench. | e2e 6–7 |
| 7 | Battle command cursor | The turn always opens on Fight; the battle layer does not wrap at its edges (Left from Fight went to the Log); nothing holds the focus while the intro text plays, and when a sheet over the battle closes the focus returns to the mode's first choice, never a stat plate (also the "Escaped"/result panel, speedrun-fjord and -tidewater). The Fight list never repeats a status Move; with no affordable damaging Move it opens on Rest. | `hints.test.ts`, `focus.test.ts`; e2e 6–7 |
| 8 | Item target picker | The picker shows each Kindrel's art (the Storage swap picker too). In battle, an item's targets say "Your team" with level and HP. | e2e 2 and 8 |
| 9 | Evolution | The hold's hint names the key ("Hold Enter to confirm, or press Enter twice"). A Confirm held from the press on "Choose" runs straight into the hold; letting go early arms nothing. The Kindrel page shows Evolve in its header when ready. Up and Down scroll a long page before jumping when the jump would skip content taller than the view. | e2e 9 (two checks) |

Decisions: `planning/DECISIONS.md`, rows marked FIX-MENUS.

## Checks run

- `npm run check`: passes (typecheck, lint, layers, purity, name scan, 310 unit test files).
- `tests/e2e/screens/fix-menus.spec.ts` at all three viewports: passes.
- Browser suites touched by the kit changes (screens, battle, slice, touch, campaign/econ, smoke, saves) at all three viewports: see the final commit; the rest of the e2e suite runs in CI on the pull request.

## Left for other tracks, or not done

- Class pick: "Enter on 'See the others' confirm registered the highlighted class" (speedrun-canopy) and "one Enter registers with no confirm" (speedrun-terrace) run through the dialogue choice box: FIX-DIALOGUE.
- Dialogue re-opening on a last Enter beside an NPC, and the "Board the skiff?" prompt: FIX-DIALOGUE.
- The evolution float text (`1.7000000000000028 EP`): FIX-PROGRESS.
- Not done here (not in the brief): the Team screen's Move / Swap here reorder flow (speedrun-tidewater, -first-wilds), the Type chart table needing a scroll at 720p (speedrun-terrace; the dialog now scrolls, but the table has no focus stop for arrow keys), and explaining what each Call does (speedrun-tidewater).
