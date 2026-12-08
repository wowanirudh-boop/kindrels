/**
 * The Fjord Isles legend (world-regions draft §3.2): one character per tile kind, shared by
 * every Fjord area. Colours are flat placeholders until environment art follows the creature
 * style (owner gate M2).
 */
import type { Legend } from '../../../../src/contracts/area';

export const FJORD_LEGEND: Legend = {
  // Coast: shingle, tide-wrack, fjord water, kelp, cliffs, piers.
  '.': { tile: 'shingle', color: 0xa9a79c },
  ',': { tile: 'sea-thrift', flags: ['ENCOUNTER'], color: 0x86a37a },
  '~': { tile: 'fjord-water', flags: ['WATER'], color: 0x3f7fae },
  K: { tile: 'kelp', flags: ['WATER', 'DIVE'], color: 0x2d6a5a },
  W: { tile: 'whirlpool', flags: ['WATER', 'NO_RUN'], color: 0x6fb0d8 },
  '#': { tile: 'sea-cliff', flags: ['SOLID'], color: 0x5f6468 },
  '^': { tile: 'cliff-wall', flags: ['CLIMB'], color: 0x8a8070 },
  _: { tile: 'path', color: 0x8c7a5c },
  '=': { tile: 'pier', color: 0x9a7650 },
  // Plains: heath and moor.
  m: { tile: 'heath', color: 0x9aa163 },
  h: { tile: 'heather', flags: ['ENCOUNTER'], color: 0x8a6f9a },
  p: { tile: 'peat', flags: ['ENCOUNTER'], color: 0x5f4a3a },
  // Forest: pine islands.
  n: { tile: 'needles', color: 0x6f7f4a },
  N: { tile: 'needle-litter', flags: ['ENCOUNTER'], color: 0x4f6a3a },
  T: { tile: 'pine', flags: ['SOLID'], color: 0x24472f },
  // Cold: glacier ice field.
  i: { tile: 'ice', color: 0xcfe4ee },
  I: { tile: 'snow', flags: ['ENCOUNTER'], color: 0xf0f4f8 },
  J: { tile: 'ice-wall', flags: ['SOLID'], color: 0x8fb8d0 },
  j: { tile: 'meltwater', flags: ['WATER'], color: 0x6aa8c8 },
  // Hot: geothermal vents.
  v: { tile: 'warm-ground', color: 0x9a7a5a },
  V: { tile: 'steam-grate', flags: ['ENCOUNTER'], color: 0xb8aa8a },
  s: { tile: 'hot-spring', flags: ['WATER'], color: 0x6ac0c0 },
  R: { tile: 'lava-rock', flags: ['SOLID'], color: 0x3a3030 },
  // Arid: black-sand lava desert.
  b: { tile: 'basalt', color: 0x4a4a52 },
  B: { tile: 'black-sand', flags: ['ENCOUNTER'], color: 0x2e2e36 },
  S: { tile: 'deep-black-sand', flags: ['DEEP_SAND', 'ENCOUNTER'], color: 0x24242c },
  // Settlements.
  H: { tile: 'house', flags: ['SOLID'], color: 0xb08a5a },
  k: { tile: 'counter', flags: ['SOLID'], color: 0x7a5a3a },
  L: { tile: 'hall-wall', flags: ['SOLID'], color: 0x4a6a8a },
  D: { tile: 'door', color: 0x5a3a28 },
  g: { tile: 'gate-floor', color: 0xe0d070 },
  u: { tile: 'stair', color: 0x9a8f80 },
  Y: { tile: 'lighthouse', flags: ['SOLID'], color: 0xe8e0d0 },
  A: { tile: 'whale-bone', flags: ['SOLID'], color: 0xe6dcc4 },
  C: { tile: 'church-ruin', flags: ['SOLID'], color: 0x6f6a66 },
  F: { tile: 'fence', flags: ['SOLID'], color: 0x7a6a50 },
  r: { tile: 'roof', color: 0x6a4a40 },
  // Underground.
  f: { tile: 'cave-floor', color: 0x8a8278 },
  x: { tile: 'cave-wall', flags: ['SOLID'], color: 0x2c2a2e },
  d: { tile: 'dark-floor', flags: ['DARK'], color: 0x383440 },
  ':': { tile: 'dark-gallery', flags: ['DARK', 'ENCOUNTER'], color: 0x443e48 },
  '%': { tile: 'dig-spot', flags: ['DARK', 'DIG'], color: 0x6a5238 },
  w: { tile: 'cave-water', flags: ['WATER'], color: 0x2f5a7a },
  q: { tile: 'dark-pool', flags: ['WATER', 'DARK'], color: 0x24465e },
  M: { tile: 'mine-rail', flags: ['DARK'], color: 0x5a4a40 },
  O: { tile: 'ore-wall', flags: ['SOLID'], color: 0x4a5a48 },
  // Hall interiors.
  '|': { tile: 'hall-inner-wall', flags: ['SOLID'], color: 0x2f3a4a },
  o: { tile: 'hall-floor', color: 0xd8d0b8 },
  P: { tile: 'hall-pool', flags: ['SOLID'], color: 0x5aa0c8 },
  Z: { tile: 'hall-ice', color: 0xbfe0ec },
  G: { tile: 'hall-grate', color: 0x8a8f98 },
  X: { tile: 'hall-pillar', flags: ['SOLID'], color: 0x6a707a },
  y: { tile: 'hall-dim-floor', color: 0x7a7088 },
  z: { tile: 'hall-candle', flags: ['SOLID'], color: 0xd8c070 },
  E: { tile: 'hall-wind-floor', color: 0xcfe0e8 },
  Q: { tile: 'hall-brazier', flags: ['SOLID'], color: 0xd06a30 },
  U: { tile: 'hall-dais', color: 0xc0b080 },
};

/**
 * The town legend (track TOWNLIFE-fjord): the region legend plus the service buildings (red-roofed
 * mending house, blue-roofed store), house variants and street props, all tile keys the
 * environment art already paints. Each town passes its own roof colour, so the sod roofs of
 * one town read differently from the next.
 */
export function fjordTownLegend(roof: number): Legend {
  return {
    ...FJORD_LEGEND,
    r: { tile: 'roof', color: roof },
    '1': { tile: 'mending-house', flags: ['SOLID'], color: 0xf0e2c8 },
    '2': { tile: 'mending-roof', color: 0xd0524a },
    '3': { tile: 'store-house', flags: ['SOLID'], color: 0xe8e0d0 },
    '4': { tile: 'store-roof', color: 0x3a74c0 },
    '5': { tile: 'service-door', color: 0x5a3a28 },
    '6': { tile: 'stilt-house', flags: ['SOLID'], color: 0x8a6a4a },
    '7': { tile: 'brick-building', flags: ['SOLID'], color: 0x8a5a48 },
    '0': { tile: 'smokestack', flags: ['SOLID'], color: 0x5a5050 },
    $: { tile: 'steam-vent', flags: ['SOLID'], color: 0xd8d0c8 },
    '<': { tile: 'prayer-flags', flags: ['SOLID'], color: 0xc8453a },
    '>': { tile: 'arena-stand', flags: ['SOLID'], color: 0x8a7a68 },
    t: { tile: 'standing-stone', flags: ['SOLID'], color: 0x7a7a70 },
    e: { tile: 'paving', color: 0xb8b0a0 },
    '-': { tile: 'planks', color: 0x9a7650 },
  };
}
