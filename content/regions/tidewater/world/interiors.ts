/**
 * Tidewater's own interiors (track TOWNLIFE-tidewater). Each town's mending house and store is
 * hand-drawn here instead of the shared template in `content/_lib/services.ts`. The parts a player
 * reads at a glance stay where they always are: the counter faces the door, the healer or clerk
 * stands in its gap, and the door is in the bottom wall. Size, shape, furniture and a local
 * person differ from town to town. The same kit draws the other rooms you can enter (homes,
 * the guild barge, the mill, the survey office).
 *
 * The service rooms keep the shared ids, so the townsfolk builders (`T.mendingHouse`,
 * `T.store`) and the campaign find their people. The ids are: `healer`, `visitor`, `resident`,
 * `coach`, `shop-clerk`, `shopper`, the `notice` sign and the `entrance` warp back to the
 * town's service door.
 */
import type {
  AreaObjectSource,
  AreaSource,
  Direction,
  Legend,
  LegendEntry,
} from '../../../../src/contracts/area';
import { SERVICE_DOOR, SERVICE_ENTRANCE, SERVICE_NPCS } from '../../../_lib/services';

/** One legend for every Tidewater interior. A room may recolour a few entries. */
const ROOM_LEGEND: Legend = {
  W: { tile: 'inner-wall', flags: ['SOLID'], color: 0xe0d0b4 },
  f: { tile: 'floor', color: 0xece2d0 },
  w: { tile: 'planks', color: 0xb08a5c },
  t: { tile: 'tide-floor', color: 0xcfe0dc },
  a: { tile: 'terra-tile', color: 0xd8a878 },
  m: { tile: 'mat', color: 0xc8604e },
  k: { tile: 'counter', flags: ['SOLID'], color: 0x8a6a48 },
  K: { tile: 'desk', flags: ['SOLID'], color: 0x8a6a48 },
  S: { tile: 'desk', flags: ['SOLID'], color: 0x9a7a50 },
  Q: { tile: 'fountain', flags: ['SOLID'], color: 0x7ac0d8 },
  o: { tile: 'hall-pool', flags: ['SOLID'], color: 0x6ab0c8 },
  P: { tile: 'flowerbed', flags: ['SOLID'], color: 0x6aa050 },
  h: { tile: 'hall-hive', flags: ['SOLID'], color: 0xc8a060 },
  l: { tile: 'hall-lamp', flags: ['SOLID'], color: 0xf0c060 },
  b: { tile: 'whale-bone', flags: ['SOLID'], color: 0xeae2d0 },
  x: { tile: 'stone-block', flags: ['SOLID'], color: 0x9a7650 },
  n: { tile: 'fence', flags: ['SOLID'], color: 0x8a6a48 },
  g: { tile: 'machinery', flags: ['SOLID'], color: 0x9a948a },
  p: { tile: 'pillar', flags: ['SOLID'], color: 0xc8c0b0 },
  c: { tile: 'hall-curtain', flags: ['SOLID'], color: 0x5a7aa0 },
  e: { tile: 'brazier', flags: ['SOLID'], color: 0xd07a40 },
  y: { tile: 'hedge', flags: ['SOLID'], color: 0x5a8a4a },
  D: { tile: 'service-door', color: 0x5a3a28 },
};

export interface Spot {
  x: number;
  y: number;
  facing: Direction;
}

export interface RoomOptions {
  id: string;
  name: string;
  /** Rows of `ROOM_LEGEND` characters; exactly one `D`, in the bottom wall. */
  ground: readonly string[];
  /** Where the door leads: the town and the warp id of its door there. */
  back: { areaId: string; warpId: string };
  objects: readonly AreaObjectSource[];
  /** Recoloured legend entries for this room (walls, floor, mat). */
  colors?: Readonly<Record<string, number>>;
}

