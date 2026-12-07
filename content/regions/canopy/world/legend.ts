/**
 * The Canopy Ruins legend (world-regions draft §3.2): one character per tile kind, shared by every
 * Canopy area. Colours are flat placeholders until environment art follows the creature style
 * (owner gate M2). Elevation digits come from each area's elevation layer, except the deck.
 */
import type { Legend } from '../../../../src/contracts/area';

export const CANOPY_LEGEND: Legend = {
  // Forest and canopy.
  '.': { tile: 'forest-floor', color: 0x5c7a45 },
  ',': { tile: 'undergrowth', flags: ['ENCOUNTER'], color: 0x3f6b35 },
  _: { tile: 'trail', color: 0xb59a6a },
  T: { tile: 'giant-tree', flags: ['SOLID'], color: 0x1f4a2a },
  '~': { tile: 'river', flags: ['WATER'], color: 0x3f86c0 },
  // Plains, arid, cold, hot.
  '"': { tile: 'savanna-grass', flags: ['ENCOUNTER'], color: 0xb9ab4e },
  ';': { tile: 'dry-grass', color: 0xd2c47c },
  s: { tile: 'scrub-ground', color: 0xd9b877 },
  S: { tile: 'deep-sand', flags: ['DEEP_SAND'], color: 0xe8c98a },
  z: { tile: 'thornscrub', flags: ['ENCOUNTER'], color: 0xa78f4f },
  N: { tile: 'snow', color: 0xe8eef2 },
  n: { tile: 'snow-drift', flags: ['ENCOUNTER'], color: 0xc4d2de },
  V: { tile: 'volcanic-rock', color: 0x5a4a48 },
  v: { tile: 'ash-field', flags: ['ENCOUNTER'], color: 0x7a6a66 },
  l: { tile: 'lava', flags: ['SOLID'], color: 0xd2501a },
  '#': { tile: 'rock', flags: ['SOLID'], color: 0x6b6460 },
  C: { tile: 'cliff', flags: ['SOLID'], color: 0x7a6d5a },
  // Coast.
  q: { tile: 'reef-sand', color: 0xe6d8a8 },
  Q: { tile: 'shore-scrub', flags: ['ENCOUNTER'], color: 0x7aa86a },
  // Climbing and elevation.
  W: { tile: 'vine-ladder', flags: ['CLIMB', 'STAIRS'], color: 0x4f8a3c },
  Y: { tile: 'rope-slope', flags: ['CLIMB'], color: 0x9a7a4a },
  y: { tile: 'stair', flags: ['STAIRS'], color: 0x9a8f80 },
  '=': { tile: 'deck', flags: ['BRIDGE'], elevation: 2, color: 0xa07850 },
  '+': { tile: 'platform', color: 0xb08a5a },
  // Buildings and ruins.
  U: { tile: 'ruin-wall', flags: ['SOLID'], color: 0x8a8a70 },
  u: { tile: 'ruin-floor', color: 0xa8a58a },
  A: { tile: 'aqueduct-pier', flags: ['SOLID'], color: 0x9a9a88 },
  a: { tile: 'aqueduct-stone', color: 0xb0b09a },
  H: { tile: 'house', flags: ['SOLID'], color: 0xa5764a },
  k: { tile: 'counter', flags: ['SOLID'], color: 0x7a5a3a },
  D: { tile: 'door', color: 0x5a3a28 },
  g: { tile: 'gate-floor', color: 0xe0d070 },
  L: { tile: 'hall-facade', flags: ['SOLID'], color: 0x4a7a4a },
  X: { tile: 'sinkhole', flags: ['SOLID'], color: 0x1a1a1e },
  i: { tile: 'cellar-stair', color: 0x7a6f60 },
  K: { tile: 'arena-wall', flags: ['SOLID'], color: 0xc8a050 },
  p: { tile: 'sun-plaza', color: 0xe6d29a },
  r: { tile: 'roof', color: 0x6a4a30 },
  c: { tile: 'canopy', color: 0x2f6a35 },
  // Underground.
  f: { tile: 'cave-floor', color: 0x8a7f72 },
  x: { tile: 'cave-wall', flags: ['SOLID'], color: 0x2e2a28 },
  d: { tile: 'dark-floor', flags: ['DARK'], color: 0x3a3440 },
  ':': { tile: 'dark-rubble', flags: ['DARK', 'ENCOUNTER'], color: 0x4a4038 },
  '%': { tile: 'dig-spot', flags: ['DARK', 'DIG'], color: 0x6a5030 },
  w: { tile: 'cave-water', flags: ['WATER'], color: 0x2f5a7a },
  e: { tile: 'tube-floor', flags: ['DARK'], color: 0x4a3030 },
  o: { tile: 'tube-rubble', flags: ['DARK', 'ENCOUNTER'], color: 0x5a3a30 },
  // Hall interiors.
  '|': { tile: 'hall-inner-wall', flags: ['SOLID'], color: 0x2f5a3a },
  O: { tile: 'hall-floor', color: 0xd8d0b8 },
  '^': { tile: 'hall-dais', color: 0xc0b080 },
  m: { tile: 'hall-moss', color: 0x7aa060 },
  '1': { tile: 'hall-hive', flags: ['SOLID'], color: 0xc89a40 },
  '2': { tile: 'hall-ruin-pillar', flags: ['SOLID'], color: 0x8a8a70 },
  '3': { tile: 'hall-coil', flags: ['SOLID'], color: 0xe0c030 },
  '4': { tile: 'hall-curtain', flags: ['SOLID'], color: 0x4a3a5a },
  '5': { tile: 'hall-boulder', flags: ['SOLID'], color: 0x7a6a50 },
  '6': { tile: 'hall-terrain-a', color: 0x9a7a4a },
  '7': { tile: 'hall-terrain-b', color: 0x5a7a8a },
};
