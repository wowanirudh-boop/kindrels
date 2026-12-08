# WD-starwell: mending houses and stores in the Starwell Desert

Owner direction v0.62 (2026-12-08): every town has an enterable mending house (red roof, healer at
a counter, the respawn point) and store (blue roof, clerk at a counter). Base: `claude/wd-core` at
ef3cb58. Followed `planning/wd-core/HOWTO.md`.

## Towns converted (6 of 6)

Every Starwell area that held a `T.healer` or `T.shop`:

| Town | Mending house (top-left of 5 × 4) | Store | Old outdoor healer / clerk |
| --- | --- | --- | --- |
| Wayspring (hub arch town) | (5, 7), door (7, 10), sign (8, 11) | (3, 17) | removed, old rest-house block kept as a plain house |
| Oasis Rest | (3, 21) | (28, 18) | removed, old blocks reused |
| Canyonmouth | (30, 18) | (18, 18) | removed, old blocks reused |
| Grassreach | (30, 19) | (16, 19) | removed, old blocks reused |
| Fogwharf | (4, 5) | (12, 17) | removed, old blocks reused |
| Starwell | (6, 20) | (14, 20) | removed, old blocks reused |

- 12 interiors: `content/regions/starwell/world/<town>-mending-house.area.ts` and `<town>-store.area.ts`.
- Each interior has **two folk** with tips: mending house = Visitor + Resident (helper slots); store =
  Shopper (helper slot) + a **store regular** added in content (`world/store-regular.ts`), because
  `T.store` seats only one shopper. See "Helper gaps" below.
- Tips are town-specific and practical: where the next red roof is, what the next hall trains and what
  beats it, which item to get first (treads, grapple line, glow lantern, skiff), when to carry salves,
  how to catch (wear the Kindrel down first).
- Lines that pointed at an outdoor healer now point at the red roof: the gate warden's intro box
  ("The mending house is the red roof, right here, north of the road"), the warden's repeat line, and
  two route travellers (Steppe Road, Fog Coast). `NOTES.md` updated.

## The first town (Wayspring)

The arch opens at (1, 13). The mending house door is at (7, 10): 6 steps along the road and 2 up,
with its sign beside the door and the town sign on the way. On arrival it is **on screen** at
1280 × 720 (see `shots/wayspring-desktop.png`). I first reused the old rest-house block at (3, 3).
It was off screen on arrival, so I moved the house. A new test in `starwell-entry.test.ts` checks
the distance (≤ 12 steps), that the step is reachable from the spawn, and that the sign is beside
the door.

## Checks turned on

- `tests/sim/world/services.test.ts`: `starwell` removed from `SERVICES_NOT_YET` (rules a and c pass).
- `tests/sim/world/starwell-entry.test.ts`: Wayspring and every town now expect no outdoor healer or
  shop, one healer in the mending house that sets the respawn **to the house**, one clerk in the store,
  and two folk standing in each interior. The intro test now expects "mending house is the red roof".
- `tests/sim/world/towns.test.ts` (shared with Iron Capital and First Wilds): the healer and shop checks
  look in the town **or** its mending house and store, and check the respawn and counter where each one
  stands. This keeps unconverted regions passing and needs no per-region list. Recorded in
  `planning/DECISIONS.md`.
- `content/regions/starwell/region.ts`: the 12 interiors are added to `STARWELL_AREAS`, the list that
  `tests/sim/world/starwell.test.ts` (compile, links, reachability) and `tests/e2e/world/starwell.spec.ts`
  (browser teleport tour) use. There is also a new `STARWELL_SERVICES` export.

Not changed: habitats, trainer teams or levels, hall order, species, other regions' content, `src/`.

## Test results (run in this session)

| Command | Result |
| --- | --- |
| `npx vitest run tests/sim/world tests/sim/campaign/whiteout.test.ts` | 19 files passed; 628 passed, 6 expected-fail (the other regions' `it.fails` in services.test) |
| `npm run check` | exit 0: typecheck, lint (1 info in a tools script, not mine), layers, purity, namescan; 242 files passed, 3708 tests passed, 7 expected-fail, 14 skipped (skips already in the suite) |
| `npm run build:e2e` | built |
| `npx playwright test tests/e2e/world/starwell.spec.ts tests/e2e/world/starwell-entry.spec.ts --trace off` | 2 passed (desktop), 4 skipped (phone projects skip by design). The 36-area tour ran in about 33 s against its unchanged 120 s limit. |

No timeouts loosened, no tests skipped.

## Screenshots (`?scene=slice&test=1&quiet=1`, desktop 1280 × 720)

All in `planning/wd-starwell/shots/`. I looked at each one: no one stands in a wall or on water, every
door has an open step, and every sign stands beside its door.

- `wayspring-desktop.png`: arrival at the arch. The red-roofed mending house with its door and sign
  is in view above the road, and the blue store roof shows at the bottom.
- `wayspring-mending-house-desktop.png`: healer at the counter gap, two visitors on the floor,
  the door at the bottom, the player just inside.
- `wayspring-store-desktop.png`, `oasis-rest-store-desktop.png`: clerk at the counter, shopper and
  regular on the floor, clear of the door-to-counter path.
- `oasis-rest-desktop.png`, `oasis-rest-store-outside-desktop.png`, `canyonmouth-desktop.png`,
  `grassreach-desktop.png`, `fogwharf-desktop.png`, `fogwharf-store-outside-desktop.png`,
  `starwell-desktop.png`, `wayspring-store-outside-desktop.png`: each town's buildings from the
  front step (opened with `&x=…&y=…`).

## Helper gaps and observations (not fixed here: outside this track's files)

1. **`T.store` seats one folk** (`SERVICE_NPCS.storeFolk` has one id), so the brief's "two folk
   per interior" cannot be met with the helper alone. I worked around it in content
   (`store-regular`). If WD-CORE adds a second store slot, replace `withStoreRegular` and the
   `T.folk(storeId(…), STORE_REGULAR, …)` lines with the helper's slot.
2. **The plain adobe roof is close to the mending-house red.** Starwell's plain houses use the
   legend's `roof` (0x8a5a3c, a terracotta that the renderer draws orange-red). In
   `wayspring-desktop.png` and `oasis-rest-desktop.png` a plain house sits near the mending house.
   The mending house reads clearly because of its white facade and red-and-white trim. Still, "look
   for the red roof" is weaker in Starwell than in Tidewater. This is an art or region-legend
   decision, so I have not changed it.
