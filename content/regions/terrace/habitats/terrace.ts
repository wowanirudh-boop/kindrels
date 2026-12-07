/**
 * Habitats of the Terrace Highlands (world-regions draft §3.3–3.4; track R2).
 *
 * STAND-INS: every form below is one of the twelve pilot families, used in place of the
 * Terrace families that a later batch brings. They were picked by type and climate so that a
 * real catalog can replace them one for one (see `TERRACE_TYPE_MIX` and the region's NOTES.md).
 * Only the habitat shapes, the slot counts and the types are the plan; the forms are not.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). The region rises from
 * Barley Terraces [40, 120] to Glacier Lake [460, 540]. Evolved forms are rare.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { HabitatDef, HabitatSlot, RegionCatalog } from '../../../../src/contracts/world';

/** Level placement per habitat (per mille of the band). */
export const TERRACE_LEVELS = {
  barley: [40, 120],
  meadow: [60, 140],
  shingle: [80, 160],
  harbour: [100, 180],
  ridge: [140, 220],
  cloudwood: [200, 280],
  cellars: [220, 300],
  icefall: [280, 360],
  lakeShore: [320, 400],
  cinder: [340, 420],
  iceCaves: [360, 440],
  plateau: [400, 480],
  dunes: [420, 500],
  glacier: [460, 540],
} as const satisfies Record<string, RelLevel>;

export const TERRACE_STAND_IN_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/R2.md (stand-in forms from the pilot families)',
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
const rare = { rarity: 'rare' } as const;

const region: RegionId = 'terrace';
const L = TERRACE_LEVELS;

