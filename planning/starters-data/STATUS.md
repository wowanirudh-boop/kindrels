# STARTERS-DATA status

Owner direction v0.63 (2026-12-08): each region is a complete game, so every region's friendly first town offers its own three starters. They come from Kindrels already in that region, at level 5. Owner clarification (16:20 UTC, relayed by the integrator): every trio is a **cyclic counter triangle** (A beats B, B beats C, C beats A), like fire, grass and water, and **every region uses a different triangle**. There is no new art, no stat change and no new species. Branch `claude/starters-data`, based on main `b4b5da7`.

What changed:

- `content/regions/<r>/starters.ts` for all eight regions, in the fixed shape STARTERS-CORE reads. The `choices` are listed in cycle order: the first beats the second, the second beats the third, and the third beats the first. No region pack, index, species, habitat or trainer data changed.
- `tests/content/regionStarters.test.ts` (43 cases) checks the rules below for every region.
- `tests/content/earlyCounters.ts` now takes a starter set per region:
  - `earlyCounterReports()` is the old run, with the global starters (Brimbub, Dripseed, Puffwick) in every region.
  - `regionalEarlyCounterReports()` runs each region's own trio at its own level.
  - `earlyCounters.test.ts` runs both (100 cases), and all pass. STARTERS-CORE can drop the global run once the game uses the trios.
- `tests/content/regionStarterData.ts` reads the eight files for the tests.

## Rules the tests check

1. **Valid species.** Three distinct species that exist, at level 5. Each is the first stage (the root) of an evolving family that is not legendary. The family has a brief, every form has data, and every form has baked art in the art manifest.
2. **From the region, not a common early catch.** Each species lives in that region's habitats (or catalog). None is a common first-leg catch: each is under 15% of every first-leg habitat by day, in clear weather. This is `MIN_SHARE`, the early-counter measure.
3. **A real triangle.** No two of the three share a type, counting secondary types. A starter's primary type (`types[0]`) is its slot. Each starter hits the next in the list at 2× or more, against that starter's actual types, using a damaging move of its own primary type known by level 7. The third hits the first.
4. **A different triangle in every region.** No two regions use the same set of three primary types.
5. **An answer to the first hall.** At least one starter hits the first hall's main type at 2× with a damaging move of its own type, known at level 5 or learned by level 7.
6. **Not walled by the first hall.** Each starter has a damaging move known by level 7 that hits the hall's type at 1× or better.
7. **No repeats.** No species is offered in two regions, and no trio uses Brimbub, Dripseed or Puffwick.
8. **The regional early-counter run passes.** With every trio, each starter can catch a 2× answer to the first hall on the first leg. The first leg has no common bad wall for any starter: none at 15% or more, and less than 30% in any one habitat.

No key move waits for level 6 or 7: every attack listed below is known at level 5.

## The cycles in the type chart

Recomputed from `content/types/chart.ts` (3-cycles in which each step is 2×). The 16 the integrator listed are confirmed, and two more exist: grass › rock › ice and air › fighting › ice.

- **Strict** (each step back is ½× or 0×): fire › grass › water; fire › metal › rock; grass › terra › poison; air › fighting › rock; astra › light › dark; dark › psychic › fighting.
- **Loose**: electric › water › terra; ice › terra › rock; fire › ice › terra; fighting › metal › light; astra › light › fighting; air › grass › rock; fire › grass › rock; fire › grass › terra; ice › terra › metal; bug › grass › rock; grass › rock › ice; air › fighting › ice.

## Assignment, and changes from the integrator's proposal

