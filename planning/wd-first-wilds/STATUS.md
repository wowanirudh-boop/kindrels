# WD-first-wilds: status

Track: mending houses and stores in every First Wilds town (owner direction v0.62, 2026-12-08).
Base: `claude/wd-core` at ef3cb58. Branch: `claude/wd-first-wilds`.

## Towns converted (6 of 6)

Each town had an outdoor healer (`T.healer`) and a shop clerk (`T.shop`). All six now have a red-roofed
mending house (healer at the counter, respawn point) and a blue-roofed store (clerk at the counter),
stamped with `withServices` over the old healer and shop house blocks. Leftover house columns, counters
and roof tiles are ground again. The old healer and shop signs are gone; the helper adds one sign per door.

| Town | Mending house (top-left, door) | Store (top-left, door) |
|---|---|---|
| Wayhearth (hub arch) | (3,5), door (5,8) | (30,2), door (32,5) |
| Emberroot | (13,10), door (15,13) | (37,10), door (39,13) |
| Stonecircle | (38,8), door (40,11) | (30,8), door (32,11) |
| Mirror Lake | (40,13), door (42,16) | (35,18), door (37,21) |
| Reedmouth | (28,11), door (30,14), sign (33,14) | (36,11), door (38,14), sign (41,14) |
| Rootgather | (10,11), door (12,14), sign (15,14) | (29,11), door (31,14), sign (35,14) |

Reedmouth's and Rootgather's signs were moved off the main road, so they do not block a lane.

**Wayhearth (first town past the hub arch):** the mending house door is 7 steps from the arch's
arrival tile. Its red roof, door and sign are all on screen when the player arrives (screenshot below).
The intro box now says: "Tired Kindrels? The red roof by the gate is our mending house. / The healer
inside rests them free, any time." The gate warden's, porter's and other lines that pointed at "the
healer by the big house" now point at the red roof. The porter explains that a lost battle wakes you in
the last mending house you visited.

**Interiors:** 12 new area files (`<town>-mending-house.area.ts`, `<town>-store.area.ts`). Each mending
house has 2 folk (visitor and resident) with region tips: what type to bring to the local hall, where the
travel items are, and that this is the last house before the World Arena. Each store clerk gives the
stock line plus a tip on the specialty orb for that climate. The store has 1 shopper with a tip. Every
box is at most 2 lines. Items named in tips (Remedy Tonic, Ember/Frost/Meadow/Dune/Shore/Canopy/Lull
Orbs, Whole Tonic) are in shop tiers 1–4; the First Wilds shops are tier 4 or higher at k = 7
(`townTierFor`).

Route travellers that named an outdoor healer (Cinderfall Road, Brackwater Estuary, Glacier Steps) now
name the red roof.

## Checks turned on

- `first-wilds` removed from `SERVICES_NOT_YET` in `tests/sim/world/services.test.ts`.
- `tests/sim/world/first-wilds-entry.test.ts`: looks for the healer and clerk inside. New test: the
  Wayhearth mending house door is within 12 steps of the arch spawn, with its sign within 2 tiles of the
  door. The intro must name the mending house and "red roof by the gate".
- `tests/sim/world/towns.test.ts`: for a town with a mending-house door, the healer and clerk checks
  look in the interior, and no healer or shop may be left outdoors. Iron Capital and Starwell
  (unconverted) are checked as before.
- `content/regions/first-wilds/region.ts`: new `FIRST_WILDS_SERVICE_AREAS` (12), included in
  `FIRST_WILDS_ALL_AREAS`, which the e2e teleport check and the region's compile and reach tests use.

## Test results (run on this branch)

- `npx vitest run tests/sim/world tests/sim/campaign/whiteout.test.ts`: 19 files passed, 628 tests
  passed, 6 expected fail. The 6 are the other regions still listed in `SERVICES_NOT_YET`.
- `npm run check` (typecheck, lint, layers, purity, namescan, all unit tests): passed. 242 files,
  3708 passed, 7 expected fail, 14 skipped. This ran before Wayhearth's mending house moved down one row.
  After the move, `tsc`, `biome check` and `tests/sim/world` were re-run and passed.
- `npm run build:e2e`: passed.
- `npx playwright test tests/e2e/world/first-wilds.spec.ts --trace off`: 2 passed (desktop). These
  render all 38 areas, including the 12 interiors, with no page errors, and check that the region
  intro plays once. 4 tests are skipped by design: they are phone projects, and the spec runs on
  desktop only.

## Screenshots (`?test=1&scene=slice&area=…`, 1280×720)

- `shots/wayhearth-desktop.png`: the arrival view. Red roof, door and sign are visible at the top left.
  No one stands in a wall or on water, and the door's front step is clear. The gate warden stands
  beside the step, not on it.
- `shots/wayhearth-mending-house-desktop.png`: the healer is in the counter gap, the two folk stand on
  the floor, and the door is reachable.
- `shots/wayhearth-store-desktop.png`: the clerk is in the counter gap, the shopper stands on the floor.

I did not screenshot the other five towns. Their teleport views open away from the new buildings. The
browser check rendered those towns, and the unit tests check that their NPCs can be reached and none
stands in a wall or on water.

## Notes for the integrator

- **Store folk limit (helper):** `T.store` and `storeArea` support only 1 shopper (`SERVICE_NPCS.storeFolk`),
  so a store cannot have 2 folk as the brief asks. Workaround in content: the clerk says a second tip
  box. A second store NPC needs a change to `content/_lib` (WD-CORE's code). I did not make that change.
- No `src/` engine code, habitats, trainer teams, hall order, species or other regions' files changed.
- The flavoured outdoor shop signs (e.g. "Paid in coin, not in boats") were replaced by the helper's
  standard sign text.
