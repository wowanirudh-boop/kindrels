# World and regions — planning draft

## 1. Scope

**Covers:**
- the overworld engine: maps, 2.5D sorting, camera, movement, collisions, transitions and run input;
- the eight Regions: Areas, climate zones and the underground layer;
- Habitats and encounters;
- weather and day/night;
- traversal items;
- travel, the expedition lock and revisits;
- the scripting and quest interpreter;
- the content pipeline and validators.

**Leaves to others:**
- **combat**: battle effects of weather;
- **creatures-progression**: the Form catalog, EP, level bands, catalysts and fossils;
- **trainers-competition**: rosters, championship flow, AI;
- **story**: scripts and quest content;
- **creature-design**: sprites;
- **ui-ux**: HUD, menus, quest log, world map;
- **architecture-tooling**: scaffold, save, global input, CI and Playwright.

## 2. Binding inputs

**Region journey and revisits**
- §3 v0.3/v0.7 and R06: five standard Regions in any order, then three advanced Regions in a fixed order. There is no switching or onward travel until the current Region's story, halls and championship are complete.
- §3/§10 v0.49: noncompetitive revisits are allowed. Levels stay fixed, with no rematches and no revisit content.
- §3: region of capture is recorded per individual. Halls admit local catches only.

**Region content**
- §4 v0.42/v0.43: several biomes per Region, no dominant type, localized weather.
- §4 v0.50: 200 forms per Region.
- §4 v0.54: Region line-up.
- **v0.55 (owner requirement):** every Region contains zones of all six climates: hot, cold, plains, arid, coast and forest. Identity comes from culture, history, landmarks and one signature landscape.
- **v0.55 (owner decision):** the underground layer with excavation is approved.

**Levels and progression**
- §10 v0.51: formula levels at relative band positions, fixed on first entry.
- §12 v0.51: EP comes from exploration, not time. §19 v0.37: discoveries feed trainer progression.
- §21 v0.41: hall counts are OPEN.

**Constraints**
- §26 v0.53: no riding. Traversal uses items.
- Brief: a held run key must survive map changes.

## 3. Design

### 3.1 Engine

**Movement.** Tiles are 32 px logical, in a 480×270 logical view at an integer scale. Movement is grid-locked with tweened steps:
- walk 4 tiles/s;
- run 8 tiles/s;
- Trail Skates 12 tiles/s.

Input is sampled at each step boundary.

**2.5D layers.** Maps have the layers `ground`, `detail`, `collision`, `elevation` (0–3), `overhead` and `objects`. Actors are depth-sorted by foot y + elevation × 0.5 tile. Elevation changes on stairs and ramps; ledges are one-way.

**Collision flags.** `SOLID, WATER, LEDGE_N/E/S/W, ENCOUNTER, DEEP_SAND, CLIMB, DARK, DIG, NO_RUN, BRIDGE`. BRIDGE is passable at elevation ≥ 1 and solid beneath. Actors reserve their target tile. A step needs:
- the target in bounds;
- not solid at the actor's elevation;
- not reserved;
- the required capability held (§3.5).

**Camera.** A 2×1-tile deadzone, clamped to the map. Small maps are centred.

**Transitions.** Seams, doors/warps and Region gates.
- The overworld scene is never restarted. A transition fades (150 ms), swaps the Area from a neighbour-preloading cache and places the player.
- Facing, movement mode and any step in progress carry over.

**Run key.** The MVP restarted its scene per map, which reset scene-local keys. Here:
- a global input service listens on `window` in the capture phase;
- it clears on blur and on `visibilitychange`;
- it re-reads modifiers on every event;
- movement polls `input.isHeld('run')` at each step.

Acceptance: Playwright holds Shift and Right across a seam, a door and a gate, and the player keeps run speed.

### 3.2 Map format

- **Source.** One `*.area.ts` per Area, exporting an `AreaSource`: ASCII layers plus a per-Region legend (char → tile + flags), and typed objects, warps, NPCs, triggers, and habitat, weather and climate zones. It is diffable and type-checked, because agents author it.
- **Compilation.** A Vite plugin and a CLI compile each Area to typed arrays and an asset manifest.
- **Registration.** Areas register via `import.meta.glob`, with ids of the form `<regionId>/<areaId>`.