export const TERRACE_HABITATS: readonly HabitatDef[] = [
  // ---- plains: the valley terraces and the ridge ----------------------------------------
  {
    id: 'barley-grass' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'barley terraces',
    underground: false,
    method: 'walk',
    slots: [
      slot('dropod', 35, L.barley), // stand-in: grass
      slot('nutgrub', 30, L.barley), // stand-in: bug
      slot('shagling', 25, L.barley), // stand-in: normal
      slot('sandsift', 10, L.barley), // stand-in: terra
      slot('ledgehorn', 5, L.barley, rare), // stand-in, evolved: normal, rock
    ],
  },
  {
    id: 'barley-lower-meadow' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'lower terrace meadow',
    underground: false,
    method: 'walk',
    slots: [
      slot('curlguard', 30, L.meadow), // stand-in: fighting, metal
      slot('zapsand', 25, L.meadow), // stand-in: rock, electric
      slot('echolet', 20, L.meadow, { periods: ['night'] }), // stand-in: normal, nocturnal
      slot('raggard', 20, L.meadow, { periods: ['evening', 'night'] }), // stand-in: ghost, nocturnal
      slot('seedroller', 5, L.meadow, rare), // stand-in, evolved: bug, grass
    ],
  },
  {
    id: 'ridge-flags' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'prayer-flag ridge',
    underground: false,
    method: 'walk',
    slots: [
      slot('kiteray', 30, L.ridge), // stand-in: dragon
      slot('shagling', 30, L.ridge), // stand-in: normal
      slot('ledgehorn', 20, L.ridge), // stand-in, evolved: normal, rock
      slot('raydrake', 8, L.ridge, { ...rare, weather: ['wind'] }), // stand-in, evolved: dragon, air
      slot('pennantom', 8, L.ridge, rare), // stand-in, evolved: ghost, air
    ],
  },
  // ---- coast: the escarpment shingle and the harbour -------------------------------------
  {
    id: 'aqueduct-shingle' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'escarpment shingle',
    underground: false,
    method: 'walk',
    slots: [
      slot('brimbub', 30, L.shingle), // stand-in: fire, poison (vent seeps on the escarpment)
      slot('puffwick', 30, L.shingle), // stand-in: water
      slot('sandsift', 20, L.shingle), // stand-in: terra
      slot('stiltsprout', 10, L.shingle), // stand-in, evolved: grass, water
      slot('platefist', 5, L.shingle, rare), // stand-in, evolved: fighting, metal
    ],
  },
  {
    id: 'harbour-water' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'harbour water',
    underground: false,
    method: 'water',
    slots: [
      slot('puffwick', 45, L.harbour), // stand-in: water
      slot('narwee', 30, L.harbour), // stand-in: water, ice
      slot('stiltsprout', 15, L.harbour), // stand-in, evolved: grass, water
      slot('beaconbill', 8, L.harbour, rare), // stand-in, evolved: water, light
    ],
  },
  // ---- forest: the cloud forest ------------------------------------------------------------
  {
    id: 'cloudwood-ferns' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'cloud-forest ferns',
    underground: false,
    method: 'walk',
    slots: [
      slot('nutgrub', 35, L.cloudwood), // stand-in: bug
      slot('dropod', 30, L.cloudwood), // stand-in: grass
      slot('raggard', 25, L.cloudwood, { periods: ['evening', 'night'] }), // stand-in: ghost, nocturnal
      slot('choirwing', 8, L.cloudwood, rare), // stand-in, evolved: psychic
      slot('seedroller', 8, L.cloudwood, rare), // stand-in, evolved: bug, grass
    ],
  },
  // ---- hot: the geothermal gorge -------------------------------------------------------------
  {
    id: 'cinder-embers' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'ember scrub',
    underground: false,
    method: 'walk',
    slots: [
      slot('brimbub', 35, L.cinder), // stand-in: fire, poison
      slot('zapsand', 25, L.cinder), // stand-in: rock, electric
      slot('sandsift', 20, L.cinder), // stand-in: terra
      slot('curlguard', 20, L.cinder), // stand-in: fighting, metal
      slot('brimboil', 8, L.cinder, rare), // stand-in, evolved: fire, poison
    ],
  },
  // ---- arid: the rain-shadow plateau -----------------------------------------------------------
  {
    id: 'dustwind-scrub' as HabitatId,
    regionId: region,
    climate: 'arid',
    biome: 'plateau scrub',
    underground: false,
    method: 'walk',
    slots: [
      slot('sandsift', 35, L.plateau), // stand-in: terra
      slot('shagling', 30, L.plateau), // stand-in: normal
      slot('zapsand', 25, L.plateau), // stand-in: rock, electric
      slot('duneloop', 8, L.plateau, rare), // stand-in, evolved: terra
      slot('tierback', 6, L.plateau, rare), // stand-in, evolved: normal, rock
    ],
  },
  {
    id: 'dustwind-dunes' as HabitatId,
    regionId: region,
    climate: 'arid',
    biome: 'deep-sand dunes',
    underground: false,
    method: 'walk',
    slots: [
      slot('sandsift', 35, L.dunes), // stand-in: terra
      slot('duneloop', 25, L.dunes), // stand-in, evolved: terra
      slot('zapsand', 20, L.dunes), // stand-in: rock, electric
      slot('hushfang', 10, L.dunes, { ...rare, periods: ['evening', 'night'] }), // stand-in: dark
      slot('starwinder', 6, L.dunes, rare), // stand-in, evolved: terra, astra
    ],
  },
  // ---- cold: the pass and the glacier lake -----------------------------------------------------
  {
    id: 'icefall-snow' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'icefall snow fields',
    underground: false,
    method: 'walk',
    slots: [
      slot('narwee', 30, L.icefall), // stand-in: water, ice
      slot('curlguard', 25, L.icefall), // stand-in: fighting, metal
      slot('kiteray', 25, L.icefall), // stand-in: dragon
      slot('choirwing', 15, L.icefall), // stand-in, evolved: psychic
      slot('spirewhal', 6, L.icefall, rare), // stand-in, evolved: water, ice
    ],
  },
  {
    id: 'lake-shore' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'glacier lake shore',
    underground: false,
    method: 'walk',
    slots: [
      slot('curlguard', 30, L.lakeShore), // stand-in: fighting, metal
      slot('narwee', 25, L.lakeShore), // stand-in: water, ice
      slot('echolet', 25, L.lakeShore), // stand-in: normal
      slot('raggard', 15, L.lakeShore, { periods: ['night'] }), // stand-in: ghost, nocturnal
      slot('platefist', 6, L.lakeShore, rare), // stand-in, evolved: fighting, metal
    ],
  },
  {
    id: 'glacier-water' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'glacier lake',
    underground: false,
    method: 'water',
    slots: [
      slot('narwee', 40, L.glacier), // stand-in: water, ice
      slot('puffwick', 35, L.glacier), // stand-in: water
      slot('beaconbill', 10, L.glacier, rare), // stand-in, evolved: water, light
      slot('spirewhal', 8, L.glacier, rare), // stand-in, evolved: water, ice
    ],
  },
  // ---- underground ---------------------------------------------------------------------------------
  {
    id: 'cellar-galleries' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'monastery cellar galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('echolet', 35, L.cellars), // stand-in: normal
      slot('raggard', 30, L.cellars), // stand-in: ghost
      slot('nutgrub', 20, L.cellars), // stand-in: bug
      slot('choirwing', 8, L.cellars, rare), // stand-in, evolved: psychic
      slot('hushfang', 6, L.cellars, rare), // stand-in, evolved: dark
    ],
  },
  {
    id: 'cellar-dig' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'monastery dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('sandsift', 55, L.cellars), // stand-in: terra
      slot('zapsand', 30, L.cellars), // stand-in: rock, electric
      slot('starwinder', 5, L.cellars, rare), // stand-in, evolved: terra, astra
    ],
  },
  {
    id: 'ice-caves-galleries' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'ice cave galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('narwee', 35, L.iceCaves), // stand-in: water, ice
      slot('hushfang', 25, L.iceCaves), // stand-in: dark
      slot('choirwing', 20, L.iceCaves), // stand-in, evolved: psychic
      slot('curlguard', 20, L.iceCaves), // stand-in: fighting, metal
      slot('raggard', 10, L.iceCaves), // stand-in: ghost
    ],
  },
  {
    id: 'ice-caves-dig' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'ice cave dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('sandsift', 50, L.iceCaves), // stand-in: terra
      slot('zapsand', 30, L.iceCaves), // stand-in: rock, electric
      slot('glasstorm', 6, L.iceCaves, rare), // stand-in, evolved: rock, electric
      slot('platefist', 5, L.iceCaves, rare), // stand-in, evolved: fighting, metal
    ],
  },
];

/**
 * A stand-in catalog for the validators: the forms the region spawns. The real catalog is
 * creature-design's (`content/catalog/terrace.ts`) and comes with its family batch.
 */
export const TERRACE_STAND_IN_CATALOG: RegionCatalog = {
  regionId: region,
  exclusive: [],
  shared: [...new Set(TERRACE_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)))],
};
