/**
 * The fixture legend: placeholder tiles (flat colours) for the engine fixtures. Real region
 * legends and environment art come with the region tracks.
 */
import type { Legend } from '../../../engine/world/format';

export const FIXTURE_LEGEND: Legend = {
  '.': { tile: 'grass', color: 0x6fae5a },
  ',': { tile: 'tall-grass', flags: ['ENCOUNTER'], color: 0x4f8f3c },
  _: { tile: 'path', color: 0xc9b07a },
  '#': { tile: 'rock', flags: ['SOLID'], color: 0x6b6460 },
  T: { tile: 'tree', flags: ['SOLID'], color: 0x2f5d34 },
  '~': { tile: 'water', flags: ['WATER'], color: 0x3d7fc4 },
  '=': { tile: 'bridge', flags: ['BRIDGE', 'WATER'], elevation: 1, color: 0x9a6b3f },
  h: { tile: 'plateau', elevation: 1, color: 0x8fbf6a },
  H: { tile: 'stairs', flags: ['STAIRS'], elevation: 1, color: 0xb8a58a },
  v: { tile: 'ledge-s', flags: ['LEDGE_S'], color: 0x5a8a48 },
  s: { tile: 'deep-sand', flags: ['DEEP_SAND'], color: 0xe3cf8f },
  p: { tile: 'planks', flags: ['NO_RUN'], color: 0xa07850 },
  W: { tile: 'house-wall', flags: ['SOLID'], color: 0xb05a4a },
  D: { tile: 'door', color: 0x5a3a28 },
  f: { tile: 'floor', color: 0xd8c8a8 },
  w: { tile: 'inner-wall', flags: ['SOLID'], color: 0x7a6a5a },
  g: { tile: 'gate-floor', color: 0xe0d070 },
  c: { tile: 'canopy', color: 0x24502a },
  r: { tile: 'roof', color: 0x8a3a30 },
};
