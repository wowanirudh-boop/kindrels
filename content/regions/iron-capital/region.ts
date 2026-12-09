/**
 * The Iron Capital (world-regions draft §9; track R7): the Dominion's industrial capital, the
 * second advanced region (`ADVANCED_REGION_IDS`, order 2). Signature landscape: the geothermal
 * field that powers the forges (hot), so the hot climate holds the most tiles: the Foundry Ward,
 * the two geothermal routes, and the Citadel arena and the metro, which sit on the same heat.
 *
 * Climate map: geothermal field (hot) / northern mountains (cold) / farm plains / quarry desert
 * (arid) / port coast / logging forest. Seven halls, one building each (owner answer M4a).
 *
 * Plain data, not a registry pack (as Tidewater's): a pack would need the travel items'
 * definitions, which belong to the items track. The game and the tests read this module.
 */
import type { AreaId, HallId, ItemId } from '../../../src/contracts/ids';
import type { RegionDef } from '../../../src/contracts/world';
import { CANAL_WARD_ROOM_AREAS } from './world/rooms-canal-ward';
import { CINDER_GATE_ROOM_AREAS } from './world/rooms-cinder-gate';
import { FOUNDRY_WARD_ROOM_AREAS } from './world/rooms-foundry-ward';
import { GRAINHOLD_ROOM_AREAS } from './world/rooms-grainhold';
import { OLD_QUARTER_ROOM_AREAS } from './world/rooms-old-quarter';
import { PORTWATCH_ROOM_AREAS } from './world/rooms-portwatch';
import { QUARRYTOWN_ROOM_AREAS } from './world/rooms-quarrytown';
import { TIMBERFALL_ROOM_AREAS } from './world/rooms-timberfall';

const area = (id: string) => id as AreaId;
const item = (id: string) => id as ItemId;

/** The region's areas, in the order a first walk meets them. */
export const IRON_CAPITAL_AREAS = [
  'cinder-gate',
  'foundry-ward',
  'smelter-road',
  'slagfield',
  'depot-row',
  'frostline-pass',
  'old-quarter',
  'citadel-arena',
  'harvest-lane',
  'grainhold',
  'quarry-track',
  'quarrytown',
  'canal-ward',
  'tideway-cut',
  'portwatch',
  'sawmill-trail',
  'timberfall',
  'deep-mines',
  'metro-concourse',
  'bunker-complex',
  'foundry-hall',
  'old-quarter-hall',
  'canal-hall',
  'grainhold-hall',
  'quarry-hall',
  'portwatch-hall',
  'timberfall-hall',
  // The mending house and the store of every town (track WD-iron-capital, owner direction
  // v0.62): interiors from `content/_lib/services.ts`, entered through a door on the town map.
  'cinder-gate-mending-house',
  'cinder-gate-store',
  'foundry-ward-mending-house',
  'foundry-ward-store',
  'canal-ward-mending-house',
  'canal-ward-store',
  'old-quarter-mending-house',
  'old-quarter-store',
  'grainhold-mending-house',
  'grainhold-store',
  'quarrytown-mending-house',
  'quarrytown-store',
  'portwatch-mending-house',
  'portwatch-store',
  'timberfall-mending-house',
  'timberfall-store',
  // Homes, workshops and landmarks (track TOWNLIFE-iron-capital), one list per town.
  ...CINDER_GATE_ROOM_AREAS,
  ...FOUNDRY_WARD_ROOM_AREAS,
  ...CANAL_WARD_ROOM_AREAS,
  ...OLD_QUARTER_ROOM_AREAS,
  ...GRAINHOLD_ROOM_AREAS,
  ...QUARRYTOWN_ROOM_AREAS,
  ...PORTWATCH_ROOM_AREAS,
  ...TIMBERFALL_ROOM_AREAS,
] as const;

/**
 * The seven hall buildings in story order (the sketch's order: metal, electric, poison,
 * fighting, dark tactical, doubles, fire endurance), with the town each stands in. The hall
 * ids are working ids for track T24 to replace with its hall definitions.
 */
export const IRON_CAPITAL_HALLS = [
  { hallId: 'iron-capital-metal', area: 'quarry-hall', town: 'quarrytown', theme: 'metal' },
  { hallId: 'iron-capital-electric', area: 'portwatch-hall', town: 'portwatch', theme: 'electric' },
  { hallId: 'iron-capital-poison', area: 'timberfall-hall', town: 'timberfall', theme: 'poison' },
  { hallId: 'iron-capital-fighting', area: 'grainhold-hall', town: 'grainhold', theme: 'fighting' },
  { hallId: 'iron-capital-dark', area: 'old-quarter-hall', town: 'old-quarter', theme: 'dark tactical' },
  { hallId: 'iron-capital-doubles', area: 'canal-hall', town: 'canal-ward', theme: 'doubles' },
  { hallId: 'iron-capital-fire', area: 'foundry-hall', town: 'foundry-ward', theme: 'fire endurance' },
] as const;

export const IRON_CAPITAL_REGION: RegionDef = {
  id: 'iron-capital',
  tier: 'advanced',
  order: 2,
  name: 'Iron Capital',
  signature: 'hot',
  climateMap: {
    hot: [
      area('cinder-gate'),
      area('foundry-ward'),
      area('smelter-road'),
      area('slagfield'),
      area('citadel-arena'),
      area('metro-concourse'),
    ],
    cold: [area('depot-row'), area('frostline-pass'), area('bunker-complex')],
    plains: [area('old-quarter'), area('harvest-lane'), area('grainhold')],
    arid: [area('quarry-track'), area('quarrytown'), area('deep-mines')],
    coast: [area('canal-ward'), area('tideway-cut'), area('portwatch')],
    forest: [area('sawmill-trail'), area('timberfall')],
  },
  /**
   * The region gate's town: the flood fill for reachability starts at its spawn. Cinder Gate,
   * the friendly village before the Foundry Ward and its first hall (track ENTRY-iron-capital).
   */
  hubArea: area('cinder-gate'),
  venueArea: area('citadel-arena'),
  /**
   * Empty until the hall track defines the halls, as in the other regions: the registry checks
   * these ids against hall definitions. The working ids stay in `IRON_CAPITAL_HALLS`.
   */
  hallIds: [] as HallId[],
  travelItems: [
    { capability: 'water', itemId: item('reed-skiff') },
    { capability: 'climb', itemId: item('grapple-line') },
    { capability: 'light', itemId: item('glow-lantern') },
    { capability: 'sand', itemId: item('dune-treads') },
    { capability: 'dig', itemId: item('survey-pick') },
  ],
};
