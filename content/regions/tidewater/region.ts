/**
 * The Tidewater Delta (world-regions draft §9; tracks T21 and R1). Signature landscape: the
 * mangrove delta.
 *
 * The whole region: the gate village Cradlewater (the hub arch opens there), five towns (Stiltmoor, Lantern Market, Saltreach, Upriver Mill, Delta
 * Crown), eight routes across all six climates, three underground areas, two landmark
 * interiors and six hall buildings. Delta Crown arena, the championship venue, is a `venue`
 * area off Delta Crown.
 *
 * Plain data, not a registry pack: a pack would need the travel items' definitions, which
 * belong to the items track. The game and the tests read this module directly.
 */
import type { AreaId, HallId, ItemId } from '../../../src/contracts/ids';
import type { RegionDef } from '../../../src/contracts/world';

const area = (id: string) => id as AreaId;
const item = (id: string) => id as ItemId;

/** Every Tidewater area id: towns, routes, underground, landmark interiors, halls and the venue. */
export const TIDEWATER_AREAS = {
  /**
   * The gate village the hub's east arch opens into (track ENTRY-tidewater): a friendly first
   * stop with a healer and a store and no hall. Kept apart from the sketch's five towns.
   */
  gate: ['cradlewater'],
  towns: ['stiltmoor', 'lantern-market', 'saltreach', 'upriver-mill', 'delta-crown'],
  routes: [
    'glasswater-flats',
    'rootwater-mangrove',
    'fogreed-maze',
    'eveningtide-flats',
    'ricegrass-floodplain',
    'headwater-pass',
    'cinderfen',
    'leeward-dunes',
  ],
  underground: ['drowned-catacombs', 'customs-cellars', 'steamvent-tubes'],
  landmarks: ['tidal-lighthouse'],
  /**
   * Rooms behind other town doors (track TOWNLIFE-tidewater): the tide office, the guild barge's
   * council room, the pan reeve's house, the mill house and the Ministry's survey office.
   */
  rooms: [
    'stiltmoor-tide-office',
    'lantern-market-guild',
    'saltreach-panhouse',
    'upriver-mill-millhouse',
    'delta-crown-survey-office',
  ],
  /**
   * The mending house and the store of every town (track WD-CORE, owner direction v0.62):
   * interiors from `content/_lib/services.ts`, entered through a door on the town map.
   */
  services: [
    'cradlewater-mending-house',
    'cradlewater-store',
    'stiltmoor-mending-house',
    'stiltmoor-store',
    'lantern-market-mending-house',
    'lantern-market-store',
    'saltreach-mending-house',
    'saltreach-store',
    'upriver-mill-mending-house',
    'upriver-mill-store',
    'delta-crown-mending-house',
    'delta-crown-store',
  ],
  halls: [
    'stiltmoor-hall',
    'lantern-market-hall',
    'saltreach-hall',
    'upriver-mill-hall',
    'headwater-hall',
    'cinderfen-hall',
  ],
  venue: ['delta-crown-arena'],
} as const;

/** Every area of the region. */
export const TIDEWATER_ALL_AREAS: readonly string[] = Object.values(TIDEWATER_AREAS).flat();

/**
 * The six hall buildings and their themes (owner answer M4a). The hall definitions (trainers,
 * master, story order) are track T24's; this is the building each one stands in, and the door
 * to it, so that track can attach its data.
 */
export const TIDEWATER_HALL_BUILDINGS = [
  { area: 'stiltmoor-hall', theme: 'water and grass', door: { area: 'stiltmoor', warp: 'hall-door' } },
  {
    area: 'lantern-market-hall',
    theme: 'electric barges',
    door: { area: 'lantern-market', warp: 'hall-door' },
  },
  { area: 'saltreach-hall', theme: 'bug and poison', door: { area: 'saltreach', warp: 'hall-door' } },
  { area: 'upriver-mill-hall', theme: 'doubles', door: { area: 'upriver-mill', warp: 'hall-door' } },
  { area: 'headwater-hall', theme: 'ice', door: { area: 'headwater-pass', warp: 'hall-door' } },
  { area: 'cinderfen-hall', theme: 'fire', door: { area: 'cinderfen', warp: 'hall-door' } },
] as const;

export const TIDEWATER_REGION: RegionDef = {
  id: 'tidewater',
  tier: 'standard',
  name: 'Tidewater Delta',
  signature: 'forest',
  climateMap: {
    // Mud-volcano hot springs: Cinderfen and the steam-vent tubes beneath it.
    hot: [area('cinderfen'), area('steamvent-tubes')],
    // Headwater mountains.
    cold: [area('headwater-pass')],
    // Upstream floodplain rice-grass: the floodplain and Upriver Mill.
    plains: [area('ricegrass-floodplain'), area('upriver-mill')],
    // Leeward dune belt behind the coastal ridge: the dunes and Saltreach.
    arid: [area('leeward-dunes'), area('saltreach')],
    // Delta mouth and tidal flats.
    coast: [
      area('cradlewater'),
      area('stiltmoor'),
      area('glasswater-flats'),
      area('eveningtide-flats'),
      area('lantern-market'),
      area('delta-crown'),
      area('drowned-catacombs'),
      area('customs-cellars'),
    ],
    // Mangrove and riverine forest (the signature landscape).
    forest: [area('rootwater-mangrove'), area('fogreed-maze')],
  },
  hubArea: area('cradlewater'),
  venueArea: area('delta-crown-arena'),
  /** The hall definitions (trainers, master) are track T24's; see `TIDEWATER_HALL_BUILDINGS`. */
  hallIds: [] as HallId[],
  travelItems: [
    { capability: 'water', itemId: item('reed-skiff') },
    { capability: 'light', itemId: item('glow-lantern') },
    { capability: 'dig', itemId: item('survey-pick') },
    { capability: 'climb', itemId: item('grapple-line') },
    { capability: 'sand', itemId: item('dune-treads') },
  ],
};
