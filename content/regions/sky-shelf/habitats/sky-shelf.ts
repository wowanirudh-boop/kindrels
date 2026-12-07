/**
 * Habitats of Sky Shelf (world-regions draft §3.3–3.4).
 *
 * STAND-INS: every form below is one of the twelve pilot families, used in place of the Sky Shelf
 * families that the later catalog batches will bring. Forms were picked by type to fit the
 * climate they live in, and each replaces a real form one for one later: a real catalog
 * must give a slot of the same type (or types) at the same rarity. The type mix assumed per
 * habitat is listed in `content/regions/sky-shelf/NOTES.md`. See `STAND_IN_PROVENANCE`.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). Sky Shelf is the
 * first advanced region, entered with five regions completed (band 195–265): the routes
 * climb along the region's path, from Meadow Steps to the Shattered Isle, and the hollow core
 * sits a little above the island it opens from. Evolved forms are rare.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { HabitatDef, HabitatSlot, RegionCatalog } from '../../../../src/contracts/world';

/** Level placement per habitat (per mille of the band). */
export const SKY_SHELF_LEVELS = {
  meadow: [0, 120],
  orchard: [80, 200],
  kiln: [140, 260],
  lee: [160, 280],
  frost: [300, 440],
  falls: [420, 540],
  undershore: [500, 620],
  coreUpper: [380, 500],
  coreHeart: [480, 600],
  coreRoot: [560, 680],
  shatter: [680, 820],
} as const satisfies Record<string, RelLevel>;

export const STAND_IN_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/R6.md (stand-in forms from the pilot families)',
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

const region: RegionId = 'sky-shelf';
const L = SKY_SHELF_LEVELS;

