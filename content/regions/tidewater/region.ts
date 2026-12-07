/**
 * The Tidewater Delta (world-regions draft §9; track T21 builds its first slice). Signature
 * landscape: the mangrove delta.
 *
 * Only the slice's areas exist so far: Stiltmoor (town), Glasswater Flats (coast route),
 * Rootwater Mangrove (forest route), the drowned catacombs (underground) and Stiltmoor Hall.
 * The other four climates are empty until the full region is built, so the six-climate codes
 * are skipped for it (`TIDEWATER_SLICE_SKIP`). Delta Crown, the venue, is not built: the venue
 * points at Stiltmoor until it is.
 *
 * Plain data, not a registry pack: a pack would need the travel items' definitions, which
 * belong to the items track. The game and the tests read this module directly.
 */
import type { AreaId, HallId, ItemId } from '../../../src/contracts/ids';
import type { RegionDef } from '../../../src/contracts/world';

const area = (id: string) => id as AreaId;
const item = (id: string) => id as ItemId;

/** The slice's areas in walking order: the town, both routes, the catacombs, the hall. */
export const TIDEWATER_SLICE_AREAS = [
  'stiltmoor',
  'glasswater-flats',
  'rootwater-mangrove',
  'drowned-catacombs',
  'stiltmoor-hall',
] as const;

export const TIDEWATER_REGION: RegionDef = {
  id: 'tidewater',
  tier: 'standard',
  name: 'Tidewater Delta',
  signature: 'forest',
  climateMap: {
    hot: [],
    cold: [],
    plains: [],
    arid: [],
    coast: [area('stiltmoor'), area('glasswater-flats'), area('drowned-catacombs')],
    forest: [area('rootwater-mangrove')],
  },
  hubArea: area('stiltmoor'),
  /** Stand-in until Delta Crown is built. */
  venueArea: area('stiltmoor'),
  /** The hall definitions (trainers, master) are track T24's; the slice builds the building. */
  hallIds: [] as HallId[],
  travelItems: [
    { capability: 'water', itemId: item('reed-skiff') },
    { capability: 'light', itemId: item('glow-lantern') },
    { capability: 'dig', itemId: item('survey-pick') },
  ],
};

/**
 * The validator codes the slice may fail: the full-region six-climate rule (a missing climate,
 * a climate without a habitat) and the type-diversity rules (`too-few-wild-types`,
 * `too-few-early-types`, `type-over-share`), which twelve stand-in forms cannot meet. The
 * diversity codes join `validateRegion` with the contract batch I2; they are listed now so the
 * slice keeps passing when it lands. Plain strings: content cannot import the engine's
 * `ValidationCode`.
 */
export const TIDEWATER_SLICE_SKIP: readonly string[] = [
  'missing-climate',
  'climate-no-habitat',
  'too-few-wild-types',
  'too-few-early-types',
  'type-over-share',
];
