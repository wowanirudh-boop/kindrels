# TOWNLIFE-tidewater: audit of the Tidewater Delta (2026-12-08)

Base: `main` at `9e8795e`. Scope: the gate village and five towns, their service interiors, the
eight routes, and the region's quests. Evidence is quoted by file and line range. Problem 3 (battle
intro) belongs to track BATTLE-INTRO and is not audited here.

Baseline before any change: `npx vitest run` gave 297 test files passed, 4429 tests passed,
1 expected failure, 14 skipped.

## Problem 1: most towns have the same layout. **Real.**

All six town maps use one arrangement: a mud-path or boardwalk street, three or four rows tall,
crossing the full map from west to east. The hall (or the arena) is a block centred on the
street's north side. The remaining stilt-house rectangles (`H`) are spread above and below the
street, and the map is framed by a one-tile wall.

| Town | Street rows (full width) | Hall or arena block | File |
|---|---|---|---|
| Cradlewater | 10–12 (`=`) | none (gate village) | `world/cradlewater.area.ts` ground |
| Stiltmoor | 14–16 (`=`) | rows 1–5, x 18–27 | `world/stiltmoor.area.ts` ground |
| Lantern Market | 12–15 (`=`) | rows 2–8, x 32–41 | `world/lantern-market.area.ts` ground |
| Saltreach | 14–17 (`_`) | rows 2–5, x 12–20 | `world/saltreach.area.ts` ground |
| Upriver Mill | 12–14 (`_`) | rows 2–5, x 28–36 | `world/upriver-mill.area.ts` ground |
| Delta Crown | 14–15 (`=`) | rows 2–6, x 19–28 | `world/delta-crown.area.ts` ground |

The rendered overviews in `content/regions/tidewater/shots/*-map.png` show the same horizontal
band in every town. A player who walks east keeps reading one map shape with a different
ground colour (mud for Saltreach and Upriver Mill, planks for the coast towns).

One constraint is fixed: Cradlewater's straight boardwalk on row 11 is required by
`tests/sim/world/tidewater-entry.test.ts` ("keeps the walk from the gate to Stiltmoor clear"). It
is also the region's front door, so that row stays. Everything around it can change.

## Problem 2: towns and travel are boring; no story on the way. **Real, partly.**

- The story spine (`story/spine.ts`) plays only in towns and dungeons: arrival (Cradlewater),
  guild (Lantern Market), cellars, catacombs, sluice, arena. Three arrivals are bound to town hooks
  (`story/hooks.ts`). **No beat fires on a route** except the sluice (Eveningtide Flats). Glasswater
  Flats, the floodplain, the mangrove, the fog maze, the pass, Cinderfen and the dunes hold nothing
  that happens.
- Each route has exactly one traveller (`world/scripts.ts` lines 742–779), and every one of
  them gives directions only ("East on foot: Ricegrass Floodplain…").
- Route trainers (`trainers/routes.ts`) have flavour lines, but almost none mention what is going
  on in the delta: the jammed gates, the floods, the Order or the Ministry surveyor. The exceptions
  are the Order trainers in `trainers/factions.ts` (the mangrove scout, the weir pair) and Ilka at
  Lantern Market.
- Things that work: the gate-reeds side quest sends the player from Stiltmoor to the Glasswater
  reed cutter, and Rootwater Mangrove has the Order scout. These are the only route beats.

## Problem 4: building layouts are identical, inside and out. **Real.**

- **Interiors.** All twelve service interiors are the shared 13 × 10 template:
  `mendingHouseArea(...)` and `storeArea(...)` from `content/_lib/services.ts` (`CARE_GROUND`,
  `STORE_GROUND`). Same counter, same mat, same fountain, same two visitors, same notice sign, in
  every town (`world/*-mending-house.area.ts`, `world/*-store.area.ts`: 4–6 lines each).
- **Exteriors.** `withServices` stamps the same 5 × 4 wall with a red or blue roof in every
  town. Every other building is a plain `H` stilt-house rectangle. None of them can be entered,
  and none of them has a roof row except in Cradlewater.
- **Halls.** The six hall interiors share one 16 × 14 plan with a different accent tile; this is
  documented ("the same room plan, a different feature and accent tile per hall", `legend.ts`).
  Halls are the hall track's, so this audit only notes them.
- There are no homes, guild rooms or landmark rooms to enter except the tidal lighthouse.

## Problem 5: no quests and no town stories that lead to quests. **Real.**

