/**
 * The First Wilds legend (world-regions draft §3.2): one character per tile kind, shared by
 * every First Wilds area. Colours are flat placeholders until environment art follows the
 * creature style (owner gate M2).
 */
import type { Legend } from '../../../../src/contracts/area';

export const FIRST_WILDS_LEGEND: Legend = {
  // Shared.
  '#': { tile: 'bedrock', flags: ['SOLID'], color: 0x6b6460 },
  _: { tile: 'trail', color: 0xb59c6c },
  '~': { tile: 'water', flags: ['WATER'], color: 0x4a8fc4 },
  T: { tile: 'giant-tree', flags: ['SOLID'], color: 0x2c5a30 },
  H: { tile: 'house', flags: ['SOLID'], color: 0xa8784a },
  L: { tile: 'hall-wall', flags: ['SOLID'], color: 0x7a5a8a },
  D: { tile: 'door', color: 0x5a3a28 },
  g: { tile: 'gate-floor', color: 0xe0d070 },
  u: { tile: 'stair', color: 0x9a8f80 },
  P: { tile: 'plaza', color: 0xd0c4a4 },
  z: { tile: 'standing-stone', flags: ['SOLID'], color: 0x8a8a90 },
  r: { tile: 'roof', color: 0x6a4a30 },
  C: { tile: 'climb-face', flags: ['CLIMB'], color: 0x8a7a68 },
  k: { tile: 'counter', flags: ['SOLID'], color: 0x7a5a3a },
  // Volcanic badlands (hot).
  b: { tile: 'badland-dust', color: 0x9a7a5a },
  a: { tile: 'ash-scrub', flags: ['ENCOUNTER'], color: 0x6f5a4a },
  M: { tile: 'lava', flags: ['SOLID'], color: 0xd9531e },
  l: { tile: 'basalt', flags: ['SOLID'], color: 0x3a3236 },
  v: { tile: 'ember-vent', color: 0xb8643a },
  e: { tile: 'nest-floor', color: 0xcdb78a },
  E: { tile: 'nest-wall', flags: ['SOLID'], color: 0x7a5a30 },
  // Ancient grassland (plains).
  ',': { tile: 'short-grass', color: 0x8fae5a },
  G: { tile: 'tall-grass', flags: ['ENCOUNTER'], color: 0x6a9a3c },
  f: { tile: 'wildflowers', flags: ['ENCOUNTER'], color: 0xb89acb },
  // Primeval glacier (cold).
  n: { tile: 'snow', color: 0xe4eaf0 },
  N: { tile: 'snowdrift', flags: ['ENCOUNTER'], color: 0xc9d6e4 },
  i: { tile: 'blue-ice', color: 0xa8d0e8 },
  I: { tile: 'ice-wall', flags: ['SOLID'], color: 0x7aa8c8 },
  // Red-rock desert (arid).
  s: { tile: 'red-sand', color: 0xd09a64 },
  y: { tile: 'scrub-grit', flags: ['ENCOUNTER'], color: 0xb8805a },
  S: { tile: 'deep-sand', flags: ['ENCOUNTER', 'DEEP_SAND'], color: 0xe0b078 },
  R: { tile: 'red-rock', flags: ['SOLID'], color: 0x9a4a32 },
  Z: { tile: 'fossil-bone', flags: ['SOLID'], color: 0xe8e0cc },
  $: { tile: 'dig-spot', flags: ['DIG'], color: 0x7a5030 },
  // Tidal estuary (coast).
  h: { tile: 'mudflat', color: 0xb8a878 },
  j: { tile: 'reedbed', flags: ['ENCOUNTER'], color: 0x6a8a4a },
  q: { tile: 'shingle', color: 0xc8c0a8 },
  // Giant-tree forest (forest).
  o: { tile: 'moss-floor', color: 0x4a7a3a },
  F: { tile: 'fern', flags: ['ENCOUNTER'], color: 0x2f6a38 },
  // Underground.
  x: { tile: 'cave-wall', flags: ['SOLID'], color: 0x2e2a28 },
  c: { tile: 'cave-floor', color: 0x8a7f72 },
  d: { tile: 'dark-floor', flags: ['DARK'], color: 0x3a3440 },
  ':': { tile: 'dark-rubble', flags: ['DARK', 'ENCOUNTER'], color: 0x4a4038 },
  '%': { tile: 'cave-dig-spot', flags: ['DARK', 'DIG'], color: 0x6a5030 },
  W: { tile: 'cave-water', flags: ['WATER'], color: 0x2f5a7a },
  m: { tile: 'glow-moss', color: 0x6aa070 },
  X: { tile: 'crystal', flags: ['SOLID'], color: 0x9a8ac8 },
  // Hall interiors.
  '|': { tile: 'hall-inner-wall', flags: ['SOLID'], color: 0x4a3a58 },
  O: { tile: 'hall-aisle', color: 0xd8d0b8 },
  V: { tile: 'hall-dais', color: 0xc0b080 },
  '1': { tile: 'ember-tile', color: 0xc8704a },
  '2': { tile: 'terra-tile', color: 0xb09870 },
  '3': { tile: 'ice-tile', color: 0xb8d8e8 },
  '4': { tile: 'wet-tile', color: 0x8ab8c0 },
  '5': { tile: 'moss-tile', color: 0x7aa060 },
  '*': { tile: 'brazier', flags: ['SOLID'], color: 0xe08a2a },
  K: { tile: 'stone-block', flags: ['SOLID'], color: 0x7a7060 },
  p: { tile: 'hall-pool', flags: ['SOLID'], color: 0x5aa0c8 },
  Y: { tile: 'root-pillar', flags: ['SOLID'], color: 0x5a4028 },
  // The World Arena.
  A: { tile: 'arena-floor', color: 0xd8cfb0 },
  B: { tile: 'arena-stands', flags: ['SOLID'], color: 0x6a5a7a },
  // Town building kits (track TOWNLIFE-first-wilds): each town builds in its own material and
  // roofs in its own colour, from keys the shared art kit already paints.
  U: { tile: 'adobe-house', flags: ['SOLID'], color: 0xd89060 },
  J: { tile: 'stilt-house', flags: ['SOLID'], color: 0x9a6a40 },
  '6': { tile: 'brick-building', flags: ['SOLID'], color: 0x8a8478 },
  t: { tile: 'roof', color: 0xa04a30 },
  '+': { tile: 'roof', color: 0xc8b070 },
  '=': { tile: 'roof', color: 0x5a7a40 },
  '^': { tile: 'roof', color: 0xd8e0e8 },
  '!': { tile: 'roof', color: 0x6a6a70 },
  // Town details.
  w: { tile: 'boardwalk', color: 0x9a7a52 },
  '[': { tile: 'bridge', color: 0x8a6a42 },
  Q: { tile: 'fence', flags: ['SOLID'], color: 0x7a5a3a },
  '&': { tile: 'steam-vent', flags: ['SOLID'], color: 0xd8d0c8 },
  '7': { tile: 'lighthouse', flags: ['SOLID'], color: 0xe8e0d0 },
  '8': { tile: 'whale-bone', flags: ['SOLID'], color: 0xe8e0cc },
  '9': { tile: 'pine', flags: ['SOLID'], color: 0x2a4a3a },
  '0': { tile: 'flowerbed', flags: ['SOLID'], color: 0x8aa050 },
  ';': { tile: 'crop-rows', flags: ['SOLID'], color: 0x8a9a40 },
  '(': { tile: 'ice-pillar', flags: ['SOLID'], color: 0xb8e0f0 },
  ')': { tile: 'prayer-flags', flags: ['SOLID'], color: 0xc0a070 },
};
