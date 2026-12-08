# FIX3b: input and UI fixes from the blind playtests speedrun-e…h

Base: `claude/integ-w25` at 89ff684. Each item was first probed on the base build (`npm run build:e2e`, `vite preview`, Chromium 1280×720 unless noted, `?test=1`), with Playwright scripts that drive the real UI through keys and clicks. "Before" shots are from the base and "after" shots are from this branch (`shots/`). Out of scope and untouched: the goal tracker, the hall direction, orbs, the map, the travel desk's wording and signs (FIX3a), difficulty and levels.

The core of items 1 and 3 is one new idea, the **Confirm burst guard** (`src/game/ui/kit/burst.ts`). It reuses the battle commands' input guard (armed by a recent Confirm press, keyboard and gamepad only, pointer and touch never held back), with one change: each press that arrives while the guard holds extends it by 350 ms. A burst of any length is therefore held back until the player pauses. The battle's own guard (a fixed 350 ms) is unchanged.

| # | Item | Reproduced on the base? | Change | Evidence |
|---|---|---|---|---|
| 1 | Enter-spam picks the starter and the region | **Yes.** 26 Enter presses at about 80 ms gave Brimbub. The cards and "Bring Brimbub along?" were both passed by the same burst. | **The confirm step already existed** (starter: "Bring … along? Yes / Look again"; desk: "Book the …? Book it / Not yet"), so the fix is the guard and not a new box. The starter cards, their confirm, the desk's region list and "Book it" are guarded (`ChooseOptions.guard`, `TextBoxOptions.guardChoices`). The default focus stays on the first option. | `shots/01-starter-sure-before.png` (the burst reaches the confirm), `shots/01-starter-burst-after.png` (the burst stops at the cards). e2e `slice/fix3b.spec.ts` "a burst of Enter presses stops at the starter cards…" (fails on the base, passes here). Unit `burst.test.ts`. **The desk path has no e2e of its own.** It uses the same `textBox` code path. |
| 2 | Look picker: Enter does not start | **Yes** | The picker is a radio group: arrow keys move the focus and choose the card, and Confirm on a card starts the game. A click or tap only chooses, and Start confirms. | `shots/02-look-enter-before.png` / `-after.png`. e2e `slice/look.spec.ts` (updated: Enter now starts; fails on the base) |
| 3 | Dialogue re-trigger (healer loops) | **Yes** (news board: Enter-spam opened it again after its last line) | Every text box holds `afterDialogue` for 350 ms when it closes. `WorldSystems.interact` asks it before it opens the **same** object again (keyed by area and object), and each held-back press extends the hold. A pause, or another object, talks normally. | e2e "Enter on the last line does not open the same NPC again…" (fails on the base) |
| 4 | Result panel: Enter opens the foe's details | **Yes, through a sheet.** After the Log or a plate's details closed, the focus went back to the Log button or the plate, so the next Enter opened the sheet again. I could not reproduce focus landing on a plate through Enter alone: in fixture battles with Enter-spam (speed 0 and 1, 3 seeds), the end panel always had its first button focused. | When the Log or a plate's details closes, the commands take the focus back (`CommandPanel.refocus`): Fight, Continue / Play again, or nothing while the text plays. This also fixes report h ("after closing the Log, focus lands on the player stat panel"). | `shots/04-result-enter-before.png` (Enter reopens the details), `shots/04-result-after-esc-after.png`. e2e "after a plate's details or the Log close…" (fails on the base) |
| 4b | "Battle focus order unpredictable" (report g) | Partly by design: Capture appears only with orbs in a wild battle, and Run only in a wild battle, so the row changes with the context. The "focus on your own HP card / on Call" part is the sheet fallback above. | Covered by item 4. **The command order is unchanged.** It is reported here and left for the integrator. | — |
| 5 | Esc state: world dead after Menu → Party | **Not reproduced** in 11 variants: keyboard; clicking Party; the Menu button; rapid Esc; Kindrel details; Back/Close buttons; scrim click; Map; Catalog; Party then Map; Esc with an arrow held. Report f marks it "unconfirmed" and also reports a ~10-minute false freeze from its own driver (key name `Left`). | **No code change.** The reported sequence is locked by an e2e test. | `shots/05-party-before.png`; e2e "Menu, Party, Esc, Esc: the world walks again" (passes on the base and here) |
| 6 | Shop: three presses per purchase | **Yes.** 36 presses for 6 purchases at Normal text speed (each prompt types out). | No acknowledgement box: a toast, and the list comes back at once, saying "You bought 1 Field Orb. You have 900 marks. What would you like?". The focus stays on the item just bought, and the later prompts show at once. **6 purchases: 12 presses.** | `shots/06-shop-before.png` / `-after.png`; e2e "a purchase needs no acknowledgement…" (fails on the base); sim test `story1.test.ts` updated |
| 7 | Field Orb card clipped | **Yes**, at 1280×720 (the card ran 21 px below the screen) and in phone landscape. Portrait phones (390×844, 360×640) were not clipped. | The Bag and Capture cards use a wide column (the hint fits on one line) and clamp their description to 2 lines. In phone landscape the description is hidden on the card, and in portrait it shows in full. The focused item's description also shows in the ticker, as a move's line does. | `shots/07-capture-desktop-*.png`, `shots/07-capture-phoneL-*.png` (the fixture's orb was given the real Field Orb's text). Probe: no element outside the command area at 4 viewports. |

## Addition from the integrator (speedrun-h §8 and §10, after the first DONE)

The integrator asked for these on a separate branch, `claude/fix3c`. This session's brief allows pushing only to `claude/fix3b`, so they are later commits on `claude/fix3b`. The first DONE commit is `62232a55`, and `588cf9b8` adds the generic starter picker. Either can be merged on its own. My reply to the integrator could not be delivered (that session needs a trusted device).

