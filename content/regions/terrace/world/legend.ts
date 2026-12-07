/**
 * The Terrace Highlands legend (world-regions draft §3.2): one character per tile kind, shared
 * by every Terrace area. Colours are flat placeholders until environment art follows the
 * creature style (owner gate M2).
 */
import type { Legend } from '../../../../src/contracts/area';

export const TERRACE_LEGEND: Legend = {
  // Open ground.
  '.': { tile: 'terrace-grass', color: 0x9bbf5a },
  _: { tile: 'stone-path', color: 0xc9b98a },
  ',': { tile: 'tall-grass', flags: ['ENCOUNTER'], color: 0x6f9f45 },
  ';': { tile: 'cloud-fern', flags: ['ENCOUNTER'], color: 0x3f8a64 },
  a: { tile: 'scrub', flags: ['ENCOUNTER'], color: 0xb59a62 },
  s: { tile: 'plateau-dust', color: 0xd9c18f },
  S: { tile: 'deep-sand', flags: ['DEEP_SAND', 'ENCOUNTER'], color: 0xe6cf8a },
  n: { tile: 'snow', flags: ['ENCOUNTER'], color: 0xeaf2f6 },
  i: { tile: 'ice', color: 0xbfe3f0 },
  e: { tile: 'ember-scrub', flags: ['ENCOUNTER'], color: 0xa5583d },
  h: { tile: 'warm-rock', color: 0x8c5f4d },
  c: { tile: 'shingle', flags: ['ENCOUNTER'], color: 0x9aa5ab },
  '~': { tile: 'water', flags: ['WATER'], color: 0x4a8fc4 },
  q: { tile: 'dock', color: 0xa07850 },
  // Walls and terrain features.
  T: { tile: 'pine', flags: ['SOLID'], color: 0x2f5d34 },
  U: { tile: 'cloud-tree', flags: ['SOLID'], color: 0x2f6f55 },
  '#': { tile: 'rock', flags: ['SOLID'], color: 0x6b6460 },
  C: { tile: 'cliff-face', flags: ['CLIMB'], color: 0x7a6a5a },
  l: { tile: 'terrace-ledge', flags: ['LEDGE_S'], color: 0x8a7a50 },
  b: { tile: 'rope-bridge', flags: ['CLIMB'], color: 0xa88858 },
  X: { tile: 'chasm', flags: ['SOLID'], color: 0x3a3036 },
  Y: { tile: 'prayer-flags', flags: ['SOLID'], color: 0xd0505a },
  A: { tile: 'aqueduct-stone', flags: ['SOLID'], color: 0xa09484 },
  I: { tile: 'ice-wall', flags: ['SOLID'], color: 0x8fb8d0 },
  J: { tile: 'frozen-waterfall', flags: ['SOLID'], color: 0xa8d8f0 },
  M: { tile: 'hot-spring', flags: ['SOLID'], color: 0x70b8c8 },
  V: { tile: 'steam-vent', flags: ['SOLID'], color: 0xd8d8d8 },
  // Buildings.
  H: { tile: 'house', flags: ['SOLID'], color: 0xb09a6a },
  N: { tile: 'monastery-wall', flags: ['SOLID'], color: 0xb8603a },
  L: { tile: 'hall-wall', flags: ['SOLID'], color: 0x6a5a8a },
  k: { tile: 'counter', flags: ['SOLID'], color: 0x7a5a3a },
  D: { tile: 'door', color: 0x5a3a28 },
  g: { tile: 'gate-floor', color: 0xe0d070 },
  u: { tile: 'stair', color: 0x9a8f80 },
  r: { tile: 'roof', color: 0x6a4a50 },
  B: { tile: 'arena-stand', flags: ['SOLID'], color: 0x8a8aa0 },
  z: { tile: 'arena-floor', color: 0xd8d0b0 },
  y: { tile: 'arena-dais', color: 0xc8b070 },
  // Underground.
  f: { tile: 'cave-floor', color: 0x8a7f72 },
  x: { tile: 'cave-wall', flags: ['SOLID'], color: 0x2e2a28 },
  d: { tile: 'dark-floor', flags: ['DARK'], color: 0x3a3440 },
  ':': { tile: 'dark-rubble', flags: ['DARK', 'ENCOUNTER'], color: 0x4a4038 },
  '%': { tile: 'dig-spot', flags: ['DARK', 'DIG'], color: 0x6a5030 },
  w: { tile: 'cave-water', flags: ['WATER'], color: 0x2f5a7a },
  O: { tile: 'ice-pillar', flags: ['SOLID'], color: 0x9ac8dc },
  Z: { tile: 'dark-ice', flags: ['DARK'], color: 0x5a7a90 },
  Q: { tile: 'dark-ice-rubble', flags: ['DARK', 'ENCOUNTER'], color: 0x6a90a8 },
  // Hall interiors.
  '|': { tile: 'hall-inner-wall', flags: ['SOLID'], color: 0x3f3f55 },
  o: { tile: 'hall-floor', color: 0xd8d0b8 },
  v: { tile: 'hall-dais', color: 0xc0b080 },
  m: { tile: 'hall-mat', color: 0x9a8060 },
  P: { tile: 'hall-pillar', flags: ['SOLID'], color: 0x8a8a9a },
  '1': { tile: 'track-floor', color: 0xc8a878 },
  '2': { tile: 'mind-mat', color: 0xa890c8 },
  '3': { tile: 'ice-sheet', color: 0xc8e8f4 },
  '4': { tile: 'wind-grate', color: 0xa8c0d0 },
  '5': { tile: 'ember-floor', color: 0xc88060 },
  '6': { tile: 'tide-floor', color: 0x88b0c0 },
};
