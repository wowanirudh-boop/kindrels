/**
 * Habitats of the Tidewater Delta (world-regions draft §3.3–3.4; tracks T21, R1 and T24).
 *
 * Every slot is a real form of the Tidewater catalog (`content/catalog/plan.json`, the slots that
 * list `tidewater`), placed by track T24 in a habitat whose climate the form's brief names
 * (`FamilyHabitatBrief.climates`). This file lists only stage-1 forms, because only they list `wild`
 * in `obtain`; the game adds a rare layer of their evolved forms on top (track EVO,
 * `withEvolvedSlots` in `src/game/campaign/regions.ts`), and the five legendaries come by their events. Every one
 * of the 84 wild-obtainable catalog forms spawns in at least one habitat
 * (tests/sim/regions/tidewater). The single-stage forms with large stat totals are rare.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). The first route sits
 * at [40, 120] (levels 3-6 on a first visit) and the bands rise with the region's story order:
 * the delta routes first, then the floodplain and the mangrove, the underground, and the
 * far climates (dunes, headwaters, mud volcanoes) last.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { HabitatDef, HabitatSlot, RegionCatalog } from '../../../../src/contracts/world';
import { regionCatalog } from '../../../catalog/regions';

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

export const HABITAT_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (wild tables bound to the Tidewater catalog)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};
/** The earlier name of `HABITAT_PROVENANCE` (the slots were pilot stand-ins until T24). */
export const STAND_IN_PROVENANCE: Provenance = HABITAT_PROVENANCE;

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

