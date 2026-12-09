/**
 * The Canopy Ruins (world-regions draft §9; track R5 builds the whole region world). Signature
 * landscape: the rainforest canopy and ruins.
 *
 * Twenty-three areas (plus twelve service interiors, `CANOPY_SERVICE_AREAS`): six towns (Mossgate, the gate village from the hub; Rootfall, Highbough,
 * Sinkward, Reefmouth; Sunspire the venue), eight routes in six climates, three underground areas and six hall buildings
 * (interiors and doors only; hall trainers and masters are other tracks'). The venue is Sunspire.
 * The hall definitions (`hallIds`) are track T24's (`trainers/halls.ts`), in story order.
 *
 * Plain data, like the Tidewater slice: the game and the tests read this module directly.
 */
import type { AreaId, ItemId } from '../../../src/contracts/ids';
import type { RegionDef } from '../../../src/contracts/world';
import { CANOPY_HALL_IDS } from './trainers/halls';

const area = (id: string) => id as AreaId;
const item = (id: string) => id as ItemId;

/** Every outdoor and underground area, in walking order from the gate. */
export const CANOPY_AREAS = [
  'mossgate',
  'rootfall',
  'fernroot-trail',
  'broadgrass-savanna',
  'lianaway',
  'highbough',
  'aqueduct-run',
  'reefmouth',
  'reef-shallows',
  'scrubreach',
  'sinkward',
  'frostcap-ascent',
  'caldera-rim',
  'sunspire',
  'great-sinkhole',
  'river-caves',
  'lava-tubes',
] as const;

/**
 * The mending house and the store of every town, in walking order (track WD-CANOPY, owner
 * direction v0.62): interiors from `content/_lib/services.ts`, entered through a door on the
 * town map.
 */
export const CANOPY_SERVICE_AREAS = [
  'mossgate-mending-house',
  'mossgate-store',
  'rootfall-mending-house',
  'rootfall-store',
  'highbough-mending-house',
  'highbough-store',
  'reefmouth-mending-house',
  'reefmouth-store',
  'sinkward-mending-house',
  'sinkward-store',
  'sunspire-mending-house',
  'sunspire-store',
] as const;

/**
 * The other rooms a player can walk into (track TOWNLIFE-canopy, `world/rooms.ts`): homes, a
 * guild room and landmarks, one in each town past the gate village.
 */
export const CANOPY_HOME_AREAS = [
  'rootfall-honey-house',
  'highbough-carvers-house',
  'reefmouth-boathouse',
  'sinkward-dig-office',
  'sunspire-lodge',
] as const;

/** The six hall buildings, in the story order of the sketch: bug/grass, ruin dragon, electric, stealth/status, terra, terrain control. */
export const CANOPY_HALL_AREAS = [
  'rootfall-hall',
  'pyramid-hall',
  'highbough-hall',
  'reefmouth-hall',
  'sinkward-hall',
  'caldera-hall',
] as const;

export const CANOPY_REGION: RegionDef = {
  id: 'canopy',
  tier: 'standard',
  name: 'Canopy Ruins',
  signature: 'forest',
  climateMap: {
    hot: [area('caldera-rim'), area('sunspire'), area('lava-tubes')],
    cold: [area('frostcap-ascent')],
    plains: [area('broadgrass-savanna'), area('sinkward')],
    arid: [area('scrubreach')],
    coast: [area('reefmouth'), area('reef-shallows'), area('river-caves')],
    forest: [
      area('mossgate'),
      area('rootfall'),
      area('fernroot-trail'),
      area('lianaway'),
      area('highbough'),
      area('aqueduct-run'),
      area('great-sinkhole'),
    ],
  },
  hubArea: area('mossgate'),
  venueArea: area('sunspire'),
  /** The six halls in story order (track T24, `trainers/halls.ts`). */
  hallIds: [...CANOPY_HALL_IDS],
  travelItems: [
    { capability: 'climb', itemId: item('grapple-line') },
    { capability: 'water', itemId: item('reed-skiff') },
    { capability: 'sand', itemId: item('dune-treads') },
    { capability: 'light', itemId: item('glow-lantern') },
    { capability: 'dig', itemId: item('survey-pick') },
  ],
};