| Region | First hall (type, level) | Triangle | 2× answer to the hall in the trio |
|---|---|---|---|
| Tidewater | Stiltmoor (water, 8–9) | fire › grass › water | Elmsprig (grass) |
| Terrace | Stepvale (grass, 8) | bug › grass › rock | Xylonip (bug) |
| Starwell | Canyonmouth (rock, 10–11) | fire › metal › rock | Cogwhorl (metal) |
| Fjord | Harrow (water, 8) | electric › water › terra | Rheokit (electric) |
| Canopy | Rootfall (bug, 6–7) | air › fighting › rock | Cirrip (air), Tuskpup (rock) |
| Sky Shelf | Starstone (astra, 7–8) | astra › light › dark | Pendusk (dark) |
| Iron Capital | Foundry (metal, 11–12) | dark › psychic › fighting | Tongpinch (fighting) |
| First Wilds | Emberroot (fire, 8–9) | grass › terra › poison | Rubbun (terra); Zestink's secondary water |

Three of the integrator's slots could not be filled under these rules, so three regions changed triangle:

- **Terrace: fire › ice › terra → bug › grass › rock.** No ice first stage in Terrace passes rules 2 and 8. Seven are bad-walled on the first leg or too common there (Chillcurl, Denrime, Drippoda, Firnfinch, Frostbur, Hoarsprig, Icequill). Bug › grass › rock fits the terraced farmland, with bugs in the crops and stone walls.
- **Iron Capital: fire › metal › rock → dark › psychic › fighting.** Every rock first stage in Iron Capital (Tuffcub, Tuskpup, Lithgaze) is walled by the metal hall. Their own attacks are ½× on metal, and so is Shoulder Bump. Fire › metal › rock went to Starwell instead.
- **Starwell: dark › psychic › fighting → fire › metal › rock.** Starwell has no first stage whose primary type is dark, and the two with a dark secondary (Chasmole, Leerpine) are bad-walled or too common on the first leg. With this roster, fire › metal › rock is Starwell's only feasible triangle. The fit is "desert oases and old stone": a fire and water pup of the oases, a metal machine from the sun tombs, and a rock cub of the slot canyons.

## Trios

The key move is the starter's best damaging move by level 7 against the hall's main type. BST is the base stat total. For comparison, the global starters are 350 (Brimbub), 305 (Dripseed) and 339 (Puffwick).

| Region | Starter | Types | BST, speed | Same-type attack (level) | Key move vs hall | × hall |
|---|---|---|---|---|---|---|
| Tidewater | Boilcalf | fire | 357, 46 | Cinder Flick (5) | Shoulder Bump / Glimmer (1) | 1 |
| | Elmsprig | grass | 297, 42 | Thorn Flick (1) | Thorn Flick (1) | **2** |
| | Bullfry | water | 306, 50 | Spray Shot (1) | Mandible Nip (1), Shoulder Bump (5) | 1 |
| Terrace | Xylonip | bug | 347, 61 | Mandible Nip (1) | Mandible Nip (1) | **2** |
| | Nookfern | grass | 332, 49 | Thorn Flick (1) | Shoulder Bump (1) | 1 |
| | Dunlurk | rock/terra | 363, 47 | Pebble Shot, Mud Fling (1) | Pebble Shot (1) | 1 |
| Starwell | Gusherpup | fire/water | 317, 47 | Cinder Flick (1) | Sly Nip, dark (1) | 1 |
| | Cogwhorl | metal/psychic | 327, 39 | Rivet Tap, Mind Prod (1) | Rivet Tap (1) | **2** |
| | Hailcub | rock/astra | 314, 38 | Pebble Shot, Stardust Flick (1) | Pebble Shot / Stardust Flick (1) | 1 |
| Fjord | Rheokit | electric/dragon | 318, 63 | Static Nip, Scale Swipe (1) | Static Nip (1) | **2** |
| | Kelpcalf | water | 304, 42 | Spray Shot (1) | Pebble Shot, rock (1) | 1 |
| | Kolskink | terra | 323, 46 | Mud Fling (1) | Mud Fling / Pebble Shot (1) | 1 |
| Canopy | Cirrip | air | 317, 81 | Breeze Cut (1) | Breeze Cut (1) | **2** |
| | Lunspur | fighting | 362, 64 | Snap Jab (1) | Shoulder Bump (1) | 1 |
| | Tuskpup | rock | 332, 38 | Pebble Shot (1) | Pebble Shot (1) | **2** |
| Sky Shelf | Urslow | astra | 362, 47 | Stardust Flick (1) | Shoulder Bump (1) | 1 |
| | Pallidew | light/normal | 364, 61 | Glimmer, Shoulder Bump (1) | Shoulder Bump (1) | 1 |
| | Pendusk | dark | 298, 42 | Sly Nip (1) | Sly Nip (1) | **2** |
| Iron Capital | Cowlwhip | dark | 349, 57 | Sly Nip (1) | Sly Nip (1) | 1 |
| | Sheenink | psychic/water | 327, 47 | Mind Prod (1), Spray Shot (5) | Spray Shot (5) | 1 |
| | Tongpinch | fighting | 333, 46 | Snap Jab (1) | Snap Jab (1) | **2** |
| First Wilds | Yewcurl | grass | 321, 37 | Thorn Flick (1) | Shoulder Bump (1) | 1 |
| | Rubbun | terra | 296, 50 | Mud Fling (1) | Mud Fling / Pebble Shot (1) | **2** |
| | Zestink | poison/water | 366, 52 | Venom Prick, Spray Shot (1) | Spray Shot (1) | **2** |