/** Slots, with each form's types in the comment. */
export const TIDEWATER_HABITATS: readonly HabitatDef[] = [
  // --- Coast: Glasswater Flats (route 1, before the first hall) ---
  hab('glasswater-saltgrass', 'coast', 'tidal flats', 'walk', [
    // The first route holds light, catchable stage-1 forms (stat totals 305-317, HP 44-54).
    slot('boughkin', 35, L.flats), // grass
    slot('cirrip', 30, L.flats), // air
    slot('flitglow', 20, L.flats), // light/air
  ]),
  hab('glasswater-lagoon', 'coast', 'lagoon and tidal channel', 'water', [
    slot('bullfry', 45, L.lagoon), // water
    slot('bobspin', 30, L.lagoon), // water/bug
  ]),
  // --- Forest: Rootwater Mangrove (route 2) ---
  hab('rootwater-reeds', 'forest', 'mangrove reeds', 'walk', [
    slot('nookfern', 25, L.mangrove), // grass
    slot('urslow', 15, L.mangrove, { periods: ['evening', 'night'] }), // astra: canopy at night
    slot('tanglewisp', 15, L.mangrove, { weather: ['rain', 'storm', 'fog'] }), // electric/ghost
    slot('oasthatch', 20, L.mangrove), // fire: mangrove riverbanks
    slot('lampip', 15, L.mangrove), // light
  ]),
  // --- Coast, underground: the drowned catacombs ---
  hab(
    'drowned-catacombs-galleries',
    'coast',
    'flooded catacomb galleries',
    'walk',
    [
      slot('brawlkin', 25, L.catacombs), // fighting
      slot('brookskip', 25, L.catacombs), // bug: catacomb cisterns
      slot('hazepod', 25, L.catacombs), // ghost
      slot('axomere', 8, L.catacombs, { rarity: 'rare' }), // psychic: seven-way branching family
    ],
    true,
  ),
  hab(
    'drowned-catacombs-dig',
    'coast',
    'catacomb dig chamber',
    'dig',
    [
      slot('nacrab', 40, L.catacombs), // water/rock: river caves
      slot('brawlkin', 30, L.catacombs), // fighting: the flooded catacombs
    ],
    true,
  ),
  // --- Plains: Ricegrass Floodplain (route 5, before the first hall) ---
  hab('floodplain-ricegrass', 'plains', 'rice paddies and dikes', 'walk', [
    slot('bowreed', 20, L.floodplain), // bug
    slot('bilgewig', 15, L.floodplain), // normal/bug
    slot('cablefry', 15, L.floodplain), // electric: flooded rice-grass
    slot('bladedart', 12, L.floodplain), // air/metal
    slot('clodskip', 12, L.floodplain), // terra: muddy dikes (not on the first route: it walls fire starters)
    slot('folihop', 12, L.floodplain), // air/grass
    slot('usnipede', 12, L.floodplain), // grass/bug
    slot('beamwhelk', 10, L.floodplain), // light/rock
    slot('brazflit', 10, L.floodplain, { periods: ['evening', 'night'] }), // bug/fire: lit canals
    slot('cloakit', 10, L.floodplain, { periods: ['evening', 'night'] }), // ghost: paddies at dusk
    slot('rivglim', 8, L.floodplain, { rarity: 'uncommon' }), // metal/light
    slot('chasmole', 6, L.floodplain, { rarity: 'uncommon' }), // psychic/dark: peat banks
    slot('threnwhelp', 4, L.floodplain, { rarity: 'rare', periods: ['evening', 'night'] }), // dragon/ghost
    slot('cymbolt', 4, L.floodplain, { rarity: 'rare', weather: ['rain', 'wind'] }), // dragon/electric
    slot('spurbrawl', 3, L.floodplain, { rarity: 'very-rare' }), // poison/fighting, single stage
    slot('cuspecter', 3, L.floodplain, { rarity: 'very-rare', periods: ['evening', 'night'] }), // metal/ghost, single stage
    slot('chimarrow', 3, L.floodplain, { rarity: 'very-rare', periods: ['night'] }), // poison/ghost, single stage
  ]),
  hab('floodplain-ponds', 'plains', 'flooded plots', 'water', [
    slot('tarnewtle', 35, L.ponds), // poison/dark: paddy drains
    slot('coronip', 25, L.ponds), // psychic/poison
    slot('axomere', 8, L.ponds, { rarity: 'rare' }), // psychic
    slot('tombcarp', 4, L.ponds, { rarity: 'very-rare' }), // ghost, single stage: mill races
  ]),
  // --- Forest: Fogreed Maze (route 3) ---
  hab('fogreed-maze', 'forest', 'foggy reed maze', 'walk', [
    slot('elmsprig', 20, L.fogreed), // grass
    slot('bonfox', 20, L.fogreed), // fire/air
    slot('nettlepuff', 20, L.fogreed), // air/poison
    slot('charlug', 15, L.fogreed), // normal/fire
    slot('langlet', 15, L.fogreed, { weather: ['fog', 'rain'] }), // water: reed channels
    slot('ridgetusk', 5, L.fogreed, { rarity: 'rare' }), // terra/fighting, single stage
    slot('eavehang', 5, L.fogreed, { rarity: 'rare' }), // normal, single stage: mangrove roots (v0.77: a never-evolving final, moved off the legs to halls 1 and 2)
  ]),
  // --- Coast: Eveningtide Flats (route 4) ---
  hab('eveningtide-saltgrass', 'coast', 'evening-flooded flats', 'walk', [
    slot('lomskitter', 20, L.eveningtide), // air/normal
    slot('bristlepig', 15, L.eveningtide), // normal: mangrove islands
    slot('bellowpip', 15, L.eveningtide), // normal: delta channels
    slot('bitternook', 20, L.eveningtide, { periods: ['evening', 'night'] }), // dark/air
    slot('eeriefoal', 20, L.eveningtide), // ghost: foggy estuary
    slot('zodiweb', 15, L.eveningtide, { periods: ['evening', 'night'] }), // dark/astra: pier pilings
    slot('rheokit', 10, L.eveningtide, { rarity: 'uncommon', weather: ['storm', 'rain'] }), // electric/dragon
    slot('cosmoflare', 5, L.eveningtide, { rarity: 'very-rare', periods: ['night'] }), // astra/bug, single stage
    slot('cobblecalf', 30, L.eveningtide), // rock: delta gravel bars
    slot('cowlwhip', 25, L.eveningtide), // dark: still water under the stilts
    slot('tinsbill', 20, L.eveningtide), // light/electric: lamp-lit quays
    slot('bogwhelp', 20, L.eveningtide), // dragon: tidal channels
    slot('lithgaze', 30, L.eveningtide), // rock/psychic: harbour walls
    slot('clackpip', 20, L.eveningtide), // metal/astra: tidal pools (out of the starter flats: walls a fire starter)
  ]),
  hab('eveningtide-lagoon', 'coast', 'flooded lagoon', 'water', [
    slot('nimbdip', 35, L.tideway), // air/water
    slot('bloomote', 25, L.tideway), // psychic: slack tide
    slot('coronip', 15, L.tideway), // psychic/poison
    slot('crestwyrm', 5, L.tideway, { rarity: 'rare' }), // dragon, single stage
    slot('aurapuff', 5, L.tideway, { rarity: 'rare' }), // light, single stage: sunny shallows (v0.77: a never-evolving final, moved off the legs to halls 1 and 2)
  ]),
  // --- Coast, underground: the sunken customs cellars ---
  hab(
    'customs-cellars-galleries',
    'coast',
    'flooded customs cellars',
    'walk',
    [
      slot('tanglewisp', 25, L.cellars), // electric/ghost: flooded tunnels
      slot('nimbdip', 20, L.cellars), // air/water: canal locks and river caves
      slot('bobspin', 20, L.cellars), // water/bug: flooded cisterns
      slot('nivisnout', 4, L.cellars, { rarity: 'very-rare' }), // bug/ice, single stage
    ],
    true,
  ),
  hab(
    'customs-cellars-dig',
    'coast',
    'cellar dig chamber',
    'dig',
    [
      slot('nacrab', 35, L.cellars), // water/rock: river caves
      slot('hazepod', 30, L.cellars), // ghost: tide caves
      slot('axomere', 8, L.cellars, { rarity: 'rare' }), // psychic: primordial caverns
    ],
    true,
  ),
  // --- Arid: Leeward Dunes (route 8) ---
  hab('leeward-dunes', 'arid', 'dune belt', 'walk', [
    slot('hailcub', 20, L.dunes), // rock/astra
    slot('jotquoll', 20, L.dunes), // astra/terra
    slot('hauntmite', 20, L.dunes, { periods: ['evening', 'night'] }), // ghost/light: night dunes
    slot('revclick', 15, L.dunes), // electric/bug: dune grass
    slot('cogwhorl', 10, L.dunes, { rarity: 'uncommon' }), // metal/psychic: fossil shells
    slot('firnfinch', 10, L.dunes, { rarity: 'uncommon' }), // ice/air: winter dunes
    slot('thrasaur', 4, L.dunes, { rarity: 'very-rare' }), // dragon, single stage
    slot('conduray', 4, L.dunes, { rarity: 'very-rare', weather: ['heat', 'clear'] }), // electric, single stage
    slot('jagscale', 35, L.dunes), // metal/rock: rock outcrops of the dunes
  ]),
  // --- Cold: Headwater Pass (route 6) ---
  hab('headwater-snowfield', 'cold', 'snowfields', 'walk', [
    slot('crysflit', 25, L.headwater), // electric/ice
    slot('chillcurl', 25, L.headwater), // bug/ice
    slot('cragpup', 20, L.headwater), // rock
    slot('loamsnout', 15, L.headwater), // terra
    slot('jamkit', 15, L.headwater), // ice/terra
    slot('lockantler', 5, L.headwater, { rarity: 'rare' }), // metal, single stage
  ]),
  hab('headwater-meltwater', 'cold', 'meltwater tarn', 'water', [
    slot('icequill', 40, L.meltwater), // poison/ice
    slot('langlet', 30, L.meltwater), // water: glacier-fed heads
    slot('cindrime', 5, L.meltwater, { rarity: 'rare' }), // ice/fire, single stage: snowy springs
  ]),
  // --- Hot: Cinderfen (route 7) ---
  hab('cinderfen-hotmud', 'hot', 'hot mud and mud volcanoes', 'walk', [
    slot('boilcalf', 30, L.cinderfen), // fire
    slot('ruckspur', 25, L.cinderfen), // fire/fighting
    slot('tektibun', 20, L.cinderfen), // astra/fire
    slot('clodskip', 10, L.cinderfen), // terra: mud-volcano fields
    slot('roastork', 5, L.cinderfen, { rarity: 'rare' }), // fire, single stage
  ]),
  hab('cinderfen-springs', 'hot', 'hot springs', 'water', [
    slot('brewdash', 45, L.springs), // fire/water
    slot('ignitad', 25, L.springs), // psychic/fire
    slot('bonfox', 10, L.springs, { periods: ['evening'] }), // fire/air: springs at dusk
  ]),
  // --- Hot, underground: the steam-vent tubes ---
  hab(
    'steamvent-chamber',
    'hot',
    'steam-vent chamber',
    'walk',
    [
      slot('oasthatch', 30, L.steamvents), // fire: lava tubes
      slot('tektibun', 25, L.steamvents), // astra/fire
      slot('ruckspur', 20, L.steamvents), // fire/fighting
      slot('cindrime', 5, L.steamvents, { rarity: 'rare' }), // ice/fire, single stage: vents
    ],
    true,
  ),
  hab(
    'steamvent-dig',
    'hot',
    'vent dig room',
    'dig',
    [
      slot('hailcub', 40, L.steamvents), // rock/astra
      slot('clodskip', 30, L.steamvents), // terra
    ],
    true,
  ),
];

/** Every form the region's habitats spawn. */
export const TIDEWATER_WILD_FORMS: readonly FormId[] = [
  ...new Set(TIDEWATER_HABITATS.flatMap((h) => h.slots.map((s) => s.formId))),
];

/**
 * The region's catalog: the registered regional catalog (`CONTENT.catalogs`, built in
 * `content/catalog/regions.ts`; track CATALOG), which holds every spawned form.
 */
export const TIDEWATER_STAND_IN_CATALOG: RegionCatalog = regionCatalog(region);
