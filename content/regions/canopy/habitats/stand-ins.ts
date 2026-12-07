/**
 * Habitats of the Canopy Ruins (world-regions draft §3.3–3.4).
 *
 * STAND-INS: every form below is one of the twelve pilot families, used in place of the Canopy
 * families that the region's catalog batch will bring (after the owner's art approval). Each slot
 * is marked `// stand-in` with its types, so the real catalog can replace it one for one by type.
 * `NOTES.md` lists the type mix assumed per habitat. See `STAND_IN_PROVENANCE`.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3), rising along the
 * intended route: the first forest route at [40, 100] (levels 3–5 on a first visit) up to the
 * lava tubes at [560, 640]. Evolved forms are rare.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type {
  FieldWeather,
  HabitatDef,
  HabitatSlot,
  Period,
  RegionCatalog,
} from '../../../../src/contracts/world';

/** Level placement per habitat (per mille of the band). */
export const CANOPY_LEVELS = {
  fernroot: [40, 100],
  savanna: [60, 120],
  lianaway: [100, 170],
  aqueduct: [170, 240],
  reef: [240, 310],
  riverCaves: [290, 360],
  scrubreach: [330, 400],
  sinkhole: [380, 450],
  snowfield: [440, 500],
  summit: [480, 540],
  caldera: [540, 600],
  tubes: [560, 640],
} as const satisfies Record<string, RelLevel>;

export const STAND_IN_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/R5.md (stand-in forms from the pilot families)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

const NIGHT: Period[] = ['evening', 'night'];
const WIND: FieldWeather[] = ['wind'];
const WET: FieldWeather[] = ['rain', 'fog'];

const slot = (
  formId: string,
  weight: number,
  relLevel: RelLevel,
  extra: Partial<Omit<HabitatSlot, 'formId' | 'weight' | 'relLevel'>> = {},
): HabitatSlot => ({ formId: formId as FormId, weight, relLevel, rarity: 'common', ...extra });
const rare = { rarity: 'rare' } as const;

const region: RegionId = 'canopy';
const L = CANOPY_LEVELS;
const id = (s: string) => s as HabitatId;

