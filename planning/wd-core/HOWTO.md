# HOW-TO: mending houses and stores in your region's towns

Owner direction v0.62 (`design/GDD.md`): every town has a **mending house** (the healer at a counter, inside a building) and a **store** (the clerk at a counter, inside a building). A beaten player wakes in the last mending house they entered. Tidewater is converted; copy it. The code is in `content/_lib/services.ts` and `content/_lib/townsfolk.ts`.

## For each town (about 15 minutes)

1. **Pick two building spots on the town map.** Each building is 5 tiles wide and 4 tall. The door is the middle of the bottom row and opens south. Rules:
   - The tile below the door must be open ground (no SOLID, no WATER) with nothing standing on it.
   - The footprint must not cover an object, a warp or a gate.
   - Reusing the old house block where the healer or clerk stood works well. Turn any leftover house column, counter row or roof (`overhead`) tile into ground.
   - By default the sign goes right of the door's front step. Pass `sign: { x, y }` to move it.
2. **Stamp them on.** In `<town>.area.ts`, rename the `defineArea({...})` constant to `TOWN` and add:
   ```ts
   import { defineArea, withServices } from '../../../_lib';
   export const AREA = withServices(TOWN, { care: { x: 26, y: 7 }, store: { x: 5, y: 18 } });
   ```
   The helper writes the building, roof and door tiles, adds them to your legend under unused characters, adds the door warps (`mending-door`, `store-door`) and a sign. You do not need to edit the legend or add art; the red roof (mending house) and blue roof (store) come from `content/art/environment/materials.ts`.
3. **Remove the outdoor healer and clerk** from the town's `objects` (and their old signs).
4. **Add the two interiors**, one file each, in the region's `world/` folder:
   ```ts
   // <town>-mending-house.area.ts
   import { defineArea, mendingHouseArea } from '../../../_lib';
   export const AREA = defineArea(mendingHouseArea({ town: 'saltreach', regionId: 'tidewater', name: 'Saltreach' }));
   // <town>-store.area.ts
   import { defineArea, storeArea } from '../../../_lib';
   export const AREA = defineArea(storeArea({ town: 'saltreach', regionId: 'tidewater', name: 'Saltreach' }));
   ```
5. **Move the lines inside** in `world/scripts.ts`. Replace `T.healer(...)` and `T.shop(...)` with:
   ```ts
   ...T.mendingHouse('saltreach', {
     greeting: ['Out of the sun, all of you. Water first.'],
     farewell: ['Rested and cool. The dunes will feel easier now.'],
     folk: [
       { speaker: 'Visitor', lines: [['A tip about this region.']] },
       { speaker: 'Resident', lines: [['Another tip.']] },
     ],
   }),
   ...T.store('saltreach', { lines: [['Salves keep. Orbs keep.']], folk: [{ speaker: 'Shopper', lines: [['A tip.']] }] }),
   ```
   The healer automatically says "If a battle ever goes badly, you will wake up here" and sets the respawn to the house. The NPC ids inside are fixed (`healer`, `visitor`, `resident`, `shop-clerk`, `shopper`), so the sprites show a healer and a shopkeeper. Townsfolk lines that said "the healer stands by the ..." should now point at the red roof.
6. **List the interiors** in your `region.ts` area table (Tidewater uses a `services` key), if your region tests compare the area files with that table.
7. **Turn the checks on.** Remove your region from `SERVICES_NOT_YET` in `tests/sim/world/services.test.ts`. Your region's tests that expected an outdoor healer or shop (for example `tests/sim/world/<region>-entry.test.ts`, `towns.test.ts`) need the same change Tidewater's did; see `tests/sim/world/tidewater-entry.test.ts`, "has a mending house ...".

## Run

```
npx vitest run tests/sim/world tests/sim/campaign/whiteout.test.ts
npm run check
```

`withServices` throws with a plain message ("covers object ...", "the step in front of the door is not open ground") when a spot does not fit. The e2e teleport check (`tests/e2e/world/<region>.spec.ts`) renders every area of your region's area list, so listing the interiors there tests them in the browser too.

## What you do not need to do

- **Respawn.** Entering a mending house, or healing there, sets it as the respawn. A respawn saved as the town itself wakes the player inside the town's mending house (`careHouseOf` in `src/game/campaign/play.ts`).
- **The whiteout line.** After a lost battle, the healer greets the player (`wakeGreeting`).
- **Early counters.** These are checked in `tests/sim/world/early-counters.test.ts` (report: `planning/wd-core/COUNTERS.md`). Every region passes today; habitats belong to WD-COUNTERS.
