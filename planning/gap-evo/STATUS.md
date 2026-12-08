# Track EVO (gap-evo): status

GDD §12 v0.21, v0.25, v0.51. Branch `claude/gap-evo`. Minor decisions are in
`planning/DECISIONS.md` (rows tagged EVO).

## Done

### 1. Conditional evolutions trigger where the player stands

- `src/engine/world/encounters/place.ts`: `evoPlaceAt` gives the habitat zone, climate (climate
  zone, else the area's), underground flag (underground area or underground habitat) and weather
  (the tile's weather zone, day and period) of a tile. Interiors have no climate and no weather.
- `WorldSystems.evoPlace()` reads the player's tile; `SliceGame.setPlace()` takes it, and
  `SliceGame.evoContext()` and the shell screens' model (`ShellState.place`, filled by
  `sliceShellModel` and the evolution moment) merge it with the bag. After-battle offers, the
  Kindrel screen's checklist and the evolution screen all see the same place.
- The in-game day never advanced (`gameDay` stayed 0 and the clock is fixed at noon), so every
  weather zone kept one weather per save. A rest at a mending house (`slice.heal`) now moves the
  day on (`SliceGame.restOvernight`); the weather rerolls per zone per day.
- Starfall existed only on one Sky Shelf summit. Observatory Range (Starwell) gets a summit
  climate zone rolling starfall 20%; this closes Starwell's two named gaps (hauntumbra,
  trancillow; `tests/sim/regions/starwell/wild.test.ts` now expects none) and the starfall
  edges of aerofuzz and hauntmite.
- A toast names a party Kindrel that can newly evolve where the player stands.

Numbers: 40 habitat edges and 27 weather edges, all 67 satisfiable in a region where the family
lives (wild tables or home region) within 60 rest-days. The four versatile families (axomere,
hexember, impkin, twillow) have 6 branches each; every branch is reachable (climate, underground,
weather, or expertise ≤ the 100-point cap: axowraith ghost 30, typhillow air 30).

### 2. Stone/catalyst evolutions

The 13 catalyst items already existed (`content/items/catalysts.ts`) and are dig finds in every
region's excavation table. Nine natural edges became catalyst edges, condition only (EP, stats,
learnsets and anatomy unchanged), each catalyst matching the type the evolved form gains:

| Edge | Catalyst | Type gained | Guaranteed find |
| --- | --- | --- | --- |
| duneloop → starcoil | Starfall Shard | astra | Starwell, Ember Fields (45, 1) |
| forgestrut → forgewyrm | Wyrmhide Flake | dragon | Iron Capital, Depot Row (42, 5) |
| nutgrub → seedroller | Verdant Seed | grass | Canopy, Aqueduct Run (57, 2) |
| puffwick → beaconbill | Halo Prism | light | Fjord, Basalt Flats (2, 3) |
| dripseed → stiltsprout | Brine Pearl | water | Tidewater, Cinderfen (47, 1) |
| echolet → choirwing | Echo Shell | psychic (song) | First Wilds, Brackwater Estuary (9, 24) |
| thornash → kilnthorn | Kindling Core | terra (kiln) | Starwell, Fog Coast (49, 3) |
| rimestilt → rimeheron | Rime Crystal | air (rime heron) | Terrace, Barley Terraces (2, 9) |
| raggard → pennantom | Gloam Feather | air (feather) | Terrace, Broken Aqueduct (2, 28) |

The edges are also recorded in `tools/family-data/overrides.ts`, so a generator rerun keeps them.
Every pickup is reachable (the region reach validators pass).

### 3. Evolved forms in the wild, rarer

`src/engine/world/encounters/evolved.ts` (`withEvolvedSlots`) derives a rare layer from the
authored first-stage tables; `regionPacks()` applies it, so the game's encounters use it.
Rules: stage 2 `rare`, 8% of its parent's weight, levels from the middle of the parent's range
upward, only for parents starting after the region's first hall; stage 3 `very-rare`, weight 1,
at most one per habitat, only in habitats starting at 400‰; all evolved slots ≤ 10% of the
habitat's authored weight; in the region's catalog, in a climate the form's brief names, not
legendary, no type above the 20% slot share. Branches prefer the one whose own condition fits
the habitat (hexfrost in the cold, and so on).

| Region | Stage-2 slots | Stage-3 slots |
| --- | --- | --- |
| Tidewater | 21 | 3 |
| Terrace | 20 | 3 |
| Starwell | 26 | 5 |
| Fjord | 32 | 6 |
| Canopy | 25 | 3 |
| Sky Shelf | 18 | 4 |
| Iron Capital | 12 | 0 |
| First Wilds | 37 | 6 |

