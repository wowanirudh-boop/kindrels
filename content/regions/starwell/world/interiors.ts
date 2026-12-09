/**
 * Starwell's interiors (track TOWNLIFE-starwell; owner direction 2026-12-09, goal C): every
 * town's mending house and store, and one more building a town is known for, each drawn by hand.
 *
 * The service rooms keep what makes them readable at a glance (`content/_lib/services.ts`): the
 * healer or clerk stands in the one gap of a counter across the room from the door, with a free
 * tile in front (a beaten player wakes there); the door is in the bottom wall; the room holds
 * the coach (mending house) and its folk. Everything else changes per town: size, shape, floor,
 * décor and arrangement, plus a notice that belongs to that town.
 *
 * Ids follow the shared helpers (`mendingHouseId`, `storeId`, `SERVICE_NPCS`, `SERVICE_DOOR`), so
 * the town's door, the people's triggers and every service check work as before.
 */

import type {
  AreaObjectSource,
  AreaSource,
  Direction,
  Legend,
  LegendEntry,
} from '../../../../src/contracts/area';
import {
  mendingHouseId,
  SERVICE_DOOR,
  SERVICE_ENTRANCE,
  SERVICE_NAMES,
  SERVICE_NPCS,
  storeId,
} from '../../../_lib/services';
import { STORE_REGULAR } from './store-regular';

const solid = (tile: string, color: number): LegendEntry => ({ tile, flags: ['SOLID'], color });

/** One legend for every Starwell room; `.` (the floor) is set per room. */
const ROOM_LEGEND: Legend = {
  '#': solid('inner-wall', 0xd8c8b0),
  m: { tile: 'mat', color: 0xc06a4a },
  u: { tile: 'hall-aisle', color: 0xb05a48 },
  a: { tile: 'astra-paving', color: 0xa8b0d0 },
  s: { tile: 'sun-plaza', color: 0xe8d8a0 },
  d: solid('desk', 0x8a6a48),
  k: solid('counter', 0x8a6a48),
  S: solid('desk', 0x9a7a50),
  Q: solid('fountain', 0x7ac0d8),
  p: solid('hall-pool', 0x5a9ac4),
  P: solid('flowerbed', 0x6aa050),
  Y: solid('palm', 0x4c8a4a),
  B: solid('brazier', 0xd87a3a),
  X: solid('astra-crystal', 0x9a8ad8),
  O: solid('hall-lens', 0xe8e0a0),
  F: solid('fossil-bone', 0xe0d8c0),
  H: solid('whale-bone', 0xe8e4d8),
  c: solid('crop-rows', 0xa8a050),
  x: solid('pillar', 0xb0a080),
  M: solid('machinery', 0x6a6a7a),
  D: { tile: 'service-door', color: 0x5a3a28 },
  E: { tile: 'door', color: 0x5a3a28 },
};

/** Each town's floor. */
export const ROOM_FLOOR = {
  wayspring: { tile: 'sun-plaza', color: 0xe8d8b0 },
  'oasis-rest': { tile: 'terra-tile', color: 0xd8b890 },
  canyonmouth: { tile: 'hall-stone-floor', color: 0xc8a878 },
  grassreach: { tile: 'floor', color: 0xe0d8b8 },
  fogwharf: { tile: 'tide-floor', color: 0x9ab8c0 },
  starwell: { tile: 'ice-tile', color: 0xdce8f0 },
} as const satisfies Record<string, LegendEntry>;
export type RoomTown = keyof typeof ROOM_FLOOR;

interface Spot {
  x: number;
  y: number;
  facing?: Direction;
}

interface RoomSpec {
  id: string;
  town: RoomTown;
  name: string;
  /** The warp on the town map this room's door leads back to. */
  back: { areaId: string; warpId: string };
  ground: readonly string[];
  npcs: readonly ({ id: string } & Spot)[];
  signs: readonly ({ id: string; text: string } & Spot)[];
}

/** The door: the one door tile (`D` or `E`) in the bottom row. */
function doorOf(ground: readonly string[]): { x: number; y: number } {
  const y = ground.length - 1;
  const x = [...(ground[y] ?? '')].findIndex((c) => c === 'D' || c === 'E');
  if (x < 0) throw new Error('a room needs a door in its bottom row');
  return { x, y };
}

