/**
 * Environment art kit, interiors (track E1c): how caves and battle halls differ by region.
 * A cave takes its rock, floor and features from its climate (ice caves, lava tubes, root
 * caves, sea caves, tombs, mines) and adds its region's flavour. A hall takes its materials
 * from its region (lattice and glass on the Sky Shelf, lacquer and paper screens on the
 * Terrace) and its accent colour and motif from its type. All of this is art only: the
 * features are painted onto existing walls and floors and never block anything.
 */
import type { RegionId } from '../../../src/contracts/ids';
import type { Climate } from '../../../src/contracts/world';

/** Painted on a cave wall's front face (and sometimes its top). */
export type CaveFeature =
  | 'icicles'
  | 'crystals'
  | 'roots'
  | 'glow-fungi'
  | 'lava-veins'
  | 'ore-veins'
  | 'timber'
  | 'fossils'
  | 'barnacles'
  | 'brickwork'
  | 'astra-veins'
  | 'drip'
  | 'strata';

/** Flat details scattered over a cave floor (never on paths' collision, never blocking). */
export type FloorFeature =
  | 'frost'
  | 'puddles'
  | 'embers'
  | 'moss'
  | 'sand'
  | 'pebbles'
  | 'bones'
  | 'shards'
  | 'roots'
  | 'glow';

export interface CaveLook {
  /** Rock colour of walls (mixed with the region stone and the legend colour). */
  rock: number;
  /** Tint mixed into cave floors. */
  floor: number;
  face: readonly CaveFeature[];
  floorDeco: readonly FloorFeature[];
  /** A light colour for glowing features (veins, fungi, crystals). */
  glow: number;
}

export const CLIMATE_CAVES: Readonly<Record<Climate, CaveLook>> = {
  hot: {
    rock: 0x3a2e2c,
    floor: 0x5a4038,
    face: ['lava-veins', 'strata'],
    floorDeco: ['embers'],
    glow: 0xff8a30,
  },
  cold: {
    rock: 0x6a8aa8,
    floor: 0xb8d0e0,
    face: ['icicles'],
    floorDeco: ['frost', 'shards'],
    glow: 0xbfeaff,
  },
  arid: {
    rock: 0x9a7452,
    floor: 0xb89a6a,
    face: ['brickwork'],
    floorDeco: ['sand', 'bones'],
    glow: 0xf0c060,
  },
  coast: {
    rock: 0x3e4a50,
    floor: 0x5a646a,
    face: ['barnacles', 'drip'],
    floorDeco: ['puddles'],
    glow: 0x9ae0e0,
  },
  forest: {
    rock: 0x4a4436,
    floor: 0x5a5440,
    face: ['roots', 'glow-fungi'],
    floorDeco: ['moss', 'roots'],
    glow: 0xb0ff90,
  },
  plains: {
    rock: 0x5a4e44,
    floor: 0x7a6a58,
    face: ['timber', 'strata'],
    floorDeco: ['pebbles'],
    glow: 0xf0d080,
  },
};

/** What each region adds to its caves. */
export const REGION_CAVES: Readonly<
  Record<RegionId | 'hub', { face: readonly CaveFeature[]; floorDeco: readonly FloorFeature[] }>
> = {
  tidewater: { face: ['drip'], floorDeco: ['puddles'] },
  terrace: { face: ['brickwork'], floorDeco: [] },
  starwell: { face: ['crystals'], floorDeco: ['shards'] },
  fjord: { face: ['ore-veins'], floorDeco: ['pebbles'] },
  canopy: { face: ['roots'], floorDeco: ['glow'] },
  'sky-shelf': { face: ['astra-veins'], floorDeco: ['shards'] },
  'iron-capital': { face: ['timber', 'ore-veins'], floorDeco: ['pebbles'] },
  'first-wilds': { face: ['fossils'], floorDeco: ['bones'] },
  hub: { face: [], floorDeco: [] },
};

/** A hall's floor and wall materials, by region. */
export type HallFloor =
  | 'lattice'
  | 'lacquer'
  | 'mosaic'
  | 'timber'
  | 'carved'
  | 'riveted'
  | 'earth'
  | 'stone'
  | 'woven';
export type HallWall =
  | 'screens'
  | 'lattice'
  | 'sandstone'
  | 'timber'
  | 'carved'
  | 'glass'
  | 'brick'
  | 'bone'
  | 'reed'
  | 'stone';

export interface HallLook {
  floor: HallFloor;
  wall: HallWall;
  /** The floor's base colour (mixed with the legend colour). */
  floorColor: number;
  /** The wall's base colour. */
  wallColor: number;
}