### 3.3 Climates and level placement

**Climate rule (v0.55).**
- Every outdoor Area has a `climate`, and zones inside it may override it.
- Placement follows geography: cold by altitude or latitude, arid in rain shadows, coast at shorelines, hot on volcanic, geothermal or tropical ground.
- The **signature landscape** has the most tiles. Each other climate needs at least one Area, or at least 600 walkable tiles, and at least one fitting Habitat.
- Coast always has a water Habitat, so every Region supplies water Kindrels.
- Climate zones may lie off the critical path but must be reachable with local items.

**Levels.**
- Placeables carry `relLevel: [p0, p1]`.
- On first entry, the band from `completedRegions` is saved in `regionState[id].band` and is never recomputed. Revisits therefore keep the original levels.
- Level = `round(lo + p·(hi − lo))`. The bands come from §10 and belong to creatures-progression.

Example: Tidewater's first route has `[0.04, 0.12]`.

| Visited | Band | Route levels | Hall master at p = 0.30 |
|---|---|---|---|
| First | 1–40 | 3–6 | 13 |
| Fourth | 100–160 | 102–107 | 118 |

Advanced Regions use the same path.

### 3.4 Habitats, encounters, weather, day/night

**Habitats.** A Habitat is a spawn pool for one biome and climate, for example `tidewater/mangrove-shallows` (coast). It has a method: `walk | water | fish | dive | dig | shake | static`. Slots are `{ form, weight, relLevel, periods?, weather?, rarity }`, and evolved forms are rare (§12 v0.21).

**Encounter rate.** `rate = base × methodMod × itemMod`.
- Base rates: walk 0.08, water 0.05, dig floor 0.04.
- The Hush Charm sets the rate to 0.
- 3 grace steps follow each battle.
- On grass that gives about 12.5 + 3 = 15.5 steps between encounters.

**Form roll.** By weight. With A 40, B 30, C 20 and a rare D 10, D has 10% by day. At night a nocturnal E 25 joins, and D drops to 8%.

**Output.** Encounters carry `region`, `area` and `climate` for capture tagging and the lifetime record.

**Validator.** A Region fails if:
1. any climate is missing (§3.3);
2. fewer than 14 of 19 TypeIds are wild;
3. fewer than 8 TypeIds across 2 or more climates are catchable before the first hall;
4. any TypeId exceeds 20% of slots.

Rules 2–4 are tunable.

**Weather.** Per zone, from climate defaults that a zone may override:

| Climate | Default weather |
|---|---|
| hot | clear, heat, storm |
| cold | clear, snow, fog |
| plains | clear, rain, wind |
| arid | clear, sandstorm, heat |
| coast | clear, rain, storm, fog |
| forest | clear, rain, fog |

- The weather state is a seeded hash of (zone, in-game day, period). Example: hash 0.71 on `{clear 60, fog 30, drizzle 10}` gives fog.
- Weather gates slots, modifies rates (fog: walk ×1.25) and passes to combat as `fieldWeather`.

**Day/night.** Device-clock periods, as in the MVP: morning 6–10, day 10–18, evening 18–20, night 20–6. An "Always day" option is available. Periods tint lighting, open nocturnal slots and change NPC schedules. Time never grants EP.

### 3.5 Traversal items (no riding, §26 v0.53)

| Capability | Item (working name) | Opens |
|---|---|---|
| `water` | Reed Skiff (a paddleboard) | WATER |
| `climb` | Grapple Line | CLIMB walls, rope bridges |
| `light` | Glow Lantern | DARK underground |
| `sand` | Dune Treads | DEEP_SAND without slowdown |
| `dive` | Tide Lung | dive zones |
| `dig` | Survey Pick | DIG spots |
| `skate` | Trail Skates (optional) | faster ground movement |

- **Rule D3.** Every capability a Region's tiles need is obtainable in that Region, and nothing is gated by another Region's item.
- **Check.** A flood-fill using local items, acquired in script order, must reach every Area, pickup, Habitat and climate zone.
- **Fixed transport.** Gondolas, wind lifts and the Iron Capital metro are fixed warps with ride animations, not items. There is no glide item (v0.55).

### 3.6 Travel, expedition lock, revisits

