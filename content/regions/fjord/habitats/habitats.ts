/**
 * Habitats of the Fjord Isles (world-regions draft §3.3–3.4).
 *
 * STAND-INS: every form below is one of the twelve pilot families, used in place of the
 * Fjord Isles families that batch 1 will bring (track T23, after the owner's art approval).
 * Forms were picked by type and climate so that a real catalog can replace them slot for
 * slot with the same types (NOTES.md lists the type mix per habitat). See
 * `FJORD_STAND_IN_PROVENANCE`.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). The first route
 * sits at [40, 120] (levels 3–6 on a first visit) and each later area rises: the band climbs
 * from the strand to the basalt flats. Evolved forms are rare.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { HabitatDef, HabitatSlot, RegionCatalog } from '../../../../src/contracts/world';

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

export const FJORD_STAND_IN_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/R4.md (stand-in forms from the pilot families)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

const slot = (
  formId: string,
  weight: number,
  relLevel: RelLevel,
  extra: Partial<Omit<HabitatSlot, 'formId' | 'weight' | 'relLevel'>> = {},
): HabitatSlot => ({ formId: formId as FormId, weight, relLevel, rarity: 'common', ...extra });

const rare: Pick<HabitatSlot, 'rarity'> = { rarity: 'rare' };
const NIGHT: Pick<HabitatSlot, 'periods'> = { periods: ['evening', 'night'] };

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
      slot('shagling', 35, L.strand), // stand-in: normal
      slot('nutgrub', 30, L.strand), // stand-in: bug
      slot('zapsand', 20, L.strand, { weather: ['rain', 'storm'] }), // stand-in: rock/electric
      slot('ledgehorn', 8, L.strand, rare), // stand-in, evolved: normal/rock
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
      slot('puffwick', 45, L.tide), // stand-in: water
      slot('narwee', 35, L.tide), // stand-in: water/ice
      slot('beaconbill', 8, L.tide, rare), // stand-in, evolved: water/light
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
      slot('narwee', 40, L.kelp), // stand-in
      slot('stiltsprout', 30, L.kelp), // stand-in: grass/water (kelp)
      slot('zapsand', 20, L.kelp, { weather: ['rain', 'storm'] }), // stand-in: rock/electric (storm eels)
      slot('spirewhal', 5, L.kelp, rare), // stand-in, evolved: water/ice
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
      slot('narwee', 35, L.kelpDive), // stand-in
      slot('beaconbill', 25, L.kelpDive), // stand-in
      slot('brimbub', 20, L.kelpDive), // stand-in: fire/poison (vent jellies)
      slot('spirewhal', 6, L.kelpDive, rare), // stand-in, evolved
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
      slot('raggard', 35, L.islet, NIGHT), // stand-in: ghost, nocturnal
      slot('echolet', 30, L.islet), // stand-in: normal
      slot('pennantom', 8, L.islet, { ...rare, ...NIGHT }), // stand-in, evolved: ghost/air
      slot('choirwing', 6, L.islet, rare), // stand-in, evolved: psychic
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
      slot('kiteray', 35, L.cliffs), // stand-in: dragon
      slot('ledgehorn', 25, L.cliffs), // stand-in: normal/rock
      slot('pennantom', 15, L.cliffs, { periods: ['evening', 'night'] }), // stand-in: ghost/air
      slot('raydrake', 6, L.cliffs, rare), // stand-in, evolved: dragon/air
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
      slot('echolet', 40, L.seaCaves), // stand-in: normal
      slot('raggard', 25, L.seaCaves), // stand-in: ghost
      slot('hushfang', 12, L.seaCaves, rare), // stand-in, evolved: dark
      slot('choirwing', 8, L.seaCaves, rare), // stand-in, evolved: psychic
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
      slot('narwee', 50, L.seaCaves), // stand-in
      slot('beaconbill', 25, L.seaCaves), // stand-in
      slot('hushfang', 6, L.seaCaves, rare), // stand-in, evolved: dark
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
      slot('sandsift', 50, L.seaCaves), // stand-in: terra
      slot('zapsand', 30, L.seaCaves), // stand-in: rock/electric
      slot('starwinder', 6, L.seaCaves, rare), // stand-in, evolved: terra/astra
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
      slot('shagling', 30, L.moor), // stand-in: normal
      slot('curlguard', 25, L.moor), // stand-in: fighting/metal
      slot('nutgrub', 25, L.moor), // stand-in: bug
      slot('seedroller', 8, L.moor, rare), // stand-in, evolved: bug/grass
      slot('kiteray', 6, L.moor, rare), // stand-in: dragon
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
      slot('raggard', 30, L.peat, NIGHT), // stand-in: ghost, nocturnal
      slot('brimbub', 30, L.peat), // stand-in: fire/poison (bog gas)
      slot('dropod', 25, L.peat), // stand-in: grass
      slot('hushfang', 6, L.peat, { ...rare, ...NIGHT }), // stand-in, evolved: dark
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
      slot('curlguard', 35, L.mine), // stand-in: fighting/metal
      slot('zapsand', 30, L.mine), // stand-in: rock/electric
      slot('echolet', 20, L.mine), // stand-in: normal
      slot('platefist', 8, L.mine, rare), // stand-in, evolved: fighting/metal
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
      slot('sandsift', 40, L.mine), // stand-in: terra
      slot('brimbub', 20, L.mine), // stand-in: fire/poison (mine gas)
      slot('tierback', 8, L.mine, rare), // stand-in, evolved: normal/rock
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
      slot('dropod', 35, L.pine), // stand-in: grass
      slot('nutgrub', 30, L.pine), // stand-in: bug
      slot('raggard', 20, L.pine, NIGHT), // stand-in: ghost, nocturnal
      slot('seedroller', 8, L.pine, rare), // stand-in, evolved: bug/grass
      slot('hushfang', 6, L.pine, { ...rare, ...NIGHT }), // stand-in, evolved: dark, nocturnal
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
      slot('stiltsprout', 50, L.pineSound), // stand-in: grass/water
      slot('dropod', 30, L.pineSound), // stand-in: grass
      slot('mangrovern', 6, L.pineSound, rare), // stand-in, evolved: grass/water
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
      slot('shagling', 30, L.glacier), // stand-in: normal
      slot('ledgehorn', 25, L.glacier), // stand-in: normal/rock
      slot('kiteray', 12, L.glacier, rare), // stand-in: dragon
      slot('choirwing', 6, L.glacier, rare), // stand-in, evolved: psychic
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
      slot('narwee', 50, L.melt), // stand-in: water/ice
      slot('spirewhal', 10, L.melt, rare), // stand-in, evolved: water/ice
      slot('raggard', 25, L.melt, NIGHT), // stand-in: ghost (ice wraiths)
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
      slot('brimbub', 35, L.vents), // stand-in: fire/poison
      slot('zapsand', 25, L.vents), // stand-in: rock/electric
      slot('sandsift', 25, L.vents), // stand-in: terra
      slot('brimboil', 8, L.vents, rare), // stand-in, evolved: fire/poison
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
      slot('curlguard', 30, L.ventSlope), // stand-in: fighting/metal
      slot('duneloop', 30, L.ventSlope), // stand-in, evolved: terra
      slot('brimbub', 20, L.ventSlope), // stand-in: fire/poison
      slot('platefist', 6, L.ventSlope, rare), // stand-in, evolved: fighting/metal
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
      slot('puffwick', 50, L.springs), // stand-in: water
      slot('brimboil', 10, L.springs, rare), // stand-in, evolved: fire/poison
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
      slot('sandsift', 35, L.basalt), // stand-in: terra
      slot('duneloop', 25, L.basalt), // stand-in, evolved: terra
      slot('zapsand', 25, L.basalt), // stand-in: rock/electric
      slot('starwinder', 6, L.basalt, rare), // stand-in, evolved: terra/astra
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
      slot('hushfang', 25, L.gully, NIGHT), // stand-in: dark, nocturnal
      slot('raggard', 25, L.gully, NIGHT), // stand-in: ghost, nocturnal
      slot('ledgehorn', 25, L.gully), // stand-in: normal/rock
      slot('tierback', 6, L.gully, rare), // stand-in, evolved: normal/rock
    ],
  },
];

/**
 * A stand-in catalog for the validators: the forms the region spawns. The real catalog is
 * creature-design's (`content/catalog/fjord.ts`) and comes with batch 1.
 */
export const FJORD_STAND_IN_CATALOG: RegionCatalog = {
  regionId: region,
  exclusive: [],
  shared: [...new Set(FJORD_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)))],
};