export const REGION_HALLS: Readonly<Record<RegionId | 'hub', HallLook>> = {
  tidewater: { floor: 'woven', wall: 'reed', floorColor: 0xc8b088, wallColor: 0x3d7f8a },
  terrace: { floor: 'lacquer', wall: 'screens', floorColor: 0x8a3a2a, wallColor: 0xeae2d2 },
  starwell: { floor: 'mosaic', wall: 'sandstone', floorColor: 0xd8b888, wallColor: 0xb4785a },
  fjord: { floor: 'timber', wall: 'timber', floorColor: 0x9a7650, wallColor: 0x4a3428 },
  canopy: { floor: 'carved', wall: 'carved', floorColor: 0xa8a080, wallColor: 0x6a7a52 },
  'sky-shelf': { floor: 'lattice', wall: 'glass', floorColor: 0xe0e4f0, wallColor: 0x9ab0d0 },
  'iron-capital': { floor: 'riveted', wall: 'brick', floorColor: 0x8a9098, wallColor: 0x7a3e30 },
  'first-wilds': { floor: 'earth', wall: 'bone', floorColor: 0xa88a62, wallColor: 0x8a7258 },
  hub: { floor: 'stone', wall: 'stone', floorColor: 0xd8d0b8, wallColor: 0x8a8478 },
};

/** A hall type's accent: its colour and the motif painted on the dais, banners and inlays. */
export type HallMotif =
  | 'flame'
  | 'wave'
  | 'bolt'
  | 'flake'
  | 'leaf'
  | 'drop'
  | 'hex'
  | 'eye'
  | 'star'
  | 'crescent'
  | 'wisp'
  | 'swirl'
  | 'diamond'
  | 'gear'
  | 'scale'
  | 'fist'
  | 'ring';

export const HALL_TYPES: Readonly<Record<string, { color: number; motif: HallMotif }>> = {
  fire: { color: 0xe0582a, motif: 'flame' },
  water: { color: 0x3a8ad8, motif: 'wave' },
  electric: { color: 0xe8c030, motif: 'bolt' },
  ice: { color: 0x8ad0f0, motif: 'flake' },
  grass: { color: 0x5aa84a, motif: 'leaf' },
  poison: { color: 0x9a4ac0, motif: 'drop' },
  bug: { color: 0x9ab030, motif: 'hex' },
  psychic: { color: 0xe05a9a, motif: 'eye' },
  astra: { color: 0x7a6ae0, motif: 'star' },
  dark: { color: 0x4a3a6a, motif: 'crescent' },
  ghost: { color: 0x6a5aa0, motif: 'wisp' },
  air: { color: 0x8ac8e0, motif: 'swirl' },
  rock: { color: 0xa08458, motif: 'diamond' },
  terra: { color: 0xb07a40, motif: 'diamond' },
  metal: { color: 0x9aa4b0, motif: 'gear' },
  dragon: { color: 0x5a6ad0, motif: 'scale' },
  fighting: { color: 0xc04a3a, motif: 'fist' },
  normal: { color: 0xc8b890, motif: 'ring' },
};

/**
 * Each hall area's type, from the halls' declared identities (`HallDef.identity`, 'normal' when
 * none), kept here so the art needs no trainer data at runtime. A test fails if this table and
 * the hall definitions disagree.
 */
export const HALL_AREA_TYPES: Readonly<Record<string, string>> = {
  'beaconholm-hall': 'metal',
  'caldera-hall': 'normal',
  'canal-hall': 'electric',
  'canyonmouth-hall': 'rock',
  'cinder-hall': 'fire',
  'cinderfen-hall': 'fire',
  'ember-hall': 'fire',
  'emberroot-hall': 'fire',
  'fogwharf-hall': 'water',
  'foundry-hall': 'metal',
  'grainhold-hall': 'fighting',
  'grassreach-hall': 'normal',
  'harrow-hall': 'water',
  'headwater-hall': 'ice',
  'highbough-hall': 'electric',
  'icefall-hall': 'ice',
  'lantern-market-hall': 'electric',
  'mindforge-hall': 'psychic',
  'mirror-lake-hall': 'ice',
  'mistcloister-hall': 'fighting',
  'nightwatch-hall': 'normal',
  'northsound-hall': 'normal',
  'old-quarter-hall': 'dark',
  'pinecrest-hall': 'ghost',
  'portwatch-hall': 'water',
  'pyramid-hall': 'dragon',
  'quarry-hall': 'poison',
  'reedmouth-hall': 'water',
  'reefmouth-hall': 'normal',
  'rootfall-hall': 'bug',
  'rootgather-hall': 'grass',
  'ropehang-hall': 'air',
  'saltreach-hall': 'poison',
  'saltstair-hall': 'normal',
  'sinkward-hall': 'terra',
  'starstone-hall': 'astra',
  'starwell-hall': 'astra',
  'steamholt-hall': 'fire',
  'stepvale-hall': 'normal',
  'stiltmoor-hall': 'water',
  'stonecircle-hall': 'terra',
  'timberfall-hall': 'fire',
  'twinstep-hall': 'normal',
  'updraft-hall': 'air',
  'upriver-mill-hall': 'normal',
  'windroost-hall': 'air',
  'wyrmrest-hall': 'dragon',
};