export const CANOPY_HABITATS: readonly HabitatDef[] = [
  {
    id: id('fernroot-undergrowth'),
    regionId: region,
    climate: 'forest',
    biome: 'fern undergrowth',
    underground: false,
    method: 'walk',
    slots: [
      slot('nutgrub', 40, L.fernroot), // stand-in: bug
      slot('dropod', 30, L.fernroot), // stand-in: grass
      slot('echolet', 25, L.fernroot), // stand-in: normal
      slot('raggard', 15, L.fernroot, { periods: NIGHT }), // stand-in: ghost, nocturnal
      slot('seedroller', 6, L.fernroot, rare), // stand-in: bug/grass, evolved
    ],
  },
  {
    id: id('savanna-grass'),
    regionId: region,
    climate: 'plains',
    biome: 'savanna grassland',
    underground: false,
    method: 'walk',
    slots: [
      slot('shagling', 35, L.savanna), // stand-in: normal
      slot('sandsift', 25, L.savanna), // stand-in: terra
      slot('zapsand', 20, L.savanna), // stand-in: rock/electric
      slot('kiteray', 20, L.savanna, { weather: WIND }), // stand-in: dragon, windy days
      slot('ledgehorn', 6, L.savanna, rare), // stand-in: normal/rock, evolved
    ],
  },
  {
    id: id('lianaway-ruins'),
    regionId: region,
    climate: 'forest',
    biome: 'vine-hung ruins',
    underground: false,
    method: 'walk',
    slots: [
      slot('curlguard', 30, L.lianaway), // stand-in: fighting/metal
      slot('raggard', 25, L.lianaway, { periods: NIGHT }), // stand-in: ghost, nocturnal
      slot('kiteray', 20, L.lianaway), // stand-in: dragon (ruin dragons)
      slot('echolet', 20, L.lianaway), // stand-in: normal
      slot('platefist', 6, L.lianaway, rare), // stand-in: fighting/metal, evolved
    ],
  },
  {
    id: id('lianaway-grove'),
    regionId: region,
    climate: 'forest',
    biome: 'fruiting grove',
    underground: false,
    method: 'walk',
    slots: [
      slot('dropod', 35, L.lianaway), // stand-in: grass
      slot('nutgrub', 30, L.lianaway), // stand-in: bug
      slot('shagling', 15, L.lianaway, { weather: WET }), // stand-in: normal, wet days
      slot('choirwing', 8, L.lianaway, rare), // stand-in: psychic, evolved
      slot('grovescarab', 6, L.lianaway, rare), // stand-in: bug/grass, evolved
    ],
  },
  {
    id: id('aqueduct-undergrowth'),
    regionId: region,
    climate: 'forest',
    biome: 'aqueduct undergrowth',
    underground: false,
    method: 'walk',
    slots: [
      slot('stiltsprout', 30, L.aqueduct), // stand-in: grass/water
      slot('echolet', 25, L.aqueduct), // stand-in: normal
      slot('raggard', 20, L.aqueduct, { periods: NIGHT }), // stand-in: ghost, nocturnal
      slot('raydrake', 8, L.aqueduct, rare), // stand-in: dragon/air, evolved
      slot('pennantom', 6, L.aqueduct, rare), // stand-in: ghost/air, evolved
    ],
  },
  {
    id: id('aqueduct-channel'),
    regionId: region,
    climate: 'forest',
    biome: 'river below the aqueduct',
    underground: false,
    method: 'water',
    slots: [
      slot('puffwick', 45, L.aqueduct), // stand-in: water
      slot('narwee', 25, L.aqueduct), // stand-in: water/ice
      slot('stiltsprout', 20, L.aqueduct), // stand-in: grass/water
      slot('beaconbill', 8, L.aqueduct, rare), // stand-in: water/light, evolved
    ],
  },
  {
    id: id('reef-strand'),
    regionId: region,
    climate: 'coast',
    biome: 'reef beach',
    underground: false,
    method: 'walk',
    slots: [
      slot('curlguard', 30, L.reef), // stand-in: fighting/metal
      slot('shagling', 25, L.reef), // stand-in: normal
      slot('dropod', 25, L.reef), // stand-in: grass (mangrove)
      slot('hushfang', 6, L.reef, rare), // stand-in: dark, evolved
    ],
  },
  {
    id: id('reef-water'),
    regionId: region,
    climate: 'coast',
    biome: 'reef shallows',
    underground: false,
    method: 'water',
    slots: [
      slot('puffwick', 40, L.reef), // stand-in: water
      slot('narwee', 30, L.reef), // stand-in: water/ice
      slot('stiltsprout', 20, L.reef), // stand-in: grass/water
      slot('beaconbill', 10, L.reef, rare), // stand-in: water/light, evolved
    ],
  },
  {
    id: id('river-caves-pool'),
    regionId: region,
    climate: 'coast',
    biome: 'cave pool',
    underground: true,
    method: 'water',
    slots: [
      slot('puffwick', 45, L.riverCaves), // stand-in: water
      slot('narwee', 30, L.riverCaves), // stand-in: water/ice
      slot('beaconbill', 10, L.riverCaves, rare), // stand-in: water/light, evolved
    ],
  },
  {
    id: id('river-caves-gallery'),
    regionId: region,
    climate: 'coast',
    biome: 'river cave gallery',
    underground: true,
    method: 'walk',
    slots: [
      slot('echolet', 35, L.riverCaves), // stand-in: normal
      slot('brimbub', 25, L.riverCaves), // stand-in: fire/poison, underground springs
      slot('raggard', 25, L.riverCaves), // stand-in: ghost
      slot('hushfang', 8, L.riverCaves, rare), // stand-in: dark, evolved
    ],
  },
  {
    id: id('sinkhole-galleries'),
    regionId: region,
    climate: 'forest',
    biome: 'sinkhole rubble galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('nutgrub', 30, L.sinkhole), // stand-in: bug
      slot('raggard', 25, L.sinkhole), // stand-in: ghost
      slot('zapsand', 20, L.sinkhole), // stand-in: rock/electric
      slot('choirwing', 8, L.sinkhole, rare), // stand-in: psychic, evolved
      slot('grovescarab', 6, L.sinkhole, rare), // stand-in: bug/grass, evolved
    ],
  },
  {
    id: id('sinkhole-dig'),
    regionId: region,
    climate: 'forest',
    biome: 'sinkhole dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('sandsift', 45, L.sinkhole), // stand-in: terra
      slot('nutgrub', 30, L.sinkhole), // stand-in: bug
      slot('duneloop', 8, L.sinkhole, rare), // stand-in: terra, evolved
      slot('starwinder', 5, L.sinkhole, rare), // stand-in: terra/astra, evolved
    ],
  },
  {
    id: id('scrubreach-thorns'),
    regionId: region,
    climate: 'arid',
    biome: 'thornscrub',
    underground: false,
    method: 'walk',
    slots: [
      slot('sandsift', 30, L.scrubreach), // stand-in: terra
      slot('zapsand', 25, L.scrubreach), // stand-in: rock/electric
      slot('brimbub', 20, L.scrubreach), // stand-in: fire/poison
      slot('ledgehorn', 10, L.scrubreach, { rarity: 'uncommon' }), // stand-in: normal/rock, evolved
      slot('starwinder', 5, L.scrubreach, rare), // stand-in: terra/astra, evolved
    ],
  },
  {
    id: id('frostcap-snowfield'),
    regionId: region,
    climate: 'cold',
    biome: 'lower snowfield',
    underground: false,
    method: 'walk',
    slots: [
      slot('narwee', 30, L.snowfield), // stand-in: water/ice
      slot('shagling', 30, L.snowfield), // stand-in: normal
      slot('curlguard', 20, L.snowfield), // stand-in: fighting/metal
      slot('hushfang', 8, L.snowfield, rare), // stand-in: dark, evolved
    ],
  },
  {
    id: id('frostcap-summit'),
    regionId: region,
    climate: 'cold',
    biome: 'summit plateau',
    underground: false,
    method: 'walk',
    slots: [
      slot('narwee', 25, L.summit), // stand-in: water/ice
      slot('kiteray', 25, L.summit), // stand-in: dragon
      slot('raggard', 20, L.summit), // stand-in: ghost
      slot('spirewhal', 5, L.summit, rare), // stand-in: water/ice, evolved
      slot('choirwing', 8, L.summit, rare), // stand-in: psychic, evolved
    ],
  },
  {
    id: id('caldera-ash'),
    regionId: region,
    climate: 'hot',
    biome: 'ash fields',
    underground: false,
    method: 'walk',
    slots: [
      slot('brimbub', 35, L.caldera), // stand-in: fire/poison
      slot('zapsand', 25, L.caldera), // stand-in: rock/electric
      slot('sandsift', 20, L.caldera), // stand-in: terra
      slot('brimboil', 8, L.caldera, rare), // stand-in: fire/poison, evolved
      slot('glasstorm', 6, L.caldera, rare), // stand-in: rock/electric, evolved
    ],
  },
  {
    id: id('lava-tubes-gallery'),
    regionId: region,
    climate: 'hot',
    biome: 'lava tube rubble gallery',
    underground: true,
    method: 'walk',
    slots: [
      slot('brimbub', 30, L.tubes), // stand-in: fire/poison
      slot('curlguard', 25, L.tubes), // stand-in: fighting/metal
      slot('raggard', 15, L.tubes), // stand-in: ghost
      slot('platefist', 6, L.tubes, rare), // stand-in: fighting/metal, evolved
    ],
  },
  {
    id: id('lava-tubes-dig'),
    regionId: region,
    climate: 'hot',
    biome: 'lava tube dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('sandsift', 40, L.tubes), // stand-in: terra
      slot('zapsand', 30, L.tubes), // stand-in: rock/electric
      slot('duneloop', 10, L.tubes, rare), // stand-in: terra, evolved
      slot('starwinder', 6, L.tubes, rare), // stand-in: terra/astra, evolved
    ],
  },
];

/**
 * A stand-in catalog for the validators: the forms the region spawns. The real catalog is
 * creature-design's (`content/catalog/canopy.ts`) and comes with the region's batch.
 */
export const CANOPY_STAND_IN_CATALOG: RegionCatalog = {
  regionId: region,
  exclusive: [],
  shared: [...new Set(CANOPY_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)))],
};
