/**
 * Habitats of the Fjord Isles (world-regions draft §3.3–3.4), bound to the real catalog
 * (track T24): every slot is a form of `FJORD_CATALOG` whose `obtain` includes `wild`, placed
 * only in a climate its family brief names (and underground only if the brief says it lives
 * underground). Every one of the region's 84 wild forms has at least one slot; forms obtained
 * by evolution or as legendaries have none (`tests/sim/regions/fjord/wild.test.ts`).
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). The first route
 * sits at [40, 120] (levels 3–6 on a first visit) and each later area rises: the band climbs
 * from the strand to the basalt flats. Rarity follows the form: stage-1 forms of long families
 * are common, singles and dragons rare.
 *
 * Two mine dwellers (leadwart, leycoil) name the old copper mine in their briefs, but their
 * brief climates (cold) exclude the mine's plains climate, so they live on the glacier instead
 * (planning/decisions/T24-fjord.md). Kuprapede (plains, underground) lives in the mine.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { HabitatDef, HabitatSlot, RegionCatalog } from '../../../../src/contracts/world';
import { FJORD_CATALOG } from './catalog';

/** Level placement per area group (per mille of the band). */
export const FJORD_LEVELS = {
  strand: [40, 120],
  tide: [60, 140],
  moor: [100, 180],
  peat: [120, 200],
  pine: [150, 250],
  pineSound: [160, 260],
  kelp: [200, 300],
  kelpDive: [220, 320],
  islet: [190, 290],
  cliffs: [240, 340],
  seaCaves: [280, 380],
  mine: [320, 420],
  glacier: [440, 560],
  melt: [460, 580],
  vents: [520, 640],
  ventSlope: [540, 660],
  springs: [530, 650],
  basalt: [620, 740],
  gully: [640, 760],
} as const satisfies Record<string, RelLevel>;

export const FJORD_HABITATS_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (wild tables bound to the catalog)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};
/** @deprecated The stand-ins are gone; kept for the world test (track R4). */
export const FJORD_STAND_IN_PROVENANCE: Provenance = FJORD_HABITATS_PROVENANCE;

const slot = (
  formId: string,
  weight: number,
  relLevel: RelLevel,
  extra: Partial<Omit<HabitatSlot, 'formId' | 'weight' | 'relLevel'>> = {},
): HabitatSlot => ({ formId: formId as FormId, weight, relLevel, rarity: 'common', ...extra });

const uncommon: Pick<HabitatSlot, 'rarity'> = { rarity: 'uncommon' };
const rare: Pick<HabitatSlot, 'rarity'> = { rarity: 'rare' };
const NIGHT: Pick<HabitatSlot, 'periods'> = { periods: ['evening', 'night'] };
const STORM: Pick<HabitatSlot, 'weather'> = { weather: ['rain', 'storm'] };

const region: RegionId = 'fjord';
const L = FJORD_LEVELS;

