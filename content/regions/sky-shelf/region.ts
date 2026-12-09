/**
 * Sky Shelf (world-regions draft §9; track R6). The first advanced region: islands floating on
 * Astra stone at different altitudes and latitudes, linked by gondolas and wind lifts.
 *
 * Thirty-four areas: the gate village Tethergreen, where the university's arch lands (track
 * ENTRY-sky-shelf), five towns (Anchorrest, Driftmere, Lattice, Undershore and the venue,
 * Halo Spire), seven routes, five hall buildings (interiors and doors only; the hall
 * definitions, trainers and masters are track T24's), the Lattice Works laboratory (a story
 * dungeon: shell and hooks only), three underground areas, the hollow core, and a mending house
 * and a store behind a door in each of the six towns (track WD-sky-shelf).
 *
 * Plain data, not a registry pack, as in the Tidewater slice: the game and the tests read this
 * module directly. The full `validateRegion` runs on it with no skipped codes.
 */
import type { AreaId, HallId, ItemId } from '../../../src/contracts/ids';
import type { RegionDef } from '../../../src/contracts/world';

const area = (id: string) => id as AreaId;
const item = (id: string) => id as ItemId;

/**
 * The gate village: a small, friendly town with no hall between the university's arch and
 * Anchorrest (track ENTRY-sky-shelf). It is the region's arrival area (`hubArea`).
 */
export const SKY_SHELF_GATE_VILLAGE = 'tethergreen' as const;
/** The towns, in play order. */
export const SKY_SHELF_TOWNS = ['anchorrest', 'driftmere', 'lattice', 'undershore', 'halo-spire'] as const;
/** The seven routes (the gravity waterfall and the shattered island are two of them). */
export const SKY_SHELF_ROUTES = [
  'meadow-steps',
  'orchard-rise',
  'kiln-atoll',
  'lee-scrub',
  'frostcap-reach',
  'gravity-falls',
  'shattered-isle',
] as const;
/** The hall buildings in story order: astra, air, psychic and metal, combo, dragon. */
export const SKY_SHELF_HALL_AREAS = [
  'starstone-hall',
  'updraft-hall',
  'mindforge-hall',
  'twinstep-hall',
  'wyrmrest-hall',
] as const;
/** The laboratory (a story dungeon) and the hollow core (the underground layer). */
export const SKY_SHELF_LAB_AREAS = ['lattice-works'] as const;
export const SKY_SHELF_UNDERGROUND_AREAS = [
  'hollow-core-upper',
  'hollow-core-heart',
  'hollow-core-root',
] as const;

/**
 * The mending house and the store of every town, the gate village included (track WD-sky-shelf,
 * owner direction v0.62): interiors from `content/_lib/services.ts`, entered through a door on
 * the town map.
 */
export const SKY_SHELF_SERVICE_AREAS = [SKY_SHELF_GATE_VILLAGE, ...SKY_SHELF_TOWNS].flatMap((t) => [
  `${t}-mending-house` as const,
  `${t}-store` as const,
]);

/**
 * One more enterable building per town (track TOWNLIFE-sky-shelf): a home, a guild room or a
 * landmark, each with its own interior (`world/interiors.ts`).
 */
export const SKY_SHELF_HOME_AREAS = [
  'tethergreen-kite-loft',
  'anchorrest-watch-house',
  'driftmere-cider-press',
  'lattice-bunkhouse',
  'undershore-net-loft',
  'halo-spire-lecture-hall',
] as const;

export const SKY_SHELF_AREAS = [
  SKY_SHELF_GATE_VILLAGE,
  ...SKY_SHELF_TOWNS,
  ...SKY_SHELF_SERVICE_AREAS,
  ...SKY_SHELF_HOME_AREAS,
  ...SKY_SHELF_ROUTES,
  ...SKY_SHELF_HALL_AREAS,
  ...SKY_SHELF_LAB_AREAS,
  ...SKY_SHELF_UNDERGROUND_AREAS,
] as const;

