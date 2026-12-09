# TOWNLIFE-starwell: audit of the Starwell Desert (base `main` 9e8795e)

Owner direction 2026-12-09 lists six problems. This is what holds in Starwell, with file evidence.
Verdicts: **Real**, **Partly real**, **Not real**, or **Not mine** (another track's problem).

## 1. Most towns have the same layout: **Real**

All six town maps (`content/regions/starwell/world/<town>.area.ts`) use one template:

- A 3- or 4-row road runs straight across the middle of the map, edge to edge.
  - Wayspring: rows 12–14. Oasis Rest: rows 12–14 plus a 4-wide north–south road. Canyonmouth: rows 12–14.
  - Grassreach: rows 13–16. Fogwharf: rows 13–16 (boardwalk). Starwell: rows 15–17 plus a 4-wide north–south road.
- Above the road, the hall facade (`W`, 8 × 5) stands at the top centre in Oasis Rest, Canyonmouth, Grassreach and Fogwharf. Starwell has two facades on the same row instead.
- The facade is flanked by 5–6-wide house blocks (`H`). Below the road, two or three 5 × 4 blocks stand in a row: the two service buildings plus one more house.
- A loose `kk.kk` or `kkkkkk` counter strip sits beside a house.
- Fill: every free tile is one ground tile (`.`, `G`, `b` or `n`), so each town reads as a flat sheet with boxes on it.

Only Fogwharf's south strip of water and Grassreach's row of sun pillars break the pattern, and both sit at the map edge. Measured: in five of the six towns, the hall door is within 3 columns of the map's centre column, and the main road covers the same rows to ±1.

Against other regions: I could not inspect the seven sibling tracks' rework (they run in parallel). The new Starwell layouts avoid the generic "cross road plus boxes" shape on purpose.

## 2. Towns, and travel between them, are boring, with no story on the way: **Partly real**

- **Towns.** Townsfolk are many: 6+ per town, 38% of them react to story flags (`planning/npc-starwell/STATUS.md`). The arrival scenes give each town one line of its problem (`story/spine.ts`: Canyonmouth's falling rocks, Grassreach's slow sun-clocks, Fogwharf's "it all goes by air"). Few of these lines lead anywhere you can act on (see 5).
- **Routes.** 8 routes. Only two hold a story beat, both main-story hooks:
  - `salt-lake-shore`: the caravan camp (`starwell-hook-caravan-camp`).
  - `ember-fields`: the prospector camp (`starwell-hook-prospector-camp`).

  The other six have trainers, wild grass and one "traveller with tips" each (`world/scripts.ts` lines ~1017–1115): Glass Dunes, Slot Canyon, Steppe Road, Gallery Forest, Fog Coast and Observatory Range. Their tips are directions ("Starwell is at the top of the range, north"), not events. No route has an NPC event, a roadblock, a side area with a reason, or a scene that happens to the player.

## 3. (BATTLE-INTRO's): **Not mine**

## 4. Building layouts are identical, inside and out: **Real**

- **Service interiors.** All 12 (`<town>-mending-house.area.ts`, `<town>-store.area.ts`) are one-line calls to the shared `mendingHouseArea` / `storeArea` (`content/_lib/services.ts`). Every mending house is the same 13 × 10 room with the same spring, mat and folk spots, and every store likewise. Only the town name in the room's title changes.
- **Other buildings.** Every other building in every town is solid `H` (`adobe-house`) with no door. The only other enterable buildings are the six halls. Their interiors differ by floor palette, but all are the same 16 × 14 box with a dais at the top.
- **Exteriors.**
  - Every house in the region is the same tile (`adobe-house`) under the same roof (`R`, `roof`), even in the coast town (stilt houses would fit) and the snow city.
  - The service buildings are the shared 5 × 4 stamp. This is unchanged: it is shared code, and the red and blue roofs are what make them readable.

## 5. No quests, and no town stories that lead to quests: **Real** (one quest in the region)

- `world/scripts.ts` exports `STARWELL_QUESTS = [WELL_READING_QUEST.quest]`: one talk errand (Oasis Rest → salt lake shore). No other town has a quest.
- Each town's problem is stated, but nothing invites the player to act on it:
  - Canyonmouth's rock shedding.
  - Grassreach's slow clocks and its scattered herd.
  - Fogwharf's fog.
  - Wayspring's dropping spring.
  - Starwell's petition.

## 6. Learn from the genre's mainline games: **applies to the fixes**

What the genre's best regions do, in general terms (no names, places or events copied):

- Each town has one silhouette you remember: a harbour on piers, a town on a cliff, a city round a tower.
- Each route has one memorable moment: a blocked path with a reason, a faction scene, a person in trouble.
- Errands grow out of what the town is worried about.

The fixes below follow that, inside this region's own story ("Stone Rush": crater blasting cracks the old wells, Duneward's caravan, Moreno's claim, Quell's observatory, crates for "S.").

## Also checked

- **Story triggers, test starts and walkthroughs.** These tests read the Starwell map positions:
  - `tests/sim/world/starwell*.test.ts`
  - `tests/sim/regions/starwell/*`
  - `tests/sim/world/towns.test.ts`
  - `tests/sim/world/services.test.ts`
  - `tests/e2e/world/starwell*.spec.ts`
  - `tests/e2e/campaign/regions.spec.ts`

  The test start finds its grass and trainer spots from data, so a moved trainer still works if the placement is updated.
- **Trainer placements in towns.** 10, in `trainers/placements.ts`: two each in Oasis Rest, Canyonmouth, Grassreach, Fogwharf and Starwell. They move with the maps.
- **Not available to a region track:**
  - Key items for new fetch quests (`content/items/keepsakes.ts` is shared).
  - A "has this Kindrel in the party" script command (none is registered in `src/`).

  The quests below work with existing items and commands. The rest is listed under "Needs from CORE" in `STATUS.md`.

## Cross-check with the integrator's audit (2026-12-08)

The integrator's reviewer audited all regions on `main` 9e8795e. That audit agrees with this one:

- **Interiors: shared.** Every service room is the shared 13 × 10 room, and every exterior is the 5 × 4 red- or blue-roofed stamp.
- **Quests: very few.** One per region, each the two-step talk shape.
- **Routes: mostly empty.**
- **Town layouts: partly.** The town grids are hand-typed, but the plan repeats: the hall in the top third, a full-width road band. Wayspring is one of the eight gate villages that share a template.

The one difference: the reviewer rates "same layout" as partly real across all regions. Inside Starwell it is real: all six towns use the same road-band template. CORE's layout measure agrees after the rework: no Starwell pair passes its threshold (see `STATUS.md`).