## Matchups per region

Each cell is the row starter's best attack of its own type(s), known by level 7, against the column starter's actual types. The triangle's steps are in bold.

**Tidewater: Boilcalf (fire) › Elmsprig (grass) › Bullfry (water) › Boilcalf**

| ↓ attacks → | Boilcalf | Elmsprig | Bullfry |
|---|---|---|---|
| Boilcalf (Cinder Flick) | ½ | **2** | ½ |
| Elmsprig (Thorn Flick) | ½ | ½ | **2** |
| Bullfry (Spray Shot) | **2** | ½ | ½ |

**Terrace: Xylonip (bug) › Nookfern (grass) › Dunlurk (rock/terra) › Xylonip**

| ↓ attacks → | Xylonip | Nookfern | Dunlurk |
|---|---|---|---|
| Xylonip (Mandible Nip) | 1 | **2** | 1 |
| Nookfern (Thorn Flick) | ½ | ½ | **4** |
| Dunlurk (Pebble Shot; Mud Fling) | **2** | 1 | 2 (Mud Fling) |

**Starwell: Gusherpup (fire/water) › Cogwhorl (metal/psychic) › Hailcub (rock/astra) › Gusherpup**

| ↓ attacks → | Gusherpup | Cogwhorl | Hailcub |
|---|---|---|---|
| Gusherpup (Cinder Flick) | ¼ | **2** | ¼ |
| Cogwhorl (Rivet Tap; Mind Prod) | 1 (Mind Prod) | ½ | **4** |
| Hailcub (Pebble Shot) | **2** | ½ | 1 |

**Fjord: Rheokit (electric/dragon) › Kelpcalf (water) › Kolskink (terra) › Rheokit**

| ↓ attacks → | Rheokit | Kelpcalf | Kolskink |
|---|---|---|---|
| Rheokit (Static Nip; Scale Swipe) | 2 (Scale Swipe) | **2** | 1 (Scale Swipe) |
| Kelpcalf (Spray Shot) | ½ | ½ | **2** |
| Kolskink (Mud Fling) | **2** | 1 | 1 |

**Canopy: Cirrip (air) › Lunspur (fighting) › Tuskpup (rock) › Cirrip**

| ↓ attacks → | Cirrip | Lunspur | Tuskpup |
|---|---|---|---|
| Cirrip (Breeze Cut) | 1 | **2** | ½ |
| Lunspur (Snap Jab) | ½ | 1 | **2** |
| Tuskpup (Pebble Shot) | **2** | ½ | 1 |

