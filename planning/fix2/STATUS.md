# FIX2: blind playtest fixes (speedrun-a…d, hplay-2)

Base: `main` f5c2fd6, which holds `claude/integ-w21` (FIX1, UX1 round 3, STORY1b, C1c). Each item was first checked on that base (`npm run build:e2e`, served on its own port, Chromium 1280×720 or Pixel 7 portrait, `?test=1`). "Before" shots are from the base and "after" shots are from this branch; probe scripts drove the real UI through keys, clicks and taps.

| # | Item | On the base? | Change | Shots / tests |
|---|---|---|---|---|
| 1 | Title "Enter to begin" dead | **Yes.** The input service takes Enter from the page (`preventDefault`), and the title had no focus layer to turn Confirm into a press. | The title opens a focus layer over its buttons (Continue or New game first). | `01-title-enter-*.png`; e2e `slice/fix2.spec.ts` |
| 2 | Starter picker: Right then Enter does nothing, focus ring vanishes | **Yes.** Right moved focus onto the box-wide "advance" control. | The advance control is not a focus stop while choices wait. This also fixes the shop's quantity picker (item 9). | `02-starter-*.png`; e2e |
| 2b | (integrator) Starter cards clip their text on a phone in portrait | **Yes** | Portrait: one column, `minmax(0,1fr)` text column, wrapping chips and words. | `02-starter-*-phone.png`; e2e asserts no element overflows its card (phone-portrait) |
| 2c | (integrator) Dripseed (Grass) shows "First move: Frost Nip" (Ice) | **Data, as intended by the generator.** The generated learnset (`content/families/dripseed/data.ts`, `npm run family:data`) lists Sticky Sap, Frost Nip and Stare Down at level 1 and Thorn Flick (Grass) at level 5. The card showed the first damaging move. **Learnset not changed; for the integrator / family owner to judge.** | The card now shows its own type's attack when it knows one ("Main attack: Thorn Flick"), else the first. | — |
| 3 | Save → Title screen → Continue: black screen, `reading 'x'` | **No: already fixed by FIX1.** Verified on the base, including a save made on water with the Reed Skiff (Stiltmoor, south of the boardwalk): Continue draws the world at the same tile, with no page errors. | None (new e2e for the water case) | `03-skiff-continue-*.png`; e2e `slice/saveQuit.spec.ts` |
| 4a | "Send in a Kindrel for A." | **Singles: no, already fixed by FIX1** ("Choose a Kindrel to send in."). **Doubles with two to replace: yes**, it still said "for A". | Names the Kindrel being replaced: "Send in a Kindrel to replace Brimbub." | — |
| 4b | Default battle focus on Fight; Enter not double-firing | **No: already fixed by FIX1** (wild and trainer battles, measured on the base) | None | FIX1's `battle/input.spec.ts` |
| 4c | Victory screen focus (Enter opened the player card) | **No: already fixed by FIX1.** Continue has the focus, and Enter leaves the battle (base and branch). | None | — |
| 5 | "Broke free!" / "Captured!" hidden behind the practice tip; no catch odds | **Yes** | The tip steps aside while a banner plays. Capture and each orb show a hint from the foe's visible HP and status, the terms of the capture odds: "Low chance: weaken it more", "Fair chance" or "Good chance". | `05-*.png` |
| 6 | Fight list opens on a status move (Stare Down, Buffeting Wind) | **Yes** (a Tidewater wild battle opened on Stare Down) | Focus goes to the Kindrel's last chosen move if it can still be used, else its strongest usable damaging move, weighed by the type hint the player can see. | `06-wild-*-list.png`; e2e `battle/input.spec.ts` |
| 7 | Next tracker: "Win the crest at …" beside "Story: head to …" | **Yes** | One main goal. The story step is labelled "Side goal (story): head to …", and "Finish the story: …" once the halls and championship are done. | sim test `story1.test.ts` (expectation updated to the new wording) |
| 8 | Hall guards can be walked past | **Yes** (by design of the maps; the hall engine does not gate the master) | **Decision: guards are optional.** The hall goal says "a hall's master gives its crest, its other trainers are optional". The two lines that claimed otherwise are rewritten (Starwell's Saba, Canopy's ruin scout). No teams, maps or prices changed. | DECISIONS.md |
| 9 | Shop: Esc does not close; no focus ring on quantity; Enter does not buy | **Focus ring and Enter: yes (fixed by item 2's change). Esc: yes.** | Choices can name a Cancel option. In the shop, Esc picks Done (item list) or Back (quantity). | e2e "Esc leaves the shop" |
| 9b | Esc toggles the menu (speedrun-b B8) | **Yes, by design.** Esc opens the menu and Esc closes it. A box or the shop now takes Esc itself, so a stray Esc only reaches the menu once nothing else is open. | None | — |
| 10 | Declining the practice catch still says "Well done!" | **Yes** | The line reads "There you are! Ready to meet your classmates?", which fits both paths. | `10-decline-*.png` |
| 11a | Mudlark Hob "speaks" in Cradlewater after a whiteout | **No: already fixed by FIX1.** The trainer's line plays before the fade, beside the trainer. | None | FIX1 `2-whiteout-trainer-line-after.png` |
| 11b | Classmates introduced as bare name tags | **Yes.** The campus students on screen are not the classmates. | A cast member who speaks gets a portrait over the dialogue box, painted from their fixed look (`content/art/characters/cast.ts`). Others get none. | `11-classmates-*.png` |
| 12 | Phone: no visible stick; keyboard hint panel | **Yes** | The floating stick rests faintly in its zone. On a touch screen (last input touch, or a coarse pointer) hints name only the touch controls; Run reads "Tap to run, tap again to walk"; the menu drops "Arrows move". | `12-phone-hints-*.png` |
| 13 | Doubles take up to 9 clicks per turn | **Mostly no: already streamlined on the base.** Measured: 7 presses (Fight, move, target per Kindrel, then Commit with the focus on Commit). Auto-advance and the single-target skip were already there. | The target pick starts on the foe the move's visible hint rates best, so Enter, Enter, Enter works per Kindrel. | — |
| 14 | Running with Shift not found | **Yes.** The controls panel names it once, for 12 s, after the intro. | After 60 steps walked without running, a hint names Run (at most twice a session, never once the player has run). | — |

Out of scope and untouched: difficulty, levels, economy, whiteout cost, trainer teams, prices (T25c).

## Not done / for the integrator

- After "Maybe later" with Theo, the Next pill still reads "Talk to Theo … for a practice catch" while the classmates scene plays (it changes once chapter 0 ends). Left alone: the goal has no flag for "practice declined".
- On a narrow phone the capture list's orb card can run below the panel (pre-existing layout; seen in `05-catch-hint-after.png` at 1280×720 as a cut description line).

## Test results (this container, 2026-12-08)

- `npm run check`: passes (240 files; 3659 passed, 1 expected fail, 14 skipped).
- `npm run build:e2e`, then the whole e2e suite (`playwright test --trace off`): 346 passed, 185 skipped, 3 failed on the first run.
  - 2 failures were the new water save test on the phone projects. The test read the position while the player was still mid-step. The test now waits for the step to finish (no assertion loosened). Rerun: it passes on all three projects, together with `fix2.spec.ts`, `battle/input.spec.ts` and `touch/` (28 passed).
  - 1 failure: `campaign/regions.spec.ts` "first-wilds: a trainer battle with a placed trainer" (desktop) timed out waiting for `busy` after a long level-339 battle under full parallel load. Alone it passes (twice, `--repeat-each 2`). Read as load timing, not this branch; not changed.
- New tests: `tests/e2e/slice/fix2.spec.ts` (title Enter, starter keys, phone-portrait card overflow, shop Esc); the water case in `tests/e2e/slice/saveQuit.spec.ts`; the Fight-list focus in `tests/e2e/battle/input.spec.ts`.
