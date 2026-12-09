/**
 * First Wilds interiors (track TOWNLIFE-first-wilds): every town's mending house and store, and
 * the homes and landmark rooms that can be entered, hand-drawn per town instead of the shared
 * template (`content/_lib/services.ts`).
 *
 * What stays the same everywhere, so the rooms read at a glance: the door is in the bottom wall;
 * the healer stands in the one gap of a desk that runs across the room, facing the door, with
 * open floor in front (where a beaten player wakes); the clerk stands in the gap of the store's
 * counter. The ids the engine and the shared scripts look for are kept (`SERVICE_NPCS`,
 * `SERVICE_ENTRANCE`, `SERVICE_DOOR`). What changes: each room's size, shape, floor, furniture
 * and where the desk, the door and the people sit.
 *
 * Rooms are drawn with markers for the people and signs (digits), which become floor:
 *   1 healer or clerk · 2 visitor or shopper · 3 resident · 4 coach · 5 notice sign
 *   6, 7 the room's own people (`extra`) · 8 the room's own sign (`extra`).
 */
import type { AreaSource, Direction, Legend } from '../../../../src/contracts/area';
import {
  mendingHouseId,
  SERVICE_DOOR,
  SERVICE_ENTRANCE,
  SERVICE_NAMES,
  SERVICE_NPCS,
  storeId,
} from '../../../_lib/services';

/** One legend for every First Wilds interior; keys the art kit already paints. */
export const INTERIOR_LEGEND: Legend = {
  W: { tile: 'inner-wall', flags: ['SOLID'], color: 0xd8c4a0 },
  f: { tile: 'floor', color: 0xe8dcc4 },
  b: { tile: 'floorboards', color: 0xb08a5a },
  g: { tile: 'moss-floor', color: 0x6a8a4a },
  i: { tile: 'ice-tile', color: 0xc8e0ec },
  e: { tile: 'cave-floor', color: 0x9a8270 },
  m: { tile: 'mat', color: 0xc85a4a },
  r: { tile: 'rug', color: 0x6a7ab0 },
  d: { tile: 'desk', flags: ['SOLID'], color: 0x8a6a48 },
  k: { tile: 'counter', flags: ['SOLID'], color: 0x8a6a48 },
  S: { tile: 'desk', flags: ['SOLID'], color: 0x9a7a50 },
  Q: { tile: 'fountain', flags: ['SOLID'], color: 0x7ac0d8 },
  O: { tile: 'hall-pool', flags: ['SOLID'], color: 0x6ab0c8 },
  P: { tile: 'flowerbed', flags: ['SOLID'], color: 0x6aa050 },
  B: { tile: 'brazier', flags: ['SOLID'], color: 0xe08a2a },
  K: { tile: 'stone-block', flags: ['SOLID'], color: 0x8a8070 },
  Z: { tile: 'fossil-bone', flags: ['SOLID'], color: 0xe8e0cc },
  Y: { tile: 'root-pillar', flags: ['SOLID'], color: 0x5a4028 },
  X: { tile: 'hall-lens', flags: ['SOLID'], color: 0x9ac0e0 },
  C: { tile: 'hall-curtain', flags: ['SOLID'], color: 0x7a4a6a },
  N: { tile: 'prayer-flags', flags: ['SOLID'], color: 0xc0a070 },
  D: { tile: 'door', color: 0x5a3a28 },
};

const MARKERS = '12345678';

interface Marked {
  ground: string[];
  at: Record<string, { x: number; y: number }[]>;
  door: { x: number; y: number };
}

/** Reads a room: the markers' positions (each turned into `floor`), and the door. */
function read(rows: readonly string[], floor: string): Marked {
  const width = rows[0]?.length ?? 0;
  const at: Marked['at'] = {};
  let door: Marked['door'] | undefined;
  const ground = rows.map((row, y) => {
    if (row.length !== width) throw new Error(`interior row ${y} is ${row.length} wide, not ${width}`);
    return [...row]
      .map((ch, x) => {
        if (ch === 'D' && y === rows.length - 1) door = { x, y };
        if (!MARKERS.includes(ch)) return ch;
        at[ch] = [...(at[ch] ?? []), { x, y }];
        return floor;
      })
      .join('');
  });
  if (!door) throw new Error('an interior needs a door in its bottom wall');
  return { ground, at, door };
}

const one = (m: Marked, key: string): { x: number; y: number } => {
  const p = m.at[key]?.[0];
  if (!p) throw new Error(`marker ${key} missing`);
  return p;
};

