/**
 * The Tidewater Delta legend (world-regions draft §3.2): one character per tile kind, shared by
 * every Tidewater area. Colours are flat placeholders until environment art follows the
 * creature style (owner gate M2).
 */
import type { Legend } from '../../../../src/contracts/area';

export const TIDEWATER_LEGEND: Legend = {
  // Outdoors.
  '.': { tile: 'mudflat', color: 0xc8b88a },
  _: { tile: 'mud-path', color: 0xa88f62 },
  ',': { tile: 'saltgrass', flags: ['ENCOUNTER'], color: 0x8fae5a },
  ';': { tile: 'reeds', flags: ['ENCOUNTER'], color: 0x4f7f3c },
  '~': { tile: 'water', flags: ['WATER'], color: 0x4a8fc4 },
  '=': { tile: 'boardwalk', color: 0xa07850 },
  T: { tile: 'mangrove', flags: ['SOLID'], color: 0x2f5d34 },
  '#': { tile: 'rock', flags: ['SOLID'], color: 0x6b6460 },
  H: { tile: 'stilt-house', flags: ['SOLID'], color: 0xb07a4a },
  k: { tile: 'counter', flags: ['SOLID'], color: 0x7a5a3a },
  L: { tile: 'hall-wall', flags: ['SOLID'], color: 0x3d7f8a },
  D: { tile: 'door', color: 0x5a3a28 },
  g: { tile: 'gate-floor', color: 0xe0d070 },
  u: { tile: 'stair', color: 0x9a8f80 },
  r: { tile: 'roof', color: 0x6a4a30 },
  // Underground.
  f: { tile: 'cave-floor', color: 0x8a7f72 },
  x: { tile: 'cave-wall', flags: ['SOLID'], color: 0x2e2a28 },
  c: { tile: 'ossuary', flags: ['SOLID'], color: 0x8a8070 },
  d: { tile: 'dark-floor', flags: ['DARK'], color: 0x3a3440 },
  ':': { tile: 'dark-rubble', flags: ['DARK', 'ENCOUNTER'], color: 0x4a4038 },
  '%': { tile: 'dig-spot', flags: ['DARK', 'DIG'], color: 0x6a5030 },
  w: { tile: 'cave-water', flags: ['WATER'], color: 0x2f5a7a },
  // Plains (floodplain, Upriver Mill).
  G: { tile: 'grass', color: 0x9cc468 },
  R: { tile: 'ricegrass', flags: ['ENCOUNTER'], color: 0xb8c46a },
  Y: { tile: 'hedge', flags: ['SOLID'], color: 0x4a7a3a },
  P: { tile: 'paving', color: 0xb8b0a0 },
  U: { tile: 'mill-wheel', flags: ['SOLID'], color: 0x7a5a3a },
  // Cold (Headwater Pass).
  S: { tile: 'packed-snow', color: 0xdde6ee },
  n: { tile: 'snowdrift', flags: ['ENCOUNTER'], color: 0xf2f6fa },
  i: { tile: 'ice', color: 0xbfe0ee },
  K: { tile: 'cliff', flags: ['CLIMB'], color: 0x8c7a6a },
  // Hot (Cinderfen).
  e: { tile: 'ash-ground', color: 0x5a4a44 },
  h: { tile: 'hot-mud', flags: ['ENCOUNTER'], color: 0x9a6a48 },
  M: { tile: 'mud-cone', flags: ['SOLID'], color: 0x7a5a48 },
  s: { tile: 'steam-vent', flags: ['SOLID'], color: 0xd8d8d8 },
  Q: { tile: 'hot-spring', flags: ['WATER'], color: 0x7fd0d8 },
  // Arid (Saltreach, Leeward Dunes).
  a: { tile: 'dune-sand', flags: ['DEEP_SAND', 'ENCOUNTER'], color: 0xe0c27a },
  b: { tile: 'packed-sand', color: 0xd2b46a },
  z: { tile: 'salt-pan', color: 0xeeeee8 },
  // Coast landmarks (Lantern Market, Delta Crown, Eveningtide Flats).
  B: { tile: 'barge-deck', color: 0x8a6a44 },
  W: { tile: 'sluice-weir', flags: ['SOLID'], color: 0x888a90 },
  y: { tile: 'ruin-wall', flags: ['SOLID'], color: 0x7a7468 },
  E: { tile: 'arena-stand', flags: ['SOLID'], color: 0xa04040 },
  A: { tile: 'arena-sand', color: 0xe8d8a0 },
  // Hall themes (the same room plan, a different feature and accent tile per hall).
  '1': { tile: 'hall-coil', flags: ['SOLID'], color: 0xe0c030 },
  '2': { tile: 'hall-charged-plate', color: 0xf0e080 },
  '3': { tile: 'hall-bog', flags: ['SOLID'], color: 0x6a4a7a },
  '4': { tile: 'hall-web-floor', color: 0x9a8aa8 },
  '5': { tile: 'hall-lava', flags: ['SOLID'], color: 0xd04a20 },
  '6': { tile: 'hall-ember-floor', color: 0x8a5a48 },
  '7': { tile: 'hall-ice-pillar', flags: ['SOLID'], color: 0x9ad0e8 },
  '8': { tile: 'hall-frost-floor', color: 0xdaf0f8 },
  '9': { tile: 'hall-twin-pillar', flags: ['SOLID'], color: 0xa090c0 },
  Z: { tile: 'hall-mirror-floor', color: 0xe0e0ec },
  // The hall interior.
  '|': { tile: 'hall-inner-wall', flags: ['SOLID'], color: 0x2f6a70 },
  o: { tile: 'hall-floor', color: 0xd8d0b8 },
  p: { tile: 'hall-pool', flags: ['SOLID'], color: 0x5aa0c8 },
  m: { tile: 'hall-moss', color: 0x7aa060 },
  v: { tile: 'hall-dais', color: 0xc0b080 },
};
