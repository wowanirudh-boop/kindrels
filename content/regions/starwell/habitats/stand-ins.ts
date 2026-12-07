/**
 * Habitats of the Starwell Desert (world-regions draft §3.3–3.4, §9).
 *
 * STAND-INS: every form below is one of the twelve pilot families, used in place of the
 * Starwell families that the batch tracks will bring (after the owner's art approval). Each was
 * picked for its TYPES, so a real family of the same types can replace it one for one; the
 * type mix assumed per habitat is in `content/regions/starwell/NOTES.md` and every slot carries
 * a `// stand-in: <types>` comment. Diversity checks (`too-few-wild-types`,
 * `too-few-early-types`, `type-over-share`) therefore run on the stand-in types.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). They rise along the
 * walking order: the dunes and the steppe first (like Tidewater's first route, [40, 120]),
 * the lava fields, the range and the deep vaults last, spanning the same part of the band as
 * Tidewater's (up to about 600 per mille). Evolved forms are rare.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { HabitatDef, HabitatSlot, RegionCatalog } from '../../../../src/contracts/world';

/** Level placement per habitat group (per mille of the band), rising across the region. */
export const STARWELL_LEVELS = {
  dunes: [40, 120],
  steppe: [60, 140],
  oasis: [80, 160],
  saltCrust: [120, 200],
  saltBrine: [160, 240],
  forestWest: [160, 230],
  canyonFloor: [210, 280],
  tombs: [250, 330],
  forestEast: [290, 360],
  coast: [310, 390],
  canyonRim: [330, 400],
  ember: [410, 490],
  range: [450, 530],
  crater: [470, 550],
  vault: [520, 590],
} as const satisfies Record<string, RelLevel>;

export const STAND_IN_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/R3.md (stand-in forms from the pilot families, chosen by type)',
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
const region: RegionId = 'starwell';
const L = STARWELL_LEVELS;
const id = (s: string) => s as HabitatId;

