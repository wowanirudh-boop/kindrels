/**
 * Hand-authored interiors for the Iron Capital (track TOWNLIFE-iron-capital). The shared service
 * rooms in `content/_lib/services.ts` are one 13 × 10 template; here each town draws its own
 * mending house, store and landmark rooms as ASCII, with the people and the door placed by hand.
 * The service rooms keep what makes them readable at a glance: the healer or the clerk stands in
 * a gap of the counter, facing the door, with open floor in front.
 *
 * The NPC ids, the door warp ids and the interior area ids are the shared ones
 * (`SERVICE_NPCS`, `SERVICE_DOOR`, `SERVICE_ENTRANCE`, `mendingHouseId`, `storeId`), so the
 * townsfolk triggers in `scripts.ts` (`T.mendingHouse`, `T.store`) and the game's healer and
 * respawn logic work unchanged.
 */
import type { AreaSource, Direction, Legend, LegendEntry } from '../../../../src/contracts/area';
import {
  mendingHouseId,
  SERVICE_DOOR,
  SERVICE_ENTRANCE,
  SERVICE_NPCS,
  storeId,
} from '../../../_lib/services';
import { STORE_REGULAR } from './services';

/** A person's tile and the way they face. */
export interface Spot {
  x: number;
  y: number;
  facing: Direction;
}

/** A sign or notice on a wall or table. */
export interface RoomSign {
  id: string;
  x: number;
  y: number;
  text: string;
}

/**
 * The room legend. Every tile name is one the environment art already paints
 * (`content/art/environment/materials.ts`); colours are the flat placeholders.
 */
const BASE: Record<string, LegendEntry> = {
  // Walls and the door.
  W: { tile: 'inner-wall', flags: ['SOLID'], color: 0xd8d0c0 },
  B: { tile: 'brick-building', flags: ['SOLID'], color: 0x8a5a48 },
  H: { tile: 'house-wall', flags: ['SOLID'], color: 0xc8b89a },
  D: { tile: 'service-door', color: 0x5a3a28 },
  // Floors.
  f: { tile: 'floor', color: 0xe8e0d0 },
  p: { tile: 'planks', color: 0xb08a5a },
  v: { tile: 'paving', color: 0xb8aa94 },
  t: { tile: 'wet-tile', color: 0xa8c0c8 },
  e: { tile: 'ember-floor', color: 0xc89070 },
  m: { tile: 'mat', color: 0xc06a5a },
  a: { tile: 'hall-aisle', color: 0x8a4a4a },
  g: { tile: 'track-floor', color: 0x8a8a90 },
  q: { tile: 'quay', color: 0x8c9096 },
  // Furniture and fittings (all solid).
  k: { tile: 'counter', flags: ['SOLID'], color: 0x8a6a48 },
  K: { tile: 'desk', flags: ['SOLID'], color: 0x9a7a50 },
  S: { tile: 'desk', flags: ['SOLID'], color: 0x9a7a50 },
  Q: { tile: 'fountain', flags: ['SOLID'], color: 0x7ac0d8 },
  P: { tile: 'flowerbed', flags: ['SOLID'], color: 0x6aa050 },
  M: { tile: 'machinery', flags: ['SOLID'], color: 0x5a5a62 },
  Y: { tile: 'mill-wheel', flags: ['SOLID'], color: 0x7a5a3a },
  o: { tile: 'pillar', flags: ['SOLID'], color: 0x8a8478 },
  b: { tile: 'brazier', flags: ['SOLID'], color: 0xd07a3a },
  F: { tile: 'fence', flags: ['SOLID'], color: 0x8a6a48 },
  x: { tile: 'stone-block', flags: ['SOLID'], color: 0x8a8078 },
  O: { tile: 'ore-heap', flags: ['SOLID'], color: 0x7a5a50 },
  j: { tile: 'crop-rows', flags: ['SOLID'], color: 0xc4b050 },
  i: { tile: 'steam-vent', flags: ['SOLID'], color: 0xd89a60 },
  L: { tile: 'smokestack', flags: ['SOLID'], color: 0x3a3a40 },
  C: { tile: 'crane', flags: ['SOLID'], color: 0xb08a30 },
  T: { tile: 'pine', flags: ['SOLID'], color: 0x2f5d34 },
  h: { tile: 'hedge', flags: ['SOLID'], color: 0x4a7a3a },
  w: { tile: 'water', flags: ['WATER'], color: 0x4a80a8 },
  u: { tile: 'stair', color: 0xa09890 },
};