function room(r: RoomSpec): AreaSource {
  const door = doorOf(r.ground);
  const objects: AreaObjectSource[] = [
    ...r.npcs.map((n) => ({ kind: 'npc' as const, id: n.id, x: n.x, y: n.y, facing: n.facing ?? 'down' })),
    ...r.signs.map((s) => ({ kind: 'sign' as const, id: s.id, x: s.x, y: s.y, text: s.text })),
  ];
  return {
    id: r.id,
    regionId: 'starwell',
    kind: 'interior',
    name: r.name,
    legend: { ...ROOM_LEGEND, '.': ROOM_FLOOR[r.town] },
    ground: r.ground,
    warps: [{ id: SERVICE_ENTRANCE, x: door.x, y: door.y, to: r.back, exit: 'up' }],
    objects,
    spawn: { x: door.x, y: door.y - 1, facing: 'up' },
  };
}

const TOWN_NAMES: Readonly<Record<RoomTown, string>> = {
  wayspring: 'Wayspring',
  'oasis-rest': 'Oasis Rest',
  canyonmouth: 'Canyonmouth',
  grassreach: 'Grassreach',
  fogwharf: 'Fogwharf',
  starwell: 'Starwell',
};

const CARE_NOTICE = 'Rest is free. If your team falls in battle, you wake up here.';
const STORE_NOTICE = 'Orbs to catch with, salves to heal, charms to hold.';

interface CareSpec {
  ground: readonly string[];
  healer: Spot;
  resident: Spot;
  visitor: Spot;
  coach: Spot;
  notice: Spot;
  /** One thing this house is known for, on a second sign. */
  local: { text: string } & Spot;
}

/** A town's mending house: the healer in the gap of the desk, the coach and two folk. */
export function careRoom(town: RoomTown, c: CareSpec): AreaSource {
  return room({
    id: mendingHouseId(town),
    town,
    name: `${TOWN_NAMES[town]} ${SERVICE_NAMES.care.toLowerCase()}`,
    back: { areaId: town, warpId: SERVICE_DOOR.care },
    ground: c.ground,
    npcs: [
      { id: SERVICE_NPCS.healer, ...c.healer, facing: 'down' },
      { id: SERVICE_NPCS.careFolk[0], ...c.visitor },
      { id: SERVICE_NPCS.careFolk[1], ...c.resident },
      { id: SERVICE_NPCS.coach, ...c.coach },
    ],
    signs: [
      { id: 'notice', ...c.notice, text: CARE_NOTICE },
      { id: 'local-notice', ...c.local },
    ],
  });
}

interface StoreSpec {
  ground: readonly string[];
  clerk: Spot;
  shopper: Spot;
  /** The store's regular (`STORE_REGULAR`), clear of the walk from the door to the counter. */
  regular: Spot;
  notice: Spot;
  local: { text: string } & Spot;
}

/** A town's store: the clerk in the gap of the counter and one shopper. */
export function storeRoom(town: RoomTown, s: StoreSpec): AreaSource {
  return room({
    id: storeId(town),
    town,
    name: `${TOWN_NAMES[town]} ${SERVICE_NAMES.store.toLowerCase()}`,
    back: { areaId: town, warpId: SERVICE_DOOR.store },
    ground: s.ground,
    npcs: [
      { id: SERVICE_NPCS.clerk, ...s.clerk, facing: 'down' },
      { id: SERVICE_NPCS.storeFolk[0], ...s.shopper },
      { id: STORE_REGULAR, ...s.regular },
    ],
    signs: [
      { id: 'notice', ...s.notice, text: STORE_NOTICE },
      { id: 'local-notice', ...s.local },
    ],
  });
}

/** Another building a town is known for: a home, a guild room or a landmark. */
export function landmarkRoom(
  town: RoomTown,
  o: {
    id: string;
    name: string;
    /** The door warp's id on the town map. */
    door: string;
    ground: readonly string[];
    npcs: readonly ({ id: string } & Spot)[];
    signs: readonly ({ id: string; text: string } & Spot)[];
  },
): AreaSource {
  return room({
    id: o.id,
    town,
    name: o.name,
    back: { areaId: town, warpId: o.door },
    ground: o.ground,
    npcs: o.npcs,
    signs: o.signs,
  });
}