export interface RoomPerson {
  id: string;
  facing?: Direction;
}

export interface RoomSpec {
  rows: readonly string[];
  /** The floor laid under the markers. */
  floor: string;
  /** Who stands at markers 6 and 7. */
  people?: readonly RoomPerson[];
  /** What the sign at marker 8 says. */
  sign?: string;
  /** What the notice at marker 5 says (service rooms have a default). */
  notice?: string;
}

/** A town's mending house, drawn by hand. */
export function careRoom(town: string, name: string, spec: RoomSpec): AreaSource {
  const m = read(spec.rows, spec.floor);
  const healer = one(m, '1');
  return {
    id: mendingHouseId(town),
    regionId: 'first-wilds',
    kind: 'interior',
    name: `${name} ${SERVICE_NAMES.care.toLowerCase()}`,
    legend: INTERIOR_LEGEND,
    ground: m.ground,
    warps: [
      {
        id: SERVICE_ENTRANCE,
        x: m.door.x,
        y: m.door.y,
        to: { areaId: town, warpId: SERVICE_DOOR.care },
        exit: 'up',
      },
    ],
    objects: [
      { kind: 'npc', id: SERVICE_NPCS.healer, ...healer, facing: 'down' },
      { kind: 'npc', id: SERVICE_NPCS.careFolk[0], ...one(m, '2'), facing: 'right' },
      { kind: 'npc', id: SERVICE_NPCS.careFolk[1], ...one(m, '3'), facing: 'up' },
      { kind: 'npc', id: SERVICE_NPCS.coach, ...one(m, '4'), facing: 'left' },
      {
        kind: 'sign',
        id: 'notice',
        ...one(m, '5'),
        text: spec.notice ?? 'Rest is free. If your team falls in battle, you wake up here.',
      },
      ...extras(m, spec),
    ],
    spawn: { x: m.door.x, y: m.door.y - 1, facing: 'up' },
  };
}

/** A town's store, drawn by hand. */
export function storeRoom(town: string, name: string, spec: RoomSpec): AreaSource {
  const m = read(spec.rows, spec.floor);
  return {
    id: storeId(town),
    regionId: 'first-wilds',
    kind: 'interior',
    name: `${name} ${SERVICE_NAMES.store.toLowerCase()}`,
    legend: INTERIOR_LEGEND,
    ground: m.ground,
    warps: [
      {
        id: SERVICE_ENTRANCE,
        x: m.door.x,
        y: m.door.y,
        to: { areaId: town, warpId: SERVICE_DOOR.store },
        exit: 'up',
      },
    ],
    objects: [
      { kind: 'npc', id: SERVICE_NPCS.clerk, ...one(m, '1'), facing: 'down' },
      { kind: 'npc', id: SERVICE_NPCS.storeFolk[0], ...one(m, '2'), facing: 'up' },
      {
        kind: 'sign',
        id: 'notice',
        ...one(m, '5'),
        text: spec.notice ?? 'Orbs to catch with, salves to heal, charms to hold.',
      },
      ...extras(m, spec),
    ],
    spawn: { x: m.door.x, y: m.door.y - 1, facing: 'up' },
  };
}

/** A home or landmark room behind the door `townWarp` of `town`. */
export function homeRoom(
  id: string,
  town: string,
  townWarp: string,
  name: string,
  spec: RoomSpec,
): AreaSource {
  const m = read(spec.rows, spec.floor);
  return {
    id,
    regionId: 'first-wilds',
    kind: 'interior',
    name,
    legend: INTERIOR_LEGEND,
    ground: m.ground,
    warps: [
      { id: SERVICE_ENTRANCE, x: m.door.x, y: m.door.y, to: { areaId: town, warpId: townWarp }, exit: 'up' },
    ],
    objects: extras(m, spec),
    spawn: { x: m.door.x, y: m.door.y - 1, facing: 'up' },
  };
}

function extras(m: Marked, spec: RoomSpec) {
  const people = (spec.people ?? []).map((p, i) => {
    const spot = one(m, i === 0 ? '6' : '7');
    return { kind: 'npc' as const, id: p.id, ...spot, facing: p.facing ?? 'down' };
  });
  const sign = spec.sign ? [{ kind: 'sign' as const, id: 'room-sign', ...one(m, '8'), text: spec.sign }] : [];
  return [...people, ...sign];
}
