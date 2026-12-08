# WD-sky-shelf: STATUS

Base: `claude/wd-core` at ef3cb58. Branch: `claude/wd-sky-shelf`. Owner direction v0.62 (2026-12-08): every town gets an enterable mending house (red roof, the healer at a counter, the respawn point) and an enterable store (blue roof, the clerk at a counter).

## Towns converted (6 of 6)

Every Sky Shelf area that held a healer or a shop clerk. Footprints are the top-left tiles of each 5 × 4 building (`withServices`).

| Town | Mending house | Store | Notes |
|---|---|---|---|
| Tethergreen (gate village, hub arch) | (9, 9), door (11, 12) | (17, 5), door (19, 8) | The mending house sits on the arrival path. You can see it from the arrival tile, 9 tiles east. |
| Anchorrest | (6, 5), door (8, 8) | (32, 5), door (34, 8) | Rebuilt the two north houses. |
| Driftmere | (30, 4), door (32, 7) | (5, 20), door (7, 23); sign at (10, 23) | The default sign spot made the store's front step a dead end. |
| Lattice | (5, 20), door (7, 23); sign at (10, 23) | (30, 20), door (32, 23) | Same dead-end fix as Driftmere. |
| Undershore | (8, 10), door (10, 13) | (14, 14), door (16, 17) | Rebuilt the west and middle houses. |
| Halo Spire | (3, 11), door (5, 14) | (32, 11), door (34, 14) | The old 4-wide houses are widened to 5. |

In every town:
- The outdoor healer, clerk, their counter tiles and their old signs are removed.
- 12 interiors are added: `<town>-mending-house.area.ts` and `<town>-store.area.ts`.
- Each interior has two people giving tips.
  - Mending house: the shared `visitor` and `resident`.
  - Store: the shared `shopper`, plus a `regular` that this track adds (see the workaround below).
- The tips use only facts the region already states: hall types and the moves that beat them, which travel item opens what, and where to go next.

Lines that pointed at an outdoor healer now point at the red roof:
- The intro greeting ("The healer is in the red-roofed house, a few steps east along this path.").
- Warden Bryn's before-line.
- The courier.
- Tethergreen's healer farewell.

## Checks turned on

- `sky-shelf` is removed from `SERVICES_NOT_YET` in `tests/sim/world/services.test.ts`.
- `tests/sim/world/entry-sky-shelf.test.ts` now expects a mending house with the healer inside (heals, sets the respawn to the house) and a store with the clerk at a counter inside. A new check requires two tip-givers with lines in each interior.
- `SKY_SHELF_SERVICE_AREAS` in `region.ts` is part of `SKY_SHELF_AREAS`. The area-file comparison, the reachability checks and the e2e teleport tour therefore all cover the 12 interiors.

## Helper gap (worked around in content)

The shared store interior (`content/_lib/services.ts`) has room for only one shopper (`SERVICE_NPCS.storeFolk`), but this brief asks for two people per interior. `content/regions/sky-shelf/world/services.ts` wraps `storeArea` and adds one NPC, `regular`, at (3, 7), mirroring the shopper. Its lines are a plain `T.folk` trigger in `scripts.ts`. I did not change any `src/` file or shared `_lib` file. WD-CORE may want a second `storeFolk` slot in the shared helper.

## Test results (all run on this branch)

- `npx vitest run tests/sim/world tests/sim/campaign/whiteout.test.ts`: 19 files; 633 passed, 6 expected fail (other regions not yet converted), 0 failed.
- `npm run check` (typecheck, biome, layers, purity, namescan, the full vitest run): passed. 242 files; 3713 passed, 7 expected fail, 14 skipped. I ran it before the final Tethergreen move and the world suite again after it (633 passed). After the final edits I also ran typecheck and lint.
- `npm run build:e2e`: built.
- `npx playwright test tests/e2e/world/sky-shelf.spec.ts --trace off`: desktop passed: all 34 areas loaded with no page errors. The phone projects skip this spec by design.

## Screenshots (`?scene=slice&quiet=1&test=1`, Chromium 1280 × 720)

- `shots/after-tethergreen-desktop.png`: the arrival tile in the first town.
  - The red-roofed mending house is in view; its door faces the path and the sign stands beside the step.
  - My first spot was the north-west house, (5, 5). It was one row off-screen from the arrival tile, so I moved it.
- `shots/after-tethergreen-mending-house-desktop.png`: the healer is in the counter gap, with two visitors on the floor and the door below.
- `shots/after-tethergreen-store-desktop.png`: the clerk is at the counter; the shopper and the regular stand by the shelves.
- `shots/after-other-towns-doors-montage.png`: the other five towns, the player standing on each door's front step.
  - Top row: mending houses of Anchorrest, Driftmere, Halo Spire and Lattice. Middle row: the Undershore mending house, then the Anchorrest, Driftmere and Halo Spire stores. Bottom row: the Lattice and Undershore stores.

I looked at every shot. Nobody stands in a wall or on water, every door has an open front step, and every sign is visible.

## Not changed

Habitats, trainer teams or levels, hall order, species, other regions' files, `src/`.
