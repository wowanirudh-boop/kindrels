/**
 * The university hub's legend. Colours are flat placeholders until environment art follows
 * the creature style (owner gate M2).
 */
import type { Legend } from '../../../src/contracts/area';

export const HUB_LEGEND: Legend = {
  '.': { tile: 'lawn', color: 0x6fae5a },
  _: { tile: 'path', color: 0xc9b07a },
  o: { tile: 'plaza', color: 0xd8c8a8 },
  '#': { tile: 'hedge', flags: ['SOLID'], color: 0x2f5d34 },
  T: { tile: 'tree', flags: ['SOLID'], color: 0x3a6a3a },
  B: { tile: 'university-wall', flags: ['SOLID'], color: 0x9a8a7a },
  r: { tile: 'roof', color: 0x5a4a6a },
  k: { tile: 'desk', flags: ['SOLID'], color: 0x7a5a3a },
  f: { tile: 'fountain', flags: ['SOLID'], color: 0x5aa0d0 },
  F: { tile: 'flowerbed', flags: ['SOLID'], color: 0xc07090 },
  A: { tile: 'arch', flags: ['SOLID'], color: 0x8a7a60 },
  g: { tile: 'gate-floor', color: 0xe0d070 },
};
