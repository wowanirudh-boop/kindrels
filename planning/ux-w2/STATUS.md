# UX-W2: growth moments — status

Branch `claude/ux-w2`, from `main` at b4b5da7. Decisions D1–D5 are in `planning/DECISIONS.md`.

## What changed

1. **XP and level-up in battle** (`src/game/battle/growth.ts`, `src/game/slice/growth.ts`)
   - When a battle ends, before the result card, each Kindrel that earned XP gets a card over the field. The card shows its name, level, types, an **XP** bar that fills, and "+N XP".
   - The bar ticks as it fills (`growthAudio.tick`, rate-limited). Each level-up wraps the bar, bursts **Level up!** and plays the level-up sound.
   - A panel then lists all six stats old → new (+diff) and any move learned. Confirm (Enter, a click or a tap) dismisses it; Escape does too.
   - Moves learned go to the library. A usable move fills a free slot. With every slot full, the panel says it waits in the learned moves (D2).
   - Battle speed scales every wait (0 skips them). Reduced motion turns the fill and the burst into plain steps. Reduced motion is read from the kit's look, the system setting, or `data-kr-anim="reduced"`, which is NEWGAME's preference once it lands.
   - The plate's thin XP strip now has an "XP" label.
   - The post-battle "grew to level N" lines are removed; the panel replaces them.
2. **Evolution in the loop** (`src/game/slice/moments.ts`, hooked in `slice/play.ts` after battle settlement)
   - After a won battle, a Kindrel that newly meets every requirement is offered "*X* can evolve!" with **Evolve** / **Not now**.
   - Evolve opens the existing evolution screen (`ui/screens/kindrel/evolution.ts`) on a shell model built from the game: branch cards, then the hold-or-press-twice confirm.
   - A confirmed evolution is written back to the save. It plays a glow-and-reveal animation with the evolution sound, then a card showing the new form.
   - Not now changes nothing. The Kindrel stays eligible and is not asked again (D3).
   - **For UX-W1:** `openEvolution(g, uid, { speed })` opens the same screen from the Kindrel details. It resolves `{ evolved, to }`.
3. **After a catch**
   - The first catch of a form shows **New catalog entry!** with its art, name, number and types.
   - Every catch then offers a nickname: **Skip**, or **Nickname**, which opens the kit's text editor. The editor takes a physical keyboard or the phone's keyboard, and shows an on-screen keyboard after D-pad or touch use. `SliceGame.setNickname` stores the name.
   - The practice tip is shorter and sits in the top-right corner. It hides over callouts, the growth card, dialogs and the result card (D5).
4. Every step is a kit dialog or screen with its own focus layer, so it works by keyboard, mouse and touch. The e2e runs use the keyboard and clicks on desktop, and taps on Pixel 7.

## Tests

- `tests/sim/slice/growth.test.ts` (10 tests): XP segments; the level-up report with every stat; no "grew" line; free-slot equip vs full slots; first-catch flag; nicknames; evolution offer only when newly eligible, not when short, not again once postponed (still eligible), not after a loss; write-back.
- `tests/e2e/slice/growth.spec.ts`:
  - a win shows the labelled XP bar and the level-up panel before the result card;
  - an evolution offer: Not now keeps the form and is not asked again; Evolve plus the confirm changes the form;
  - a first catch shows the new-entry card, then the nickname is skipped.
- Existing drivers step past the new panels through `dismissMoments` (`tests/e2e/helpers.ts`, also used in `talkUntil`), in `slice/play.spec.ts` and `campaign/regions.spec.ts`.
- New test hooks on `window.__kindrelsPlay` (test builds only): `wild(form, level)`, `tune(i, …)`, `kindrel(i)`.
- Screenshots (desktop and Pixel 7 portrait), reviewed: `planning/ux-w2/shots/`. Regenerate them with `UXW2_SHOTS=1 npx playwright test tests/e2e/slice/growth.spec.ts --trace off`.

Final run: `npm run check` green (245 files, 3893 tests); `npm run build:e2e` ok; Playwright: growth + slice play specs 17 passed (4 skipped by design) at three viewports; regions, touch, battle and Kindrel-screen specs 106 passed (47 skipped by design), none failed. Two unit tests (bakery, budget) timed out once each at 5 s only while Playwright ran alongside; both pass alone and in the clean full run.

## Known limits and notes for the integrator

- **Merge with STARTERS-CORE.** It deletes `slice/tutorial.ts` and moves the practice catch to `slice/welcome.ts`. The only change here is the `PRACTICE_TIP` text, so carry it to `welcome.ts` when resolving that delete/modify conflict. The tip's position and hiding are in `play.ts` `showBattleTip`, which stays.
- **Merge with NEWGAME.** Both branches touch `play.ts` imports and `prefs.ts` is not changed here. NEWGAME's `data-kr-anim` preference is already honoured.
- Edges with habitat or weather conditions are not offered after a battle. The screen and the offer check only the bag (D3). The world context would need to reach the shell model's `evoContext` to change that.
- No evolution offer after a lost battle. Losses earn no EP, so nothing newly qualifies.
- The level-up panel appears only in the slice's battles. The endgame battles (`endgame/play.ts`) still use their own lines.
- `afterBattleAudio` in `audio/hooks.ts` is no longer called by the slice. The level-up sound plays in the battle now.
