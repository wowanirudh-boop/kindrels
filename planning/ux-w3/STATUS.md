# UX-W3: fast travel and map fixes — status

**Done.** Branch `claude/ux-w3` (base `main` at b4b5da7, with `claude/fix3a` and then `claude/integ-w26` (2cf03ed: FIX3a + FIX3b) merged in; checks rerun after the second merge: 249 test files, the same Playwright specs 42 passed).

## What the player gets
- **Fast travel within the current region.** In the Map, a town of the player's region whose mending house they have entered shows a "⇢ Travel" pill. Selecting it opens the area sheet with "Travel here? You will arrive outside the <town> mending house." and Yes / No. Yes closes the Map and the menu, the screen fades, and the player stands on the step outside that mending house, facing away from the door.
- **When it is refused** (the sheet says why where useful): during a script, dialogue, battle or a wake after a loss; inside a hall; on campus; to another region ("booked at the travel desk on campus"); to a town whose mending house was never entered ("Step inside this town's mending house once…"); to the town the player is in.
- **No crest gate.** I searched the design document (§3 regions and travel, owner direction v0.62 on mending houses) and found no fast-travel rule or crest gate, so travel is available from the start. Cross-region travel is unchanged (travel desk, §3/R06).
- **Map fixes.** Unbooked region cards read "Not booked yet: book at the travel desk" (during an expedition: "Book at the travel desk once this expedition ends") instead of "Open to explore". The "View map ›" label no longer overlaps longer status text. The schematic's padding sits on the grid, so the last column is not cut at the scroll edge. "You are here" is FIX3a's marker, merged in and not duplicated.
- **Input.** Keyboard (Menu, then Enter on Yes), mouse and touch (Pixel 7 portrait and landscape) are all covered by the browser check.

## Code
- `src/engine/world/travel/fastTravel.ts`: the rule (pure).
- `src/game/campaign/fastTravel.ts`: bound to compiled areas; landing spot; refusal lines.
- `src/game/ui/screens/map/map.ts`: `MapDeps.travel`, Travel pill, "Travel here?" sheet; fixture `&travel=1`.
- `src/game/slice/menu.ts`, `src/game/slice/play.ts`: wiring, fade and placement, test hook `place`.

## Tests
- `tests/sim/world/fast-travel.test.ts`: allowed only to a visited mending house in the current region. Refused when busy (script or battle), in a hall, on campus, to another region, to an unvisited house, to the current town and to non-towns. Every region town's landing step is open ground.
- `tests/e2e/world/fast-travel.spec.ts`: enter Cradlewater's mending house, go to Stiltmoor, open the Map, travel to Cradlewater, land at (5, 7) outside the house, and walk back in. Passes on desktop, phone-portrait and phone-landscape.
- `npm run check`: passes (247 test files). `npm run build:e2e`: passes. Playwright `--trace off` on `fast-travel`, `catalog-map`, `slice-menu` and `fix3a`: 42 passed, 6 skipped (FIX3a's own desktop-only cases).

## Screenshots (`shots/`)
`map-desktop`, `map-phone-portrait` (Travel pill, You are here), `ask-desktop`, `ask-phone-portrait` (the "Travel here?" sheet), `landed-desktop` (outside the Cradlewater mending house), `world-pixel7` (region cards).

## Notes / limits
- Arriving in a town plays its arrival scenes as a walk-in would (for example, Cradlewater's region intro on a first arrival).
- The Map's mending-house nodes still read "landmark" (area kind `interior`). That is unchanged and out of scope.
- No pause-menu entries were added (UX-W1 owns that menu).