/** The door: the only `D` in the room's ground. */
function doorOf(ground: readonly string[], id: string): { x: number; y: number } {
  const found: { x: number; y: number }[] = [];
  ground.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === 'D') found.push({ x, y });
    });
  });
  const d = found[0];
  if (found.length !== 1 || !d) throw new Error(`${id}: a room needs exactly one door (D)`);
  if (d.y !== ground.length - 1) throw new Error(`${id}: the door must be in the bottom wall`);
  return d;
}

function legendFor(colors: Readonly<Record<string, number>> = {}): Legend {
  const out: Record<string, LegendEntry> = { ...ROOM_LEGEND };
  for (const [ch, color] of Object.entries(colors)) {
    const e = out[ch];
    if (!e) throw new Error(`room colour for unknown character "${ch}"`);
    out[ch] = { ...e, color };
  }
  return out;
}

/** Any room behind a door: an interior area with one warp back to the town. */
export function room(o: RoomOptions): AreaSource {
  const door = doorOf(o.ground, o.id);
  return {
    id: o.id,
    regionId: 'tidewater',
    kind: 'interior',
    name: o.name,
    legend: legendFor(o.colors),
    ground: [...o.ground],
    warps: [{ id: SERVICE_ENTRANCE, x: door.x, y: door.y, to: o.back, exit: 'up' }],
    objects: [...o.objects],
    spawn: { x: door.x, y: door.y - 1, facing: 'up' },
  };
}

const npc = (id: string, s: Spot): AreaObjectSource => ({ kind: 'npc', id, ...s });

export interface CareHouseOptions {
  town: string;
  name: string;
  ground: readonly string[];
  /** The healer's tile: the gap in the counter, facing the door. */
  healer: { x: number; y: number };
  /** The two visitors (`visitor`, `resident`). */
  folk: readonly [Spot, Spot];
  coach: Spot;
  notice: { x: number; y: number; text?: string };
  /** Local people and details of this house. */
  extra?: readonly AreaObjectSource[];
  colors?: Readonly<Record<string, number>>;
}

/** A town's mending house, drawn by hand. */
export function careHouse(o: CareHouseOptions): AreaSource {
  return room({
    id: `${o.town}-mending-house`,
    name: `${o.name} mending house`,
    ground: o.ground,
    back: { areaId: o.town, warpId: SERVICE_DOOR.care },
    colors: o.colors ?? {},
    objects: [
      npc(SERVICE_NPCS.healer, { ...o.healer, facing: 'down' }),
      npc(SERVICE_NPCS.careFolk[0], o.folk[0]),
      npc(SERVICE_NPCS.careFolk[1], o.folk[1]),
      npc(SERVICE_NPCS.coach, o.coach),
      {
        kind: 'sign',
        id: 'notice',
        x: o.notice.x,
        y: o.notice.y,
        text: o.notice.text ?? 'Rest is free. If your team falls in battle, you wake up here.',
      },
      ...(o.extra ?? []),
    ],
  });
}

export interface StoreOptions {
  town: string;
  name: string;
  ground: readonly string[];
  /** The clerk's tile, beside the counter (`k`), facing the door. */
  clerk: { x: number; y: number };
  shopper: Spot;
  notice: { x: number; y: number; text?: string };
  extra?: readonly AreaObjectSource[];
  colors?: Readonly<Record<string, number>>;
}

/** A town's store, drawn by hand. */
export function storeRoom(o: StoreOptions): AreaSource {
  return room({
    id: `${o.town}-store`,
    name: `${o.name} store`,
    ground: o.ground,
    back: { areaId: o.town, warpId: SERVICE_DOOR.store },
    colors: o.colors ?? {},
    objects: [
      npc(SERVICE_NPCS.clerk, { ...o.clerk, facing: 'down' }),
      npc(SERVICE_NPCS.storeFolk[0], o.shopper),
      {
        kind: 'sign',
        id: 'notice',
        x: o.notice.x,
        y: o.notice.y,
        text: o.notice.text ?? 'Orbs to catch with, salves to heal, charms to hold.',
      },
      ...(o.extra ?? []),
    ],
  });
}
