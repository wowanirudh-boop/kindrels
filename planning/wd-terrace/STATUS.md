# WD-terrace status: mending houses and stores in the Terrace Highlands

Owner direction v0.62, following `planning/wd-core/HOWTO.md`. Branch `claude/wd-terrace`, based on `claude/wd-core` at ef3cb58.

## Towns converted (6 of 6)

Every Terrace area that held a `T.healer` or `T.shop`:

| Town | Mending house (top-left, door) | Store (top-left, door) | Notes |
| --- | --- | --- | --- |
| Barleygate (first town from the hub arch) | (3, 2), door (5, 5) | (15, 2), door (17, 5) | Door is 7 steps from the arch; sign beside the door. The old shop counter is ground now. |
| Stepvale | (4, 3), door (6, 6) | (34, 19), door (36, 22) | The rope-warden's counter stays (grapple lines). |
| Mistcloister | (3, 20), door (5, 23) | (27, 20), door (29, 23) | Store sign moved to (28, 24) (the default spot is a house wall). The monks' lantern counter stays. |
| Ropehang | (21, 5), door (23, 8) | (20, 18), door (22, 21) | Store sign moved to (21, 22) (the default spot is a tree). The old shop counter is ground now. |
| Saltstair | (3, 9), door (5, 12) | (33, 8), door (35, 11) | The boat-hand's quay counter stays (skiffs). |
| Mirrormere | (4, 18), door (6, 21) | (33, 18), door (35, 21) | Leftover columns and the old counter are snow, like the rest of the town. |

In each town: the outdoor `healer` and `shop-clerk` and their old "Rest house" / "stores" signs are gone. Twelve interior files were added (`<town>-mending-house.area.ts`, `<town>-store.area.ts`) and listed in `TERRACE_AREAS` (`content/regions/terrace/region.ts`), so the e2e teleport tour renders them.

## People and lines (`content/regions/terrace/world/scripts.ts`)

- Each mending house has the healer and two tip givers (Visitor, Resident). Each store has the clerk and one shopper. The tips cover hall matchups, travel items and where to rest next. All of them are taken from facts the region already states (hall types, the rope-warden, the monks' lanterns, the boat-hand's skiffs).
- The healer's farewell no longer repeats the wake-up line, because `T.mendingHouse` adds it.
- Barleygate: Gatewarden Pell's first box and the region intro now say "the red roof right by the gate is the mending house". The intro test now asks for "mending house" and "red roof" in place of "rest house".
- Two lines that pointed at the old shop now point at the counters that remain: the rope-warden "at the counter, south of the square", and the boat-hand "at the quay counter".

## Tests

- `tests/sim/world/services.test.ts`: `terrace` removed from `SERVICES_NOT_YET`. Rules (a) and (c) now run for real on Terrace.
- `tests/sim/world/terrace-entry.test.ts`: the town checks now look inside the mending house (healer heals, sets the respawn to the house, two folk) and the store (clerk at a counter, `shop` keeps the town id), as Tidewater's do. A new check measures the walk from the arch to Barleygate's mending house door (at most 12 steps; it is 7) and looks for the sign next to the door.
- `tests/sim/world/terrace.test.ts`: the list of areas reachable with no item now includes the interiors of Barleygate, Stepvale and Saltstair.

Results (run on this branch at the final commit):

- `npx vitest run tests/sim/world tests/sim/campaign/whiteout.test.ts`: 19 files passed; 628 tests passed, 6 expected fail (other regions' `it.fails` entries).
- `npm run check` (typecheck, lint, layers, purity, namescan, all tests): exit 0. 242 files passed; 3708 tests passed, 7 expected fail, 14 skipped. The skips and the one Biome "info" note are the same on the base commit; I added no skips.
- `npm run build:e2e`: built.
- `npx playwright test tests/e2e/world/terrace.spec.ts tests/e2e/world/terrace-entry.spec.ts --trace off`: 2 passed on desktop (35 areas rendered, no page errors). The 4 phone runs are skipped by the specs' own `test.skip`, which limits them to desktop.
- An extra browser check (a script in the session's scratchpad, not committed): for all 12 doors, the player starts on the front step and walks up. Each walk entered its interior, with no page errors.

## Screenshots (`?test=1`, desktop 1280 × 720, in `shots/`)

- `barleygate-desktop.png`: the arrival view from the arch spawn. The mending house facade, door and sign are at the top edge of the view. The red roof is above the frame, because the camera follows the player at the gate.
- `barleygate-door-desktop.png`: two steps closer. Red roof with the door and sign on the left, blue-roofed store on the right. No one stands in a wall or on water, and both doors are clear.
- `barleygate-mending-house-desktop.png`: the healer in the counter gap and two visitors on the floor, with the door open below.
- `barleygate-store-desktop.png`, `stepvale-store-desktop.png`: the clerk at the counter and the shopper.
- `mirrormere-door-desktop.png`: the mending house in the snow town after the fix below.

What I looked at and fixed: the first Mirrormere shot showed a one-tile column of the old house next to the mending house. I had misread the old block's width. It is now snow. A script also checked every town for leftover house tiles and for stray roof tiles over open ground. The only roof-over-door overlaps it found were the hall doors, and those are unchanged from the base.

## Notes for the owner and other tracks

- **Ordinary houses also have red roofs.** The Terrace `roof` tile is a dull red-brown, so next to it the mending house reads mainly by its brighter red and its striped awning (see `mirrormere-door-desktop.png`). If "red roof" is to be unmistakable, the region's ordinary roof colour, or the mending roof art, may need more contrast. That is art (WD-CORE or art tracks); I did not change it.
- **Store tip givers.** The brief asks for 2 folk per interior. `T.store` and `storeArea` take one shopper, which matches Tidewater, so each store has the clerk and one shopper. Adding a second would mean changing the shared helper in `content/_lib`, which belongs to WD-CORE.
- Not touched: habitats, trainer teams and levels, hall order, species, other regions, `src/`.
