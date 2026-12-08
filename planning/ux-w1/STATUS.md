# UX-W1 status: the pause menu's screens, wired

Branch `claude/ux-w1`, from `main` at b4b5da7.

## Done

| # | Item | Where |
|---|------|-------|
| 1 | **Party** opens T20's Team screen (6 slots, reorder with Move, To storage, evolution-ready dot, region of capture). A card opens the Kindrel screen: stats, types, HP, XP to next level, EP, region of capture, held item, evolution checklist, and the Moves, Combos, Talents, Expertise and Record tabs. **Rename** (nickname, at most 12 characters; empty goes back to the kind's name) is new. | `src/game/slice/shellScreens.ts`, `menu.ts` `openScreen`, `kindrel/kindrel.ts` |
| 2 | **Storage**: a menu tile ("N Kindrels stored"), and the Team's Storage button. Filters, pages, Add to team, and a new **Swap with team** (pick the team member to send to storage). Decision: from the pause menu, as in the MVP. | `team/storage.ts`, `ShellModel.swapWithStored` |
| 3 | **Bag**: the shell Bag with Healing, Orbs, Battle items and Key items pockets (Catalysts, Manuals and Finds appear when they hold items), a detail pane with the Use button, and the money. Use works for healing items and manuals; other kinds give the reason. | `shell/menus.ts` `bagScreen` |
| 4 | **Catalog**: opens on seen or caught forms, with "Show all forms" / "Seen and caught only" toggle; seen-not-caught forms draw as silhouettes; "1 kind" / "N kinds" on the player card. | `catalog/*`, `menu.ts` player card (one line) |
| 5 | **Options**: difficulty (Casual–Master, used by trainer teams and the economy), battle speed (1×, 2×, Skip animations), battle animations on or off, text size (100/125/150%), plus the existing hints, text speed and sound. | `ui/prefs.ts`, `menu.ts` `optionsView`, `slice/play.ts`, `slice/game.ts`, `ui/kit/kit.ts` |
| 6 | Every screen is a `ScreenHost` focus layer: arrows and Enter, mouse, touch; Esc or B goes back one level (Kindrel → Team → menu → world). | |

## Added scope: marks (integrator message, owner-approved)

- The always-on wallet chip is gone from the overworld HUD (as in the MVP). On touch the top bar is not shown at all and the goal pill moves to the top; the desktop Menu button stays.
- The balance shows in the menu's player card ("Marks"), the Bag ("Money"), and the store ("You have N marks").
- A toast says each change of the wallet, "+120 marks" or "−40 marks", driven by the balance itself (`src/game/slice/walletToast.ts`), so wins, sales, purchases and loss fees are all covered. It is held while a battle hides the HUD and shows once the world is back; toasts sit at the top, clear of the dialogue box. Unit test: `walletToast.test.ts`.
- The first store visit (any region; flag `shop-marks-explained`) has the clerk say: "Marks are what we trade in here. You earn them by beating trainers and selling finds." In `src/game/campaign/shop.ts`, not in region scripts.
- `tests/e2e/touch/overlap.spec.ts` checked the touch controls against the wallet bar; that check now runs against the goal pill (`.kr-guide__goal`). `menu-w1.spec.ts` checks there is no wallet chip and the menu card shows the balance.

## Tests

`tests/e2e/screens/menu-w1.spec.ts` (desktop, phone portrait, phone landscape): Team and Kindrel (open, keyboard focus, tabs, rename, back level by level); storage swap; a salve used from the Healing pocket (HP up, count down); Catalog default and toggle; Options kept; battle pacing measured. Test drivers added to `__kindrelsPlay` (test builds only): `give`, `wild`, `hurt`, `lastBattleSpeed`. `shell.spec.ts` bag check updated to the new rows.

Measured pacing (desktop, wild battle intro until the commands show): 1× 2458 ms, 2× 1571 ms. The test asks only that 2× is under 85% of 1×, because loading the battle scene costs the same at both speeds.

Runs before DONE: `npm run check` passes (3883 unit tests); `npm run build:e2e`; Playwright `menu-w1`, `slice-menu`, `shell`, `kindrel`, `catalog-map` specs: 102 passed, 15 skipped (desktop-only tests on phone projects), with `--trace off`.

Screenshots looked at (desktop and Pixel 7 portrait): Team, Kindrel, Storage, Bag, Catalog, Options. Fixed from them: the disabled reason under "To storage" was cut off on cards; the chosen bag item's label was pushed to the right edge.

## Left

- **Remapping UI** for `platform/input/bindings.ts`: not built (not cheap inside the menu dialog; needs a key-capture flow and conflict handling). Controls are listed in the menu footer as before.
- Difficulty and the other new options are kept per browser, not per save. A per-save difficulty chosen at new game belongs with NEWGAME's flow.
- No silhouette was visible in the screenshots (the test save has no seen-not-caught form); the silhouette is CSS (`brightness(0)`) on the row and detail art, untested visually.
- Not touched: `src/game/battle` (UX-W2), the title and new-game flow (NEWGAME). In `menu.ts` the player card changed in one line only (the plural).