| # | Item | How it worked on the base | Change | Evidence |
|---|---|---|---|---|
| A | The starter confirm must take any three species (STARTERS-CORE) | `starterPicker(g)` used the campus trio | `starterPicker(g, forms = STARTER_FORMS)`. The guard comes from the enhancer, not from the campus. | `588cf9b8`; starter e2e tests pass |
| B | Phone stick: a short drag moved 1–2 tiles (more while running) | A deflection past half held a direction, and the world chained steps while it was held. A 250 ms or longer drag, or any drag while running (125 ms per tile), covered two or more tiles. | `src/game/world/stickGate.ts`: one gesture walks exactly one tile until it has been held for 350 ms, then walks on. A flick too slight to hold a direction (strongest deflection ≥ 0.2) steps once on release. Keys and pads are untouched. The input service records each touch gesture (`touchGesture()`). | Unit `stickGate.test.ts`. e2e `touch/fix3b-touch.spec.ts` "the stick…" (real touches through the DevTools protocol; the running case fails on the base). A held drag walks 3 or more tiles. |
| C | Long dialogues on touch | A tap on a line still typing already completed it, and the next tap advanced it (checked; unchanged). A tap had to land on the box. | A tap anywhere (press and release within 500 ms and 16 px) advances the dialogue, unless it lands on a control (buttons, the touch controls, a dialog) or the line waits for a choice. It uses pointer events, because the world canvas cancels the touch's click. | e2e "a tap anywhere on the screen advances the dialogue" (fails on the base) |
| D | "One Escape after closing a screen opens the Menu from the map" | Map → Esc returns to the Menu by design (the screen's Back), and a second Esc closes it. Not reproduced as a bug (see item 5). | None | — |

## Left alone (from the reports' UI sections)

- "Enter or Tap · Next line" hint box overlaps the dialogue text (h); the controls hint lingers on a timer (f). Both are in `src/game/slice/guide.ts`, which is FIX3a's file.
- Map header clipped at the top when scrolled (f, bug 9). This belongs to the map, which is FIX3a's scope. Not checked.
- Menu grid: arrow keys do not follow the 2-column layout (h). The focus manager is spatial. Not reproduced or changed.
- Healer "~16 s Enter-ignored animation" (g). The `heal` service waits 300 ms. I did not find the cause, and the healer's lines are content (FIX3a / out of scope). Not reproduced.
- Battle command order changing with context (g): see 4b.
- Bag count changes without explanation (f, bug 8): a game-data question, not UI.
- The guard gives no visual sign while it holds a press. A player who answers the cards within 350 ms of a burst sees nothing happen until they press again.

## Test changes to existing tests (no assertion loosened, no timeout raised)

- `tests/e2e/slice/look.spec.ts`: desktop Enter now starts the game, so the test no longer clicks Start on desktop.
- `tests/e2e/slice/fix2.spec.ts` (starter Right + Enter): waits 400 ms on the cards before Enter, because the guard holds back the burst that brought them up.
- `tests/e2e/helpers.ts` `talkUntil`: pauses 400 ms before it answers a choice with Enter. Without the pause, its 50 ms Enter loop is a burst that never ends, so the guarded starter confirm never released. This hit 7 runs in `slice/play.spec.ts` (all 3 projects), `story/region-story.spec.ts` and `world/canopy-entry.spec.ts`; all pass after the change.
- `tests/sim/story/story1.test.ts`: the shop acknowledges with a toast and the next prompt.

## Test results (this container, 2026-12-08)

- `npm run check`: passes (245 files, including `burst.test.ts`; 3887 passed, 1 expected fail, 14 skipped). After the touch items: 246 files, 3893 passed, 1 expected fail, 14 skipped.
- New e2e tests (`slice/fix3b.spec.ts`, 5 tests, desktop) and the updated `look.spec.ts`: pass. Against the base build, 5 of them fail and the Menu/Party test passes (expected: item 5 was not reproduced).
- Full e2e, first run: 350 passed, 7 failed, 195 skipped. All 7 failures were the `talkUntil` burst described above.
- Full e2e after the helper change: 356 passed, 1 failed, 195 skipped. The failure is `world/world.spec.ts` "runs a loop at 60 fps": it measured 55.7 fps against a threshold of 58. **The base build fails it the same way now** (two runs each on the base and the branch, about 55–56 fps, container load average about 3.5), and it passed in this branch's first full run. I read it as container load, not this branch. The threshold is not changed.
- Full e2e after the touch items: 360 passed, 1 failed, 197 skipped. The failure is again only the 60 fps check, which the base build also fails in this container.
- New touch tests (`touch/fix3b-touch.spec.ts`, phone portrait and landscape) passed 3 times in a row with `--repeat-each 3`, together with the existing touch tests (30 passed).

## CI fix (integrator, PR #120)

The two burst specs in `slice/fix3b.spec.ts` failed on CI. On a slow runner, Playwright's round trip between presses could take longer than the 350 ms gap, so the guard released mid-burst for real. **This was reproduced here:** with the browser and runner pinned to one CPU next to a busy-loop, the old NPC spec failed 2 of 3 runs.

**Change.** `3b344fb4`: test builds expose `window.__kindrels.burstClock` (`manual`, `advance`, `real`). The specs advance it by 90 ms per press and 500 ms per pause, so the guard sees the intended timing however slow the runner is. The game's gap and every assertion and timeout are unchanged.

**Results.** 50/50 with `--repeat-each 10` (desktop). 6/6 under the same CPU throttle. The commit cherry-picks cleanly onto `claude/integ-w26` (2cf03ed).

**Branch.** It is pushed to `claude/fix3b`, not `claude/fix3c`, because this session may push only to `claude/fix3b`.
