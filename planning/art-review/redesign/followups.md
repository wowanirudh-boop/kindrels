# Follow-ups from the creature redesign (T23b)

Integrator rulings of 2026-12-07; fixes are assigned later.

## Concept repeats (for the blind review)

- **Slushtusk** (P13): a giant ice beaver, a repeat of Jamkit (P07), which keeps the beaver.
- **Mythroll** (P09): an armadillo, a repeat of Ferrumble (P04).
- **Pagorime** (P11, Pagofin's final stage): a walrus, a repeat of Kragtitan (P07), which keeps the walrus.
- **Tuskfloe** (Tuskpup's regional branch): still reads close to a seal (T23b-d's note).

## Region wild and dig tables that disagree with the briefs

53 slot entries in the families touched by T23b-b, c, d and the kit fix. Each share's set is identical before and after its merge, so none comes from the redesign. Brief climates are each family's `data.ts` habitats (generated from the brief's habitat words).

### Wrong climate (25)

| Habitat (climate) | Form | Brief climates |
|---|---|---|
| canopy/savanna-grass (plains) | moxidart | forest |
| canopy/sinkhole-galleries (forest, underground) | meltbead | hot |
| canopy/sinkhole-dig (forest, underground) | jotquoll | arid/plains + underground |
| canopy/sinkhole-dig (forest, underground) | loamsnout | cold/plains |
| canopy/scrubreach-thorns (arid) | charlug | forest/plains |
| canopy/caldera-ash (hot) | charlug | forest/plains |
| canopy/lava-tubes-dig (hot, underground) | oozeskip | coast/forest + underground |
| canopy/lava-tubes-dig (hot, underground) | jotquoll | arid/plains + underground |
| first-wilds/cinderfall-ashscrub (hot) | logcub | cold/forest |
| first-wilds/cinderfall-ashscrub (hot) | charlug | forest/plains |
| first-wilds/firstnest-embers (hot) | charlug | forest/plains |
| first-wilds/dawnstep-longgrass (plains) | twigjab | cold/hot |
| first-wilds/rimewind-snowdrift (cold) | veerpip | arid |
| first-wilds/redrock-scrub (arid) | tuskpup | cold/coast |
| first-wilds/redrock-scrub (arid) | lunspur | cold/coast/forest |
| first-wilds/redrock-scrub (arid) | vanacurl | plains + underground |
| first-wilds/fossil-grit (arid) | eonfern | plains |
| first-wilds/fossil-grit (arid) | vanacurl | plains + underground |
| first-wilds/hollow-echoes (arid, underground) | ulubell | plains |
| first-wilds/hollow-echoes (arid, underground) | tuskpup | cold/coast |
| first-wilds/hollow-echoes (arid, underground) | asterfist | cold/forest/plains + underground |
| sky-shelf/shard-fields (cold) | ulubell | plains |
| sky-shelf/core-root-dig (coast, underground) | umbersnout | plains |
| starwell/crater-core-dig (hot, underground) | jotquoll | arid/plains + underground |
| starwell/starfall-vault-dig (cold, underground) | jotquoll | arid/plains + underground |

### Climate fits, but the brief is not underground (28)

Dig and gallery tables placing forms whose brief has no underground habitat.

| Habitat (climate) | Form | Brief climates |
|---|---|---|
| canopy/sinkhole-galleries (forest, underground) | micaflit | forest |
| canopy/lava-tubes-gallery (hot, underground) | meltbead | hot |
| canopy/lava-tubes-gallery (hot, underground) | oastchick | coast/forest/hot/plains |
| first-wilds/hollow-dig (arid, underground) | hailcub | arid/hot |
| first-wilds/magma-dig (hot, underground) | hailcub | arid/hot |
| first-wilds/magma-dig (hot, underground) | wardnub | arid/hot |
| first-wilds/glowroot-hollow (forest, underground) | lampip | cold/coast/forest/plains |
| iron-capital/mines-galleries (arid, underground) | jaspling | arid |
| iron-capital/metro-tunnel (plains, underground) | scrapmutt | plains |
| iron-capital/bunker-halls (plains, underground) | silkchime | plains |
| iron-capital/bunker-halls (plains, underground) | ulubell | plains |
| iron-capital/bunker-dig (cold, underground) | tuskpup | cold/coast |
| iron-capital/bunker-dig (cold, underground) | jamkit | cold/coast |
| sky-shelf/core-upper-galleries (hot, underground) | oastchick | coast/forest/hot/plains |
| sky-shelf/core-upper-dig (hot, underground) | hailcub | arid/hot |
| sky-shelf/core-heart-dig (cold, underground) | loamsnout | cold/plains |
| starwell/sun-tombs-galleries (arid, underground) | hauntmite | arid |
| starwell/sun-tombs-dig (arid, underground) | gritfluff | arid/coast/plains |
| starwell/sun-tombs-dig (arid, underground) | hailcub | arid/hot |
| starwell/crater-core-tubes (hot, underground) | hailcub | arid/hot |
| starwell/crater-core-dig (hot, underground) | hailcub | arid/hot |
| starwell/starfall-vault-dig (cold, underground) | jamkit | cold/coast |
| terrace/cellar-galleries (forest, underground) | lampip | cold/coast/forest/plains |
| terrace/ice-caves-galleries (cold, underground) | tuskpup | cold/coast |
| terrace/ice-caves-dig (cold, underground) | loamsnout | cold/plains |
| terrace/ice-caves-dig (cold, underground) | tuskpup | cold/coast |
| tidewater/steamvent-chamber (hot, underground) | oastchick | coast/forest/hot/plains |
| tidewater/steamvent-dig (hot, underground) | hailcub | arid/hot |