/** The room legend, with any per-room recolours or extra characters. */
export function roomLegend(extra: Readonly<Record<string, LegendEntry>> = {}): Legend {
  return { ...BASE, ...extra };
}

export interface RoomSpec {
  id: string;
  name: string;
  /** One string per row; exactly one `D` (the way out), on the bottom row. */
  rows: readonly string[];
  /** Where the door leads back to on the town map. */
  back: { areaId: string; warpId: string };
  people?: readonly ({ id: string } & Spot)[];
  signs?: readonly RoomSign[];
  legend?: Readonly<Record<string, LegendEntry>>;
}

/** Finds the room's door: the one `D`, which must sit on the bottom row. */
function doorOf(id: string, rows: readonly string[]): { x: number; y: number } {
  const found: { x: number; y: number }[] = [];
  rows.forEach((r, y) => {
    [...r].forEach((ch, x) => {
      if (ch === 'D') found.push({ x, y });
    });
  });
  const d = found[0];
  if (found.length !== 1 || !d)
    throw new Error(`${id}: a room needs exactly one door, found ${found.length}`);
  if (d.y !== rows.length - 1) throw new Error(`${id}: the door must be on the bottom row`);
  return d;
}

/** Any interior: the door warp back out, the people and signs, the spawn just inside the door. */
export function room(spec: RoomSpec): AreaSource {
  const door = doorOf(spec.id, spec.rows);
  return {
    id: spec.id,
    regionId: 'iron-capital',
    kind: 'interior',
    name: spec.name,
    legend: roomLegend(spec.legend),
    ground: spec.rows,
    warps: [{ id: SERVICE_ENTRANCE, x: door.x, y: door.y, to: spec.back, exit: 'up' }],
    objects: [
      ...(spec.people ?? []).map((p) => ({ kind: 'npc' as const, ...p })),
      ...(spec.signs ?? []).map((s) => ({ kind: 'sign' as const, ...s })),
    ],
    spawn: { x: door.x, y: door.y - 1, facing: 'up' },
  };
}

export interface MendingHouseSpec {
  town: string;
  /** The town's display name. */
  name: string;
  rows: readonly string[];
  /** The healer's tile: a gap in the desk, facing the door, open floor below. */
  healer: { x: number; y: number };
  /** The two visitors with tips (`SERVICE_NPCS.careFolk`). */
  folk: readonly [Spot, Spot];
  coach: Spot;
  /** The rest notice, and any local details (a plaque, a board, a letter on a table). */
  signs: readonly RoomSign[];
  legend?: Readonly<Record<string, LegendEntry>>;
}

/** A town's own mending house: same people and ids as the shared one, its own room. */
export function mendingHouse(s: MendingHouseSpec): AreaSource {
  const [a, b] = s.folk;
  return room({
    id: mendingHouseId(s.town),
    name: `${s.name} mending house`,
    rows: s.rows,
    back: { areaId: s.town, warpId: SERVICE_DOOR.care },
    people: [
      { id: SERVICE_NPCS.healer, ...s.healer, facing: 'down' },
      { id: SERVICE_NPCS.careFolk[0], ...a },
      { id: SERVICE_NPCS.careFolk[1], ...b },
      { id: SERVICE_NPCS.coach, ...s.coach },
    ],
    signs: s.signs,
    legend: { K: { tile: 'desk', flags: ['SOLID'], color: 0x8a6a48 }, ...s.legend },
  });
}

export interface StoreSpec {
  town: string;
  name: string;
  rows: readonly string[];
  /** The clerk's tile: a gap in the counter (`k`), facing the door, open floor below. */
  clerk: { x: number; y: number };
  shopper: Spot;
  /** The store's second tip giver (`STORE_REGULAR`). */
  regular: Spot;
  signs: readonly RoomSign[];
  legend?: Readonly<Record<string, LegendEntry>>;
}

/** A town's own store: the clerk at the counter, the shopper and the regular. */
export function store(s: StoreSpec): AreaSource {
  return room({
    id: storeId(s.town),
    name: `${s.name} store`,
    rows: s.rows,
    back: { areaId: s.town, warpId: SERVICE_DOOR.store },
    people: [
      { id: SERVICE_NPCS.clerk, ...s.clerk, facing: 'down' },
      { id: SERVICE_NPCS.storeFolk[0], ...s.shopper },
      { id: STORE_REGULAR, ...s.regular },
    ],
    signs: s.signs,
    ...(s.legend ? { legend: s.legend } : {}),
  });
}
