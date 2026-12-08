# WD-CORE status

Track WD-CORE carries out owner direction v0.62 (`design/GDD.md` section 4, "towns and early balance"; the whiteout ruling is in section 19). Branch `claude/wd-core`, based on main `eaf449b`. Decisions are in `planning/decisions/wd-core.md`. Region tracks should follow `HOWTO.md`.

## What changed

1. **Mending houses and stores.** Each is a real building: a 5 × 4 footprint with a door, the mending house under a red roof and the store under a blue one, each with a striped awning band and a sign. Behind each door is a small interior.
   - The mending house holds the healer at a desk in front of a healing spring, plus two people with tips.
   - The store holds the clerk at a market counter and one shopper.
   - Template: `content/_lib/services.ts` (`withServices`, `mendingHouseArea`, `storeArea`) and `content/_lib/townsfolk.ts` (`T.mendingHouse`, `T.store`).
   - I built a separate store building rather than a shop counter inside the mending house. It came out of the same template, so the extra cost was small.
2. **Respawn.** Healing in a mending house, or simply entering one, makes it the respawn point. A beaten player wakes inside the last mending house reached, in front of the healer. The healer then says: "There you are. Your team is rested. / You can always wake up safe here."
   - Every heal ends with "If a battle ever goes badly, / you will wake up here, rested."
   - A respawn saved as a town (the arrival town, or an older save) wakes the player inside that town's mending house.
   - Stiltmoor's outdoor healer, a slice leftover, is gone.
3. **Gentle whiteout.** A lost trainer battle now costs the prize at stake, capped at 10% of the wallet and at 200 marks. Before, it cost the whole prize; a hall master at k = 0 took 1200, which is more than the 1000-mark start. Wild losses stay free.
   - This switches on track curve1's prepared lever (`LOSS_FEE_CAP`). `settle.ts` is curve1's version verbatim apart from that one line, so merging both branches conflicts on that line only.
   - No trainer team or level was touched.
4. **Validators** (Vitest):
   - `tests/sim/world/services.test.ts`, rule (a): every town has an enterable mending house and store, with the healer and clerk inside, reachable and working.
   - Same file, rule (c): the town the hub arch opens into has no hall.
   - `tests/sim/world/early-counters.test.ts`, rule (b): early counters, with the report in `COUNTERS.md`.
   - Unconverted regions run under `it.fails`, not skip.
5. **Tidewater converted.** All six towns are done: Cradlewater, Stiltmoor, Lantern Market, Saltreach, Upriver Mill and Delta Crown, which adds 12 interiors. Townsfolk lines that pointed at the outdoor healer now point at the red roof.

## Rule status by region

| Region | (a) services | (b) early counters | (c) no hall in first town |
|---|---|---|---|
| Tidewater | **pass** | pass | pass |
| Terrace | expected fail (not converted) | N/A (the first hall has no type in data) | pass |
| Starwell | expected fail | pass | pass |
| Fjord | expected fail | pass | pass |
| Canopy | expected fail | pass | pass |
| Sky Shelf | expected fail | pass | pass |
| Iron Capital | expected fail | pass | pass |
| First Wilds | expected fail | pass | pass |

## (b) Early counters: best catchable counter per starter (k = 0)

| Region | First hall type | Brimbub (fire) | Dripseed (grass) | Puffwick (water) |
|---|---|---|---|---|
| Tidewater Delta | Water (Stiltmoor Hall) | Boughkin (SE) | Crysflit (SE) | Boughkin (SE) |
| Terrace Highlands | none in data (Stepvale Hall) | N/A | N/A | N/A |
| Starwell Desert | Rock (Canyonmouth Hall) | Gillsprig (SE) | Gritfluff (SE) | Gritfluff (SE) |
| Fjord Isles | Water (Harrowhaven Hall) | Cablefry (SE) | Cablefry (SE) | Cablefry (SE) |
| Canopy Ruins | Bug (Rootfall Hall) | Onyxcoil (SE) | Onyxcoil (SE) | Onyxcoil (SE) |
| Sky Shelf | Astra (Starstone Hall) | Jagscale (SE) | Jagscale (SE) | Jagscale (SE) |
| Iron Capital | Metal (Foundry Hall) | Rubbun (SE) | Rubbun (SE) | Rubbun (SE) |
| First Wilds | Fire (Emberroot Hall) | Rubbun (SE) | Rubbun (SE) | Rubbun (SE) |

