/**
 * Habitats of Sky Shelf (world-regions draft §3.3–3.4; track T24 binds them to the catalog).
 *
 * Every slot is a real catalog form whose catalog slot lists Sky Shelf (`content/catalog/plan.json`,
 * resolved to form ids by `tools/family-data`), and every form of the region's catalog whose
 * `obtain` says `wild` spawns in at least one habitat. Evolved forms are obtained by evolution and
 * the five legendaries by their own encounters, so neither spawns here. A habitat's climate is one
 * the form's family brief lists, except for the few forms in `SKY_SHELF_CLIMATE_EXCEPTIONS`, whose
 * briefs name a Sky Shelf place of another climate (the gravity waterfall, the hollow core).
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). Sky Shelf is the
 * first advanced region, entered with five regions completed (band 195–265): the routes
 * climb along the region's path, from Meadow Steps to the Shattered Isle, and the hollow core
 * sits a little above the island it opens from. Rarity sets the weight: common 30, uncommon 15,
 * rare 6, very rare 3. The previous stand-in table (pilot families) is in git history.
 */

import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { HabitatDef, HabitatSlot, Rarity, RegionCatalog } from '../../../../src/contracts/world';
import { regionCatalog } from '../../../catalog/regions';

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

export const SKY_SHELF_HABITAT_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (catalog forms bound to the R6 habitats)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};
/** The name the world tests import; the forms are no longer stand-ins. */
export const STAND_IN_PROVENANCE: Provenance = SKY_SHELF_HABITAT_PROVENANCE;

/** Encounter weight per rarity. */
export const RARITY_WEIGHT: Readonly<Record<Rarity, number>> = {
  common: 30,
  uncommon: 15,
  rare: 6,
  'very-rare': 3,
};

const slot = (
  formId: string,
  relLevel: RelLevel,
  extra: Partial<Omit<HabitatSlot, 'formId' | 'weight' | 'relLevel'>> = {},
): HabitatSlot => {
  const rarity = extra.rarity ?? 'common';
  return { formId: formId as FormId, weight: RARITY_WEIGHT[rarity], relLevel, ...extra, rarity };
};
const uncommon = { rarity: 'uncommon' } as const;
const rare = { rarity: 'rare' } as const;

const region: RegionId = 'sky-shelf';
const L = SKY_SHELF_LEVELS;