(v2 numbers: underground habitats now take only forms whose brief lives underground, and the
layer uses track CATALOG's regional catalogs.)

Distinct forms now catchable wild: 108 of 345 stage-2 forms and 20 of 137 stage-3 forms, 128 in
all (before: 0 of 482). Evolved forms are under 10% of rolled encounters.

### 4. Exploration EP

`src/game/slice/exploreEp.ts` feeds the world's `step`, `discover` and `enterRegion` events into
the engine's `stepEp` / `discoveryEp`, with the engine's `EXPLORATION_EP` amounts (1 EP per 300
steps, ≤ 10 per area per region visit; new area 4, hidden habitat 12, first dig 2), to every
party Kindrel, once the player has a partner. Each gain shows as a toast ("Your team gained 4 EP
from a discovery.").

### Tests

Results on this branch after merging `origin/main`: `npm run check` passes (262 test files, 4154 tests). Full e2e before the merge: 419 passed, 0 failed (223 skipped by per-project skips); after the merge, the new spec, `fix3a` (the merged change) and `growth` re-run on all three projects: 15 passed.

- `tests/sim/evolution/reachability.test.ts`: walks every edge; the world's own places and the
  engine's `conditionMet` prove each habitat and weather condition somewhere the family lives;
  catalysts are dug everywhere and found in the family's region; the versatile families.
- `tests/sim/evolution/wildEvolved.test.ts`: the rule on fixtures, and the real tables (rarity,
  catalog, climate, levels, weight share, validators, roll frequency).
- `tests/sim/evolution/explorePlace.test.ts`: place → evolution in the game and the shell model,
  the rest day, every EP amount, cap and reset, no EP before a partner, the readiness report.
- `tests/e2e/slice/evoPlace.spec.ts` (desktop, phone-portrait, phone-landscape): an Axomere on the
  coast has Axobrawl locked; on the campus plains the toast names it and the evolution screen
  offers Axobrawl, with the arid branch still locked.

## v2 (integrator rulings of 8 Dec 2026)

Results: `npm run check` passes (264 test files, 4175 tests); full e2e on all three projects: 428 passed, 0 failed (223 skipped by per-project skips).

Rulings 1, 2, 4 and 5 confirmed the v1 choices. Done since:

- **Ruling 3, `obtain`:** the 128 evolved forms the layer spawns list `['evolution', 'wild']`
  (`content/families/*/data.ts`). The generator keeps it: `tools/family-data/wildEvolved.ts`
  lists them and `build.ts` reads the list; `tests/sim/evolution/wildEvolved.test.ts` pins the
  list and every evolved form's `obtain` to the layer. The per-region wild tests (canopy,
  first-wilds, fjord, iron-capital, starwell, terrace) read the region pack (`regionPack(id)`);
  "obtained wild must spawn here" now applies to forms obtained only wild (first stages), since an
  evolved wild form may also come by evolution.
- **Ruling 6:** Tidewater and the First Wilds export a full `*_CATALOG`
  (`content/regions/{tidewater,first-wilds}/habitats/catalog.ts`), taken from track CATALOG's
  `REGION_CATALOGS`. The evolved layer uses `CONTENT.catalogs` (the regional catalogs); the
  stand-in evolution closure is gone. Merged `claude/gap-catalog`; its "every spawn is in its
  region's catalog" check passes with the layer.
- **Underground:** an underground habitat's evolved slots take only forms whose brief lives
  underground (Fjord's region test caught the gap).
- **Battle EP:** the growth card shows "+N EP toward evolution" under the XP bar
  (`src/game/battle/growth.ts`, `GrowthEntry.ep`); e2e at 150% text on all three viewports
  (`tests/e2e/slice/growth.spec.ts`).
- **New-form EP:** a wild form no Kindrel of the player's has seen (met, caught, evolved
  through, or is) gives every party Kindrel `EXPLORATION_EP.newForm` (1 EP) once
  (`AfterBattle.firstSighting`, `SliceGame.hasSeenForm`), shown as a toast.
- **Saved walking cap:** the walking-EP tracker lives in the trainer slice's optional `explore`
  field (as NEWGAME's `profile`), so a reload keeps the per-area cap; a new region visit resets
  it. No contract change: save-slice keys are a closed contract list.
- **Screens:** the Catalog/Map world data (`src/game/ui/screens/map/regions.ts`) and the dev
  slice entry (`src/game/world/sliceEntry.ts`) use the region packs (`allHabitats()`).

## Deferred

- Nothing from the v1 list. The `explore` tracker field could move into a contract-owned slice
  if the integrator prefers (see below).

## Integrator ruling needed

1. The walking-EP tracker is stored as an optional field of the game's trainer slice (no new
   slice key, which would be a contract change). Keep it there, or add an `explore` slice key in
   a `contract:` PR?
2. First sighting counts a form as seen when any owned Kindrel met it in battle (the Catalog's
   "seen" rule), so a form first met in a trainer battle gives no EP when later met wild.

## v1 rulings asked (answered 8 Dec 2026)

1. Day advance on a mending-house rest: is resting the right clock for the weather? (Alternative:
   a day per N steps walked.) The GDD does not define in-game days.
2. The starfall zone in Observatory Range edits R3's Starwell area file (one climate zone).
3. Should evolved forms that now spawn wild list `'wild'` in `obtain`? Doing so would make the
   per-region tests that read only the authored files ("every wild form spawns somewhere") fail;
   they would have to read the region packs.
4. Exploration EP amounts come from the creatures-progression draft (engine constants); the GDD
   gives only the sources. Confirm, or set them.
5. Catalyst choices: nine edges on non-versatile families, thematic by the type gained. Owner may
   want catalysts on more or other families.
6. Tidewater's and the First Wilds' packs export a wild-only catalog; the evolved layer stands in
   their evolution closure for the full catalog. A full `_CATALOG` export there would be cleaner.