export const SKY_SHELF_REGION: RegionDef = {
  id: 'sky-shelf',
  tier: 'advanced',
  order: 1,
  name: 'Sky Shelf',
  /** Floating meadow islands hold the most ground. */
  signature: 'plains',
  climateMap: {
    hot: [area('kiln-atoll'), area('hollow-core-upper')],
    cold: [
      area('frostcap-reach'),
      area('lattice'),
      area('shattered-isle'),
      area('halo-spire'),
      area('hollow-core-heart'),
    ],
    plains: [area('tethergreen'), area('anchorrest'), area('meadow-steps')],
    arid: [area('lee-scrub')],
    coast: [area('undershore'), area('gravity-falls'), area('hollow-core-root')],
    forest: [area('driftmere'), area('orchard-rise')],
  },
  /** The arrival area: the gate village the university's arch leads into. */
  hubArea: area(SKY_SHELF_GATE_VILLAGE),
  venueArea: area('halo-spire'),
  /** The hall definitions (trainers, master) are track T24's; this track builds the buildings. */
  hallIds: [] as HallId[],
  travelItems: [
    { capability: 'climb', itemId: item('grapple-line') },
    { capability: 'light', itemId: item('glow-lantern') },
    { capability: 'water', itemId: item('reed-skiff') },
    { capability: 'dig', itemId: item('survey-pick') },
    { capability: 'sand', itemId: item('dune-treads') },
  ],
};

/** A fixed-transport stop (the shape of the traversal system's `TransportLine`, written plainly). */
export interface SkyShelfStop {
  id: string;
  areaId: string;
  x: number;
  y: number;
  exit: 'up' | 'down' | 'left' | 'right';
  name: string;
}
export interface SkyShelfLine {
  id: string;
  kind: 'gondola' | 'wind-lift';
  name: string;
  stops: readonly [SkyShelfStop, SkyShelfStop];
}

/**
 * The region's gondolas and wind lifts. Each stop stands on a warp of its area, and the two
 * warps link to each other, so the validators, which walk warps, treat a ride as a link; the
 * ride animation and the destination menu come from these lines. Nothing here is an item:
 * every line is open from the start (design document §3.5: fixed transport, no glide item).
 */
export const SKY_SHELF_TRANSPORT: readonly SkyShelfLine[] = [
  {
    id: 'meadow-gondola',
    kind: 'gondola',
    name: 'Meadow gondola',
    stops: [
      { id: 'meadow', areaId: 'meadow-steps', x: 48, y: 14, exit: 'left', name: 'Meadow Steps' },
      { id: 'driftmere', areaId: 'driftmere', x: 3, y: 14, exit: 'right', name: 'Driftmere' },
    ],
  },
  {
    id: 'orchard-gondola',
    kind: 'gondola',
    name: 'Orchard gondola',
    stops: [
      { id: 'orchard', areaId: 'orchard-rise', x: 52, y: 15, exit: 'left', name: 'Orchard Rise' },
      { id: 'lee', areaId: 'lee-scrub', x: 3, y: 15, exit: 'right', name: 'Lee Scrub' },
    ],
  },
  {
    id: 'kiln-lift',
    kind: 'wind-lift',
    name: 'Kiln wind lift',
    stops: [
      { id: 'meadow', areaId: 'meadow-steps', x: 27, y: 26, exit: 'up', name: 'Meadow Steps' },
      { id: 'kiln', areaId: 'kiln-atoll', x: 4, y: 14, exit: 'right', name: 'Kiln Atoll' },
    ],
  },
  {
    id: 'frost-lift',
    kind: 'wind-lift',
    name: 'Frostcap wind lift',
    stops: [
      { id: 'orchard', areaId: 'orchard-rise', x: 28, y: 3, exit: 'down', name: 'Orchard Rise' },
      { id: 'frost', areaId: 'frostcap-reach', x: 28, y: 29, exit: 'up', name: 'Frostcap Reach' },
    ],
  },
  {
    id: 'shatter-lift',
    kind: 'wind-lift',
    name: 'Shattered Isle wind lift',
    stops: [
      { id: 'undershore', areaId: 'undershore', x: 36, y: 27, exit: 'up', name: 'Undershore' },
      { id: 'shatter', areaId: 'shattered-isle', x: 4, y: 26, exit: 'right', name: 'Shattered Isle' },
    ],
  },
  {
    id: 'halo-lift',
    kind: 'wind-lift',
    name: 'Halo Spire wind lift',
    stops: [
      { id: 'shatter', areaId: 'shattered-isle', x: 47, y: 4, exit: 'down', name: 'Shattered Isle' },
      { id: 'halo', areaId: 'halo-spire', x: 20, y: 26, exit: 'up', name: 'Halo Spire' },
    ],
  },
];
