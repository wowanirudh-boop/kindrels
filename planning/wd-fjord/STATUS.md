# WD-fjord: mending houses and stores in the Fjord Isles

Owner direction v0.62. Base: `claude/wd-core` at `ef3cb58`. Branch: `claude/wd-fjord`.

## Towns converted (6 of 6)

Every Fjord area that held a `T.healer` or `T.shop`:

| Town | Mending house (top-left of 5×4) | Store | Notes |
| --- | --- | --- | --- |
| Gullwick (hub-arch town) | (3, 4), door (5, 7) | (22, 2), door (24, 5) | Mending house 4 steps up and 4 across from the arch spawn; red roof, door and sign in view on arrival (screenshot). |
| Harrowhaven | (10, 4), door (12, 7), next to the hall | (3, 4), door (5, 7) | Harbour gossip moved (5, 8) → (8, 8) off the store's door step. |
| Pinecrest | (3, 4), door (5, 7) | (10, 4), door (12, 7) | The old counter and a pine in front of the store door are now needle ground. |
| Beaconholm | (22, 4), door (24, 7) | (3, 4), door (5, 7) | |
| Steamholt | (3, 4), door (5, 7) | (28, 4), door (30, 7) | Spa cook moved (30, 9) → (33, 9), clear of the store door. |
| Northsound | (33, 4), door (35, 7) | (12, 16), door (14, 19) | Northsound is kind `venue`, so the services test (rule a) does not cover it; `tests/sim/regions/fjord/entry.test.ts` does. |

Each town reuses an old house block. Old counters, leftover house rows and the brown roof over each new facade row were turned into ground or cleared. The outdoor healers, clerks and their signs are gone.

People inside (`content/regions/fjord/world/scripts.ts`):
- Mending house: the town's old mender (same name and greeting), plus 2 visitors with tips.
- Store: the old clerk (same lines), 1 shopper, plus 1 extra customer (`buyer`) with a tip.
- Tips are things the game actually does. I checked them against the content and engine: hall types and the moves that work against them (the same claims as the existing town lines), and where the skiff, grapple line, lantern, Tide Lung and sand treads are. Item facts come from `content/items/healing.ts`: Remedy Tonic clears a status, Rekindle Spark revives, Whole Tonic restores all HP. The loss fee is capped at 200 marks (`settle.ts`). A line about sleet and Ice types was dropped because I could not find a sleet mechanic in the engine to confirm it.
- Lines that pointed at the outdoor healer now point at the red roof: the Gullwick intro box ("Our mender is in the red-roofed house, just up from this gate") and the greeter's return line. Harrowhaven's mender now says the hall is "next door".

## Checks turned on

- `tests/sim/world/services.test.ts`: `fjord` removed from `SERVICES_NOT_YET`.
- `tests/sim/regions/fjord/entry.test.ts`: the outdoor-healer and outdoor-shop tests now look for a mending house and a store, as in `tidewater-entry.test.ts`. Each mending house must have 2 visitors and each store 2 customers. A new block covers every interior: people on the floor, reachable, short boxes that pass the tone lint, no shared tiles. It also checks that Gullwick's mending door is at most 12 tiles from the arch spawn, its sign is within 2 tiles of the door, and the intro names the red-roofed house.
- `content/regions/fjord/region.ts`: `FJORD_SERVICE_TOWNS` and `FJORD_SERVICE_AREAS` were added; the 12 interiors join `FJORD_AREAS`, so `tests/sim/world/fjord.test.ts` (area list, reachability) and the e2e teleport tour (`tests/e2e/world/fjord.spec.ts`) both cover them.

## Results (run on this branch)

- `npx vitest run tests/sim/world tests/sim/campaign/whiteout.test.ts tests/sim/regions/fjord tests/sim/story/fjord.test.ts`: 25 files passed; 761 tests passed, 6 expected fails (the six regions still on `SERVICES_NOT_YET`).
- `npm run check`: exit 0 (typecheck, lint, layers, purity, namescan, then the full test run: 242 files passed; 3720 tests passed, 7 expected fails, 14 skipped).
- `npm run build:e2e`: built.
- `npx playwright test tests/e2e/world/fjord.spec.ts --trace off`: passed on desktop (1 passed, 2 skipped) (the phone projects skip this spec by design).

## Screenshots (`?test=1`, desktop 1280×720)

- `shots/gullwick-desktop.png`: Gullwick as the arch leaves the player. The red-roofed mending house, its door and its sign are on screen. The greeter stands on open ground. No one is in a wall or on water.
- `shots/gullwick-mending-house-desktop.png`: the healer is behind the desk gap. The two visitors are on the floor, the notice sign is by the west wall, and the door is at the bottom.
- `shots/gullwick-store-desktop.png`: the clerk is at the counter gap. The shopper (east) and the extra customer (west) are on the floor.

## Not done / notes for the integrator

- **Helper gap:** `T.store` and `storeArea` allow only one customer. The brief asks for two people per interior, so the Fjord stores add one in content (`world/store-buyer.ts`). If WD-CORE gives stores a second customer slot, that file can go.
- Habitats, trainers, hall order, species, other regions and `src/` are untouched.
- Only Gullwick and its two interiors were screenshotted. The other towns are covered by the sim tests (door reachable, people reachable) and by the e2e render tour, not by eye.
