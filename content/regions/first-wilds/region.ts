/**
 * The First Wilds (world-regions draft §9; track R8): the primordial continent where
 * Kindrels began, the third and last advanced region and the home of the global championship.
 * Signature landscape: the giant-tree forest, with the Origin Tree at its heart.
 *
 * Six climates, as every region has (design document v0.55):
 *  - hot: the volcanic badlands (Wayhearth, Emberroot, Cinderfall Road, the First Nest);
 *  - cold: the primeval glacier (Rimewind Pass, Mirror Lake, Glacier Steps);
 *  - plains: the ancient grassland (Dawnstep Plain, Stonecircle, the World Arena);
 *  - arid: the red-rock desert (Redrock Mesa, the Fossil Cliffs);
 *  - coast: the tidal estuary (Brackwater Estuary, Reedmouth);
 *  - forest: the giant-tree forest (Greatroot Fringe, Rootgather, Heartwood, the Origin Tree).
 * The primordial caverns (Echo Hollows, Magma Gallery, Glowroot Caverns) lie under it.
 *
 * Plain data, not a registry pack, as in the Tidewater slice. Hall definitions (trainers,
 * masters) are later tracks'; this region builds the five hall buildings.
 */
import type { AreaId, HallId, ItemId } from '../../../src/contracts/ids';
import type { RegionDef } from '../../../src/contracts/world';

const area = (id: string) => id as AreaId;
const item = (id: string) => id as ItemId;

/** Every outdoor and underground area, in walking order from the region gate. */
export const FIRST_WILDS_AREAS = [
  'wayhearth',
  'emberroot',
  'cinderfall-road',
  'first-nest',
  'dawnstep-plain',
  'stonecircle',
  'rimewind-pass',
  'mirror-lake',
  'glacier-steps',
  'redrock-mesa',
  'fossil-cliffs',
  'brackwater-estuary',
  'reedmouth',
  'greatroot-fringe',
  'rootgather',
  'heartwood',
  'origin-tree',
  'world-arena',
  'cavern-hollows',
  'cavern-magma',
  'cavern-glowroot',
] as const;

/** The five hall interiors, in story order, and the town each stands in. */
export const FIRST_WILDS_HALL_AREAS = [
  { area: 'emberroot-hall', town: 'emberroot', theme: 'fire' },
  { area: 'stonecircle-hall', town: 'stonecircle', theme: 'terra' },
  { area: 'mirror-lake-hall', town: 'mirror-lake', theme: 'ice' },
  { area: 'reedmouth-hall', town: 'reedmouth', theme: 'water' },
  { area: 'rootgather-hall', town: 'rootgather', theme: 'grass' },
] as const;

/**
 * The mending house and the store of every town (track WD-first-wilds, owner direction v0.62),
 * entered through a door on the town map; each town's own rooms are drawn in
 * `world/interiors.ts` (track TOWNLIFE-first-wilds).
 */
export const FIRST_WILDS_SERVICE_AREAS = [
  'wayhearth-mending-house',
  'wayhearth-store',
  'emberroot-mending-house',
  'emberroot-store',
  'stonecircle-mending-house',
  'stonecircle-store',
  'mirror-lake-mending-house',
  'mirror-lake-store',
  'reedmouth-mending-house',
  'reedmouth-store',
  'rootgather-mending-house',
  'rootgather-store',
] as const;

/**
 * The homes and landmark rooms that can be entered (track TOWNLIFE-first-wilds): one in each
 * town, drawn in `world/interiors.ts`.
 */
export const FIRST_WILDS_HOME_AREAS = [
  'wayhearth-bathhouse',
  'emberroot-forge',
  'stonecircle-lore-house',
  'mirror-lake-star-watch',
  'reedmouth-boat-shed',
  'rootgather-root-house',
] as const;

/** All 44 areas: the outdoor and underground ones, the halls, the service interiors, the homes. */
export const FIRST_WILDS_ALL_AREAS: readonly string[] = [
  ...FIRST_WILDS_AREAS,
  ...FIRST_WILDS_HALL_AREAS.map((h) => h.area),
  ...FIRST_WILDS_SERVICE_AREAS,
  ...FIRST_WILDS_HOME_AREAS,
];

export const FIRST_WILDS_REGION: RegionDef = {
  id: 'first-wilds',
  tier: 'advanced',
  order: 3,
  name: 'First Wilds',
  signature: 'forest',
  climateMap: {
    hot: [
      area('wayhearth'),
      area('emberroot'),
      area('cinderfall-road'),
      area('first-nest'),
      area('cavern-magma'),
    ],
    cold: [area('rimewind-pass'), area('mirror-lake'), area('glacier-steps')],
    plains: [area('dawnstep-plain'), area('stonecircle'), area('world-arena')],
    arid: [area('redrock-mesa'), area('fossil-cliffs'), area('cavern-hollows')],
    coast: [area('brackwater-estuary'), area('reedmouth')],
    forest: [
      area('greatroot-fringe'),
      area('rootgather'),
      area('heartwood'),
      area('origin-tree'),
      area('cavern-glowroot'),
    ],
  },
  hubArea: area('wayhearth'),
  venueArea: area('world-arena'),
  /** The hall definitions (trainers, masters) are later tracks'; the buildings are built here. */
  hallIds: [] as HallId[],
  travelItems: [
    { capability: 'climb', itemId: item('grapple-line') },
    { capability: 'water', itemId: item('reed-skiff') },
    { capability: 'sand', itemId: item('dune-treads') },
    { capability: 'light', itemId: item('glow-lantern') },
    { capability: 'dig', itemId: item('survey-pick') },
  ],
};