export const FJORD_HABITATS: readonly HabitatDef[] = [
  // ---- Coast: Harrow Strand (the first route)
  {
    id: 'strand-shore' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'shingle shore',
    underground: false,
    method: 'walk',
    slots: [
      slot('lazepup', 30, L.strand), // normal: skerries and slipways
      slot('quiddle', 30, L.strand), // normal: Harrowhaven harbour
      slot('lunspur', 20, L.strand, uncommon), // fighting: rock pools
      slot('tinsbill', 12, L.strand, { ...uncommon, ...NIGHT }), // light/electric: lamp-lit quays
      slot('lampip', 10, L.strand, { ...uncommon, ...NIGHT }), // light: harbour lanes at night
    ],
  },
  {
    id: 'strand-tide' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'fjord shallows and tide pond',
    underground: false,
    method: 'water',
    slots: [
      slot('kelpcalf', 40, L.tide), // water
      slot('quobwrack', 20, L.tide, uncommon), // grass: harbour weed
      slot('clackpip', 8, L.tide, { ...rare, ...NIGHT }), // metal/astra: tidal pools at night
    ],
  },
  // ---- Coast: Kelp Sound
  {
    id: 'kelp-water' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'open sound',
    underground: false,
    method: 'water',
    slots: [
      slot('kelpcalf', 35, L.kelp), // water
      slot('quobwrack', 30, L.kelp), // grass: kelp forests
      slot('rheokit', 12, L.kelp, { ...uncommon, ...STORM }), // electric/dragon: storm season
      slot('kvalfin', 6, L.kelp, rare), // dragon/water: fjords
      // v0.77: a never-evolving final form, moved from the strand tide pools to after the second hall.
      slot('aurapuff', 20, L.kelp, uncommon), // light: sun on the open sound
    ],
  },
  {
    id: 'kelp-dive' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'kelp forest',
    underground: false,
    method: 'dive',
    slots: [
      slot('kipscut', 35, L.kelpDive), // water/fighting
      slot('kerafrill', 30, L.kelpDive), // poison
      slot('clackpip', 15, L.kelpDive, uncommon), // metal/astra: reefs
      slot('kvalfin', 6, L.kelpDive, rare), // dragon/water
    ],
  },
  {
    id: 'kelp-islet' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'drowned church islet',
    underground: false,
    method: 'walk',
    slots: [
      slot('kirkskate', 35, L.islet), // ghost: the drowned church
      slot('inkwisp', 30, L.islet), // ghost: sea mist
      slot('lithgaze', 15, L.islet, uncommon), // rock/psychic: old stones
      slot('limbopus', 8, L.islet, { ...rare, ...NIGHT }), // ghost: still depths at night
    ],
  },
  // ---- Coast: Cliff Walk
  {
    id: 'cliff-thrift' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'sea cliffs',
    underground: false,
    method: 'walk',
    slots: [
      slot('lomskitter', 30, L.cliffs), // air/normal: sea-stack ledges
      slot('firnfinch', 25, L.cliffs), // ice/air: sea cliffs
      slot('lichenback', 15, L.cliffs, uncommon), // rock/grass: thrift-covered cliffs
      slot('leewing', 15, L.cliffs, uncommon), // air: the lee of the cliffs
      slot('eiderpuff', 15, L.cliffs, uncommon), // ice/air: cold surf
      slot('rheokit', 8, L.cliffs, { ...rare, ...STORM }), // electric/dragon: storm ledges
    ],
  },
  // ---- Coast, underground: the sea caves
  {
    id: 'sea-cave-galleries' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'dark sea-cave galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('kavespin', 40, L.seaCaves), // dark
      slot('kirkskate', 25, L.seaCaves), // ghost
      slot('nacrab', 12, L.seaCaves, uncommon), // water/rock
    ],
  },
  {
    id: 'sea-cave-pools' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'sea-cave pool',
    underground: true,
    method: 'water',
    slots: [
      slot('kipscut', 40, L.seaCaves), // water/fighting
      slot('nacrab', 30, L.seaCaves), // water/rock
      slot('kirkskate', 8, L.seaCaves, rare), // ghost
    ],
  },
  {
    id: 'sea-cave-dig' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'sea-cave dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('nacrab', 45, L.seaCaves), // water/rock
      slot('kavespin', 25, L.seaCaves, uncommon), // dark
    ],
  },
  // ---- Plains: Heather Moor
  {
    id: 'moor-heath' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'heath',
    underground: false,
    method: 'walk',
    slots: [
      slot('loamsnout', 30, L.moor), // terra: peat meadows
      slot('fenstilt', 25, L.moor), // normal
      slot('lycespin', 25, L.moor), // bug: heather moor
      slot('kandlit', 25, L.moor), // light: heath and moor
      slot('kizzgrub', 20, L.moor, uncommon), // grass/electric: heath and moor
      slot('itchspin', 15, L.moor, uncommon), // poison
      slot('folihop', 15, L.moor, uncommon), // air/grass: windy ridges
      slot('nettlepuff', 12, L.moor, uncommon), // air/poison: fjord winds
      slot('aerofuzz', 6, L.moor, rare), // bug/air
      slot('kalfrost', 6, L.moor, rare), // ice/grass: heath and moor
      slot('leamling', 5, L.moor, rare), // light
    ],
  },
  {
    id: 'moor-peat' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'peat bog',
    underground: false,
    method: 'walk',
    slots: [
      slot('cowlwhip', 30, L.peat), // dark: still bog water
      slot('quagback', 30, L.peat), // terra: bog pools
      slot('cablefry', 25, L.peat), // electric: muddy channels
      slot('fossipinch', 20, L.peat, uncommon), // rock
      slot('hoarsprig', 15, L.peat, uncommon), // ice: cold scrub
      slot('rivglim', 6, L.peat, { ...rare, ...NIGHT }), // metal/light: bog lights
      slot('threnwhelp', 6, L.peat, { ...rare, ...NIGHT }), // dragon/ghost: misty moor at dusk
    ],
  },
  // ---- Plains, underground: the old copper mine
  {
    id: 'copper-mine-galleries' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'copper-mine galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('zincoil', 40, L.mine), // bug/metal
      slot('chasmole', 30, L.mine), // psychic/dark: peat banks
      slot('kuprapede', 30, L.mine), // terra: the old copper mine
      slot('asterfist', 8, L.mine, rare), // fighting/astra
    ],
  },
  {
    id: 'copper-mine-dig' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'copper-mine dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('jotquoll', 45, L.mine), // astra/terra: burrows
      slot('zincoil', 20, L.mine, uncommon), // bug/metal
      slot('asterfist', 8, L.mine, rare), // fighting/astra
    ],
  },
  // ---- Forest: Pine Isles
  {
    id: 'pine-floor' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'pine needle litter',
    underground: false,
    method: 'walk',
    slots: [
      // v0.77: a never-evolving final form, moved from the moor peat to after the second hall.
      slot('ridgetusk', 15, L.pine, uncommon), // terra/fighting: root wallows under the pines
      slot('leerpine', 30, L.pine), // normal/dark: pine islets
      slot('knotnymph', 25, L.pine), // grass/bug: pine islands
      slot('logcub', 25, L.pine), // fire/normal: pine woods
      slot('fifecada', 20, L.pine), // bug: birch woods
      slot('charlug', 15, L.pine, uncommon), // normal/fire: charcoal clearings
      slot('zirbud', 15, L.pine, uncommon), // ice/grass: pine slopes
      slot('lyngdrone', 12, L.pine, uncommon), // bug
      slot('jinxnip', 12, L.pine, { ...uncommon, ...NIGHT }), // ghost: dead-wood hollows
      slot('riftspin', 6, L.pine, rare), // electric/rock
      slot('lockantler', 5, L.pine, rare), // metal: birch forests
    ],
  },
  {
    id: 'pine-sound' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'island channels',
    underground: false,
    method: 'water',
    slots: [
      slot('langlet', 40, L.pineSound), // water: rocky fjord floors
      slot('quobwrack', 25, L.pineSound), // grass
      slot('kelpcalf', 20, L.pineSound), // water
      slot('kerafrill', 12, L.pineSound, uncommon), // poison
      slot('kvalfin', 5, L.pineSound, rare), // dragon/water
    ],
  },
  // ---- Cold: Glacier Field
  {
    id: 'glacier-snow' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'snowfield',
    underground: false,
    method: 'walk',
    slots: [
      slot('kryokit', 30, L.glacier), // ice: the ice field
      slot('quarrox', 25, L.glacier), // ice/terra
      slot('cragpup', 25, L.glacier), // rock: skerries and scree
      slot('twigjab', 20, L.glacier), // bug/fighting
      slot('jamkit', 15, L.glacier, uncommon), // ice/terra: ice shelves
      slot('crysflit', 15, L.glacier, uncommon), // electric/ice
      slot('twillow', 15, L.glacier, uncommon), // air: ice ledges
      slot('tizzfly', 12, L.glacier, uncommon), // air/bug: marsh edges
      slot('lullmoth', 10, L.glacier, { ...uncommon, ...NIGHT }), // air/psychic: clear nights
      slot('leycoil', 6, L.glacier, rare), // electric: spoil heaps above the fjord
      slot('lindhelm', 4, L.glacier, rare), // dragon/metal
    ],
  },
  {
    id: 'glacier-melt' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'meltwater lake',
    underground: false,
    method: 'water',
    slots: [
      slot('newtflick', 35, L.melt), // water/ghost: meltwater pools
      slot('eiderpuff', 25, L.melt), // ice/air
      slot('langlet', 20, L.melt, uncommon), // water: glacier-fed heads
      slot('leadwart', 15, L.melt, uncommon), // metal/poison: mine ponds
      slot('lurewisp', 12, L.melt, { ...uncommon, ...NIGHT }), // grass/ghost: night bogs
    ],
  },
  // ---- Hot: Vent Fields
  {
    id: 'vent-grate' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'steam grates',
    underground: false,
    method: 'walk',
    slots: [
      slot('kettoad', 35, L.vents), // fire: geothermal vents
      slot('kolskink', 25, L.vents), // terra: geothermal vents at Steamholt
      slot('oasthatch', 15, L.vents, uncommon), // fire
      slot('hailcub', 15, L.vents, uncommon), // rock/astra
      slot('lodestride', 5, L.vents, rare), // metal/astra: upland craters
    ],
  },
  {
    id: 'vent-slope' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'ash slopes',
    underground: false,
    method: 'walk',
    slots: [
      slot('hailcub', 30, L.ventSlope), // rock/astra: crater rims
      slot('kettoad', 25, L.ventSlope), // fire: geothermal vents
      slot('oasthatch', 20, L.ventSlope, uncommon), // fire
      slot('kolskink', 15, L.ventSlope, uncommon), // terra
      slot('lodestride', 5, L.ventSlope, rare), // metal/astra: upland craters
    ],
  },
  {
    id: 'vent-springs' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'hot springs',
    underground: false,
    method: 'water',
    slots: [
      slot('kettoad', 45, L.springs), // fire: hot springs
      slot('kolskink', 15, L.springs, uncommon), // terra: geothermal vents
    ],
  },
  // ---- Arid: Basalt Flats
  {
    id: 'basalt-sand' as HabitatId,
    regionId: region,
    climate: 'arid',
    biome: 'black sand',
    underground: false,
    method: 'walk',
    slots: [
      slot('kolskink', 30, L.basalt), // terra: black-sand desert
      slot('hailcub', 25, L.basalt), // rock/astra
      slot('hoopcoil', 20, L.basalt), // bug: dune hollows
      slot('jagscale', 15, L.basalt, uncommon), // metal/rock: outcrops
      slot('cogwhorl', 12, L.basalt, uncommon), // metal/psychic: fossil shells
      slot('jotquoll', 12, L.basalt, uncommon), // astra/terra: soft sand
    ],
  },
  {
    id: 'basalt-gully' as HabitatId,
    regionId: region,
    climate: 'arid',
    biome: 'lava gullies',
    underground: false,
    method: 'walk',
    slots: [
      slot('humdrom', 25, L.gully), // psychic: canyon rims
      slot('itchspin', 20, L.gully), // poison: dry-stone walls
      slot('lycespin', 15, L.gully), // bug
      slot('jadebud', 15, L.gully, { ...uncommon, ...NIGHT }), // light/grass: night dunes
      slot('jagscale', 15, L.gully, uncommon), // metal/rock: canyon walls
      slot('thrasaur', 5, L.gully, rare), // dragon
    ],
  },
];

/** The region's catalog (real form ids). */
export const FJORD_REGION_CATALOG: RegionCatalog = FJORD_CATALOG;
/** @deprecated The stand-ins are gone; the world test (track R4) still imports this name. */
export const FJORD_STAND_IN_CATALOG: RegionCatalog = FJORD_CATALOG;
