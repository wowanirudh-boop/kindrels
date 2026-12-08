/**
 * Terrace Highlands interiors (track TOWNLIFE-terrace): one hand-drawn room per building, so no
 * two mending houses, stores or homes share a floor plan. The mending houses and stores keep
 * what a player expects, so they read at a glance: the healer or the clerk behind a counter
 * facing the door, the door in the bottom wall. Around that, each town's room has its own
 * size, furniture and floor, and one local person or detail.
 *
 * The people keep the ids the shared services use (`SERVICE_NPCS` in
 * `content/_lib/services.ts`: `healer`, `visitor`, `resident`, `coach`, `shop-clerk`,
 * `shopper`), so the healer heals and sets the respawn, the clerk opens the town's shop, and
 * the coach trains, exactly as in the shared rooms.
 *
 * Interior legend (one for every Terrace room):
 *   W wall      f floor     g plank floor   t moss tiles   i ice tiles   o stone floor
 *   m mat       M meditation mat           k counter (the store)    d desk (the healer)
 *   Q healing spring   h hot pool   S shelves   x sacks and crates   b stove   l lamp
 *   n candles   c curtain   I pillar   P flowerbed   r grain bins   w mill wheel   Y flags
 *   D door (bottom wall)
 */
import type { AreaObjectSource, AreaSource, Direction, Legend } from '../../../../src/contracts/area';
import {
  mendingHouseId,
  SERVICE_DOOR,
  SERVICE_ENTRANCE,
  SERVICE_NAMES,
  SERVICE_NPCS,
  storeId,
} from '../../../_lib/services';

export const ROOM_LEGEND: Legend = {
  W: { tile: 'inner-wall', flags: ['SOLID'], color: 0xe0d0b8 },
  f: { tile: 'floor', color: 0xece0cc },
  g: { tile: 'plank-floor', color: 0xc8a070 },
  t: { tile: 'moss-tile', color: 0x8aa878 },
  i: { tile: 'ice-tile', color: 0xd0e8f0 },
  o: { tile: 'hall-stone-floor', color: 0xc8c0b0 },
  m: { tile: 'mat', color: 0xc85a4a },
  M: { tile: 'mind-mat', color: 0xa890c8 },
  k: { tile: 'counter', flags: ['SOLID'], color: 0x8a6a48 },
  d: { tile: 'desk', flags: ['SOLID'], color: 0x8a6a48 },
  Q: { tile: 'fountain', flags: ['SOLID'], color: 0x7ac0d8 },
  h: { tile: 'hot-spring', flags: ['SOLID'], color: 0x70b8c8 },
  S: { tile: 'desk', flags: ['SOLID'], color: 0x9a7a50 },
  x: { tile: 'stone-block', flags: ['SOLID'], color: 0xa89878 },
  b: { tile: 'brazier', flags: ['SOLID'], color: 0xd8803a },
  l: { tile: 'hall-lamp', flags: ['SOLID'], color: 0xe8b84a },
  n: { tile: 'hall-candle', flags: ['SOLID'], color: 0xf0d890 },
  c: { tile: 'hall-curtain', flags: ['SOLID'], color: 0xa8322a },
  I: { tile: 'hall-pillar', flags: ['SOLID'], color: 0x8a8a9a },
  P: { tile: 'flowerbed', flags: ['SOLID'], color: 0x6aa050 },
  r: { tile: 'crop-rows', flags: ['SOLID'], color: 0xc8b050 },
  w: { tile: 'mill-wheel', flags: ['SOLID'], color: 0x7a5a3a },
  Y: { tile: 'prayer-flags', flags: ['SOLID'], color: 0xd0505a },
  D: { tile: 'service-door', color: 0x5a3a28 },
};

type Spot = { x: number; y: number; facing?: Direction };
const npc = (id: string, s: Spot): AreaObjectSource => ({
  kind: 'npc',
  id,
  x: s.x,
  y: s.y,
  facing: s.facing ?? 'down',
});

