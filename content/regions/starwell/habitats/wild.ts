/**
 * Wild tables of the Starwell Desert (track T24): the 24 habitats of R3's world, bound to real
 * catalog forms. Every slot is a form whose catalog slots list Starwell (`STARWELL_CATALOG`,
 * resolved from `content/catalog/plan.json`), that the catalog lets be caught wild
 * (`obtain` includes 'wild'), and whose family brief lives in the habitat's climate (or, for an
 * underground habitat, a form the brief marks as underground). Every one of the region's 82 wild
 * forms is placed at least once; evolved forms come by evolution only, as their `obtain` says.
 * The checks are `tests/sim/regions/starwell/wild.test.ts`.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3), unchanged from R3's
 * walking order: the dunes and the steppe first, the lava fields, the range and the vaults last.
 * Single-stage forms (higher stat totals) are rare.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { HabitatDef, HabitatSlot } from '../../../../src/contracts/world';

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

export const STARWELL_WILD_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (Starwell wild tables bound to the catalog plan)',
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
      slot('hurlbur', 35, L.dunes), // grass
      slot('gnashnip', 30, L.dunes), // bug
      slot('heedkit', 25, L.dunes), // normal/astra
      slot('jetwisp', 10, L.dunes), // air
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
      slot('gritfluff', 35, L.dunes), // terra/normal
      slot('hoopcoil', 30, L.dunes), // bug
      slot('jaspling', 20, L.dunes), // dragon
      slot('gloamray', 15, L.dunes, { periods: ['evening', 'night'] }), // ghost
      slot('jawdash', 5, L.dunes, rare), // bug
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
      slot('gourdsprout', 45, L.oasis), // water/grass
      slot('galafin', 35, L.oasis), // astra/water
      slot('glintnip', 20, L.oasis), // water/metal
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
      slot('itchspin', 30, L.saltCrust), // poison
      slot('glaredown', 25, L.saltCrust), // normal/psychic
      slot('gnawchick', 20, L.saltCrust), // normal/poison
      slot('jadebud', 20, L.saltCrust), // light/grass
      slot('ferrumble', 5, L.saltCrust, rare), // metal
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
      slot('glintnip', 45, L.saltBrine), // water/metal
      slot('galafin', 35, L.saltBrine), // astra/water
      slot('gourdsprout', 15, L.saltBrine), // water/grass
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
      slot('outcrag', 35, L.canyonFloor), // fighting/rock
      slot('hailcub', 30, L.canyonFloor), // rock/astra
      slot('gritfluff', 20, L.canyonFloor), // terra/normal
      slot('jagscale', 15, L.canyonFloor), // metal/rock
    ],
  },
  {
    id: id('slot-canyon-rim'),
    regionId: region,
    climate: 'arid',
    biome: 'slot canyon rim',
    underground: false,
    method: 'walk',
    slots: [
      slot('humdrom', 30, L.canyonRim), // psychic
      slot('jetwisp', 30, L.canyonRim), // air
      slot('outcrag', 20, L.canyonRim), // fighting/rock
      slot('hearthorn', 8, L.canyonRim, rare), // fire
      slot('thrasaur', 5, L.canyonRim, rare), // dragon
    ],
  },
  {
    id: id('sun-tombs-galleries'),
    regionId: region,
    climate: 'arid',
    biome: 'dark tomb galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('gravebat', 30, L.tombs), // ghost
      slot('hauntmite', 25, L.tombs), // ghost/light
      slot('cogwhorl', 20, L.tombs), // metal/psychic
      slot('gristkit', 15, L.tombs), // electric/normal
      slot('chasmole', 10, L.tombs), // psychic/dark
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
      slot('jotquoll', 45, L.tombs), // astra/terra
      slot('gritfluff', 25, L.tombs), // terra/normal
      slot('hailcub', 20, L.tombs), // rock/astra
      slot('jagscale', 10, L.tombs), // metal/rock
    ],
  },
  // ---- Plains
  {
    id: id('steppe-road-tallgrass'),
    regionId: region,
    climate: 'plains',
    biome: 'steppe tall grass',
    underground: false,
    method: 'walk',
    slots: [
      slot('gazkin', 30, L.steppe), // normal/grass
      slot('gaitling', 25, L.steppe), // fighting
      slot('cablefry', 20, L.steppe), // electric
      slot('usnipede', 20, L.steppe), // grass/bug
      slot('cymbolt', 10, L.steppe), // dragon/electric
      slot('threnwhelp', 6, L.steppe, rare), // dragon/ghost
      slot('hopleaf', 5, L.steppe, rare), // grass/bug
      slot('tombcarp', 4, L.steppe, { ...rare, periods: ['evening', 'night'] }), // ghost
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
      slot('elmsprig', 25, L.steppe), // grass
      slot('cloakit', 25, L.steppe), // ghost
      slot('rivglim', 20, L.steppe), // metal/light
      slot('aerofuzz', 20, L.steppe), // bug/air
      slot('hourshell', 5, L.steppe, rare), // light
      slot('jemscope', 5, L.steppe, rare), // astra
      slot('fifecada', 5, L.steppe, rare), // bug
      slot('cuspecter', 4, L.steppe, rare), // metal/ghost
    ],
  },
  // ---- Forest
  {
    id: id('gallery-forest-west'),
    regionId: region,
    climate: 'forest',
    biome: 'gallery forest, west bank',
    underground: false,
    method: 'walk',
    slots: [
      slot('gillsprig', 35, L.forestWest), // water/grass
      slot('leerpine', 25, L.forestWest), // normal/dark
      slot('glimbush', 25, L.forestWest), // astra/normal
      slot('charlug', 20, L.forestWest), // normal/fire
      slot('lockantler', 5, L.forestWest, rare), // metal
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
      slot('noxfuzz', 30, L.forestEast), // poison/bug
      slot('oasthatch', 25, L.forestEast), // fire
      slot('jinxnip', 20, L.forestEast), // ghost
      slot('zirbud', 20, L.forestEast), // ice/grass
      slot('lampip', 15, L.forestEast), // light
    ],
  },
  // ---- Coast
  {
    id: id('fog-coast-dunegrass'),
    regionId: region,
    climate: 'coast',
    biome: 'coastal dune grass',
    underground: false,
    method: 'walk',
    slots: [
      slot('lomskitter', 30, L.coast), // air/normal
      slot('clackpip', 25, L.coast), // metal/astra
      slot('gluedrip', 25, L.coast), // poison/grass
      slot('rheokit', 20, L.coast), // electric/dragon
      slot('aurapuff', 5, L.coast, rare), // light
    ],
  },
  {
    id: id('fog-coast-reeds'),
    regionId: region,
    climate: 'coast',
    biome: 'foggy reeds',
    underground: false,
    method: 'walk',
    slots: [
      slot('hazepod', 30, L.coast), // ghost
      slot('jamkit', 25, L.coast), // ice/terra
      slot('lampip', 20, L.coast), // light
      slot('nettlepuff', 20, L.coast), // air/poison
    ],
  },
  {
    id: id('fog-coast-shallows'),
    regionId: region,
    climate: 'coast',
    biome: 'coastal shallows',
    underground: false,
    method: 'water',
    slots: [
      slot('halnip', 35, L.coast), // rock/water
      slot('ebbpinch', 35, L.coast), // water
      slot('nacrab', 20, L.coast), // water/rock
      slot('gusherpup', 15, L.coast), // fire/water
      slot('icequill', 10, L.coast), // poison/ice
    ],
  },
  // ---- Hot
  {
    id: id('ember-fields-cinder'),
    regionId: region,
    climate: 'hot',
    biome: 'cinder flats',
    underground: false,
    method: 'walk',
    slots: [
      slot('hexember', 35, L.ember), // fire
      slot('gulpuff', 25, L.ember), // fire/poison
      slot('gusherpup', 20, L.ember), // fire/water
      slot('rusefist', 15, L.ember), // astra/fighting
      slot('hearthorn', 5, L.ember, rare), // fire
    ],
  },
  {
    id: id('ember-fields-ash'),
    regionId: region,
    climate: 'hot',
    biome: 'ash fields',
    underground: false,
    method: 'walk',
    slots: [
      slot('twigjab', 30, L.ember), // bug/fighting
      slot('oasthatch', 25, L.ember), // fire
      slot('gnawchick', 20, L.ember), // normal/poison
      slot('noxfuzz', 15, L.ember), // poison/bug
      slot('outcrag', 10, L.ember), // fighting/rock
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
      slot('gulpuff', 30, L.crater), // fire/poison
      slot('rusefist', 25, L.crater), // astra/fighting
      slot('hailcub', 20, L.crater), // rock/astra
      slot('zincoil', 20, L.crater), // bug/metal
      slot('lodestride', 6, L.crater, rare), // metal/astra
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
      slot('hailcub', 45, L.crater), // rock/astra
      slot('jotquoll', 30, L.crater), // astra/terra
      slot('zincoil', 15, L.crater), // bug/metal
      slot('lodestride', 5, L.crater, rare), // metal/astra
    ],
  },
  // ---- Cold
  {
    id: id('observatory-range-drifts'),
    regionId: region,
    climate: 'cold',
    biome: 'snowdrifts',
    underground: false,
    method: 'walk',
    slots: [
      slot('hoarsprig', 30, L.range), // ice
      slot('gelmoth', 25, L.range), // electric/ice
      slot('crysflit', 25, L.range), // electric/ice
      slot('icequill', 20, L.range), // poison/ice
      slot('jamkit', 15, L.range), // ice/terra
      slot('irnscute', 5, L.range, rare), // metal/dark
    ],
  },
  {
    id: id('observatory-range-ridge'),
    regionId: region,
    climate: 'cold',
    biome: 'wind ridge',
    underground: false,
    method: 'walk',
    slots: [
      slot('twillow', 30, L.range), // air
      slot('tizzfly', 25, L.range), // air/bug
      slot('fossipinch', 20, L.range), // rock
      slot('aerofuzz', 15, L.range), // bug/air
      slot('thrasaur', 5, L.range, rare), // dragon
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
      slot('lurewisp', 30, L.vault), // grass/ghost
      slot('glimbush', 20, L.vault), // astra/normal
      slot('leerpine', 20, L.vault), // normal/dark
      slot('nacrab', 15, L.vault), // water/rock
      slot('irnscute', 6, L.vault, rare), // metal/dark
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
      slot('fossipinch', 40, L.vault), // rock
      slot('jamkit', 25, L.vault), // ice/terra
      slot('jotquoll', 20, L.vault), // astra/terra
      slot('lodestride', 8, L.vault, rare), // metal/astra
    ],
  },
];