**Sky Shelf: Urslow (astra) › Pallidew (light/normal) › Pendusk (dark) › Urslow**

| ↓ attacks → | Urslow | Pallidew | Pendusk |
|---|---|---|---|
| Urslow (Stardust Flick) | ½ | **2** | ½ |
| Pallidew (Glimmer; Shoulder Bump) | 1 (Shoulder Bump) | 1 | **2** |
| Pendusk (Sly Nip) | **2** | ½ | ½ |

**Iron Capital: Cowlwhip (dark) › Sheenink (psychic/water) › Tongpinch (fighting) › Cowlwhip**

| ↓ attacks → | Cowlwhip | Sheenink | Tongpinch |
|---|---|---|---|
| Cowlwhip (Sly Nip) | ½ | **2** | ½ |
| Sheenink (Mind Prod; Spray Shot at 5) | 1 (Spray Shot) | ½ | **2** |
| Tongpinch (Snap Jab) | **2** | ½ | 1 |

**First Wilds: Yewcurl (grass) › Rubbun (terra) › Zestink (poison/water) › Yewcurl**

| ↓ attacks → | Yewcurl | Rubbun | Zestink |
|---|---|---|---|
| Yewcurl (Thorn Flick) | ½ | **2** | 1 |
| Rubbun (Mud Fling) | ½ | 1 | **2** |
| Zestink (Venom Prick; Spray Shot) | **2** | 2 (Spray Shot) | ½ |

