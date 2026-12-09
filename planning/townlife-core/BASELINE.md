# TOWNLIFE-CORE baseline: offenders on 2026-12-09

Measured on `main` at 9e8795e (plus this track's checks), with `npm run townlife-report`. The checks are in `tests/sim/townlife/`; the counts below are `BASELINE` in `tests/sim/townlife/config.ts`, which `enforce.test.ts` holds as a ceiling until the integrator turns enforcement on (see `STATUS.md`).

| Check | Offenders | Of |
|---|---|---|
| Town pairs with layout similarity above 0.55 | 65 | 1,081 pairs of 47 towns |
| Routes between two towns with no story trigger or scripted beat | 35 | 46 routes |
| Towns with no quest giver | 39 | 47 towns |
| Towns in a plan template (hall zone and road band) shared by more than 3 towns | 37 | 47 towns |
| Gate-village pairs with layout similarity above 0.40 | 21 | 28 pairs of 8 gate villages |
| Towns with the hall in the top third, beyond half of the towns with a hall | 18 (36 of 37 at the top) | 37 towns with a hall |
| Doors, warp arrivals and quest givers cut off once every sign, NPC and trainer is placed (enforced at 0 from the start) | 0 | every town and route warp and gate, every quest giver |
| Towns whose mending house or store is the same room as another town's (counted once per room) | 100 | 50 mending houses, 50 stores |

## How each check measures

- **Layout similarity.** Each town map is reduced to five layout classes per tile (water, roofed building, other solid, wild grass, open ground; tile art ignored), resampled to 24 × 24, and compared pairwise with Cohen's kappa (agreement beyond what the mix of classes would give by chance), taking the best of the four mirrorings. 1.0 = the same plan; the median pair scored 0.35. Pairs above 0.55 were inspected and were visibly one template (the same tree ring, a road across the middle, buildings in the same rows). The threshold is `LAYOUT_SIMILARITY_MAX` in `analysis.ts`.
- **Town templates** (added after the integrator's audit of 2026-12-09). Tile overlap misses two plan habits, so each town also gets a template: the 3 × 3 zone of its hall door, and its road band (a row or column through the middle half of the map that is open ground for at least 90% of its length: `h`, `v`, `hv` or `none`). At most three towns may share a template; at most half the towns with a hall may have it in the top third. Gate villages (each region's `hubArea`) are compared with the layout measure at a stricter 0.40. 45 of 47 towns have a road band; the report lists them.
- **Route beats.** A route is a `route`-kind area that, walking through routes only, reaches two or more towns. A beat is an `enterArea` or `enterTile` trigger in that area (a story scene, a set-piece, a roadblock), an `interact` trigger that starts a quest, sets a flag or gives an item (not a trainer battle, not plain chatter), or a quest find (an item with `when`). Story scenes count through `gameStoryTriggers()`.
- **Quest givers.** An `interact` trigger in the town or one of its interiors whose script runs a `quest` command, or a quest whose definition names a giver in the town (`questChain`, `sideQuest`).
- **Service interiors.** A fingerprint of each `<town>-mending-house` and `<town>-store` area: its ground and overhead rows, its legend (tile names and flags), and each object's kind, id and tile. Names and warps are left out. Two towns with the same fingerprint share a room.

## By region

| Region | Similar town pairs involving it | Routes without a beat | Towns without a quest giver | Shared mending houses | Shared stores |
|---|---|---|---|---|---|
| canopy | 7 | 3 | 4 | 6 | 6 |
| first-wilds | 7 | 5 | 5 | 6 | 6 |
| fjord | 7 | 4 | 4 | 6 | 6 |
| iron-capital | 20 | 4 | 7 | 8 | 8 |
| sky-shelf | 6 | 4 | 4 | 6 | 6 |
| starwell | 23 | 6 | 5 | 6 | 6 |
| terrace | 23 | 5 | 5 | 6 | 6 |
| tidewater | 17 | 4 | 5 | 6 | 6 |

A pair between two regions counts once for each region. Venues with service rooms (halo-spire, northsound, sunspire) count in the room columns.

## Offenders

### Town pairs above 0.55 of 47 towns: 65

- driftmere ~ lattice: 0.73
- anchorrest ~ lattice: 0.68
- reedmouth ~ rootgather: 0.68
- cinder-gate ~ mossgate: 0.67
- mistcloister ~ old-quarter: 0.66
- cinder-gate ~ grassreach: 0.65
- canyonmouth ~ saltreach: 0.63
- anchorrest ~ driftmere: 0.63
- mossgate ~ saltreach: 0.63
- cinder-gate ~ saltreach: 0.63
- rootfall ~ saltreach: 0.63
- mistcloister ~ wayspring: 0.62
- reefmouth ~ saltstair: 0.62
- lattice ~ tethergreen: 0.61
- upriver-mill ~ wayhearth: 0.61
- old-quarter ~ quarrytown: 0.61
- fogwharf ~ harrowhaven: 0.61
- stepvale ~ upriver-mill: 0.61
- canyonmouth ~ wayspring: 0.61
- grassreach ~ saltreach: 0.61
- barleygate ~ wayspring: 0.60
- anchorrest ~ tethergreen: 0.60
- canyonmouth ~ cinder-gate: 0.60
- beaconholm ~ fogwharf: 0.59
- barleygate ~ canyonmouth: 0.59
- cinder-gate ~ wayspring: 0.59
- mistcloister ~ stepvale: 0.59
- canyonmouth ~ stepvale: 0.59
- driftmere ~ tethergreen: 0.59
- fogwharf ~ gullwick: 0.58
- stonecircle ~ upriver-mill: 0.58
- barleygate ~ grassreach: 0.58
- cinder-gate ~ wayhearth: 0.58
- canyonmouth ~ upriver-mill: 0.58
- foundry-ward ~ upriver-mill: 0.58
- upriver-mill ~ wayspring: 0.58
- canyonmouth ~ mistcloister: 0.58
- saltreach ~ wayspring: 0.58
- stepvale ~ wayhearth: 0.57
- canyonmouth ~ grassreach: 0.57
- mistcloister ~ stonecircle: 0.57
- stepvale ~ wayspring: 0.57
- canyonmouth ~ old-quarter: 0.57
- beaconholm ~ canal-ward: 0.57
- fogwharf ~ saltstair: 0.57
- barleygate ~ mossgate: 0.57
- saltreach ~ upriver-mill: 0.57
- barleygate ~ cinder-gate: 0.57
- mistcloister ~ wayhearth: 0.57
- mistcloister ~ quarrytown: 0.56
- barleygate ~ old-quarter: 0.56
- quarrytown ~ timberfall: 0.56
- grainhold ~ quarrytown: 0.56
- harrowhaven ~ steamholt: 0.56
- cinder-gate ~ upriver-mill: 0.56
- gullwick ~ harrowhaven: 0.56
- foundry-ward ~ old-quarter: 0.56
- grassreach ~ mossgate: 0.55
- barleygate ~ mistcloister: 0.55
- mistcloister ~ upriver-mill: 0.55
- cinder-gate ~ mistcloister: 0.55
- beaconholm ~ harrowhaven: 0.55
- grainhold ~ timberfall: 0.55
- mistcloister ~ saltreach: 0.55
- sinkward ~ upriver-mill: 0.55

### Routes without a beat of 46: 35

- terrace/barley-terraces (joins mirrormere, mistcloister, stepvale)
- first-wilds/brackwater-estuary (joins reedmouth, stonecircle)
- canopy/broadgrass-savanna (joins highbough, rootfall)
- terrace/broken-aqueduct (joins saltstair, stepvale)
- first-wilds/cinderfall-road (joins emberroot, stonecircle)
- fjord/cliff-walk (joins beaconholm, harrowhaven, pinecrest)
- terrace/cloudwood (joins mirrormere, mistcloister, stepvale)
- first-wilds/dawnstep-plain (joins emberroot, stonecircle)
- starwell/fog-coast (joins fogwharf, grassreach)
- tidewater/fogreed-maze (joins lantern-market, saltreach, stiltmoor, upriver-mill)
- sky-shelf/frostcap-reach (joins driftmere, lattice, undershore)
- starwell/gallery-forest (joins fogwharf, grassreach)
- fjord/glacier-field (joins pinecrest, steamholt)
- terrace/glacier-lake (joins mirrormere, mistcloister, stepvale)
- starwell/glass-dunes (joins canyonmouth, oasis-rest)
- first-wilds/greatroot-fringe (joins reedmouth, rootgather)
- fjord/harrow-strand (joins beaconholm, harrowhaven, pinecrest)
- iron-capital/harvest-lane (joins grainhold, old-quarter, timberfall)
- terrace/icefall-pass (joins mirrormere, mistcloister, stepvale)
- sky-shelf/kiln-atoll (joins anchorrest, driftmere)
- sky-shelf/lee-scrub (joins driftmere, lattice, undershore)
- tidewater/leeward-dunes (joins delta-crown, saltreach)
- canopy/lianaway (joins highbough, rootfall)
- starwell/observatory-range (joins canyonmouth, starwell)
- sky-shelf/orchard-rise (joins driftmere, lattice, undershore)
- iron-capital/quarry-track (joins grainhold, quarrytown)
- tidewater/ricegrass-floodplain (joins lantern-market, saltreach, stiltmoor, upriver-mill)
- first-wilds/rimewind-pass (joins mirror-lake, stonecircle)
- tidewater/rootwater-mangrove (joins lantern-market, saltreach, stiltmoor, upriver-mill)
- iron-capital/sawmill-trail (joins grainhold, old-quarter, timberfall)
- canopy/scrubreach (joins reefmouth, sinkward)
- starwell/slot-canyon (joins canyonmouth, starwell)
- starwell/steppe-road (joins grassreach, oasis-rest)
- iron-capital/tideway-cut (joins canal-ward, portwatch)
- fjord/vent-fields (joins pinecrest, steamholt)

### Towns without a quest giver of 47: 39

- beaconholm
- canal-ward
- canyonmouth
- cinder-gate
- cradlewater
- delta-crown
- driftmere
- emberroot
- fogwharf
- grainhold
- grassreach
- gullwick
- highbough
- lantern-market
- lattice
- mirror-lake
- mirrormere
- mistcloister
- mossgate
- old-quarter
- pinecrest
- portwatch
- quarrytown
- reedmouth
- reefmouth
- rootgather
- ropehang
- saltreach
- saltstair
- sinkward
- starwell
- steamholt
- stepvale
- tethergreen
- timberfall
- undershore
- upriver-mill
- wayhearth
- wayspring

### Towns sharing a room: 100; groups: 5

- mending-house × 50: anchorrest, barleygate, beaconholm, canal-ward, canyonmouth, cinder-gate, cradlewater, delta-crown, driftmere, emberroot, fogwharf, foundry-ward, grainhold, grassreach, gullwick, halo-spire, harrowhaven, highbough, lantern-market, lattice, mirror-lake, mirrormere, mistcloister, mossgate, northsound, oasis-rest, old-quarter, pinecrest, portwatch, quarrytown, reedmouth, reefmouth, rootfall, rootgather, ropehang, saltreach, saltstair, sinkward, starwell, steamholt, stepvale, stiltmoor, stonecircle, sunspire, tethergreen, timberfall, undershore, upriver-mill, wayhearth, wayspring
- store × 20: anchorrest, canal-ward, cinder-gate, driftmere, foundry-ward, grainhold, halo-spire, highbough, lattice, mossgate, old-quarter, portwatch, quarrytown, reefmouth, rootfall, sinkward, sunspire, tethergreen, timberfall, undershore
- store × 18: barleygate, cradlewater, delta-crown, emberroot, lantern-market, mirror-lake, mirrormere, mistcloister, reedmouth, rootgather, ropehang, saltreach, saltstair, stepvale, stiltmoor, stonecircle, upriver-mill, wayhearth
- store × 6: beaconholm, gullwick, harrowhaven, northsound, pinecrest, steamholt
- store × 6: canyonmouth, fogwharf, grassreach, oasis-rest, starwell, wayspring

### towns in a template shared by more than 3: 37; templates: 5
- hall top-centre · road h × 12: anchorrest, beaconholm, driftmere, emberroot, fogwharf, harrowhaven, lattice, reedmouth, reefmouth, rootgather, steamholt, stiltmoor
- hall top-right · road hv × 9: foundry-ward, grainhold, mirror-lake, mistcloister, oasis-rest, pinecrest, sinkward, timberfall, upriver-mill
- hall top-centre · road hv × 6: canyonmouth, grassreach, highbough, rootfall, saltreach, stepvale
- hall none · road hv × 6: cinder-gate, delta-crown, gullwick, mossgate, wayhearth, wayspring
- hall top-left · road hv × 4: old-quarter, quarrytown, ropehang, stonecircle

### towns with the hall in the top third, of 37 with a hall: 36
- anchorrest
- beaconholm
- canal-ward
- canyonmouth
- driftmere
- emberroot
- fogwharf
- foundry-ward
- grainhold
- grassreach
- harrowhaven
- highbough
- lantern-market
- lattice
- mirror-lake
- mistcloister
- oasis-rest
- old-quarter
- pinecrest
- portwatch
- quarrytown
- reedmouth
- reefmouth
- rootfall
- rootgather
- ropehang
- saltreach
- saltstair
- sinkward
- steamholt
- stepvale
- stiltmoor
- stonecircle
- timberfall
- undershore
- upriver-mill

### gate-village pairs above 0.4: 21
- cinder-gate ~ mossgate: 0.67
- barleygate ~ wayspring: 0.60
- cinder-gate ~ wayspring: 0.59
- cinder-gate ~ wayhearth: 0.58
- barleygate ~ mossgate: 0.57
- barleygate ~ cinder-gate: 0.57
- mossgate ~ wayspring: 0.54
- wayhearth ~ wayspring: 0.53
- cinder-gate ~ gullwick: 0.52
- mossgate ~ wayhearth: 0.52
- barleygate ~ wayhearth: 0.51
- gullwick ~ wayspring: 0.50
- gullwick ~ mossgate: 0.49
- barleygate ~ cradlewater: 0.49
- barleygate ~ gullwick: 0.48
- cradlewater ~ gullwick: 0.48
- cradlewater ~ wayspring: 0.45
- gullwick ~ wayhearth: 0.44
- cradlewater ~ mossgate: 0.42
- cradlewater ~ wayhearth: 0.42
- cinder-gate ~ cradlewater: 0.40
