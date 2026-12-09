/**
 * The Terrace Highlands (world-regions draft §9; track R2). Signature landscape: the terraced
 * valley and its mountain walls.
 *
 * The whole region's world: six towns (Barleygate, the gate village where the arch from the hub
 * opens; Stepvale with the first hall; Mistcloister, Ropehang, Saltstair, Mirrormere), eight
 * routes, two underground areas (the monastery cellars and the ice caves), the six hall
 * buildings and the championship venue. Every climate has an area and a habitat, so the full
 * `validateRegion` passes with no skipped codes.
 *
 * Plain data, not a registry pack: a pack would need the travel items' definitions, which
 * belong to the items track. The game and the tests read this module directly.
 */
import type { AreaId, ItemId } from '../../../src/contracts/ids';
import type { RegionDef } from '../../../src/contracts/world';
import { TERRACE_HALL_IDS } from './trainers/halls';

const area = (id: string) => id as AreaId;
const item = (id: string) => id as ItemId;

/**
 * Every area, in the order a first visit meets them (towns, routes, underground, halls, venue),
 * then the towns' mending houses and stores, then the towns' other rooms.
 */
export const TERRACE_AREAS = [
  'barleygate',
  'stepvale',
  'barley-terraces',
  'prayer-flag-ridge',
  'broken-aqueduct',
  'saltstair',
  'cloudwood',
  'mistcloister',
  'monastery-cellars',
  'ropehang',
  'cinder-gorge',
  'dustwind-plateau',
  'icefall-pass',
  'ice-caves',
  'glacier-lake',
  'mirrormere',
  'mirrormere-court',
  'stepvale-hall',
  'mistcloister-hall',
  'icefall-hall',
  'ropehang-hall',
  'cinder-hall',
  'saltstair-hall',
  // The mending house and the store of every town (track WD-terrace, owner direction v0.62):
  // interiors from `content/_lib/services.ts`, entered through a door on the town map.
  'barleygate-mending-house',
  'barleygate-store',
  'stepvale-mending-house',
  'stepvale-store',
  'mistcloister-mending-house',
  'mistcloister-store',
  'ropehang-mending-house',
  'ropehang-store',
  'saltstair-mending-house',
  'saltstair-store',
  'mirrormere-mending-house',
  'mirrormere-store',
  // Other enterable buildings (track TOWNLIFE-terrace): homes, workshops and landmarks, each a
  // room of its own (`world/rooms.ts`).
  'barleygate-bakery',
  'barleygate-granary',
  'stepvale-mill',
  'stepvale-elder-house',
  'mistcloister-scriptorium',
  'ropehang-rope-works',
  'ropehang-warden-house',
  'saltstair-salt-house',
  'saltstair-harbour-office',
  'mirrormere-tea-house',
  'mirrormere-fishing-hut',
] as const;

/** The six hall buildings, with their themes (the hall definitions: `./trainers/halls.ts`). */
export const TERRACE_HALL_BUILDINGS = [
  { area: 'stepvale-hall', theme: 'endurance' },
  { area: 'mistcloister-hall', theme: 'fighting/psychic' },
  { area: 'icefall-hall', theme: 'ice/terra' },
  { area: 'ropehang-hall', theme: 'air' },
  { area: 'cinder-hall', theme: 'fire' },
  { area: 'saltstair-hall', theme: 'adaptive' },
] as const;

export const TERRACE_REGION: RegionDef = {
  id: 'terrace',
  tier: 'standard',
  name: 'Terrace Highlands',
  signature: 'plains',
  climateMap: {
    hot: [area('cinder-gorge')],
    cold: [
      area('icefall-pass'),
      area('glacier-lake'),
      area('mirrormere'),
      area('mirrormere-court'),
      area('ice-caves'),
    ],
    plains: [
      area('barleygate'),
      area('stepvale'),
      area('barley-terraces'),
      area('prayer-flag-ridge'),
      area('ropehang'),
    ],
    arid: [area('dustwind-plateau')],
    coast: [area('broken-aqueduct'), area('saltstair')],
    forest: [area('cloudwood'), area('mistcloister'), area('monastery-cellars')],
  },
  /** The arrival town: the gate village, a friendly town with no hall (track ENTRY-terrace). */
  hubArea: area('barleygate'),
  venueArea: area('mirrormere-court'),
  /** The six halls in story order (track T24, `./trainers/halls.ts`); R2 built the buildings. */
  hallIds: [...TERRACE_HALL_IDS],
  travelItems: [
    { capability: 'climb', itemId: item('grapple-line') },
    { capability: 'water', itemId: item('reed-skiff') },
    { capability: 'light', itemId: item('glow-lantern') },
    { capability: 'dig', itemId: item('survey-pick') },
    { capability: 'sand', itemId: item('dune-treads') },
  ],
};
