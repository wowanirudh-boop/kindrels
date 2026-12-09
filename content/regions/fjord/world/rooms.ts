/**
 * Fjord interiors (track TOWNLIFE-fjord): every room behind a Fjord door, hand-drawn per town.
 * The mending houses and stores keep the readable pattern (the healer or the clerk in the gap of
 * a counter, facing the door), but each town's room has its own size, furniture and notice; the
 * homes, the gull post, the climbers' hut, the lighthouse lamp room, the smithy, the bathhouse
 * and the bracket office are rooms of their own.
 *
 * A room's ground marks its one door with `D` on the bottom wall; the door warp back out is
 * built here (`entrance`, leading to `townWarp` in the town), and the player arrives on the tile
 * above it. The interior legend is shared by every Fjord room and uses only tile keys the
 * environment art already paints.
 */
import type { AreaObjectSource, AreaSource, Legend } from '../../../../src/contracts/area';
import { SERVICE_ENTRANCE } from '../../../_lib/services';

/** One legend for every Fjord room. */
export const FJORD_ROOM_LEGEND: Legend = {
  W: { tile: 'inner-wall', flags: ['SOLID'], color: 0xd8c8a8 },
  f: { tile: 'floor', color: 0xe6dcc8 },
  p: { tile: 'planks', color: 0xa07a52 },
  e: { tile: 'paving', color: 0xb8b4aa },
  E: { tile: 'hall-ember-floor', color: 0x8a6a58 },
  m: { tile: 'mat', color: 0xc8604e },
  k: { tile: 'desk', flags: ['SOLID'], color: 0x8a6a48 },
  c: { tile: 'counter', flags: ['SOLID'], color: 0x7a5a3a },
  S: { tile: 'stone-block', flags: ['SOLID'], color: 0x8a7a68 },
  Q: { tile: 'fountain', flags: ['SOLID'], color: 0x7ac0d8 },
  P: { tile: 'flowerbed', flags: ['SOLID'], color: 0x6aa050 },
  '!': { tile: 'brazier', flags: ['SOLID'], color: 0xd06a30 },
  i: { tile: 'hall-candle', flags: ['SOLID'], color: 0xd8c070 },
  l: { tile: 'hall-lamp', flags: ['SOLID'], color: 0xe8d090 },
  L: { tile: 'hall-lens', flags: ['SOLID'], color: 0xe8f0f8 },
  X: { tile: 'hall-pillar', flags: ['SOLID'], color: 0x8a8478 },
  F: { tile: 'fence', flags: ['SOLID'], color: 0x7a6a50 },
  C: { tile: 'crane', flags: ['SOLID'], color: 0x6a5a48 },
  O: { tile: 'ore-heap', flags: ['SOLID'], color: 0x8a6a48 },
  A: { tile: 'stone-block', flags: ['SOLID'], color: 0x8a7a68 },
  s: { tile: 'hot-spring', flags: ['WATER'], color: 0x6ac0c0 },
  '=': { tile: 'deck', flags: ['SOLID'], color: 0x9a7650 },
  D: { tile: 'door', color: 0x5a3a28 },
};

export interface FjordRoomSpec {
  /** The room's area id. */
  id: string;
  /** The town the door opens onto, and the door's warp id there. */
  town: string;
  townWarp: string;
  name: string;
  ground: readonly string[];
  objects: readonly AreaObjectSource[];
}

/** A Fjord room: its legend, the door warp back to the town and the arrival tile above the door. */
export function fjordRoom(spec: FjordRoomSpec): AreaSource {
  const y = spec.ground.length - 1;
  const x = (spec.ground[y] ?? '').indexOf('D');
  if (x < 0) throw new Error(`${spec.id}: the room has no door on its bottom wall`);
  return {
    id: spec.id,
    regionId: 'fjord',
    kind: 'interior',
    name: spec.name,
    legend: FJORD_ROOM_LEGEND,
    ground: spec.ground,
    warps: [{ id: SERVICE_ENTRANCE, x, y, to: { areaId: spec.town, warpId: spec.townWarp }, exit: 'up' }],
    objects: spec.objects,
    spawn: { x, y: y - 1, facing: 'up' },
  };
}