- **States.** `regionState[id].status` is `locked | available | active | complete`, with at most one `active`.
- **Hub.** The university travel desk starts an expedition, which fixes the band, or a revisit. An active Region's gate stays closed, with a story line explaining why.
- **Completion.** A Region completes on `championship.complete(regionId)` plus its core-story flags.
- **Revisits.** Only with no active expedition (Q2). In a revisit:
  - the original band applies;
  - defeated Trainers stay defeated;
  - halls and the venue show as completed;
  - wild encounters, digs, shops and side quests work;
  - captures are tagged with that Region.

### 3.7 Underground layer (approved v0.55)

- **Areas.** Each Region has 2–4 underground Areas, with their own Habitats (at least 10% of wild forms), DARK tiles and DIG spots.
- **Excavation.** The Survey Pick rolls a seeded table: minerals, catalysts, fossils, Astra stones and rare `dig` encounters.
  - Spots refill after 400 steps walked, never clock time.
  - First digs count as discoveries.
- **Example.** `{mineral 70, catalyst 18, fossil 8, astra 4}` gives fossils 8% of the time, about 0.48 per 6-spot cycle.

### 3.8 Event and quest scripting

- **Scripts.** `EventCmd` lists run by an async interpreter against an `EventRuntime` (the MVP pattern).
- **Commands.** `say`, `choose`, `battle`, `wildBattle`, `give`, `take`, flags, `var`, `if/else`, `moveActor`, `face`, `camera`, `fade`, `wait`, `emote`, `music`, `sfx`, `warp`, `setRespawn`, `heal`, `shop`, `cutscene`, `quest`, `emit`, plus namespaced commands registered by other areas.
- **Triggers.** `onInteract`, `onEnterTile`, `onEnterArea`, `onSight`, `onFlag`, `onEvent`.
- **Quests.** A `QuestDef` has stages with objective predicates over flags, vars or event counters.
- **Saving.** No autosave mid-script; a pending save runs at script end. Variables live in a Region-namespaced `ScriptState`.

## 4. Contracts

```ts
type RegionId = 'tidewater'|'terrace'|'starwell'|'fjord'|'canopy'|'skyshelf'|'ironcapital'|'firstwilds';
type AreaId = `${RegionId}/${string}` | `hub/${string}`;
type AreaKind = 'town'|'route'|'interior'|'underground'|'hall'|'venue';
type Climate = 'hot'|'cold'|'plains'|'arid'|'coast'|'forest';
const CLIMATES: readonly Climate[] = ['hot','cold','plains','arid','coast','forest'];
type Capability = 'water'|'climb'|'light'|'sand'|'dive'|'dig'|'skate';
type Period = 'morning'|'day'|'evening'|'night';
type FieldWeather = 'clear'|'rain'|'storm'|'fog'|'snow'|'sandstorm'|'heat'|'wind'|'starfall';

interface RegionDef { id: RegionId; tier: 'standard'|'advanced'; order?: 1|2|3; name: string;
  signature: Climate;                       // landscape that defines identity
  climateMap: Record<Climate, AreaId[]>;    // must be non-empty for all six (validator)
  hubArea: AreaId; venueArea: AreaId; halls: HallSlot[];
  travelItems: { capability: Capability; itemId: string }[]; }
interface AreaMeta { id: AreaId; kind: AreaKind; climate?: Climate;   // required for outdoor kinds
  climateZones?: { rect: [number, number, number, number]; climate: Climate }[] }
interface HallSlot { id: string; area: AreaId; relLevel: number; trainerId: string; crestId: string }
interface HabitatSlot { form: string; weight: number; relLevel: [number, number];
  periods?: Period[]; weather?: FieldWeather[]; rarity: 'common'|'uncommon'|'rare'|'very-rare' }
interface HabitatDef { id: string; region: RegionId; climate: Climate; biome: string;
  method: 'walk'|'water'|'fish'|'dive'|'dig'|'shake'|'static'; slots: HabitatSlot[] }
interface WildEncounter { form: string; level: number; region: RegionId; area: AreaId;
  climate: Climate; habitat: string; weather: FieldWeather; period: Period }
interface RegionBand { lo: number; hi: number }

// world -> others
function resolveLevel(rel: [number, number], band: RegionBand, rng: () => number): number;
function rollEncounter(area: AreaId, method: string, ctx: WorldCtx): WildEncounter | null;
function currentWeather(area: AreaId, zone: string, day: number, p: Period): FieldWeather;
function validateRegion(id: RegionId): ValidationIssue[]; // climates, types, reachability, catalog
interface WorldEvents { step: { area: AreaId; distance: number };
  discover: { kind: 'area'|'habitat'|'dig'|'climate'; id: string };
  enterRegion: { region: RegionId; first: boolean }; 'quest.stage': { quest: string; stage: number } }
interface EventRuntime { /* as MVP, plus emit(), quest(), registerCommand(ns, handler) */ }

// world needs from others
interface BattleLauncher { wild(e: WildEncounter): Promise<BattleResult>;          // combat
  trainer(id: string, opts?: { format?: 'singles'|'doubles' }): Promise<BattleResult> }
function regionBand(completedRegions: number): RegionBand;                         // creatures-progression
function regionCatalog(region: RegionId): ReadonlySet<string>;                     // creatures-progression
function formHabitatClimates(form: string): readonly Climate[];                    // creature-design briefs
function onChampionshipComplete(cb: (r: RegionId) => void): void;                  // trainers-competition
interface InputService { isHeld(a: 'run'|'up'|'down'|'left'|'right'): boolean; pressed(a: string): boolean } // architecture-tooling
interface SaveSlice<T> { get(): T; set(v: T): void }                               // architecture-tooling
```

