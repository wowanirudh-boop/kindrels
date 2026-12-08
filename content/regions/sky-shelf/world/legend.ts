/**
 * The Sky Shelf legend (world-regions draft §3.2): one character per tile kind, shared by every
 * Sky Shelf area. Colours are flat placeholders until environment art follows the creature
 * style (owner gate M2). The void between islands is solid: islands are linked only by seams,
 * doors, gondolas and wind lifts.
 */
import type { Legend } from '../../../../src/contracts/area';

export const SKY_SHELF_LEGEND: Legend = {
  // The void and the stone.
  '^': { tile: 'sky-void', flags: ['SOLID'], color: 0xbcd8ee },
  '.': { tile: 'astra-paving', color: 0xc9c4d6 },
  '#': { tile: 'rock', flags: ['SOLID'], color: 0x6f6a78 },
  C: { tile: 'cliff-wall', flags: ['CLIMB'], color: 0x8a7a68 },
  // Climate ground (the encounter flag marks the wild patches).
  g: { tile: 'meadow', color: 0x8cc472 },
  ',': { tile: 'tall-meadow', flags: ['ENCOUNTER'], color: 0x5fa352 },
  ';': { tile: 'orchard-floor', flags: ['ENCOUNTER'], color: 0x4f8a48 },
  a: { tile: 'scrub', flags: ['ENCOUNTER'], color: 0xc9a46a },
  s: { tile: 'dunes', flags: ['ENCOUNTER', 'DEEP_SAND'], color: 0xe0c27a },
  h: { tile: 'basalt', flags: ['ENCOUNTER'], color: 0x58504c },
  K: { tile: 'steam-vent', flags: ['SOLID'], color: 0xd8d4d0 },
  n: { tile: 'snowfield', flags: ['ENCOUNTER'], color: 0xe6eef6 },
  o: { tile: 'snowpack', color: 0xd2dce8 },
  i: { tile: 'ice-road', color: 0x9fc8e0 },
  '~': { tile: 'water', flags: ['WATER'], color: 0x3f86c4 },
  b: { tile: 'shingle-beach', flags: ['ENCOUNTER'], color: 0xd8c9a0 },
  T: { tile: 'orchard-tree', flags: ['SOLID'], color: 0x2f6a38 },
  // Buildings and fixed transport.
  H: { tile: 'house', flags: ['SOLID'], color: 0xb89268 },
  L: { tile: 'hall-wall', flags: ['SOLID'], color: 0x7c70a8 },
  D: { tile: 'door', color: 0x5a3a28 },
  // Counters (track ENTRY-sky-shelf). The healers and clerks now work inside the mending houses
  // and stores (track WD-sky-shelf); kept for any counter a later map wants.
  k: { tile: 'counter', flags: ['SOLID'], color: 0x7a5a3a },
  G: { tile: 'gondola-platform', color: 0xb0905a },
  Y: { tile: 'wind-lift-pad', color: 0x8fd0c0 },
  // Underground (the hollow core).
  f: { tile: 'core-floor', color: 0x9a90a0 },
  x: { tile: 'core-wall', flags: ['SOLID'], color: 0x2c2832 },
  d: { tile: 'dark-floor', flags: ['DARK'], color: 0x3a3446 },
  ':': { tile: 'dark-rubble', flags: ['DARK', 'ENCOUNTER'], color: 0x4a4258 },
  '%': { tile: 'dig-spot', flags: ['DARK', 'DIG'], color: 0x6a5238 },
  q: { tile: 'astra-crystal', flags: ['SOLID'], color: 0x9a7ad8 },
  // Interiors (halls and the laboratory).
  '|': { tile: 'inner-wall', flags: ['SOLID'], color: 0x4a4468 },
  _: { tile: 'hall-floor', color: 0xdcd6e8 },
  P: { tile: 'pillar', flags: ['SOLID'], color: 0xa8a0c0 },
  N: { tile: 'machinery', flags: ['SOLID'], color: 0x7a8a96 },
  v: { tile: 'dais', color: 0xd8c880 },
  m: { tile: 'mat', color: 0xb08a8a },
  e: { tile: 'energy-plate', color: 0xa890e8 },
  y: { tile: 'updraft-vent', color: 0xb8e0f0 },
};
