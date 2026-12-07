/**
 * Habitats of the Tidewater Delta (world-regions draft §3.3–3.4; tracks T21 and R1).
 *
 * STAND-INS: every form below is one of the twelve pilot families, used in place of the
 * Tidewater families that batch 1 will bring (track T23, after the owner's art approval).
 * Only `dropod` (mangroves, tidal flats) is a Tidewater family; the rest were picked by type to
 * fit the climate and replace one for one later: the diversity checks run on these types, so a
 * real catalog that keeps each slot's type mix keeps the region green. See `STAND_IN_PROVENANCE`
 * and `NOTES.md` (the type mix assumed per habitat).
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). The first route sits
 * at [40, 120] (levels 3-6 on a first visit) and the bands rise with the region's story order:
 * the delta routes first, then the floodplain and the mangrove, the underground, and the
 * far climates (dunes, headwaters, mud volcanoes) last. Evolved forms are rare.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { HabitatDef, HabitatSlot, RegionCatalog } from '../../../../src/contracts/world';

/** Level placement per habitat (per mille of the band). */
export const TIDEWATER_LEVELS = {
  flats: [40, 120],
  lagoon: [60, 140],
  mangrove: [100, 180],
  floodplain: [120, 200],
  ponds: [130, 210],
  catacombs: [150, 240],
  eveningtide: [200, 280],
  tideway: [220, 300],
  fogreed: [260, 340],
  cellars: [300, 380],
  dunes: [360, 440],
  headwater: [440, 520],
  meltwater: [450, 530],
  cinderfen: [520, 600],
  springs: [530, 610],
  steamvents: [580, 660],
} as const satisfies Record<string, RelLevel>;

export const STAND_IN_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/R1.md (stand-in forms from the pilot families)',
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

const region: RegionId = 'tidewater';
const L = TIDEWATER_LEVELS;

const hab = (
  id: string,
  climate: HabitatDef['climate'],
  biome: string,
  method: HabitatDef['method'],
  slots: HabitatSlot[],
  underground = false,
): HabitatDef => ({ id: id as HabitatId, regionId: region, climate, biome, underground, method, slots });

/**
 * Slots, with the stand-in's types in the comment (the type mix a real catalog must keep).
 * Every slot is a stand-in unless marked otherwise.
 */