**Validator rules:**
- each `HabitatSlot.form` is in `regionCatalog(region)`;
- each form's Habitat climate is one of `formHabitatClimates(form)`, so a fire-only Kindrel is not placed on the coast without a design reason.

## 5. Code ownership

```
src/world/engine/      grid, collision, movement, camera, depth sort, transitions, area cache
src/world/format/      AreaSource types, legend, compiler (+ tools/compile-areas.ts)
src/world/encounters/  habitats, rollEncounter, weather, climate defaults, dayNight
src/world/traversal/   capabilities, fixed transport, excavation
src/world/travel/      regionState, expedition lock, revisits, gates
src/world/script/      interpreter, triggers, quests, expression language
src/world/validate/    climates, integrity, reachability, diversity, catalog checks
content/regions/<id>/  region.ts, legend.ts, areas/**, habitats/**, quests/**, scripts/**  (one track per Region)
content/hub/           university hub map (scripts by story)
tests/world/           unit + Playwright overworld checks
```

## 6. Build tracks

| Track | Goal / owned files | Depends on | Acceptance | Model |
|---|---|---|---|---|
| W1 Engine | `engine/`: movement, flags, elevation, camera, in-place swaps | InputService, scaffold | unit tests for steps, ledges, bridges; Playwright held run across seam, door, gate; 60 fps on 120×120 Area | Opus |
| W2 Format and validators | `format/`, `validate/`, compile CLI | AreaSource and RegionDef types (defined here first) | fixtures compile; validator flags a missing climate, one-way warps, unreachable pickups, out-of-catalog forms, climate-mismatched forms, item deadlocks | Opus |
| W3 Encounters and atmosphere | `encounters/` | regionBand, regionCatalog (stubbed) | seeded distribution within ±2% over 10⁵ rolls; weather determinism; climate default tables; period gating; type-diversity checks | Sonnet |
| W4 Scripting and quests | `script/` | EventRuntime, BattleLauncher (fakes) | fake-runtime test per command; save deferred mid-script; quests advance from events | Opus |
| W5 Traversal and underground | `traversal/` | W1 flags | each capability opens only its tiles; gondola and lift warps; dig refill by steps | Sonnet |
| W6 Travel and revisits | `travel/` | onChampionshipComplete, SaveSlice | one active Region; gates locked; advanced order; band frozen on revisit | Sonnet |
| R-pilot | one Region slice: town, routes in 2 climates, one underground Area, one hall | W1–W5 | playable; validators green except the full-region climate check; screenshots | Opus |
| R1–R8 | one Region each, `content/regions/<id>/` only | pilot conventions, catalog | all validators green, including six climates; screenshot set per Area | Sonnet, with an Opus review |

