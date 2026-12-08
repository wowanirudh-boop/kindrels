/**
 * The Starwell Desert legend (world-regions draft §3.2): one character per tile kind, shared by
 * every Starwell area. Colours are flat placeholders until environment art follows the
 * creature style (owner gate M2).
 */
import type { Legend } from '../../../../src/contracts/area';

export const STARWELL_LEGEND: Legend = {
  // Arid: dunes, canyons and the salt lake (the signature landscape).
  '.': { tile: 'sand', color: 0xe6cf94 },
  _: { tile: 'hardpan-road', color: 0xb8956a },
  ',': { tile: 'scrub', flags: ['ENCOUNTER'], color: 0xc8a85c },
  ':': { tile: 'deep-sand', flags: ['DEEP_SAND', 'ENCOUNTER'], color: 0xf0dca4 },
  o: { tile: 'salt-flat', color: 0xece8de },
  z: { tile: 'salt-crust', flags: ['ENCOUNTER'], color: 0xd6d2c6 },
  '~': { tile: 'brine', flags: ['WATER'], color: 0x6fb2c4 },
  '#': { tile: 'canyon-wall', flags: ['SOLID'], color: 0x9a5a3e },
  '^': { tile: 'slot-wall', flags: ['CLIMB'], color: 0xb87048 },
  P: { tile: 'sun-pillar', flags: ['SOLID'], color: 0xd8c8a0 },
  Y: { tile: 'palm', flags: ['SOLID'], color: 0x4c8a4a },
  // Plains: the savanna steppe.
  g: { tile: 'steppe-grass', flags: ['ENCOUNTER'], color: 0xb4b860 },
  G: { tile: 'steppe-turf', color: 0xc4c874 },
  // Forest: the gallery forest and its river.
  T: { tile: 'gallery-tree', flags: ['SOLID'], color: 0x2f6a3a },
  ';': { tile: 'undergrowth', flags: ['ENCOUNTER'], color: 0x3f8a4a },
  F: { tile: 'forest-floor', color: 0x5a8a50 },
  w: { tile: 'river', flags: ['WATER'], color: 0x4a94b8 },
  // Cold: the observatory range.
  n: { tile: 'snow', color: 0xeef2f6 },
  N: { tile: 'snowdrift', flags: ['ENCOUNTER'], color: 0xd4e2ec },
  I: { tile: 'ice-wall', flags: ['SOLID'], color: 0x9cc4d8 },
  // Hot: the lava fields.
  a: { tile: 'basalt', color: 0x5a4642 },
  A: { tile: 'cinder', flags: ['ENCOUNTER'], color: 0x7a3e30 },
  l: { tile: 'lava', flags: ['SOLID'], color: 0xe85a20 },
  Q: { tile: 'star-gate', flags: ['SOLID'], color: 0x3c3c52 },
  // Coast: the fog shore.
  b: { tile: 'beach', color: 0xe8dcb4 },
  B: { tile: 'dune-grass', flags: ['ENCOUNTER'], color: 0xb8c898 },
  // Towns.
  '=': { tile: 'boardwalk', color: 0xa07850 },
  H: { tile: 'adobe-house', flags: ['SOLID'], color: 0xc89868 },
  k: { tile: 'counter', flags: ['SOLID'], color: 0x7a5a3a },
  W: { tile: 'hall-facade', flags: ['SOLID'], color: 0x7a5a8a },
  X: { tile: 'observatory-dome', flags: ['SOLID'], color: 0xc8d0dc },
  D: { tile: 'door', color: 0x5a3a28 },
  y: { tile: 'gate-floor', color: 0xe0d070 },
  R: { tile: 'roof', color: 0x8a5a3c },
  // Town character (track TOWNLIFE-starwell): each town draws on its own few of these, so the
  // six towns differ in material as well as in shape.
  C: { tile: 'adobe-wall', flags: ['SOLID'], color: 0xb88a5a },
  p: { tile: 'plaza', color: 0xd8c8a8 },
  E: { tile: 'fence', flags: ['SOLID'], color: 0x8a6a48 },
  K: { tile: 'brazier', flags: ['SOLID'], color: 0xd87a3a },
  S: { tile: 'stilt-house', flags: ['SOLID'], color: 0x9a8a70 },
  h: { tile: 'brick-building', flags: ['SOLID'], color: 0x8a8a9a },
  j: { tile: 'hedge', flags: ['SOLID'], color: 0x6a8a3a },
  m: { tile: 'crop-rows', flags: ['SOLID'], color: 0xa8a050 },
  U: { tile: 'stairs', color: 0xa89878 },
  J: { tile: 'red-rock', flags: ['SOLID'], color: 0xa0503a },
  i: { tile: 'flowerbed', flags: ['SOLID'], color: 0xc87a8a },
  '*': { tile: 'sun-plaza', color: 0xe8d8a0 },
  V: { tile: 'astra-paving', color: 0xb0b8d0 },
  L: { tile: 'lighthouse', flags: ['SOLID'], color: 0xe8e0d0 },
  M: { tile: 'crane', flags: ['SOLID'], color: 0x6a5a48 },
  Z: { tile: 'fountain', flags: ['SOLID'], color: 0x7ac0d8 },
  '+': { tile: 'aqueduct-stone', flags: ['SOLID'], color: 0xb0a080 },
  '&': { tile: 'ore-heap', flags: ['SOLID'], color: 0x6a5a6a },
  '!': { tile: 'prayer-flags', flags: ['SOLID'], color: 0xc85a5a },
  // Underground.
  f: { tile: 'cave-floor', color: 0x8a7f72 },
  x: { tile: 'cave-wall', flags: ['SOLID'], color: 0x2e2a28 },
  c: { tile: 'tomb-block', flags: ['SOLID'], color: 0x8a8070 },
  d: { tile: 'dark-floor', flags: ['DARK'], color: 0x3a3440 },
  e: { tile: 'dark-rubble', flags: ['DARK', 'ENCOUNTER'], color: 0x4a4038 },
  '%': { tile: 'dig-spot', flags: ['DARK', 'DIG'], color: 0x6a5030 },
  u: { tile: 'stair', color: 0x9a8f80 },
  // Hall interiors: one palette per hall, a shared wall and dais.
  '|': { tile: 'hall-inner-wall', flags: ['SOLID'], color: 0x4a3f55 },
  O: { tile: 'hall-floor', color: 0xd8d0b8 },
  v: { tile: 'hall-dais', color: 0xc0b080 },
  '1': { tile: 'hall-stone-floor', color: 0xc8a878 },
  '2': { tile: 'hall-boulder', flags: ['SOLID'], color: 0x8a6a50 },
  '3': { tile: 'hall-ember-floor', color: 0xd88050 },
  '4': { tile: 'hall-lava-pit', flags: ['SOLID'], color: 0xe85a20 },
  '5': { tile: 'hall-starlit-floor', color: 0x6a6aa8 },
  '6': { tile: 'hall-lens', flags: ['SOLID'], color: 0xe8e0a0 },
  '7': { tile: 'hall-target-lane', color: 0xe0d8c0 },
  '8': { tile: 'hall-target-post', flags: ['SOLID'], color: 0xa04040 },
  '9': { tile: 'hall-tide-floor', color: 0x9ac8d8 },
  '0': { tile: 'hall-pool', flags: ['SOLID'], color: 0x4a8fc4 },
  q: { tile: 'hall-night-floor', color: 0x3a3a5a },
  r: { tile: 'hall-lamp', flags: ['SOLID'], color: 0xe8c860 },
  s: { tile: 'arena-sand', color: 0xe0d8c8 },
  t: { tile: 'arena-stand', flags: ['SOLID'], color: 0x6a6a82 },
};
