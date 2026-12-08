/**
 * Sky Shelf interiors (track TOWNLIFE-sky-shelf). Every town's mending house and store is drawn
 * by hand here, so no two rooms share a plan: each has its own size, décor and a local detail.
 * What a player relies on stays put: the healer and the clerk stand in the gap of a counter that
 * runs across the room facing the door, with a free tile in front of them (where a beaten player
 * wakes), and the door is in the middle of the front wall's run. The NPC ids are the shared ones
 * (`SERVICE_NPCS`), so the townsfolk builders (`T.mendingHouse`, `T.store`) and the sprites find
 * them. Each town also has one more enterable building: a home, a guild room or a landmark.
 *
 * Tiles come from the shared environment set; nothing new is drawn.
 */
import type { AreaSource, Direction, Legend, LegendEntry } from '../../../../src/contracts/area';
import { mendingHouseId, SERVICE_DOOR, SERVICE_ENTRANCE, SERVICE_NPCS, storeId } from '../../../_lib';
import { STORE_REGULAR } from './services';

const DOOR: LegendEntry = { tile: 'service-door', color: 0x5a3a28 };

/** One legend for every Sky Shelf room; `floor` and `wall` tint per town. */
function roomLegend(o: { floor: number; wall: number; mat: number; desk: 'desk' | 'counter' }): Legend {
  return {
    W: { tile: 'inner-wall', flags: ['SOLID'], color: o.wall },
    f: { tile: 'floor', color: o.floor },
    w: { tile: 'planks', color: 0x9a7a58 },
    m: { tile: 'mat', color: o.mat },
    v: { tile: 'dais', color: 0xd8c880 },
    k: { tile: o.desk, flags: ['SOLID'], color: 0x8a6a48 },
    S: { tile: 'desk', flags: ['SOLID'], color: 0x9a7a50 },
    Q: { tile: 'fountain', flags: ['SOLID'], color: 0x7ac0d8 },
    P: { tile: 'flowerbed', flags: ['SOLID'], color: 0x6aa050 },
    I: { tile: 'pillar', flags: ['SOLID'], color: 0xa8a0c0 },
    c: { tile: 'astra-crystal', flags: ['SOLID'], color: 0x9a7ad8 },
    b: { tile: 'brazier', flags: ['SOLID'], color: 0xd07a3a },
    n: { tile: 'machinery', flags: ['SOLID'], color: 0x7a8a96 },
    e: { tile: 'ore-heap', flags: ['SOLID'], color: 0x6a5a6a },
    F: { tile: 'fence', flags: ['SOLID'], color: 0x8a6a48 },
    R: { tile: 'prayer-flags', flags: ['SOLID'], color: 0xd8a040 },
    O: { tile: 'standing-stone', flags: ['SOLID'], color: 0x8a8296 },
    D: DOOR,
  };
}

type Spot = { x: number; y: number; facing: Direction };
type Sign = { id: string; x: number; y: number; text: string };

interface RoomSpec {
  id: string;
  /** The town the door leads back to, and the town map's warp id for that door. */
  town: string;
  back: string;
  name: string;
  ground: readonly string[];
  legend: Legend;
  people: readonly ({ id: string } & Spot)[];
  signs?: readonly Sign[];
}

/** The door is the one `D` in the bottom row; the player arrives on the tile above it. */
function room(r: RoomSpec): AreaSource {
  const last = r.ground.length - 1;
  const x = [...(r.ground[last] ?? '')].indexOf('D');
  if (x < 0) throw new Error(`${r.id}: no door in the bottom row`);
  return {
    id: r.id,
    regionId: 'sky-shelf',
    kind: 'interior',
    name: r.name,
    legend: r.legend,
    ground: r.ground,
    warps: [{ id: SERVICE_ENTRANCE, x, y: last, to: { areaId: r.town, warpId: r.back }, exit: 'up' }],
    objects: [
      ...r.people.map((p) => ({ kind: 'npc' as const, ...p })),
      ...(r.signs ?? []).map((s) => ({ kind: 'sign' as const, ...s })),
    ],
    spawn: { x, y: last - 1, facing: 'up' },
  };
}

