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
  // The hall interior.
  '|': { tile: 'hall-inner-wall', flags: ['SOLID'], color: 0x2f6a70 },
  o: { tile: 'hall-floor', color: 0xd8d0b8 },
  p: { tile: 'hall-pool', flags: ['SOLID'], color: 0x5aa0c8 },
  m: { tile: 'hall-moss', color: 0x7aa060 },
  v: { tile: 'hall-dais', color: 0xc0b080 },
};
