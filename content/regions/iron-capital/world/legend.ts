/**
 * The Iron Capital legend (world-regions draft §3.2): one character per tile kind, shared by
 * every Iron Capital area. Colours are flat placeholders until environment art follows the
 * creature style (owner gate M2). The hall interiors reuse the wall, floor, mat, dais and pillar
 * characters with a colour per hall theme (`ironHallLegend`).
 */
import type { Legend } from '../../../../src/contracts/area';

export const IRON_CAPITAL_LEGEND: Legend = {
  // Streets and open ground.
  '.': { tile: 'cinder-ground', color: 0x9a948a },
  _: { tile: 'road', color: 0x6f6b66 },
  '=': { tile: 'plaza', color: 0xb8aa94 },
  q: { tile: 'quay', color: 0x8c9096 },
  B: { tile: 'brick-building', flags: ['SOLID'], color: 0x8a5a48 },
  r: { tile: 'roof', color: 0x4a4a52 },
  k: { tile: 'counter', flags: ['SOLID'], color: 0x7a5a3a },
  L: { tile: 'smokestack', flags: ['SOLID'], color: 0x3a3a40 },
  C: { tile: 'crane', flags: ['SOLID'], color: 0xb08a30 },
  O: { tile: 'ore-heap', flags: ['SOLID'], color: 0x7a5a50 },
  '#': { tile: 'rock', flags: ['SOLID'], color: 0x55524f },
  D: { tile: 'door', color: 0x3a2a22 },
  G: { tile: 'gate-floor', color: 0xe0d070 },
  u: { tile: 'stair', color: 0xa09890 },
  // Hot: the geothermal field.
  h: { tile: 'slag-ash', flags: ['ENCOUNTER'], color: 0x6a5a52 },
  i: { tile: 'steam-vent', flags: ['SOLID'], color: 0xd89a60 },
  // Plains: the farmland.
  g: { tile: 'farm-grass', flags: ['ENCOUNTER'], color: 0x8fae5a },
  j: { tile: 'crop-rows', flags: ['SOLID'], color: 0xc4b050 },
  // Cold: the northern mountains.
  n: { tile: 'snow', color: 0xe4eaf0 },
  s: { tile: 'snow-drift', flags: ['ENCOUNTER'], color: 0xc4d4e4 },
  X: { tile: 'cliff-face', flags: ['CLIMB'], color: 0x7a7468 },
  // Arid: the quarry desert.
  y: { tile: 'dry-ground', color: 0xd0b480 },
  a: { tile: 'scrub', flags: ['ENCOUNTER'], color: 0xa89a5a },
  S: { tile: 'deep-sand', flags: ['DEEP_SAND'], color: 0xe4cc90 },
  // Coast: the port.
  w: { tile: 'water', flags: ['WATER'], color: 0x4a80a8 },
  z: { tile: 'tide-grass', flags: ['ENCOUNTER'], color: 0x7aa078 },
  // Forest: the logging forest.
  p: { tile: 'needle-litter', color: 0x6a5a3a },
  e: { tile: 'fern-thicket', flags: ['ENCOUNTER'], color: 0x4f7f3c },
  T: { tile: 'pine', flags: ['SOLID'], color: 0x2f5d34 },
  // Underground.
  f: { tile: 'cave-floor', color: 0x8a7f72 },
  x: { tile: 'cave-wall', flags: ['SOLID'], color: 0x2e2a28 },
  d: { tile: 'dark-floor', flags: ['DARK'], color: 0x3a3440 },
  ':': { tile: 'dark-rubble', flags: ['DARK', 'ENCOUNTER'], color: 0x4a4038 },
  '%': { tile: 'dig-spot', flags: ['DARK', 'DIG'], color: 0x6a5030 },
  R: { tile: 'rail', flags: ['DARK'], color: 0x544a4a },
  P: { tile: 'platform', color: 0xb0aaa0 },
  // Hall interiors.
  '|': { tile: 'hall-wall', flags: ['SOLID'], color: 0x3a3a46 },
  o: { tile: 'hall-floor', color: 0xd0cac0 },
  m: { tile: 'hall-mat', color: 0xa0a0b0 },
  v: { tile: 'hall-dais', color: 0xc0b080 },
  l: { tile: 'hall-pillar', flags: ['SOLID'], color: 0x6a6a76 },
};

/** The seven hall themes (the sketch's order: metal, electric, poison, fighting, dark, doubles, fire). */
export const IRON_HALL_THEMES = [
  'metal',
  'electric',
  'poison',
  'fighting',
  'dark',
  'doubles',
  'fire',
] as const;
export type IronHallTheme = (typeof IRON_HALL_THEMES)[number];

const HALL_COLOURS: Record<IronHallTheme, { wall: number; floor: number; mat: number; pillar: number }> = {
  metal: { wall: 0x4a5058, floor: 0xc4c8cc, mat: 0x8a929c, pillar: 0x6a727c },
  electric: { wall: 0x2e3e5a, floor: 0xd8d8c0, mat: 0xe8d040, pillar: 0x5a6a8a },
  poison: { wall: 0x4a3a5a, floor: 0xc8c0d0, mat: 0x8a5aa8, pillar: 0x6a5a7a },
  fighting: { wall: 0x5a3a30, floor: 0xd8c8b0, mat: 0xb06a50, pillar: 0x7a5a48 },
  dark: { wall: 0x22222c, floor: 0x6a6a78, mat: 0x44445a, pillar: 0x3a3a48 },
  doubles: { wall: 0x3a5a5a, floor: 0xd0d8d0, mat: 0x78a8a8, pillar: 0x5a7a7a },
  fire: { wall: 0x5a2a22, floor: 0xd8c0b0, mat: 0xe07a3a, pillar: 0x7a4a40 },
};

/** The legend of a hall interior: the region legend with the theme's colours. */
export function ironHallLegend(theme: IronHallTheme): Legend {
  const c = HALL_COLOURS[theme];
  return {
    ...IRON_CAPITAL_LEGEND,
    '|': { tile: `hall-wall-${theme}`, flags: ['SOLID'], color: c.wall },
    o: { tile: `hall-floor-${theme}`, color: c.floor },
    m: { tile: `hall-mat-${theme}`, color: c.mat },
    l: { tile: `hall-pillar-${theme}`, flags: ['SOLID'], color: c.pillar },
  };
}
