# WD-iron-capital: status

Owner direction v0.62 (2026-12-08): every town has an enterable **mending house** (red roof, healer
at a counter, the respawn point) and **store** (blue roof, clerk at a counter). Base:
`claude/wd-core` at `ef3cb58`. Followed `planning/wd-core/HOWTO.md`.

## Towns converted (8 of 8)

Every Iron Capital area that held a `T.healer` or `T.shop`:

| Town | Mending house (top-left, door) | Store (top-left, door) | Notes |
| --- | --- | --- | --- |
| `cinder-gate` (hub arch town) | (3, 5), door (5, 8) | (19, 2), door (21, 5) | In view on arrival: door 8 steps from the gate spawn (2, 12), sign beside the door, the town sign by the gate names the red roof. |
| `foundry-ward` | (12, 4), door (14, 7) | (4, 4), door (6, 7) | Both on the old clinic / shop blocks. |
| `canal-ward` | (12, 1), door (14, 4) | (11, 14), door (13, 17) | |
| `old-quarter` | (14, 22), door (16, 25) | (31, 21), door (33, 24) | |
| `grainhold` | (37, 3), door (39, 6) | (30, 15), door (32, 18) | |
| `quarrytown` | (38, 9), door (40, 12) | (11, 21), door (13, 24) | |
| `portwatch` | (37, 3), door (39, 6) | (13, 2), door (15, 5) | |
| `timberfall` | (11, 4), door (13, 7) | (24, 19), door (26, 22) | |

For each town: outdoor healer, clerk and their old signs removed; leftover brick columns and
counter rows of the old blocks turned into ground; two interior files
(`<town>-mending-house.area.ts`, `<town>-store.area.ts`); interiors listed in
`IRON_CAPITAL_AREAS` (`region.ts`), which is also the e2e area list.

**People inside.** Each mending house: the healer (heals, sets the respawn to the house, says
"you will wake up here") and two folk with tips. Each store: the clerk (the town's old lines) and
two folk with tips. Tips are checked against the data: type matchups against
`content/types/chart.ts`, orbs and charms against `content/items` and the shop tiers in
`content/economy/shops.ts` (every item named is stocked at tier 3, the lowest an Iron Capital shop
can have at k ≥ 5), "1 or 5 at a time" against `src/game/campaign/shop.ts`, the respawn rule
against the HOWTO.

**Lines pointing at the healer.** Greeter Wren (both story branches), the porter, the region
intro's third greeter box ("the red roof just north"), the Cinder Gate town sign, and the healers'
own greetings ("clinic" became "mending house" in all eight).

## Helper gap (worked around in content)

`T.store` takes one tip giver and the shared store interior has one shopper; the brief asks for
two folk per interior. Each Iron Capital store adds a second person ("Regular", id `regular`, at
(3, 7)) through `content/regions/iron-capital/world/services.ts` (`withStoreRegular`) and a
`T.folk` trigger. `content/_lib` and `src/` are unchanged. If WD-CORE adds a second store slot,
these can move into `T.store`.

## Tests changed

- `tests/sim/world/services.test.ts`: `iron-capital` removed from `SERVICES_NOT_YET`.
- `tests/sim/world/iron-capital-entry.test.ts`: Cinder Gate must have the mending house near the
  gate (front step within 12 steps of the spawn, sign within 2 tiles of the door, town sign and
  greeter naming the red roof). Every town: no healer or clerk outdoors, one healer inside who
  heals and sets the respawn to the house, one clerk who opens the town's shop, two tip givers in
  each interior, tone lint and at most 2 lines per box; the interiors' people stand on open ground
  that can be walked up to.
- `tests/sim/world/towns.test.ts`: follows a town's service doors when it has them (also used by
  Starwell and the First Wilds, which are unchanged until they convert). This file is shared, so
  other region tracks may touch the same lines.

## Results (final commit)

| Check | Result |
| --- | --- |
| `npx vitest run tests/sim/world tests/sim/campaign/whiteout.test.ts` | 19 files, 627 passed, 6 expected fail (the six other regions still in `SERVICES_NOT_YET`) |
| `npm run check` | exit 0: typecheck, lint, layers, purity, namescan; 242 files, 3711 passed, 7 expected fail, 14 skipped |
| `npm run build:e2e` | built |
| `npx playwright test tests/e2e/world/iron-capital.spec.ts --trace off` | desktop passed (43 areas in 32 s, under the existing 240 s limit); phone projects skip by design |
| `npx playwright test tests/e2e/campaign/regions.spec.ts --project desktop -g iron` | 2 passed |

No timeout was changed and no test was skipped.

## Screenshots (`?test=1&scene=slice&quiet=1`, desktop 1280 × 720)

- `shots/cinder-gate-desktop.png`: the arrival view. The red-roofed mending house, its door and
  sign are on screen next to the gate; the greeter stands beside the front step, not on it.
  The first try put the house at the old clinic block (rows 2–5); that screenshot showed it just
  off screen, so it was moved down three rows.
- `shots/cinder-gate-mending-house-desktop.png`: healer in the counter gap, two folk on the floor,
  door clear.
- `shots/cinder-gate-store-desktop.png`: clerk in the counter gap, shopper and regular on the
  floor.
- `shots/towns-1..4-desktop.png`: each other town, standing at each door (canal ward, foundry
  ward, grainhold, old quarter, portwatch, quarrytown, timberfall; mending house and store). The
  first look showed a one-tile brick sliver beside Portwatch's mending house (spot off by one
  column); fixed, and the grid shows the fixed version.

Looked at: no one stands in a wall or on water, every door has open ground in front, every sign is
visible beside its door.

## Not changed

Habitats, trainer teams and levels, hall order, species, other regions' content, `src/`.
`content/regions/iron-capital/shots/NOTES.md` (R7's area table) still says twenty-six areas; it
predates this track and was left alone.