- One live side quest in the region: `GATE_REEDS_QUEST` (Stiltmoor gatekeeper → Glasswater reed
  cutter → back), `world/scripts.ts` lines 786–813. `TIDEWATER_QUESTS = [GATE_REEDS_QUEST.quest]`.
- A second quest, `FLOAT_QUEST` in `world/quests.ts`, is **dead code**. It is exported but never
  imported: no `float-fisher` NPC is placed, its pickup is not on Glasswater Flats, and it is not
  in `TIDEWATER_QUESTS`. Only its keepsake item (`lucky-float`, `content/items/keepsakes.ts`)
  ships.
- Lantern Market, Saltreach, Upriver Mill, Delta Crown and Cradlewater have no quest. Their
  townsfolk mention local problems: pans washed away in Saltreach, the mill race backing up, the
  Ministry surveyor measuring the channel at Delta Crown. None of these problems leads anywhere.
- The test `tests/sim/world/tidewater-npcs.test.ts` ("runs one side quest") pins the count at 1.
  It will be updated to require a quest in every town.

## Problem 6: learn from the genre's mainline games. Applied as principles, nothing copied.

The principles used here are generic and are not taken from any one game:

- Each town has one silhouette you remember: a ring, a spine, a river split, a walled square, a
  grand avenue.
- A landmark is visible from the town's entrance.
- A route has a reason to stop: someone in trouble, a rival, a side pocket you can see but not yet
  reach, or trainers who talk about what is happening nearby.
- Small errands start from a local problem and are finished by visiting the next route or town.
- Service buildings keep the counter where a player expects it, so they stay readable, and the
  rest of each room changes.

No names, characters, maps or events from any franchise are used.

## Smaller findings

- **Name clashes with the story cast.** In Cradlewater, "Auntie Brae" (salve gift) shares a
  surname with Steward Ysolde Brae, the Order's leader in the story bible, and "Captain Ysolde"
  shares her first name. A player may take either one for the Steward. Both will be renamed. The
  NPC ids stay, so the e2e test that reads the gift text still works.
- **Route pickups are near their cap.** `tidewater-npcs.test.ts` allows 1–3 items per route.
  Rootwater Mangrove and Cinderfen already hold 3, so a quest item cannot go on either.
- **Conditional NPCs.** The engine has no `when` on NPC objects (`src/contracts/area.ts`, the
  `npc` object kind). A person cannot appear or leave after a story step, and there is no
  roadblock that a story beat removes. Route beats are therefore built as one-time walk-in
  vignettes (story-world triggers) and NPC and trainer lines. The engine change is logged in
  STATUS.md under "Needs from CORE".
- **No new quest items.** Keepsake items are defined in `content/items/` (CORE). Quests here use
  the existing `lucky-float`, talk finds, the delivery of an existing consumable, trainer battles
  and wild-battle catches.

## Tests that pin Tidewater tiles (to keep or update)

| Test | What it pins |
|---|---|
| `tests/e2e/world/tidewater.spec.ts` | Cradlewater spawn (1, 11); start (5, 8) below the mending door; inside the house: healer talk tile (6, 5) and door (6, 9) |
| `tests/e2e/world/fast-travel.spec.ts` | lands at Cradlewater (5, 7), with the mending door straight north; Stiltmoor (2, 15) |
| `tests/e2e/world/npc-core.spec.ts` | Cradlewater (16, 10) below the salve-gift NPC at (16, 9) |
| `tests/e2e/slice/combos.spec.ts`, `fix3b.spec.ts` | Cradlewater (5, 7) |
| `tests/e2e/campaign/econ.spec.ts` | `cradlewater-mending-house` (11, 7), beside the coach at (10, 7) |
| `tests/e2e/world/skiff-board.spec.ts`, `slice/saveQuit.spec.ts` | Stiltmoor (16, 16) on planks, open water directly south |
| `tests/e2e/world/characters.spec.ts` | Stiltmoor boatwright at (8, 18), player at (7, 18) |
| `tests/sim/world/tidewater-entry.test.ts` | Cradlewater row 11 clear from the spawn to the east edge; the only doors lead to its own services |
| `tests/sim/world/tidewater-npcs.test.ts` | 1 pickup per town, 1–3 per route, 2–4 wanderers per town, unique speaker names, quest count |
| `trainers/routes.ts` (region sim) | town trainer tiles: Stiltmoor Ada, Mill Bertil, Market Tobiah and Ilka, Saltreach Petronel, Crown Rosamund and Corin |
