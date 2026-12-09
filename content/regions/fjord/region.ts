/**
 * The Fjord Isles (world-regions draft §9; track R4). Signature landscape: fjords and sea
 * cliffs, so the coast holds the most tiles. Every one of the six climates has areas:
 *
 * - hot: the vent fields and the spa town of Steamholt (geothermal vents);
 * - cold: the glacier field (the ice field above Pinecrest);
 * - plains: Heather Moor (heath and moor), with the old copper mine under it;
 * - arid: the Basalt Flats (a black-sand lava desert in the rain shadow);
 * - coast: Gullwick (the gate village), Harrowhaven, Harrow Strand, Kelp Sound, the Cliff
 *   Walk, Beaconholm, Northsound and the sea caves (fjords, cliffs and kelp forest);
 * - forest: Pinecrest and the Pine Isles.
 *
 * Plain data, not a registry pack: a pack would need the travel items' definitions, which
 * belong to the items track. The game and the tests read this module directly.
 *
 * The six halls are buildings only (interiors and doors); the halls' trainers and masters
 * belong to later tracks, so `hallIds` stays empty (`FJORD_HALL_BUILDINGS` lists the doors).
 */
import type { AreaId, HallId, ItemId } from '../../../src/contracts/ids';
import type { RegionDef } from '../../../src/contracts/world';

const area = (id: string) => id as AreaId;
const item = (id: string) => id as ItemId;

/**
 * The gate village where the hub's arch comes out (track ENTRY-fjord). It holds no trainers and
 * no wild grass, so it is not one of the trainer places (`trainers/places.ts`).
 */
export const FJORD_GATE_AREAS = ['gullwick'] as const;

/** Every outdoor and underground area with trainers, in walking order from the gate village. */
export const FJORD_OUTDOOR_AREAS = [
  'harrowhaven',
  'harrow-strand',
  'heather-moor',
  'pinecrest',
  'pine-isles',
  'kelp-sound',
  'cliff-walk',
  'beaconholm',
  'sea-caves',
  'copper-mine',
  'glacier-field',
  'vent-fields',
  'steamholt',
  'basalt-flats',
  'northsound',
] as const;

/** The six hall buildings: the town area holding the door, the hall interior and its theme. */
export const FJORD_HALL_BUILDINGS = [
  { hall: 'harrow-hall', town: 'harrowhaven', theme: 'water and ice weather' },
  { hall: 'pinecrest-hall', town: 'pinecrest', theme: 'ghost' },
  { hall: 'beaconholm-hall', town: 'beaconholm', theme: 'metal' },
  { hall: 'windroost-hall', town: 'cliff-walk', theme: 'air' },
  { hall: 'steamholt-hall', town: 'steamholt', theme: 'fire' },
  { hall: 'northsound-hall', town: 'northsound', theme: 'doubles' },
] as const;

/**
 * The towns with a mending house and a store (track WD-fjord, owner direction v0.62): each has a
 * door on the town map and an interior from `content/_lib/services.ts`.
 */
export const FJORD_SERVICE_TOWNS = [
  'gullwick',
  'harrowhaven',
  'pinecrest',
  'beaconholm',
  'steamholt',
  'northsound',
] as const;

/** The mending house and store interiors, two per town. */
export const FJORD_SERVICE_AREAS = [
  'gullwick-mending-house',
  'gullwick-store',
  'harrowhaven-mending-house',
  'harrowhaven-store',
  'pinecrest-mending-house',
  'pinecrest-store',
  'beaconholm-mending-house',
  'beaconholm-store',
  'steamholt-mending-house',
  'steamholt-store',
  'northsound-mending-house',
  'northsound-store',
] as const;

/**
 * The other rooms behind town doors (track TOWNLIFE-fjord): homes, the gull post, the climbers'
 * hut, the lighthouse lamp room, the smithy, the bathhouse and the bracket office.
 */
export const FJORD_ROOM_AREAS = [
  'gullwick-loft',
  'gullwick-bakehouse',
  'harrowhaven-boatshed',
  'harrowhaven-maren',
  'pinecrest-hut',
  'pinecrest-sigga',
  'beaconholm-lighthouse',
  'beaconholm-smithy',
  'steamholt-spa',
  'steamholt-torun',
  'northsound-bracket',
] as const;

export const FJORD_AREAS = [
  ...FJORD_GATE_AREAS,
  ...FJORD_OUTDOOR_AREAS,
  ...FJORD_HALL_BUILDINGS.map((h) => h.hall),
  ...FJORD_SERVICE_AREAS,
  ...FJORD_ROOM_AREAS,
] as const;

export const FJORD_REGION: RegionDef = {
  id: 'fjord',
  tier: 'standard',
  name: 'Fjord Isles',
  signature: 'coast',
  climateMap: {
    hot: [area('vent-fields'), area('steamholt')],
    cold: [area('glacier-field')],
    plains: [area('heather-moor'), area('copper-mine')],
    arid: [area('basalt-flats')],
    coast: [
      area('gullwick'),
      area('harrowhaven'),
      area('harrow-strand'),
      area('kelp-sound'),
      area('cliff-walk'),
      area('beaconholm'),
      area('sea-caves'),
      area('northsound'),
    ],
    forest: [area('pinecrest'), area('pine-isles')],
  },
  /** The gate village the hub's arch opens on (track ENTRY-fjord): no hall, a mending house, a store. */
  hubArea: area('gullwick'),
  venueArea: area('northsound'),
  /** The hall definitions (trainers, masters) are later tracks'; this track builds the buildings. */
  hallIds: [] as HallId[],
  /** Working ids from the items track; each is handed out inside the region (rule D3). */
  travelItems: [
    { capability: 'water', itemId: item('reed-skiff') },
    { capability: 'climb', itemId: item('grapple-line') },
    { capability: 'light', itemId: item('glow-lantern') },
    { capability: 'dive', itemId: item('tide-lung') },
    { capability: 'dig', itemId: item('survey-pick') },
    { capability: 'sand', itemId: item('dune-treads') },
  ],
};