export const STARWELL_HABITATS: readonly HabitatDef[] = [
  // ---- Arid (the signature landscape)
  {
    id: id('glass-dunes-scrub'),
    regionId: region,
    climate: 'arid',
    biome: 'dune scrub',
    underground: false,
    method: 'walk',
    slots: [
      slot('sandsift', 40, L.dunes), // stand-in: terra
      slot('shagling', 30, L.dunes), // stand-in: normal
      slot('zapsand', 25, L.dunes, { weather: ['sandstorm'] }), // stand-in: rock/electric, storm dunes
      slot('duneloop', 5, L.dunes, rare), // stand-in: terra, evolved
    ],
  },
  {
    id: id('glass-dunes-drift'),
    regionId: region,
    climate: 'arid',
    biome: 'deep sand drifts',
    underground: false,
    method: 'walk',
    slots: [
      slot('curlguard', 35, L.dunes), // stand-in: fighting/metal
      slot('kiteray', 30, L.dunes), // stand-in: dragon
      slot('sandsift', 30, L.dunes), // stand-in: terra
      slot('ledgehorn', 5, L.dunes, rare), // stand-in: normal/rock, evolved
    ],
  },
  {
    id: id('glass-dunes-oasis'),
    regionId: region,
    climate: 'arid',
    biome: 'oasis pool',
    underground: false,
    method: 'water',
    slots: [
      slot('dropod', 45, L.oasis), // stand-in: grass
      slot('nutgrub', 35, L.oasis), // stand-in: bug
      slot('beaconbill', 8, L.oasis, rare), // stand-in: water/light, evolved
      slot('stiltsprout', 8, L.oasis, rare), // stand-in: grass/water, evolved
    ],
  },
  {
    id: id('salt-lake-crust'),
    regionId: region,
    climate: 'arid',
    biome: 'salt crust',
    underground: false,
    method: 'walk',
    slots: [
      slot('zapsand', 40, L.saltCrust), // stand-in: rock/electric
      slot('echolet', 30, L.saltCrust), // stand-in: normal
      slot('raggard', 25, L.saltCrust, { periods: ['evening', 'night'] }), // stand-in: ghost, nocturnal
      slot('pennantom', 5, L.saltCrust, { ...rare, periods: ['night'] }), // stand-in: ghost/air, evolved
    ],
  },
  {
    id: id('salt-lake-brine'),
    regionId: region,
    climate: 'arid',
    biome: 'salt lake brine',
    underground: false,
    method: 'water',
    slots: [
      slot('kiteray', 40, L.saltBrine), // stand-in: dragon (a ray)
      slot('dropod', 30, L.saltBrine), // stand-in: grass
      slot('beaconbill', 10, L.saltBrine, rare), // stand-in: water/light, evolved
      slot('stiltsprout', 8, L.saltBrine, rare), // stand-in: grass/water, evolved
    ],
  },
  {
    id: id('slot-canyon-floor'),
    regionId: region,
    climate: 'arid',
    biome: 'slot canyon floor',
    underground: false,
    method: 'walk',
    slots: [
      slot('curlguard', 35, L.canyonFloor), // stand-in: fighting/metal
      slot('sandsift', 25, L.canyonFloor), // stand-in: terra
      slot('shagling', 25, L.canyonFloor), // stand-in: normal
      slot('ledgehorn', 8, L.canyonFloor, rare), // stand-in: normal/rock, evolved
    ],
  },
  {
    id: id('slot-canyon-rim'),
    regionId: region,
    climate: 'arid',
    biome: 'canyon rim',
    underground: false,
    method: 'walk',
    slots: [
      slot('brimbub', 30, L.canyonRim), // stand-in: fire/poison
      slot('zapsand', 25, L.canyonRim), // stand-in: rock/electric
      slot('curlguard', 25, L.canyonRim), // stand-in: fighting/metal
      slot('glasstorm', 6, L.canyonRim, { ...rare, weather: ['sandstorm'] }), // stand-in: rock/electric, evolved
    ],
  },
  {
    id: id('sun-tombs-galleries'),
    regionId: region,
    climate: 'arid',
    biome: 'tomb galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('raggard', 35, L.tombs), // stand-in: ghost
      slot('echolet', 30, L.tombs), // stand-in: normal
      slot('hushfang', 8, L.tombs, rare), // stand-in: dark, evolved
      slot('choirwing', 8, L.tombs, rare), // stand-in: psychic, evolved
      slot('pennantom', 6, L.tombs, rare), // stand-in: ghost/air, evolved
    ],
  },
  {
    id: id('sun-tombs-dig'),
    regionId: region,
    climate: 'arid',
    biome: 'tomb dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('sandsift', 45, L.tombs), // stand-in: terra
      slot('zapsand', 30, L.tombs), // stand-in: rock/electric
      slot('duneloop', 10, L.tombs, rare), // stand-in: terra, evolved
      slot('starwinder', 8, L.tombs, rare), // stand-in: terra/astra, evolved
    ],
  },
  // ---- Plains (the savanna steppe)
  {
    id: id('steppe-road-tallgrass'),
    regionId: region,
    climate: 'plains',
    biome: 'tall steppe grass',
    underground: false,
    method: 'walk',
    slots: [
      slot('shagling', 35, L.steppe), // stand-in: normal
      slot('nutgrub', 30, L.steppe), // stand-in: bug
      slot('kiteray', 20, L.steppe), // stand-in: dragon
      slot('seedroller', 8, L.steppe, rare), // stand-in: bug/grass, evolved
    ],
  },
  {
    id: id('steppe-road-flowers'),
    regionId: region,
    climate: 'plains',
    biome: 'flower meadow',
    underground: false,
    method: 'walk',
    slots: [
      slot('dropod', 40, L.steppe), // stand-in: grass
      slot('puffwick', 25, L.steppe), // stand-in: water
      slot('echolet', 25, L.steppe), // stand-in: normal
      slot('stiltsprout', 5, L.steppe, rare), // stand-in: grass/water, evolved
    ],
  },
  // ---- Forest (the gallery forest)
  {
    id: id('gallery-forest-west'),
    regionId: region,
    climate: 'forest',
    biome: 'gallery forest, west bank',
    underground: false,
    method: 'walk',
    slots: [
      slot('dropod', 35, L.forestWest), // stand-in: grass
      slot('nutgrub', 30, L.forestWest), // stand-in: bug
      slot('raggard', 20, L.forestWest, { periods: ['evening', 'night'] }), // stand-in: ghost, nocturnal
      slot('seedroller', 8, L.forestWest, rare), // stand-in: bug/grass, evolved
    ],
  },
  {
    id: id('gallery-forest-east'),
    regionId: region,
    climate: 'forest',
    biome: 'gallery forest, east bank',
    underground: false,
    method: 'walk',
    slots: [
      slot('puffwick', 30, L.forestEast), // stand-in: water
      slot('dropod', 30, L.forestEast), // stand-in: grass
      slot('echolet', 20, L.forestEast), // stand-in: normal
      slot('grovescarab', 6, L.forestEast, rare), // stand-in: bug/grass, evolved
    ],
  },
  // ---- Coast (the fog coast)
  {
    id: id('fog-coast-dunegrass'),
    regionId: region,
    climate: 'coast',
    biome: 'fog dune grass',
    underground: false,
    method: 'walk',
    slots: [
      slot('puffwick', 35, L.coast), // stand-in: water
      slot('echolet', 30, L.coast), // stand-in: normal
      slot('kiteray', 20, L.coast), // stand-in: dragon
      slot('pennantom', 5, L.coast, { ...rare, weather: ['fog'] }), // stand-in: ghost/air, evolved
    ],
  },
  {
    id: id('fog-coast-reeds'),
    regionId: region,
    climate: 'coast',
    biome: 'fog reeds',
    underground: false,
    method: 'walk',
    slots: [
      slot('raggard', 30, L.coast, { weather: ['fog'] }), // stand-in: ghost, fog-bound
      slot('nutgrub', 25, L.coast), // stand-in: bug
      slot('puffwick', 25, L.coast), // stand-in: water
      slot('beaconbill', 8, L.coast, rare), // stand-in: water/light, evolved
    ],
  },
  {
    id: id('fog-coast-shallows'),
    regionId: region,
    climate: 'coast',
    biome: 'shallows and open water',
    underground: false,
    method: 'water',
    slots: [
      slot('puffwick', 40, L.coast), // stand-in: water
      slot('narwee', 30, L.coast), // stand-in: water/ice
      slot('kiteray', 15, L.coast), // stand-in: dragon (a ray)
      slot('beaconbill', 10, L.coast, rare), // stand-in: water/light, evolved
      slot('spirewhal', 5, L.coast, rare), // stand-in: water/ice, evolved
    ],
  },
  // ---- Hot (the lava fields and the crater)
  {
    id: id('ember-fields-cinder'),
    regionId: region,
    climate: 'hot',
    biome: 'cinder fields',
    underground: false,
    method: 'walk',
    slots: [
      slot('brimbub', 40, L.ember), // stand-in: fire/poison
      slot('curlguard', 25, L.ember), // stand-in: fighting/metal
      slot('zapsand', 25, L.ember), // stand-in: rock/electric
      slot('brimboil', 6, L.ember, rare), // stand-in: fire/poison, evolved
    ],
  },
  {
    id: id('ember-fields-ash'),
    regionId: region,
    climate: 'hot',
    biome: 'ash flats',
    underground: false,
    method: 'walk',
    slots: [
      slot('brimbub', 30, L.ember), // stand-in: fire/poison
      slot('kiteray', 25, L.ember), // stand-in: dragon
      slot('shagling', 20, L.ember), // stand-in: normal
      slot('platefist', 6, L.ember, rare), // stand-in: fighting/metal, evolved
    ],
  },
  {
    id: id('crater-core-tubes'),
    regionId: region,
    climate: 'hot',
    biome: 'lava tubes',
    underground: true,
    method: 'walk',
    slots: [
      slot('brimbub', 30, L.crater), // stand-in: fire/poison
      slot('raggard', 25, L.crater), // stand-in: ghost
      slot('curlguard', 20, L.crater), // stand-in: fighting/metal
      slot('brimboil', 8, L.crater, rare), // stand-in: fire/poison, evolved
    ],
  },
  {
    id: id('crater-core-dig'),
    regionId: region,
    climate: 'hot',
    biome: 'crater dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('sandsift', 40, L.crater), // stand-in: terra
      slot('zapsand', 30, L.crater), // stand-in: rock/electric
      slot('starwinder', 8, L.crater, rare), // stand-in: terra/astra, evolved
      slot('glasstorm', 6, L.crater, rare), // stand-in: rock/electric, evolved
    ],
  },
  // ---- Cold (the observatory range)
  {
    id: id('observatory-range-drifts'),
    regionId: region,
    climate: 'cold',
    biome: 'snowdrifts',
    underground: false,
    method: 'walk',
    slots: [
      slot('narwee', 40, L.range), // stand-in: water/ice
      slot('echolet', 25, L.range), // stand-in: normal
      slot('shagling', 20, L.range), // stand-in: normal
      slot('spirewhal', 6, L.range, rare), // stand-in: water/ice, evolved
    ],
  },
  {
    id: id('observatory-range-ridge'),
    regionId: region,
    climate: 'cold',
    biome: 'wind-scoured ridge',
    underground: false,
    method: 'walk',
    slots: [
      slot('kiteray', 30, L.range), // stand-in: dragon
      slot('narwee', 25, L.range), // stand-in: water/ice
      slot('curlguard', 25, L.range), // stand-in: fighting/metal
      slot('choirwing', 8, L.range, { ...rare, periods: ['night'] }), // stand-in: psychic, evolved
    ],
  },
  {
    id: id('starfall-vault-chambers'),
    regionId: region,
    climate: 'cold',
    biome: 'vault chambers',
    underground: true,
    method: 'walk',
    slots: [
      slot('echolet', 30, L.vault), // stand-in: normal
      slot('raggard', 25, L.vault), // stand-in: ghost
      slot('narwee', 20, L.vault), // stand-in: water/ice
      slot('hushfang', 8, L.vault, rare), // stand-in: dark, evolved
      slot('choirwing', 8, L.vault, rare), // stand-in: psychic, evolved
    ],
  },
  {
    id: id('starfall-vault-dig'),
    regionId: region,
    climate: 'cold',
    biome: 'archive dig floor',
    underground: true,
    method: 'dig',
    slots: [
      slot('sandsift', 40, L.vault), // stand-in: terra
      slot('zapsand', 25, L.vault), // stand-in: rock/electric
      slot('starwinder', 10, L.vault, rare), // stand-in: terra/astra, evolved
      slot('duneloop', 8, L.vault, rare), // stand-in: terra, evolved
    ],
  },
];

/**
 * A stand-in catalog for the validators: the forms the region spawns. The real catalog is
 * creature-design's (`content/catalog/starwell.ts`) and comes with the region's batch.
 */
export const STARWELL_STAND_IN_CATALOG: RegionCatalog = {
  regionId: region,
  exclusive: [],
  shared: [...new Set(STARWELL_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)))],
};