export const SKY_SHELF_HABITATS: readonly HabitatDef[] = [
  {
    id: 'meadow-tallgrass' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'tall meadow',
    underground: false,
    method: 'walk',
    slots: [
      slot('plushid', L.meadow),
      slot('rootling', L.meadow, uncommon),
      slot('rungkin', L.meadow),
      slot('ryefawn', L.meadow),
      slot('pangroll', L.meadow, uncommon),
      slot('rakulit', L.meadow, uncommon),
      slot('eaveling', L.meadow, uncommon),
      slot('rimvolt', L.meadow, uncommon),
      slot('updown', L.meadow),
      slot('peatsnail', L.meadow),
      slot('prowlasp', L.meadow),
      slot('tombfry', L.meadow, { periods: ['evening', 'night'], rarity: 'uncommon' }),
      slot('tenebrit', L.meadow, { periods: ['evening', 'night'], rarity: 'uncommon' }),
      slot('umbersnout', L.meadow),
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
      slot('pinnabud', L.meadow),
      slot('peachflit', L.meadow),
      slot('folihop', L.meadow),
      slot('plasmeda', L.meadow, uncommon),
      slot('pallidew', L.meadow),
      slot('usnipede', L.meadow, uncommon),
      slot('threnwhelp', L.meadow, { periods: ['evening', 'night'], rarity: 'rare' }),
      slot('ponderlet', L.meadow, rare),
      slot('cuspirit', L.meadow, { periods: ['evening', 'night'], rarity: 'uncommon' }),
      slot('rivglim', L.meadow, uncommon),
      slot('rushpip', L.meadow),
    ],
  },
  {
    id: 'orchard-groves' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'terraced orchard',
    underground: false,
    method: 'walk',
    slots: [
      slot('nookfern', L.orchard),
      slot('nubhowl', L.orchard),
      slot('frostbur', L.orchard, uncommon),
      slot('fifepip', L.orchard),
      slot('elmsprig', L.orchard, uncommon),
      slot('ridgepig', L.orchard, uncommon),
      // Track WD-COUNTERS: Charlug (normal/fire) walls the grass starter, and Sky Shelf has no
      // later forest or plains habitat to move it to, so it is uncommon here. Leerpine
      // (normal/dark), which already lives in the deep wood by night, forages the groves by day:
      // a dark answer to the astra hall that every starter can hurt.
      slot('charlug', L.orchard, uncommon),
      slot('leerpine', L.orchard),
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
      slot('lampip', L.orchard),
      slot('leerpine', L.orchard, { periods: ['evening', 'night'] }),
      slot('urslow', L.orchard, { periods: ['night'], rarity: 'uncommon' }),
      slot('nettlepuff', L.orchard),
    ],
  },
  {
    id: 'kiln-basalt' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'basalt flats',
    underground: false,
    method: 'walk',
    slots: [
      slot('roastpip', L.kiln, uncommon),
      slot('rusefist', L.kiln),
      slot('ruckspur', L.kiln),
      slot('hailcub', L.kiln, uncommon),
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
      slot('phosella', L.kiln),
      slot('pyrepray', L.kiln),
      slot('oasthatch', L.kiln),
      slot('tektibun', L.kiln, uncommon),
    ],
  },
  {
    id: 'lee-scrub' as HabitatId,
    regionId: region,
    climate: 'arid',
    biome: 'rain-shadow scrub',
    underground: false,
    method: 'walk',
    slots: [
      slot('poxpuff', L.lee),
      slot('rubbun', L.lee),
      slot('hurlbur', L.lee),
      slot('itchspin', L.lee),
      slot('rockit', L.lee, uncommon),
      slot('heedkit', L.lee, uncommon),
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
      slot('humdrom', L.lee),
      slot('jaspling', L.lee, { periods: ['evening', 'night'], rarity: 'rare' }),
      slot('revclick', L.lee),
      slot('jotquoll', L.lee, uncommon),
      slot('jetwisp', L.lee),
      slot('jagscale', L.lee),
    ],
  },
  {
    id: 'frost-snowfield' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'high snowfield',
    underground: false,
    method: 'walk',
    slots: [
      slot('pagofin', L.frost),
      slot('loamsnout', L.frost),
      slot('lockcalf', L.frost, uncommon),
      slot('crysflit', L.frost),
      slot('cragpup', L.frost),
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
      slot('twillow', L.frost),
      slot('langlet', L.frost),
      slot('newtflick', L.frost, uncommon),
      slot('lindlet', L.frost, { weather: ['starfall'], rarity: 'very-rare' }),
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
      slot('riftspin', L.shatter),
      slot('irnchip', L.shatter, uncommon),
      slot('asterbud', L.shatter, uncommon),
      slot('lindlet', L.shatter, rare),
      slot('ulubell', L.shatter, uncommon),
    ],
  },
  {
    id: 'falls-spraybank' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'spray bank',
    underground: false,
    method: 'walk',
    slots: [
      slot('oakshoot', L.falls),
      slot('oozeskip', L.falls),
      slot('cowlwhip', L.falls),
      slot('nimbdip', L.falls, uncommon),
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
      slot('purlgob', L.falls),
      slot('rillpup', L.falls, uncommon),
      slot('auraflit', L.falls, uncommon),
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
      slot('pugstilt', L.undershore),
      slot('lazepup', L.undershore),
      slot('tinsbill', L.undershore, uncommon),
      slot('rheokit', L.undershore, rare),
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
      slot('zestink', L.undershore),
      slot('ebbpinch', L.undershore),
      slot('puddlop', L.undershore, uncommon),
      slot('nimbdip', L.undershore, uncommon),
    ],
  },
  {
    id: 'core-upper-galleries' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'lava-tube galleries',
    underground: true,
    method: 'walk',
    slots: [slot('phosella', L.coreUpper), slot('oasthatch', L.coreUpper, uncommon)],
  },
  {
    id: 'core-upper-dig' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'hollow core dig chamber, upper',
    underground: true,
    method: 'dig',
    slots: [slot('hailcub', L.coreUpper)],
  },
  {
    id: 'core-heart-galleries' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'crystal-veined galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('pebblume', L.coreHeart),
      slot('asterbud', L.coreHeart, uncommon),
      slot('newtflick', L.coreHeart),
    ],
  },
  {
    id: 'core-heart-dig' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'hollow core dig chamber, heart',
    underground: true,
    method: 'dig',
    slots: [slot('asterbud', L.coreHeart, uncommon), slot('newtflick', L.coreHeart)],
  },
  {
    id: 'core-root-galleries' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'wet root galleries',
    underground: true,
    method: 'walk',
    slots: [slot('pendusk', L.coreRoot), slot('oozeskip', L.coreRoot), slot('nimbdip', L.coreRoot, uncommon)],
  },
  {
    id: 'core-root-dig' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'hollow core dig chamber, roots',
    underground: true,
    method: 'dig',
    slots: [slot('oozeskip', L.coreRoot), slot('nimbdip', L.coreRoot, uncommon)],
  },
];

/**
 * Forms placed outside their brief's climates, each where its brief's own habitat text puts it
 * on Sky Shelf. The validators accept a climate mismatch only for these pairs.
 */
export const SKY_SHELF_CLIMATE_EXCEPTIONS: readonly { formId: FormId; habitatId: HabitatId; why: string }[] =
  [
    {
      formId: 'purlgob' as FormId,
      habitatId: 'falls-pool' as HabitatId,
      why: 'the gravity waterfall that falls up',
    },
    { formId: 'rillpup' as FormId, habitatId: 'falls-pool' as HabitatId, why: 'the gravity waterfall' },
    {
      formId: 'pebblume' as FormId,
      habitatId: 'core-heart-galleries' as HabitatId,
      why: 'the hollow core of the Astra stone',
    },
    {
      formId: 'pendusk' as FormId,
      habitatId: 'core-root-galleries' as HabitatId,
      why: 'the shaded undersides of the islands',
    },
  ];

/**
 * The Sky Shelf catalog in form ids: `content/catalog/plan.json`'s slots resolved through each
 * slot's family. The region tests check it against the plan.
 */
export const SKY_SHELF_CATALOG: RegionCatalog = regionCatalog('sky-shelf');
/** The name the world tests import; it is now the real catalog. */
export const SKY_SHELF_STAND_IN_CATALOG: RegionCatalog = SKY_SHELF_CATALOG;