/** The door: the one `D` in the bottom row. */
function doorOf(ground: readonly string[], id: string): { x: number; y: number } {
  const y = ground.length - 1;
  const x = [...(ground[y] ?? '')].indexOf('D');
  if (x < 0) throw new Error(`${id}: the room needs a door (D) in its bottom wall`);
  return { x, y };
}

export interface RoomSpec {
  id: string;
  name: string;
  /** The town (or route) the door leads back to, and the warp there. */
  back: { area: string; warp: string };
  ground: readonly string[];
  objects?: readonly AreaObjectSource[];
}

/** A room: its door in the bottom wall leads back out; the player arrives a step inside. */
export function room(o: RoomSpec): AreaSource {
  const door = doorOf(o.ground, o.id);
  return {
    id: o.id,
    regionId: 'terrace',
    kind: 'interior',
    name: o.name,
    legend: ROOM_LEGEND,
    ground: [...o.ground],
    warps: [
      {
        id: SERVICE_ENTRANCE,
        x: door.x,
        y: door.y,
        to: { areaId: o.back.area, warpId: o.back.warp },
        exit: 'up',
      },
    ],
    objects: [...(o.objects ?? [])],
    spawn: { x: door.x, y: door.y - 1, facing: 'up' },
  };
}

export interface CareRoomSpec {
  town: string;
  /** The town's display name. */
  name: string;
  ground: readonly string[];
  /** The healer stands in the gap of the desk, facing the door. */
  healer: Spot;
  visitor: Spot;
  resident: Spot;
  coach: Spot;
  /** The notice on the wall: the house rules. */
  notice: { x: number; y: number };
  /** The town's own person or detail here (their lines: `TERRACE_ROOM_FOLK` in `./scripts.ts`). */
  extra?: readonly AreaObjectSource[];
}

/** A town's mending house, drawn by hand (`<town>-mending-house.area.ts`). */
export function careRoom(o: CareRoomSpec): AreaSource {
  return room({
    id: mendingHouseId(o.town),
    name: `${o.name} ${SERVICE_NAMES.care.toLowerCase()}`,
    back: { area: o.town, warp: SERVICE_DOOR.care },
    ground: o.ground,
    objects: [
      npc(SERVICE_NPCS.healer, o.healer),
      npc(SERVICE_NPCS.careFolk[0], o.visitor),
      npc(SERVICE_NPCS.careFolk[1], o.resident),
      npc(SERVICE_NPCS.coach, o.coach),
      {
        kind: 'sign',
        id: 'notice',
        ...o.notice,
        text: 'Rest is free. If your team falls in battle, you wake up here.',
      },
      ...(o.extra ?? []),
    ],
  });
}

export interface StoreRoomSpec {
  town: string;
  name: string;
  ground: readonly string[];
  /** The clerk stands beside the counter (`k`), facing the door. */
  clerk: Spot;
  shopper: Spot;
  notice: { x: number; y: number };
  extra?: readonly AreaObjectSource[];
}

/** A town's store, drawn by hand (`<town>-store.area.ts`). */
export function storeRoom(o: StoreRoomSpec): AreaSource {
  return room({
    id: storeId(o.town),
    name: `${o.name} ${SERVICE_NAMES.store.toLowerCase()}`,
    back: { area: o.town, warp: SERVICE_DOOR.store },
    ground: o.ground,
    objects: [
      npc(SERVICE_NPCS.clerk, o.clerk),
      npc(SERVICE_NPCS.storeFolk[0], o.shopper),
      {
        kind: 'sign',
        id: 'notice',
        ...o.notice,
        text: 'Orbs to catch with, salves to heal, charms to hold.',
      },
      ...(o.extra ?? []),
    ],
  });
}

/** A person standing in a room or a town (shorthand for area files). */
export const person = (id: string, x: number, y: number, facing: Direction = 'down'): AreaObjectSource =>
  npc(id, { x, y, facing });