- W1–W6 run in parallel against the contracts.
- The Region tracks start after the pilot and can then all run at once, because each owns one folder.

## 7. Decisions (minor)

- **D1.** Grid movement on 32 px tiles: proven in the MVP, simple to script.
- **D2.** The overworld scene is never restarted. This removes the cause of the lost run key.
- **D3.** No cross-Region item gating: needed for any order, and avoids revisit-only content.
- **D4.** A text map format in TypeScript, because agents author the maps.
- **D5.** Deterministic seeded weather per zone, with per-climate defaults: testable and stable.
- **D6.** Excavation refills by steps, not clock time, in the spirit of §12 v0.51.
- **D7.** Diversity thresholds (14 types, 8 before the first hall, at most 20% per type) make v0.42 testable.
- **D8.** Climate minimum of one Area or 600 walkable tiles, and climate zones may sit off the critical path. This keeps the v0.55 rule meaningful without forcing every route through all six.
- **D9.** Device-clock day/night with an "Always day" option, as in the MVP.

## 8. Questions for the owner

**Q1. Hall count per Region** (OPEN in §4 and §21).

| Option | Counts |
|---|---|
| (a) | 8 everywhere |
| (b) | 6 per standard Region; 5/7/5 for Sky Shelf, Iron Capital and First Wilds (47 in all) |
| (c) | 5 per standard Region, 6 per advanced Region |

Recommendation: (b). Equal counts keep any-order expeditions comparable, and the championships already make every Region long.

**Q2. Revisit timing.**
- (a) Only between expeditions, the strict reading of R06.
- (b) Also during an expedition, with no competitive actions in the revisited Region.

Recommendation: (a).

## 9. Region layout sketches

Each climate map is listed in the order **hot / cold / plains / arid / coast / forest**. All names are working names.

**Tidewater Delta** (6 halls; signature: the mangrove delta)

*Climate map:* mud-volcano hot springs / headwater mountains / upstream floodplain rice-grass / leeward dune belt behind the coastal ridge / delta mouth and tidal flats / mangrove and riverine forest.

- **Towns:**
  - Stiltmoor: a stilt town with the gate and the Reed Skiff;
  - Lantern Market: floating barges that rearrange by period;
  - Saltreach;
  - Upriver Mill;
  - Delta Crown: the championship venue.
- **Routes:** 8, through foggy reed mazes, evening-flooded flats, dunes and snowy headwaters.
- **Landmarks:** a sunken customs house, a tidal lighthouse, the mud volcanoes.
- **Underground:** flooded catacombs.
- **Halls:** water/grass, bug/poison, electric barges, fire, ice, doubles.

**Terrace Highlands** (6 halls; signature: terraced mountains)

*Climate map:* geothermal gorge / high pass and glacier lake / valley grassland / rain-shadow plateau / escarpment sea harbour / cloud forest.

- **Towns:**
  - Stepvale;
  - Mistcloister: a monastery;
  - Ropehang: a bridge village;
  - Saltstair: a harbour;
  - Mirrormere: the venue.
- **Routes:** 8.
- **Landmarks:** a prayer-flag ridge, a broken aqueduct, a frozen waterfall.
- **Underground:** monastery cellars, ice caves.
- **Halls:** endurance, fighting/psychic, ice/terra, air, fire, adaptive.

**Starwell Desert** (6 halls; signature: dune sea and slot canyons)

*Climate map:* lava fields by the meteor crater / snow-capped observatory range / savanna steppe / dunes, canyons and salt lake / fog coast where the desert meets the sea / gallery forest on a mountain-fed river and fog-fed coastal hills.

- **Towns:**
  - Oasis Rest;
  - Canyonmouth;
  - Fogwharf;
  - Grassreach;
  - Starwell: the observatory city high in the range, and the venue.
- **Routes:** 8.
- **Landmarks:** a fallen star-gate, the observatory dome, sun-clock pillars.
- **Underground:** tombs, the meteor crater.
- **Halls:** rock/terra, fire, astra/light, precision, coastal water, night battlefield.

**Fjord Isles** (6 halls; signature: fjords and sea cliffs)

*Climate map:* geothermal vents / glacier ice field / heath and moor / black-sand lava desert in the rain shadow / fjords, cliffs and kelp forest / pine islands.

