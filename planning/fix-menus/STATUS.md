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

### Added from the later reports (integrator messages, fjord, tidewater, first-wilds, terrace)

| Finding | What changed | Tests |
|---|---|---|
| Battle Call list cut at 720p | The Call list and an item's target list get the picker's height fitting. | (layout as item 2) |
| "Escaped"/result panel focused a stat card | See item 7: the battle layer resumes on the mode's first choice. | e2e "after Run…" |
| Mending Salve "healed the opponent" | Item targets were already own side only (now a unit test, singles and doubles, lead first); the target cards say "Your team" with level and HP, since the tester's own Kindrel shared the wild one's name. | `turn.test.ts` |
| Capture hidden with no orbs, no hint | "Needs an orb: town shops sell them". | — |
| Team "Move" → "Swap here" swapped the wrong Kindrel | The hint and the buttons name who is moving ("Swap Puffwick here"), Back cancels a move instead of leaving the screen, and the focus follows the moved Kindrel. | e2e "team: Move…" |
| XP bar over the expertise chip | The plate reserves the XP strip's height. | e2e "battle plate…" |

Decisions: `planning/DECISIONS.md`, rows marked FIX-MENUS.

## For the integrator (a reply could not be sent: the integrator session needs a trusted device)

1. Play-time clock running slow (tidewater, starwell): not UI; suggest FIX-PROGRESS.
2. One level-up pop-up per party member (first-wilds): pop-ups belong to FIX-DIALOGUE.
3. Class pick with no description and no confirm (fjord, terrace, canopy): runs in the dialogue choice box (`src/game/slice/classOffer.ts`), so FIX-DIALOGUE.
4. Capture label vs real odds (first-wilds, iron-capital): the panel sees only the foe's HP% and status; the odds also use resistance, orb, class, capability, stamina and knowledge. Matching them needs the battle view or `BattleData` to carry the odds, a contract change for you to route.
5. No "Continue" on the title (first-wilds): Continue shows whenever a save exists (`src/game/boot/title.ts`). Those runs started from `?test=1…&veteran=1`, where the prepared save loads through "New game": a test-harness artefact.
6. Battle speed: Options already has Battle speed (1×, 2×, Skip animations); a line now says what is in effect. A "this battle is long, try 2×" hint was not added.

## Checks run

- `npm run check`: passes (typecheck, lint, layers, purity, name scan, 310 unit test files, 4610 tests).
- `npm run build`: passes.
- `tests/e2e/screens/fix-menus.spec.ts` at all three viewports: passes.
- Browser suites touched by the kit changes (screens, battle, slice, touch, campaign/econ, smoke, saves) at all three viewports, 4 workers: 423 passed, 3 failed. The three failures, rerun on a quiet machine after the fix below: all pass. One was a real bug (a carried-over evolve hold cancelled a newer press's hold loop; fixed with a per-hold token). The other two (a 55 fps fling gate, a 6-Enter timing check) failed only while `npm run check` ran alongside; no gate was changed.
- The rest of the e2e suite (world, story, campaign, endgame, art, audio) runs in CI on the pull request; it was not run locally (about two hours on this machine).

## Left for other tracks, or not done

- Class pick: "Enter on 'See the others' confirm registered the highlighted class" (speedrun-canopy) and "one Enter registers with no confirm" (speedrun-terrace) run through the dialogue choice box: FIX-DIALOGUE.
- Dialogue re-opening on a last Enter beside an NPC, and the "Board the skiff?" prompt: FIX-DIALOGUE.
- The evolution float text (`1.7000000000000028 EP`): FIX-PROGRESS.
- Not done here (not in the brief): the Type chart table needing a scroll at 720p (speedrun-terrace; the dialog now scrolls, but the table has no focus stop for arrow keys), a "make lead" shortcut on Team cards (speedrun-first-wilds), and explaining what each Call does (speedrun-tidewater).
