/**
 * The Starwell Desert (world-regions draft §9; track R3). Signature landscape: the dune sea and
 * slot canyons (arid). The whole region's world: six towns (the first is Wayspring, the gate
 * village), eight routes, three underground areas, six hall interiors, a mending house and a store
 * in every town, and the championship venue, with all six climates.
 *
 * | climate | areas                                                                     |
 * | ------- | ------------------------------------------------------------------------- |
 * | arid    | Wayspring, Oasis Rest, Glass Dunes, Canyonmouth, Slot Canyon, Salt Lake,  |
 * |         | the sun tombs                                                             |
 * | hot     | Ember Fields, Crater core                                                 |
 * | cold    | Observatory Range, Starwell, the arena, Starfall vault                    |
 * | plains  | Steppe Road, Grassreach                                                   |
 * | coast   | Fog Coast, Fogwharf                                                       |
 * | forest  | Gallery Forest                                                            |
 *
 * Plain data, not a registry pack (as Tidewater's): the game and the tests read this module
 * directly. `hallIds` is empty until the hall definitions exist (track T24); `STARWELL_HALLS`
 * names the six buildings meanwhile.
 */
import type { AreaId, HallId, ItemId } from '../../../src/contracts/ids';
import type { RegionDef } from '../../../src/contracts/world';

const area = (id: string) => id as AreaId;
const item = (id: string) => id as ItemId;

/**
 * Every Starwell area: towns first, then routes, underground areas, the venue, the halls and
 * the towns' service interiors.
 */
export const STARWELL_AREAS = [
  'wayspring',
  'oasis-rest',
  'canyonmouth',
  'grassreach',
  'fogwharf',
  'starwell',
  'glass-dunes',
  'slot-canyon',
  'steppe-road',
  'gallery-forest',
  'fog-coast',
  'salt-lake-shore',
  'ember-fields',
  'observatory-range',
  'sun-tombs',
  'crater-core',
  'starfall-vault',
  'observatory-arena',
  'canyonmouth-hall',
  'ember-hall',
  'starwell-hall',
  'grassreach-hall',
  'fogwharf-hall',
  'nightwatch-hall',
  // The mending house and store of every town (track WD-starwell, owner direction v0.62).
  'wayspring-mending-house',
  'wayspring-store',
  'oasis-rest-mending-house',
  'oasis-rest-store',
  'canyonmouth-mending-house',
  'canyonmouth-store',
  'grassreach-mending-house',
  'grassreach-store',
  'fogwharf-mending-house',
  'fogwharf-store',
  'starwell-mending-house',
  'starwell-store',
  // One more building in every town: a home, a guild room or a landmark (track TOWNLIFE-starwell).
  'wayspring-spring-house',
  'oasis-rest-well-house',
  'canyonmouth-rope-hall',
  'grassreach-lamp-workshop',
  'fogwharf-lighthouse',
  'starwell-chart-room',
] as const;

/**
 * The service interiors among `STARWELL_AREAS`: interiors from `content/_lib/services.ts`,
 * entered through a red-roofed (mending house) or blue-roofed (store) door on each town map.
 */
export const STARWELL_SERVICES = STARWELL_AREAS.filter(
  (id) => id.endsWith('-mending-house') || id.endsWith('-store'),
);

/** The six hall buildings (owner answer M4a): interior area, the town that holds the door, theme. */
export const STARWELL_HALLS = [
  { area: 'canyonmouth-hall', town: 'canyonmouth', theme: 'rock and terra' },
  { area: 'ember-hall', town: 'ember-fields', theme: 'fire' },
  { area: 'starwell-hall', town: 'starwell', theme: 'astra and light' },
  { area: 'grassreach-hall', town: 'grassreach', theme: 'precision' },
  { area: 'fogwharf-hall', town: 'fogwharf', theme: 'coastal water' },
  { area: 'nightwatch-hall', town: 'oasis-rest', theme: 'night battlefield' },
] as const;

export const STARWELL_REGION: RegionDef = {
  id: 'starwell',
  tier: 'standard',
  name: 'Starwell Desert',
  signature: 'arid',
  climateMap: {
    hot: [area('ember-fields'), area('crater-core')],
    cold: [area('observatory-range'), area('starwell'), area('observatory-arena'), area('starfall-vault')],
    plains: [area('steppe-road'), area('grassreach')],
    arid: [
      area('wayspring'),
      area('oasis-rest'),
      area('glass-dunes'),
      area('canyonmouth'),
      area('slot-canyon'),
      area('salt-lake-shore'),
      area('sun-tombs'),
    ],
    coast: [area('fog-coast'), area('fogwharf')],
    forest: [area('gallery-forest')],
  },
  /** The gate village the hub's arch opens into (track ENTRY-starwell). */
  hubArea: area('wayspring'),
  venueArea: area('observatory-arena'),
  /** The hall definitions (trainers, master) are track T24's; R3 builds the buildings. */
  hallIds: [] as HallId[],
  travelItems: [
    { capability: 'sand', itemId: item('dune-treads') },
    { capability: 'water', itemId: item('reed-skiff') },
    { capability: 'climb', itemId: item('grapple-line') },
    { capability: 'light', itemId: item('glow-lantern') },
    { capability: 'dig', itemId: item('survey-pick') },
  ],
};