interface CareSpec {
  town: string;
  name: string;
  ground: readonly string[];
  tint: { floor: number; wall: number; mat: number };
  healer: { x: number; y: number };
  visitor: Spot;
  resident: Spot;
  coach: Spot;
  notice: { x: number; y: number };
  /** The local detail: a plaque, a board or a keepsake on the wall. */
  detail: Sign;
}

/** A town's mending house: the healer behind a desk in the counter's gap, the coach by the mats. */
export function careRoom(s: CareSpec): AreaSource {
  return room({
    id: mendingHouseId(s.town),
    town: s.town,
    back: SERVICE_DOOR.care,
    name: `${s.name} mending house`,
    ground: s.ground,
    legend: roomLegend({ ...s.tint, desk: 'desk' }),
    people: [
      { id: SERVICE_NPCS.healer, ...s.healer, facing: 'down' },
      { id: SERVICE_NPCS.careFolk[0], ...s.visitor },
      { id: SERVICE_NPCS.careFolk[1], ...s.resident },
      { id: SERVICE_NPCS.coach, ...s.coach },
    ],
    signs: [
      {
        id: 'notice',
        ...s.notice,
        text: 'Rest is free. If your team falls in battle, you wake up here.',
      },
      s.detail,
    ],
  });
}

interface StoreSpec {
  town: string;
  name: string;
  ground: readonly string[];
  tint: { floor: number; wall: number; mat: number };
  clerk: { x: number; y: number };
  shopper: Spot;
  regular: Spot;
  notice: { x: number; y: number };
  detail: Sign;
}

/** A town's store: the clerk at the market counter's gap, a shopper and a regular. */
export function storeRoom(s: StoreSpec): AreaSource {
  return room({
    id: storeId(s.town),
    town: s.town,
    back: SERVICE_DOOR.store,
    name: `${s.name} store`,
    ground: s.ground,
    legend: roomLegend({ ...s.tint, desk: 'counter' }),
    people: [
      { id: SERVICE_NPCS.clerk, ...s.clerk, facing: 'down' },
      { id: SERVICE_NPCS.storeFolk[0], ...s.shopper },
      { id: STORE_REGULAR, ...s.regular },
    ],
    signs: [
      { id: 'notice', ...s.notice, text: 'Orbs to catch with, salves to heal, charms to hold.' },
      s.detail,
    ],
  });
}

interface HomeSpec {
  id: string;
  town: string;
  /** The town map's warp id for this building's door. */
  back: string;
  name: string;
  ground: readonly string[];
  tint: { floor: number; wall: number; mat: number };
  people: readonly ({ id: string } & Spot)[];
  signs?: readonly Sign[];
}

/** A home, guild room or landmark: its own plan and the people who live or work there. */
export function homeRoom(s: HomeSpec): AreaSource {
  return room({ ...s, legend: roomLegend({ ...s.tint, desk: 'desk' }) });
}

/** The extra building of each town: its area id and the warp id of its door on the town map. */
export const SKY_SHELF_HOMES = {
  tethergreen: { area: 'tethergreen-kite-loft', door: 'loft-door' },
  anchorrest: { area: 'anchorrest-watch-house', door: 'watch-door' },
  driftmere: { area: 'driftmere-cider-press', door: 'press-door' },
  lattice: { area: 'lattice-bunkhouse', door: 'bunk-door' },
  undershore: { area: 'undershore-net-loft', door: 'loft-door' },
  'halo-spire': { area: 'halo-spire-lecture-hall', door: 'lecture-door' },
} as const;

/** A warp from a town's house door into its interior. */
export function homeDoor(
  town: keyof typeof SKY_SHELF_HOMES,
  x: number,
  y: number,
): { id: string; x: number; y: number; to: { areaId: string; warpId: string }; exit: 'down' } {
  const h = SKY_SHELF_HOMES[town];
  return { id: h.door, x, y, to: { areaId: h.area, warpId: SERVICE_ENTRANCE }, exit: 'down' };
}
