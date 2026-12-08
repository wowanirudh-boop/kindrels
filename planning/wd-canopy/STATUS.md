# WD-CANOPY status: mending houses and stores in the Canopy Ruins

Branch `claude/wd-canopy`, based on `claude/wd-core` at `ef3cb58`. Followed `planning/wd-core/HOWTO.md`.

## Towns converted (6 of 6)

Every Canopy area that held a `T.healer` or `T.shop`:

| Town | Mending house (5×4, top-left) | Store (5×4, top-left) | Where |
| --- | --- | --- | --- |
| Mossgate (hub arch town) | (4, 6) | (21, 6) | Both on the old house blocks north of the trail. Mending house door at (6, 9): front step 6 tiles from the arrival tile (1, 12), on screen at arrival. |
| Rootfall | (30, 18) | (30, 7) | East houses either side of the main street. |
| Highbough | (3, 26) | (10, 26) | Side by side on the ground level, south of the trail. |
| Reefmouth | (28, 4) | (35, 4) | North of the main street, east of the hall. |
| Sinkward | (24, 18) | (32, 18) | South of the main street. |
| Sunspire (venue) | (4, 17) | (35, 17) | Either side of the plaza. Sunspire is kind `venue`, so `services.test.ts` rule (a) does not cover it; the Canopy entry test does. |

For each town:
- the outdoor healer, clerk and their old signs are gone; the leftover counter, house and roof tiles of the old blocks are turned into ground;
- `<town>-mending-house.area.ts` and `<town>-store.area.ts` are added;
- `world/scripts.ts` uses `T.mendingHouse` and `T.store`. Each interior has 2 people with tips: Visitor and Resident in the mending house, Shopper and Regular in the store. The tips are about hall types, where the gift items are, orbs, Clearwater Drops, respawn and the road ahead.

## First town (Mossgate)

- The mending house is the first building past the arch, with the "Mossgate mending house" sign right of its front step.
- The town sign used to stand left of that door. It moved to (2, 14), south of the gate, so the door has one sign only. The ranger's intro walk (3,10 → 2,12) does not cross it.
- The ranger's intro box was "The rest house by this gate…". It now reads "Tired team? The red roof by this gate is the mending house. Rest is free." The courier's lines point at the red roofs in Mossgate and Rootfall.

## Checks turned on

- `canopy` is removed from `SERVICES_NOT_YET` (`tests/sim/world/services.test.ts`). It passes, including rule (c): there is no hall in Mossgate.
- `tests/sim/regions/canopy/entry.test.ts` now checks Tidewater-style, in place of the old outdoor healer and shop checks:
  - every town has a mending house door, the healer inside heals and sets the respawn to the house, and there is no healer outdoors;
  - the store clerk stands at a counter inside;
  - each interior has two people with tips;
  - Mossgate's mending house front step is at most 10 tiles from arrival, with its sign within 3 tiles of the door;
  - Mossgate's only doors lead into its own mending house and store;
  - the intro mentions the red roof and the mending house.
- `content/regions/canopy/region.ts` gains `CANOPY_SERVICE_AREAS` (12 interiors). `tests/sim/world/canopy.test.ts` compares the area files against it and counts 12 interiors. `tests/e2e/world/canopy.spec.ts` now teleports into them too.

## Test results (honest, all run in this session)

| Command | Result |
| --- | --- |
| `npx vitest run tests/sim/world tests/sim/campaign/whiteout.test.ts` | 19 files, 627 passed, 6 expected fail. The expected fails are the other six regions still in `SERVICES_NOT_YET`. |
| `npm run check` (typecheck, lint, layers, purity, namescan, all tests) | exit 0. 242 files, 3714 passed, 7 expected fail, 14 skipped. |
| `npm run build:e2e` | built |
| `npx playwright test tests/e2e/world/canopy.spec.ts tests/e2e/world/canopy-entry.spec.ts --trace off` | 2 passed on desktop (area tour 35.5 s for 35 areas, under its unchanged 300 s limit), 4 skipped (the phone projects skip by design). |
| `npx playwright test tests/e2e/campaign/regions.spec.ts --project=desktop --trace off` | 19 passed |

No timeouts were changed and no tests were skipped or loosened.

## Screenshots (`?test=1`, desktop 1280×720), checked by eye

- `shots/mossgate-desktop.png`: the arrival view. The red-roofed mending house is top centre, its door on open grass, its sign right of the step. The ranger, the player and the townsfolk all stand on ground; nobody is in a wall or on water.
- `shots/mossgate-mending-house-desktop.png`: the healer is in the counter gap, the visitor and resident are on the floor, and the door at the bottom is reachable.
- `shots/mossgate-store-desktop.png`: the clerk is at the counter, the shopper (right) and the added regular (left) are on the floor, and the door is reachable.
- `shots/other-towns-desktop.png`: Rootfall, Highbough, Reefmouth and Sinkward around their new buildings (Sunspire's centre tile is in that sheet, but its buildings are off camera).
- `shots/sunspire-west-desktop.png`: the Sunspire mending house. Its sign was moved left of the door so it does not sit against the town sign.
- `shots/rootfall-desktop.png`: Rootfall's arrival view (its services are further east).

## Helper gaps (no `src/` or `content/_lib` change made)

- **One shopper per store.** `storeArea` / `T.store` seat one shopper, and the brief asks for two people per interior. Worked around in content: `world/store-regular.ts` adds a `regular` NPC at (3, 7) in each Canopy store, with a plain `T.folk` trigger. If WD-CORE adds a second store folk slot, these can move onto it.
- `withServices` does not clear old `overhead` roof rows that sit above the footprint. Rootfall's store and Reefmouth's two blocks had roofs drawn one row higher than their houses, so those rows were cleared by hand.

## Not touched

Habitats, trainer teams and levels, hall order, species, other regions' files and `src/`.