The cycle is strict (every step back ½× or less) in Tidewater, Canopy, Sky Shelf and Iron Capital (Sheenink's Spray Shot is 1× on Cowlwhip). Elsewhere a step back is 1× or 2×. In Fjord, Rheokit's Scale Swipe hits another Rheokit (mirror) at 2×. In First Wilds, Zestink's secondary water hits Rubbun at 2×, so Rubbun and Zestink trade 2× hits.

## Where they live

None is on the first leg except two. Tongpinch is 3.0% of Harvest Lane's meadow in Iron Capital. Pallidew is 14.9% of the Sky Shelf meadow blooms, just under the 15% bar (see "For the owner"). Urslow's grove slot opens only at night (0% by day).

| Region | Starter: habitat (rarity) |
|---|---|
| Tidewater | Boilcalf: Cinderfen hot mud (common). Elmsprig: Fogreed Maze (common). Bullfry: Glasswater lagoon (common). |
| Terrace | Xylonip: cloudwood ferns (common). Nookfern: cloudwood ferns (common). Dunlurk: lake shore (common). |
| Starwell | Gusherpup: fog-coast shallows, ember-field cinders (common). Cogwhorl: sun-tomb galleries and dig (common). Hailcub: slot-canyon floor, ember-field cinders and ash (common). |
| Fjord | Rheokit: kelp water (uncommon), cliff thrift (rare). Kelpcalf: strand tide, kelp water, pine sound (common). Kolskink: vent grate and basalt sand (common), vent slope and springs (uncommon). |
| Canopy | Cirrip, Lunspur and Tuskpup: reef strand (common). |
| Sky Shelf | Urslow: Orchard Rise deep wood (uncommon). Pallidew: Meadow Steps blooms (common, 14.9%). Pendusk: core root galleries (common). |
| Iron Capital | Cowlwhip: tideway flats (common). Sheenink: tideway channel (common). Tongpinch: Harvest Lane meadow (common, 3.0%). |
| First Wilds | Yewcurl: Greatroot ferns (common). Rubbun: redrock scrub and dunes, fossil grit (common). Zestink: brackwater channel (common). |

## Regional early-counter run (rule 8)

The best catchable answer, by day, is the same species for all three starters in each region:

| Region | Best answer |
|---|---|
| Tidewater | Boughkin, Glasswater saltgrass, 41%, Thorn Flick ×2 |
| Terrace | Folihop, Barley lower meadow, 18%, Breeze Cut ×2 |
| Starwell | Gillsprig, Gallery Forest west, 39%, Thorn Flick ×2 |
| Fjord | Cablefry, Heather Moor peat, 19%, Static Nip ×2 |
| Canopy | Rushpip, savanna grass, 23%, Breeze Cut ×2 |
| Sky Shelf | Leerpine, Orchard groves, 17%, Sly Nip ×2 |
| Iron Capital | Rubbun, Quarry scrub, 46%, Mud Fling ×2 |
| First Wilds | Wardnub, Cinderfall ash scrub, 63%, Pebble Shot ×2 |

Every remaining bad wall is under 15%. The highest:

| Bad wall | Share | Starter it walls |
|---|---|---|
| Oakshoot | 10.4% | Tuskpup |
| Bladedart | 9.6% | Elmsprig |
| Ulubell | 7.8% | Tongpinch |
| Rivglim | 7.5% | Pallidew, Pendusk |
| Zincoil | 7.3% | Nookfern |

All others are 5.6% or less.

## Type coverage

| Type | Starters |
|---|---|
| air | Cirrip |
| astra | Urslow; Hailcub (secondary) |
| bug | Xylonip |
| dark | Pendusk, Cowlwhip |
| dragon | Rheokit (secondary) |
| electric | Rheokit |
| fighting | Lunspur, Tongpinch |
| fire | Boilcalf, Gusherpup |
| ghost | none |
| grass | Elmsprig, Nookfern, Yewcurl |
| ice | none |
| light | Pallidew |
| metal | Cogwhorl |
| normal | Pallidew (secondary) |
| poison | Zestink |
| psychic | Sheenink; Cogwhorl (secondary) |
| rock | Dunlurk, Hailcub, Tuskpup |
| terra | Kolskink, Rubbun; Dunlurk (secondary) |
| water | Bullfry, Kelpcalf; Gusherpup, Sheenink, Zestink (secondary) |

17 of the 19 types appear.

- **Ghost** is in no 3-cycle of the type chart. Ghost hits only ghost and psychic at 2×, and nothing that psychic hits at 2× hits ghost at 2×. So no starter triangle can hold it.
- **Ice** is in four cycles, but none of them is used. Terrace has no ice first stage that passes, and Canopy uses the integrator's strict air › fighting › rock. Canopy could take air › fighting › ice instead (Cirrip › Lunspur › Mimleaf, a loose cycle that passes every rule) and gain ice. Mimleaf would replace Tuskpup, one of the three rock starters.

## For the owner and STARTERS-CORE

- **Pallidew is almost a common early catch.** It is 14.9% of a first-leg habitat in Sky Shelf, just under the 15% bar. It is the only light first stage there that passes, and astra › light › dark is Sky Shelf's clearest triangle. A Sky Shelf trio without light would be dark › psychic › fighting (Pendusk, Humdrom, Pugstilt), which is Iron Capital's now.
- **Some starters fight the hall with other types' moves.** Boilcalf, Bullfry, Nookfern, Gusherpup, Kelpcalf, Lunspur, Urslow, Pallidew and Yewcurl reach their first hall at 1× only with Shoulder Bump or a move of another type. That is allowed (rule 6), but the hall is a harder fight for them.
- **Strength differs.** Base stat totals run from 296 (Rubbun) to 366 (Zestink). Speed runs from 37 to 81: Cirrip is fast and frail, while Tuskpup, Hailcub and Cogwhorl are slow. This brief forbids stat changes, so balance may want to check the spread.
- **Hub lines.** The campus travel desk names a suiting global starter per region (`content/hub/world/scripts.ts`, `suits`). That text is STARTERS-CORE's, and it no longer fits once the starter is given in the region.
- **Type-based rules only.** As in WD-COUNTERS, these checks look at types, not at stats or status moves.

`npm run check` passes on this branch: typecheck, lint, layers, purity and name scan clean; 245 test files, 3976 tests passed, 1 expected fail, 14 skipped (none of them in this track's files).
