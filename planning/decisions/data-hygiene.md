# Data hygiene (round after T23d): minor decisions and record

Track T23d, round 2, 2026-12-07. Base: `claude/integ-w17` (0813d20), pushed to `claude/T23d` (integrator's choice (a)). Each entry gives the decision, then the rationale.

## 1. Wild slots in a climate their form does not live in

**Measure.** A slot misfits when its habitat's `climate` is not among the form's `climates`, or the habitat is underground and the form's `underground` is false. Both come from the form's `data.ts` `habitats`, which the generator derives from the brief's habitat words (`CLIMATE_WORDS`, `UNDERGROUND_WORDS` in `tools/family-data/build.ts`). All 8 regions' `HabitatDef` tables were checked.

**Counts.** Slots go from 184 to 48, covering 118 forms before and 33 after; the table counts one row per slot.

| Region | Climate before → after | Underground before → after | Total before → after |
|---|---|---|---|
| canopy | 29 → 8 | 9 → 5 | 38 → 13 |
| first-wilds | 49 → 6 | 7 → 9 | 56 → 15 |
| fjord | 0 → 0 | 0 → 0 | 0 → 0 |
| iron-capital | 0 → 0 | 24 → 2 | 24 → 2 |
| sky-shelf | 6 → 5 | 12 → 3 | 18 → 8 |
| starwell | 6 → 4 | 16 → 0 | 22 → 4 |
| terrace | 0 → 0 | 11 → 0 | 11 → 0 |
| tidewater | 0 → 0 | 15 → 6 | 15 → 6 |
| **all** | 90 → 23 | 94 → 25 | **184 → 48** |

**Method.** Five sub-agents edited one or two regions each, and only the region habitat tables. A misfit slot was moved to the closest fitting habitat in the same region, at that habitat's level band. Where the form already spawns somewhere fitting, the misfit slot was dropped instead.
- **Fitting forms added:** where a habitat would otherwise have fallen under its minimum, forms that fit it were added.
- **What did not change:** no brief, `data.ts`, pin, catalog or stat changed.
- **Rules kept:** every region keeps its tests, including every wild catalog form spawning somewhere, at least 10% of slots underground, rarity caps and level bands.
- **Exception lists:** one test exception was removed (Sky Shelf `umbersnout@core-root-dig`). None was added. No other region test had a misfit exception list.
- **Rationale:** this is data only, as the integrator asked. Editing brief habitat words would also move learnsets, because the generator reads those words for coverage moves.

**Side effects:**
- **Thin underground habitats.** These now hold only 1–2 forms, because the catalog has very few cold or hot underground forms:
  - Iron Capital mines and bunker digs;
  - Terrace ice caves;
  - Starwell vaults (nacrab only).
- **Larger surface habitats.** Some surface habitats absorbed the moved slots:
  - Iron Capital harvest-meadow (23 → 32 slots);
  - First Wilds dawnstep meadows;
  - Tidewater eveningtide-saltgrass.
- No test sets a per-habitat minimum in those regions.

### Remaining 48 misfit slots (left on purpose)

| Region | Habitat | Form | Form climates | Likely cause |
|---|---|---|---|---|
| canopy | reef-water (coast) | langlet | cold/forest | no fitting habitat in the region, or brief wording |
| canopy | river-caves-pool (coast, underground) | newtflick | cold + underground | no fitting habitat in the region, or brief wording |
| canopy | river-caves-pool (coast, underground) | irnscute | cold/plains | no fitting habitat in the region, or brief wording |
| canopy | river-caves-gallery (coast, underground) | chasmole | plains + underground | brief has no climate word (fallback plains); brief names this place |
| canopy | river-caves-gallery (coast, underground) | illumite | plains + underground | brief has no climate word (fallback plains); brief names this place |
| canopy | sinkhole-galleries (forest, underground) | newtflick | cold + underground | no fitting habitat in the region, or brief wording |
| canopy | frostcap-summit (cold) | rivglim | plains | brief has no climate word (fallback plains); brief names this place |
| canopy | lava-tubes-gallery (hot, underground) | meltbead | hot | no hot underground form in the catalog |
| canopy | lava-tubes-gallery (hot, underground) | oasthatch | coast/forest/hot/plains | no hot underground form in the catalog |
| canopy | lava-tubes-gallery (hot, underground) | outcrag | arid/forest/hot/plains | no hot underground form in the catalog |
| canopy | lava-tubes-dig (hot, underground) | clodskip | coast/hot/plains | no hot underground form in the catalog |
| canopy | lava-tubes-dig (hot, underground) | jotquoll | arid/plains + underground | no fitting habitat in the region, or brief wording |
| canopy | lava-tubes-dig (hot, underground) | lodestride | cold/hot | no hot underground form in the catalog |
| first-wilds | dawnstep-longgrass (plains) | twigjab | cold/hot | no fitting habitat in the region, or brief wording |
| first-wilds | fossil-grit (arid) | vanacurl | plains + underground | brief has no climate word (fallback plains); brief names this place |
| first-wilds | hollow-echoes (arid, underground) | velkit | plains + underground | brief has no climate word (fallback plains); brief names this place |
| first-wilds | hollow-echoes (arid, underground) | ulubell | plains | brief has no climate word (fallback plains); brief names this place |
| first-wilds | hollow-dig (arid, underground) | hailcub | arid/hot | brief names an underground place the word list misses (or kept for the 10% underground rule) |
| first-wilds | hollow-dig (arid, underground) | crinoplume | coast + underground | no fitting habitat in the region, or brief wording |
| first-wilds | magma-gallery (hot, underground) | hexember | hot/plains | no hot underground form in the catalog |
| first-wilds | magma-gallery (hot, underground) | wardnub | arid/hot | no hot underground form in the catalog |
| first-wilds | magma-gallery (hot, underground) | oasthatch | coast/forest/hot/plains | no hot underground form in the catalog |
| first-wilds | magma-gallery (hot, underground) | roastork | hot/plains | no hot underground form in the catalog |
| first-wilds | magma-dig (hot, underground) | hailcub | arid/hot | no hot underground form in the catalog |
| first-wilds | magma-dig (hot, underground) | hexember | hot/plains | no hot underground form in the catalog |
| first-wilds | magma-dig (hot, underground) | wardnub | arid/hot | no hot underground form in the catalog |
| first-wilds | magma-dig (hot, underground) | roastork | hot/plains | no hot underground form in the catalog |
| first-wilds | glowroot-pools (forest, underground) | zincoil | plains + underground | brief has no climate word (fallback plains); brief names this place |
| iron-capital | metro-tunnel (plains, underground) | sumpcrawl | plains | brief has no climate word (fallback plains); brief names this place |
| iron-capital | bunker-halls (plains, underground) | silkchime | plains | brief has no climate word (fallback plains); brief names this place |
| sky-shelf | shard-fields (cold) | ulubell | plains | brief has no climate word (fallback plains); brief names this place |
| sky-shelf | falls-pool (coast) | purlgob | plains | brief has no climate word (fallback plains); brief names this place |
| sky-shelf | falls-pool (coast) | rillseal | plains | brief has no climate word (fallback plains); brief names this place |
| sky-shelf | core-upper-galleries (hot, underground) | phosella | hot | no hot underground form in the catalog |
| sky-shelf | core-upper-galleries (hot, underground) | oasthatch | coast/forest/hot/plains | no hot underground form in the catalog |
| sky-shelf | core-upper-dig (hot, underground) | hailcub | arid/hot | no hot underground form in the catalog |
| sky-shelf | core-heart-galleries (cold, underground) | pebblume | plains | brief has no climate word (fallback plains); brief names this place |
| sky-shelf | core-root-galleries (coast, underground) | pendusk | plains | brief has no climate word (fallback plains); brief names this place |
| starwell | sun-tombs-galleries (arid, underground) | gravebat | plains + underground | brief has no climate word (fallback plains); brief names this place |
| starwell | sun-tombs-galleries (arid, underground) | chasmole | plains + underground | brief has no climate word (fallback plains); brief names this place |
| starwell | crater-core-tubes (hot, underground) | zincoil | plains + underground | brief has no climate word (fallback plains); brief names this place |
| starwell | crater-core-dig (hot, underground) | zincoil | plains + underground | brief has no climate word (fallback plains); brief names this place |
| tidewater | steamvent-chamber (hot, underground) | oasthatch | coast/forest/hot/plains | no hot underground form in the catalog |
| tidewater | steamvent-chamber (hot, underground) | tektibun | coast/hot | no hot underground form in the catalog |
| tidewater | steamvent-chamber (hot, underground) | ruckspur | hot | no hot underground form in the catalog |
| tidewater | steamvent-chamber (hot, underground) | cindrime | cold/hot | no hot underground form in the catalog |
| tidewater | steamvent-dig (hot, underground) | hailcub | arid/hot | no hot underground form in the catalog |
| tidewater | steamvent-dig (hot, underground) | clodskip | coast/hot/plains | no hot underground form in the catalog |

### Proposed fixes for the integrator (not applied)

1. **Generator word lists** (`tools/family-data/build.ts`). These would change other families' generated `habitats`, and for underground also branch conditions, so they need a ruling.
   - **A matching bug:** `\bheat` matches "heath". This gives twigjab its cold/hot climates.
   - **Plains:** add `grass`, `savanna`.
   - **Hot:** add `caldera`.
   - **Arid:** add `fossil cliff`.
   - **Forest:** add `giant tree`, `jungle sinkhole`.
   - **Underground:** add `lava tube`, `sinkhole`, `sewer`, `sump`, `bunker`, `shaft`, `cellar`, `crevice`.
   - **Coast:** `fjord` should also count as coast; consider `waterfall|pool|spray` too.
   - **Fallback:** about a dozen briefs match no climate word and fall back to plains (for example vanacurl, velkit, rivglim, rushpip, pebblume, pendusk).
2. **Pins**, which T23d may not change:
   - **underground true:** oasthatch ("caldera lava tubes"), sumpcrawl ("sewers", "metro sumps").
   - **Climate additions:**
     - ulubell + cold;
     - gravebat + arid;
     - chasmole + arid or coast;
     - mindstomp + plains ("savanna-edge raptor");
     - cymbolt + coast ("lighthouse", "headlands").
3. **Catalog:** chasmole names no Canopy place, so remove it from Canopy's catalog. irnscute has no cold or plains water habitat in Canopy.
4. **Content gap:** the catalog has almost no hot underground forms (obsipede and impkin only) and very few cold underground ones. The lava-tube and magma chambers keep hot surface forms until briefs or forms provide them.
5. **impkin:** its `underground: true` comes only from "mine tips", which are surface spoil heaps; it is likely a false positive.

## 2. Stale data.ts (generator output differs from the committed file)

**Before:** 16 families' committed `data.ts` differed from a rerun of the generator.

**7 renamed families: fixed with no data change.** spurbrawl, crinoplume, conewraith, oasthatch, muckdrift, cowlwhip and sablepinch were renamed in integ-w17 without `SEED_IDS` entries, so a rerun reseeded them and moved stats, totals and learnsets. Their old ids are now in `SEED_IDS` (`tools/family-data/overrides.ts`). The generator then reproduces their committed `data.ts` byte for byte. Rationale: a rename must not change data (the rule of the N1 rename wave).

**9 families: not regenerated, waiting for the integrator's ok.** bloomote, bristlepig, bullfry, cirrip, delfkid, dimnook, dipotter, dunlurk and impkin. Their briefs were edited in T23b-a after their data was generated.
- **What changes:** stat spreads within the same totals, catalog text and briefVersion.
- **What does not change:** types, learnsets, move plans, teachables, talents, evolutions and habitats.
- **Options:** accept the regeneration, or pin these families like the other redesigns, so stats stay and only the text updates.

Field changes if regenerated (from the generator diff; catalog text also changes for 7 of the 9, and is not listed per line):

| Family | Form | Field | Change |
|---|---|---|---|
| bloomote | (provenance) | briefVersion | 1 → 2 |
| bloomote | bloomjelly | base | hp 68→66 atk 73→72 def 73→72 spa 136→133 spd 80→78 spe 66→75 (total 496→496) |
| bristlepig | (provenance) | briefVersion | 1 → 2 |
| bristlepig | bristletusk | base | hp 115→105 atk 117→118 def 77→78 spa 73→74 spd 73→74 spe 68→74 (total 523→523) |
| bullfry | (provenance) | briefVersion | 1 → 2 |
| cirrip | (provenance) | briefVersion | 1 → 2 |
| delfkid | (provenance) | briefVersion | 1 → 2 |
| delfkid | delfcrag | base | hp 68→77 atk 112→111 def 127→126 spa 77→76 spd 77→76 spe 77→72 (total 538→538) |
| dimnook | (provenance) | briefVersion | 1 → 2 |
| dimnook | dimvault | base | hp 75→83 atk 113→112 def 97→96 spa 71→70 spd 71→70 spe 84→80 (total 511→511) |
| dipotter | (provenance) | briefVersion | 1 → 2 |
| dipotter | dipmoraine | base | hp 92→99 atk 133→130 def 77→85 spa 73→71 spd 89→86 spe 81→74 (total 545→545) |
| impkin | (provenance) | briefVersion | 1 → 2 |
| impkin | impolith | base | hp 84→81 def 79→89 spa 89→88 spd 81→75 (total 503→503) |
| impkin | impugil | base | hp 92→81 atk 110→114 def 71→79 spa 80→78 spd 79→77 spe 71→74 (total 503→503) |
| impkin | impulsite | base | hp 80→81 atk 93→95 def 92→85 spa 84→86 spd 74→75 spe 80→81 (total 503→503) |
| impkin | impcinder | base | atk 102→104 def 72→73 spa 94→89 spd 76→77 spe 76→77 (total 503→503) |

**After:** 9 stale, waiting for the ruling above. The other 383 families' committed data equal the generator output.

## 3. Integrator rulings applied (follow-up)

The integrator's rulings on the proposals above:

- **Stale data.ts: pinned.** The 9 families (bloomote, bristlepig, bullfry, cirrip, delfkid, dimnook, dipotter, dunlurk, impkin) are in `tools/family-data/pins.ts`, pinned to the brief each `data.ts` was last generated from.
  - Their regenerated `data.ts` now changes only briefVersion and catalog text.
  - impkin needed its v1 brief (e66d36b9) and a form-id rekey (impyre → impcinder, from the N1 rename).
  - Result: every family's committed `data.ts` now equals the generator output.
- **Generator: only the heath bug is fixed.** The hot word `heat` became `heat(?!h)`, so "heath" and "heather" no longer read as hot ("heated" still does).
  - The regenerated diff is climates only, in the 11 families the bug hit:
    - kalfrost, kaurelle, lycespin, quarrox: cold/hot/plains → cold/plains (lycespin also keeps arid);
    - kandlit, kizzgrub, kuprapede, quagback: hot → plains;
    - knotnymph: forest/hot → forest;
    - lyngdrone: cold/forest/hot → cold/forest;
    - twigjab: cold/hot → cold.
  - Nothing else changed in any family.
  - The broader word-list additions in §1 are **rejected for now**; they are logged as a post-release proposal.
- **Pin climate edits: accepted.** Each adds a habitat phrase whose words match a climate or underground word but no type word, so stats and learnsets stay the same.

  | Family | Habitat phrase added | Climate change |
  |---|---|---|
  | oasthatch | "caldera lava tubes (underground)" | now underground |
  | sumpcrawl | "flooded metro sumps (underground)" | now underground |
  | ulubell | "bare island peaks" | now cold |
  | gravebat | "desert ledges" | now arid |
  | chasmole | "lagoon shores", "wet valley meadows" | now coast and plains |
  | mindstomp | "open plains" | adds plains |
  | cymbolt | "lighthouse coast" | adds coast |

  - **Why coast for chasmole:** coast fits its wetland design (peat banks, flooded catacombs; star-nosed moles are wetland animals). Plains keeps its Fjord copper-mine slot valid. Arid fits nothing in its brief.
- **impkin stays underground** (ruling d): it is one of only two hot underground forms.
- **Drop chasmole from Canopy (ruling c): blocked; needs a new ruling.** It conflicts with binding GDD §4: every region has exactly 200 forms (60 exclusive + 140 shared), and chasmole's shared slot sh-2-58 puts 2 forms in Canopy.
  - **Only compliant fix:** a swap. Chasmole goes from 4 regions to 3, and a two-form shared family now in 3 regions gains Canopy, which keeps the counts and the tier mix.
  - **Candidates:**
    - jinxnip (coast/forest, underground; fits Canopy's river caves; proposed);
    - leerpine;
    - zirbud.
  - **Until then:** chasmole stays in Canopy; with its new coast climate, its Canopy slot fits.
- **Misfit re-count after these changes.** The heath fix and the ulubell and chasmole pins uncovered 14 new misfits, mostly forms the bug had made "hot" in hot habitats, 6 of them in Fjord's vents. All 14 were moved, and the vents were refilled with hot forms of Fjord's catalog. chasmole's Starwell slot moved from the arid tombs to fog-coast-reeds.
  - **Test exception removed:** Sky Shelf `ulubell@shard-fields` (ulubell is now cold and fits).

**Final count: 184 → 39 misfit slots.**

| Region | Climate | Underground | Total |
|---|---|---|---|
| canopy | 7 | 4 | 11 |
| first-wilds | 6 | 8 | 14 |
| fjord | 0 | 0 | 0 |
| iron-capital | 0 | 1 | 1 |
| sky-shelf | 4 | 2 | 6 |
| starwell | 2 | 0 | 2 |
| terrace | 0 | 0 | 0 |
| tidewater | 0 | 5 | 5 |
| **all** | 19 | 20 | **39** |

### Remaining 39 misfit slots (left on purpose; this list replaces the one in §1)

Causes, as in §1:
- **Hot underground:** almost no hot underground forms exist, so magma chambers and lava tubes keep hot surface forms.
- **Plains by fallback:** some briefs name these places but contain no climate word, so they default to plains.
- **10% underground rule:** some slots are needed to keep at least 10% of a region's slots underground.

| Region | Habitat | Form | Form climates |
|---|---|---|---|
| canopy | reef-water (coast) | langlet | cold/forest |
| canopy | river-caves-pool (coast, underground) | newtflick | cold + underground |
| canopy | river-caves-pool (coast, underground) | irnscute | cold/plains |
| canopy | river-caves-gallery (coast, underground) | illumite | plains + underground |
| canopy | sinkhole-galleries (forest, underground) | newtflick | cold + underground |
| canopy | frostcap-summit (cold) | rivglim | plains |
| canopy | lava-tubes-gallery (hot, underground) | meltbead | hot |
| canopy | lava-tubes-gallery (hot, underground) | outcrag | arid/forest/hot/plains |
| canopy | lava-tubes-dig (hot, underground) | clodskip | coast/hot/plains |
| canopy | lava-tubes-dig (hot, underground) | jotquoll | arid/plains + underground |
| canopy | lava-tubes-dig (hot, underground) | lodestride | cold/hot |
| first-wilds | dawnstep-longgrass (plains) | twigjab | cold |
| first-wilds | fossil-grit (arid) | vanacurl | plains + underground |
| first-wilds | hollow-echoes (arid, underground) | velkit | plains + underground |
| first-wilds | hollow-echoes (arid, underground) | ulubell | cold |
| first-wilds | hollow-dig (arid, underground) | hailcub | arid/hot |
| first-wilds | hollow-dig (arid, underground) | crinoplume | coast + underground |
| first-wilds | magma-gallery (hot, underground) | hexember | hot/plains |
| first-wilds | magma-gallery (hot, underground) | wardnub | arid/hot |
| first-wilds | magma-gallery (hot, underground) | roastork | hot/plains |
| first-wilds | magma-dig (hot, underground) | hailcub | arid/hot |
| first-wilds | magma-dig (hot, underground) | hexember | hot/plains |
| first-wilds | magma-dig (hot, underground) | wardnub | arid/hot |
| first-wilds | magma-dig (hot, underground) | roastork | hot/plains |
| first-wilds | glowroot-pools (forest, underground) | zincoil | plains + underground |
| iron-capital | bunker-halls (plains, underground) | silkchime | plains |
| sky-shelf | falls-pool (coast) | purlgob | plains |
| sky-shelf | falls-pool (coast) | rillseal | plains |
| sky-shelf | core-upper-galleries (hot, underground) | phosella | hot |
| sky-shelf | core-upper-dig (hot, underground) | hailcub | arid/hot |
| sky-shelf | core-heart-galleries (cold, underground) | pebblume | plains |
| sky-shelf | core-root-galleries (coast, underground) | pendusk | plains |
| starwell | crater-core-tubes (hot, underground) | zincoil | plains + underground |
| starwell | crater-core-dig (hot, underground) | zincoil | plains + underground |
| tidewater | steamvent-chamber (hot, underground) | tektibun | coast/hot |
| tidewater | steamvent-chamber (hot, underground) | ruckspur | hot |
| tidewater | steamvent-chamber (hot, underground) | cindrime | cold/hot |
| tidewater | steamvent-dig (hot, underground) | hailcub | arid/hot |
| tidewater | steamvent-dig (hot, underground) | clodskip | coast/hot/plains |

### Still open for the integrator

- **chasmole / Canopy:** the swap decision above.
- **twigjab pin (new proposal).** Its pinned habitats ("rooftop gardens and canal reeds", "First Wilds tall grass", "Fjord Isles heath", "Starwell oasis scrub") read as cold only, because the word "fjord" counts as cold. Its design is plains, coast and arid.
  - Proposed fix: add a plains phrase to the pin, such as "open plains", with no type words, like the accepted edits above.
  - It then fits fjord moor-heath, iron-capital harvest-meadow and starwell glass-dunes-oasis.
  - Its slots currently sit in cold habitats to match the pin.
- **zincoil and silkchime:** their brief wording ("primordial caverns", "ventilation shafts") needs climate or underground words. These are unpinned briefs, so a fix would also touch their learnsets; this is post-release.
- **Post-release proposal:** the broader word lists of §1, which the integrator rejected for now.