export const TIDEWATER_HABITATS: readonly HabitatDef[] = [
  // --- Coast: Glasswater Flats (route 1) ---
  hab('glasswater-saltgrass', 'coast', 'tidal flats', 'walk', [
    slot('dropod', 35, L.flats), // grass (a Tidewater family)
    slot('shagling', 25, L.flats), // normal
    slot('puffwick', 20, L.flats), // water
    slot('zapsand', 15, L.flats, { weather: ['rain', 'storm'] }), // rock/electric: storm flats
    slot('seedroller', 5, L.flats, { rarity: 'rare' }), // bug/grass, evolved
  ]),
  hab('glasswater-lagoon', 'coast', 'lagoon and tidal channel', 'water', [
    slot('puffwick', 50, L.lagoon), // water
    slot('narwee', 30, L.lagoon), // water/ice
    slot('beaconbill', 8, L.lagoon, { rarity: 'rare' }), // water/light, evolved
  ]),
  // --- Forest: Rootwater Mangrove (route 2) ---
  hab('rootwater-reeds', 'forest', 'mangrove reeds', 'walk', [
    slot('dropod', 35, L.mangrove), // grass (a Tidewater family)
    slot('nutgrub', 35, L.mangrove), // bug
    slot('raggard', 25, L.mangrove, { periods: ['evening', 'night'] }), // ghost: nocturnal
    slot('seedroller', 8, L.mangrove, { rarity: 'rare' }), // bug/grass, evolved
    slot('stiltsprout', 8, L.mangrove, { rarity: 'rare' }), // grass/water, evolved
  ]),
  // --- Coast, underground: the drowned catacombs ---
  hab(
    'drowned-catacombs-galleries',
    'coast',
    'flooded catacomb galleries',
    'walk',
    [
      slot('echolet', 40, L.catacombs), // normal
      slot('raggard', 30, L.catacombs), // ghost
      slot('brimbub', 20, L.catacombs), // fire/poison: underground springs
      slot('hushfang', 5, L.catacombs, { rarity: 'rare' }), // dark, evolved
    ],
    true,
  ),
  hab(
    'drowned-catacombs-dig',
    'coast',
    'catacomb dig chamber',
    'dig',
    [
      slot('sandsift', 60, L.catacombs), // terra
      slot('zapsand', 30, L.catacombs), // rock/electric
      slot('duneloop', 10, L.catacombs, { rarity: 'rare' }), // terra, evolved
    ],
    true,
  ),
  // --- Plains: Ricegrass Floodplain (route 5) ---
  hab('floodplain-ricegrass', 'plains', 'rice paddies and dikes', 'walk', [
    slot('shagling', 35, L.floodplain), // normal
    slot('curlguard', 25, L.floodplain), // fighting/metal
    slot('nutgrub', 25, L.floodplain), // bug
    slot('ledgehorn', 8, L.floodplain, { rarity: 'rare' }), // normal/rock, evolved
  ]),
  hab('floodplain-ponds', 'plains', 'flooded plots', 'water', [
    slot('puffwick', 45, L.ponds), // water
    slot('nutgrub', 25, L.ponds), // bug: insects over the flooded plots
  ]),
  // --- Forest: Fogreed Maze (route 3) ---
  hab('fogreed-maze', 'forest', 'foggy reed maze', 'walk', [
    slot('nutgrub', 30, L.fogreed), // bug
    slot('dropod', 25, L.fogreed), // grass (a Tidewater family)
    slot('raggard', 25, L.fogreed, { periods: ['evening', 'night'] }), // ghost: nocturnal
    slot('choirwing', 10, L.fogreed, { rarity: 'rare', weather: ['fog'] }), // psychic, evolved: fog only
    slot('hushfang', 6, L.fogreed, { rarity: 'rare', periods: ['night'] }), // dark, evolved: nocturnal
  ]),
  // --- Coast: Eveningtide Flats (route 4) ---
  hab('eveningtide-saltgrass', 'coast', 'evening-flooded flats', 'walk', [
    slot('echolet', 30, L.eveningtide), // normal
    slot('raggard', 25, L.eveningtide, { periods: ['evening', 'night'] }), // ghost: nocturnal
    slot('hushfang', 6, L.eveningtide, { rarity: 'rare', periods: ['night'] }), // dark, evolved: nocturnal
    slot('pennantom', 8, L.eveningtide, { rarity: 'rare', periods: ['evening', 'night'] }), // ghost/air, evolved
  ]),
  hab('eveningtide-lagoon', 'coast', 'flooded lagoon', 'water', [
    slot('puffwick', 45, L.tideway), // water
    slot('narwee', 25, L.tideway), // water/ice
    slot('beaconbill', 10, L.tideway, { rarity: 'rare' }), // water/light, evolved
  ]),
  // --- Coast, underground: the sunken customs cellars ---
  hab(
    'customs-cellars-galleries',
    'coast',
    'flooded customs cellars',
    'walk',
    [
      slot('echolet', 35, L.cellars), // normal
      slot('raggard', 30, L.cellars), // ghost
      slot('nutgrub', 15, L.cellars), // bug
      slot('choirwing', 8, L.cellars, { rarity: 'rare' }), // psychic, evolved
    ],
    true,
  ),
  hab(
    'customs-cellars-dig',
    'coast',
    'cellar dig chamber',
    'dig',
    [
      slot('sandsift', 50, L.cellars), // terra
      slot('ledgehorn', 25, L.cellars, { rarity: 'rare' }), // normal/rock, evolved
      slot('zapsand', 15, L.cellars), // rock/electric
    ],
    true,
  ),
  // --- Arid: Leeward Dunes (route 8) ---
  hab('leeward-dunes', 'arid', 'dune belt', 'walk', [
    slot('sandsift', 35, L.dunes), // terra
    slot('zapsand', 20, L.dunes), // rock/electric
    slot('shagling', 20, L.dunes), // normal
    slot('starwinder', 6, L.dunes, { rarity: 'rare' }), // terra/astra, evolved
    slot('hushfang', 6, L.dunes, { rarity: 'rare', periods: ['night'] }), // dark, evolved: nocturnal
  ]),
  // --- Cold: Headwater Pass (route 6) ---
  hab('headwater-snowfield', 'cold', 'snowfields', 'walk', [
    slot('curlguard', 30, L.headwater), // fighting/metal
    slot('shagling', 25, L.headwater), // normal
    slot('kiteray', 15, L.headwater), // dragon
    slot('narwee', 15, L.headwater), // water/ice: stand-in for the cold family
    slot('raydrake', 5, L.headwater, { rarity: 'rare' }), // dragon/air, evolved
  ]),
  hab('headwater-meltwater', 'cold', 'meltwater tarn', 'water', [
    slot('narwee', 50, L.meltwater), // water/ice
    slot('puffwick', 30, L.meltwater), // water
    slot('spirewhal', 8, L.meltwater, { rarity: 'rare' }), // water/ice, evolved
  ]),
  // --- Hot: Cinderfen (route 7) ---
  hab('cinderfen-hotmud', 'hot', 'hot mud and mud volcanoes', 'walk', [
    slot('brimbub', 40, L.cinderfen), // fire/poison
    slot('zapsand', 25, L.cinderfen), // rock/electric
    slot('sandsift', 20, L.cinderfen), // terra
    slot('brimboil', 8, L.cinderfen, { rarity: 'rare' }), // fire/poison, evolved
  ]),
  hab('cinderfen-springs', 'hot', 'hot springs', 'water', [
    slot('puffwick', 40, L.springs), // water
    slot('brimbub', 30, L.springs), // fire/poison
    slot('glasstorm', 8, L.springs, { rarity: 'rare' }), // rock/electric, evolved
  ]),
  // --- Hot, underground: the steam-vent tubes ---
  hab(
    'steamvent-chamber',
    'hot',
    'steam-vent chamber',
    'walk',
    [
      slot('brimbub', 40, L.steamvents), // fire/poison
      slot('zapsand', 25, L.steamvents), // rock/electric
      slot('curlguard', 15, L.steamvents), // fighting/metal
      slot('platefist', 5, L.steamvents, { rarity: 'rare' }), // fighting/metal, evolved
    ],
    true,
  ),
  hab(
    'steamvent-dig',
    'hot',
    'vent dig room',
    'dig',
    [
      slot('sandsift', 40, L.steamvents), // terra
      slot('zapsand', 25, L.steamvents), // rock/electric
      slot('duneloop', 10, L.steamvents, { rarity: 'rare' }), // terra, evolved
    ],
    true,
  ),
];

/**
 * A stand-in catalog for the validators: the forms the region spawns. The real catalog is
 * creature-design's (`content/catalog/tidewater.ts`) and comes with batch 1.
 */
export const TIDEWATER_STAND_IN_CATALOG: RegionCatalog = {
  regionId: region,
  exclusive: [],
  shared: [...new Set(TIDEWATER_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)))],
};