- **Towns:**
  - Harrowhaven;
  - Pinecrest;
  - Beaconholm: the lighthouse town;
  - Steamholt: a hot-spring spa;
  - Northsound: the venue.
- **Routes:** 8 (island hops, cliff climbs, kelp dives).
- **Landmarks:** a whale-bone arch, a drowned church, a whirlpool.
- **Underground:** sea caves, an old copper mine.
- **Halls:** water/ice weather, metal, ghost, air, fire, doubles.

**Canopy Ruins** (6 halls; signature: rainforest canopy and ruins)

*Climate map:* volcanic caldera with lava tubes / frost-capped table-mountain summit / savanna beyond the forest edge / scrub desert behind the coastal range / mangrove and reef river mouth / canopy and forest floor.

- **Towns:**
  - Rootfall;
  - Highbough: canopy walkways at elevation 2–3;
  - Sinkward;
  - Reefmouth;
  - Sunspire: the venue.
- **Routes:** 8.
- **Landmarks:** a step-pyramid, a vine-choked aqueduct, the great sinkhole.
- **Underground:** sinkholes, river caves.
- **Halls:** bug/grass, ruin dragon, electric, stealth/status, terra, terrain control.

**Sky Shelf** (5 halls; advanced 1; signature: floating Astra-stone islands at different altitudes and latitudes, linked by gondolas and wind lifts)

*Climate map:* low equatorial islands / high islands / meadow islands / an island in the shelf's rain shadow / the sea and shore beneath the shelf / orchard islands.

- **Towns:**
  - Anchorrest;
  - Driftmere;
  - Lattice: beside the Ascendancy labs;
  - Undershore: under the shelf;
  - Halo Spire: the venue.
- **Routes:** 7.
- **Landmarks:** the forced-evolution laboratories (story dungeons), a gravity waterfall, a shattered island.
- **Underground:** the stone's hollow core.
- **Halls:** astra, air, psychic/metal, combo, dragon.

**Iron Capital** (7 halls; advanced 2; signature: the Dominion's industrial capital)

*Climate map:* geothermal field powering the forges / northern mountains / farm plains / quarry desert / port coast / logging forest.

- **City:** Foundry Ward, Canal Ward, the Old Quarter, and the Citadel arena (the venue).
- **Hinterland towns:** Grainhold, Quarrytown, Portwatch, Timberfall.
- **Routes:** 8.
- **Landmarks:** the conscription depots, the great smokestacks, a clock tower.
- **Underground:** mines, the metro (fast travel once restored), bunkers.
- **Halls:** metal, electric, poison, fighting, dark tactical, doubles, fire endurance.

**First Wilds** (5 halls; advanced 3; signature: a whole primordial continent)

*Climate map:* volcanic badlands / primeval glacier / ancient grassland / red-rock desert / tidal estuary / giant-tree forest.

- **Settlements:** Emberroot, Stonecircle, Mirror Lake, and the World Arena (the global championship).
- **Routes:** 8.
- **Landmarks:** the origin tree, the first nest, fossil cliffs.
- **Underground:** primordial caverns.
- **Halls:** five elders, each pairing an ancient type with a philosophy.

## 10. Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Six climates per Region blur Region identity | Medium | Signature landscape gets most tiles; culture, landmarks and native species carry identity; owner review of the pilot |
| Six climates per Region multiply map count | High | Content volume is not a constraint (v0.51); shared climate tilesets with per-Region palettes and legends |
| Region tracks diverge in quality | High | Pilot first; shared legend base; validators and screenshot review per PR |
| Item deadlock or soft-lock | Medium | Region-local reachability validator in CI |
| Catalog cannot satisfy both the climate and type rules | Medium | Validators run on catalog stubs early; failures are routed to creatures-progression |
| Overworld and combat weather duplicated | Medium | One `FieldWeather` enum owned here; combat maps it to effects |
| Run-input or transition regressions | Medium | Playwright held-key test across all three transition kinds |
| Excavation loot breaks evolution pacing | Medium | Loot tables owned jointly with creatures-progression; included in the campaign simulator |
| Reed Skiff draws patent concern | Low | Item-only presentation; listed for counsel review (§26) |