No region is MISSING a counter. `COUNTERS.md` has the full tables: moves, habitats, levels and every counter. Read them with these limits in mind:

- **The reach rule is generous.** "Reachable before the first hall" means walking from the arrival town with no travel items. In Tidewater that includes Headwater Pass and Upriver Mill. In Iron Capital it is 16 areas. A player who goes straight to the hall sees fewer habitats. For example, Dripseed's listed best counter (Crysflit) lives at level 21 in Headwater Pass, though Dripseed's own Grass attack already hits Water super-effectively. Brimbub's and Puffwick's counter, Boughkin, is on Glasswater Flats, the first route, so Tidewater's fire start is covered where it matters. A stricter rule ("habitats on the direct path to the hall") would need a path definition. That is WD-COUNTERS' call.
- **Terrace.** The first hall (Stepvale) has no `identity` in data, but its intro says it "tests stamina against Grass and Normal types". Against those two types every starter does have an SE counter (Folihop / Dashember / Folihop for Grass, Dukehop for Normal). Either the hall's data or the intro should change. That belongs to the Terrace track or the owner.
- The first hall is taken as the lowest-storyPos hall. This matches the town each region's intro points to in all eight regions; the pointer is weak in Fjord, Starwell and First Wilds.

## Screenshots (Playwright, `?test=1&scene=slice&quiet=1`)

| | Desktop 1280 × 720 | Phone (Pixel 7 portrait) |
|---|---|---|
| Cradlewater, before | ![](shots/before-cradlewater-desktop.png) | ![](shots/before-cradlewater-phone.png) |
| Cradlewater, after | ![](shots/after-cradlewater-desktop.png) | ![](shots/after-cradlewater-phone.png) |
| Stiltmoor, before | ![](shots/before-stiltmoor-desktop.png) | ![](shots/before-stiltmoor-phone.png) |
| Stiltmoor, after | ![](shots/after-stiltmoor-desktop.png) | ![](shots/after-stiltmoor-phone.png) |
| Mending house interior | ![](shots/after-cradlewater-mending-house-desktop.png) | ![](shots/after-cradlewater-mending-house-phone.png) |
| Store interior | ![](shots/after-cradlewater-store-desktop.png) | ![](shots/after-cradlewater-store-phone.png) |

Before, the Cradlewater healer stood outdoors beside a plain house and the shop was an open market counter. After, there is a red-roofed mending house and a blue-roofed store, each with a door.

## Checks

Final run, on the DONE commit:

- `npm run check`: passes. Typecheck, lint, layers, purity and namescan are clean. 242 test files; 3694 tests passed, 8 expected fail (7 are the unconverted regions under rule a), 14 skipped (pre-existing).
- `npm run build:e2e`: builds.
- Playwright (`tests/e2e/world`, `slice`, `campaign`, `story`, `--trace off`, three viewports): 75 passed, 0 failed. 90 were skipped by the specs' own per-viewport `test.skip`, not by this track.

- `npm run check`
- `npm run build:e2e`
- Playwright `tests/e2e/world`, `tests/e2e/slice`, `tests/e2e/campaign` and `tests/e2e/story`, with `--trace off`, at all three viewports.
- New browser test (`tests/e2e/world/tidewater.spec.ts`): in the real game, walk into Cradlewater's mending house, talk to the healer (the lines include "wake up here"), check that the respawn is the house, and walk back out. It passes at all three viewports.

## For the integrator

- **Conflict with curve1:** `src/engine/economy/settle.ts`, the line `LOSS_FEE_CAP` (curve1 `null`, here `200`). Keep `200`.
- **Tests changed to the v0.62 rules:**
  - `tests/sim/economy/owner.test.ts`: the M6 loss rule is amended.
  - `tests/sim/slice/loop.test.ts`.
  - `tests/sim/campaign/whiteout.test.ts`.
  - `tests/sim/world/tidewater-entry.test.ts`.
- **Region tracks:** each removes its region from `SERVICES_NOT_YET` in `tests/sim/world/services.test.ts` when it converts.