export const SKY_SHELF_HABITATS: readonly HabitatDef[] = [
  // ---- plains: Meadow Steps ----
  {
    id: 'meadow-tallgrass' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'tall meadow',
    underground: false,
    method: 'walk',
    slots: [
      slot('shagling', 35, L.meadow), // stand-in
      slot('nutgrub', 25, L.meadow), // stand-in
      slot('dropod', 20, L.meadow), // stand-in
      slot('echolet', 15, L.meadow), // stand-in
      slot('ledgehorn', 5, L.meadow, rare), // stand-in, evolved
    ],
  },
  {
    id: 'meadow-blooms' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'flowering meadow',
    underground: false,
    method: 'walk',
    slots: [
      slot('dropod', 30, L.meadow), // stand-in
      slot('nutgrub', 25, L.meadow), // stand-in
      slot('kiteray', 20, L.meadow), // stand-in
      slot('curlguard', 15, L.meadow), // stand-in
      slot('seedroller', 5, L.meadow, rare), // stand-in, evolved
    ],
  },
  // ---- forest: Orchard Rise ----
  {
    id: 'orchard-groves' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'terraced orchard',
    underground: false,
    method: 'walk',
    slots: [
      slot('nutgrub', 30, L.orchard), // stand-in
      slot('dropod', 25, L.orchard), // stand-in
      slot('echolet', 20, L.orchard), // stand-in
      slot('choirwing', 5, L.orchard, rare), // stand-in, evolved
      slot('stiltsprout', 5, L.orchard, rare), // stand-in, evolved
    ],
  },
  {
    id: 'orchard-deepwood' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'deep orchard wood',
    underground: false,
    method: 'walk',
    slots: [
      slot('nutgrub', 25, L.orchard), // stand-in
      slot('raggard', 30, L.orchard, { periods: ['evening', 'night'] }), // stand-in, nocturnal
      slot('hushfang', 8, L.orchard, { periods: ['night'], rarity: 'rare' }), // stand-in, evolved, nocturnal
      slot('grovescarab', 6, L.orchard, rare), // stand-in, evolved
    ],
  },
  // ---- hot: Kiln Atoll ----
  {
    id: 'kiln-basalt' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'basalt flats',
    underground: false,
    method: 'walk',
    slots: [
      slot('brimbub', 35, L.kiln), // stand-in
      slot('sandsift', 25, L.kiln), // stand-in
      slot('zapsand', 25, L.kiln), // stand-in
      slot('platefist', 5, L.kiln, rare), // stand-in, evolved
    ],
  },
  {
    id: 'kiln-steamvents' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'steam vent garden',
    underground: false,
    method: 'walk',
    slots: [
      slot('brimbub', 30, L.kiln), // stand-in
      slot('zapsand', 30, L.kiln), // stand-in
      slot('shagling', 20, L.kiln), // stand-in
      slot('brimboil', 6, L.kiln, rare), // stand-in, evolved
    ],
  },
  // ---- arid: Lee Scrub ----
  {
    id: 'lee-scrub' as HabitatId,
    regionId: region,
    climate: 'arid',
    biome: 'rain-shadow scrub',
    underground: false,
    method: 'walk',
    slots: [
      slot('sandsift', 40, L.lee), // stand-in
      slot('shagling', 25, L.lee), // stand-in
      slot('kiteray', 15, L.lee), // stand-in
      slot('duneloop', 6, L.lee, rare), // stand-in, evolved
    ],
  },
  {
    id: 'lee-dunes' as HabitatId,
    regionId: region,
    climate: 'arid',
    biome: 'wind dunes',
    underground: false,
    method: 'walk',
    slots: [
      slot('sandsift', 40, L.lee), // stand-in
      slot('curlguard', 20, L.lee), // stand-in
      slot('raggard', 20, L.lee, { periods: ['evening', 'night'] }), // stand-in, nocturnal
      slot('starwinder', 5, L.lee, rare), // stand-in, evolved
    ],
  },
  // ---- cold: Frostcap Reach, Shattered Isle ----
  {
    id: 'frost-snowfield' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'high snowfield',
    underground: false,
    method: 'walk',
    slots: [
      slot('narwee', 30, L.frost), // stand-in
      slot('shagling', 25, L.frost), // stand-in
      slot('curlguard', 20, L.frost), // stand-in
      slot('tierback', 5, L.frost, rare), // stand-in, evolved
    ],
  },
  {
    id: 'frost-icefield' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'starfall ice field',
    underground: false,
    method: 'walk',
    slots: [
      slot('narwee', 35, L.frost), // stand-in
      slot('choirwing', 20, L.frost), // stand-in, evolved
      slot('echolet', 20, L.frost), // stand-in
      slot('beaconbill', 8, L.frost, { weather: ['starfall'], rarity: 'rare' }), // stand-in, evolved, starfall only
    ],
  },
  {
    id: 'shard-fields' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'shattered stone',
    underground: false,
    method: 'walk',
    slots: [
      slot('zapsand', 30, L.shatter), // stand-in
      slot('curlguard', 25, L.shatter), // stand-in
      slot('kiteray', 20, L.shatter), // stand-in
      slot('pennantom', 8, L.shatter, rare), // stand-in, evolved
      slot('raydrake', 6, L.shatter, rare), // stand-in, evolved
    ],
  },
  // ---- coast: Gravity Falls, Undershore ----
  {
    id: 'falls-spraybank' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'spray bank',
    underground: false,
    method: 'walk',
    slots: [
      slot('puffwick', 35, L.falls), // stand-in
      slot('dropod', 25, L.falls), // stand-in
      slot('echolet', 20, L.falls), // stand-in
      slot('mangrovern', 5, L.falls, rare), // stand-in, evolved
    ],
  },
  {
    id: 'falls-pool' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'gravity pool and fall',
    underground: false,
    method: 'water',
    slots: [
      slot('puffwick', 45, L.falls), // stand-in
      slot('narwee', 30, L.falls), // stand-in
      slot('beaconbill', 8, L.falls, rare), // stand-in, evolved
    ],
  },
  {
    id: 'undershore-shingle' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'shingle beach',
    underground: false,
    method: 'walk',
    slots: [
      slot('puffwick', 30, L.undershore), // stand-in
      slot('shagling', 25, L.undershore), // stand-in
      slot('nutgrub', 20, L.undershore), // stand-in
      slot('tierback', 5, L.undershore, rare), // stand-in, evolved
    ],
  },
  {
    id: 'undershore-sea' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'sea beneath the shelf',
    underground: false,
    method: 'water',
    slots: [
      slot('narwee', 35, L.undershore), // stand-in
      slot('puffwick', 40, L.undershore), // stand-in
      slot('stiltsprout', 12, L.undershore, rare), // stand-in, evolved
      slot('spirewhal', 5, L.undershore, rare), // stand-in, evolved
      slot('vaultmanta', 4, L.undershore, rare), // stand-in, evolved
    ],
  },
  // ---- the hollow core ----
  {
    id: 'core-upper-galleries' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'lava-tube galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('echolet', 35, L.coreUpper), // stand-in
      slot('raggard', 30, L.coreUpper), // stand-in
      slot('brimbub', 20, L.coreUpper), // stand-in
      slot('hushfang', 5, L.coreUpper, rare), // stand-in, evolved
    ],
  },
  {
    id: 'core-upper-dig' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'hollow core dig chamber, upper',
    underground: true,
    method: 'dig',
    slots: [
      slot('sandsift', 55, L.coreUpper), // stand-in
      slot('zapsand', 30, L.coreUpper), // stand-in
      slot('duneloop', 10, L.coreUpper, rare), // stand-in, evolved
    ],
  },
  {
    id: 'core-heart-galleries' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'crystal-veined galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('echolet', 30, L.coreHeart), // stand-in
      slot('hushfang', 25, L.coreHeart), // stand-in
      slot('choirwing', 20, L.coreHeart), // stand-in
      slot('starwinder', 5, L.coreHeart, rare), // stand-in, evolved
    ],
  },
  {
    id: 'core-heart-dig' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'hollow core dig chamber, heart',
    underground: true,
    method: 'dig',
    slots: [
      slot('sandsift', 50, L.coreHeart), // stand-in
      slot('zapsand', 30, L.coreHeart), // stand-in
      slot('glasstorm', 8, L.coreHeart, rare), // stand-in, evolved
    ],
  },
  {
    id: 'core-root-galleries' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'wet root galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('echolet', 30, L.coreRoot), // stand-in
      slot('raggard', 30, L.coreRoot), // stand-in
      slot('puffwick', 20, L.coreRoot), // stand-in
      slot('pennantom', 5, L.coreRoot, rare), // stand-in, evolved
    ],
  },
  {
    id: 'core-root-dig' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'hollow core dig chamber, roots',
    underground: true,
    method: 'dig',
    slots: [
      slot('sandsift', 50, L.coreRoot), // stand-in
      slot('zapsand', 25, L.coreRoot), // stand-in
      slot('duneloop', 10, L.coreRoot, rare), // stand-in, evolved
    ],
  },
];

/**
 * A stand-in catalog for the validators: the forms the region spawns. The real catalog is
 * creature-design's (`content/catalog/sky-shelf.ts`) and comes with the family batches.
 */
export const SKY_SHELF_STAND_IN_CATALOG: RegionCatalog = {
  regionId: region,
  exclusive: [],
  shared: [...new Set(SKY_SHELF_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)))],
};
