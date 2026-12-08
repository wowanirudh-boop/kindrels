/**
 * Town service buildings (track WD-CORE, owner direction v0.62): the mending house, where a
 * healer at a counter rests the team and a beaten player wakes, and the store, where a clerk
 * sells orbs and salves. Each is a building on the town map with a door, and a small interior
 * area behind it. Planning notes: `planning/wd-core/HOWTO.md`.
 *
 * A town adds them in three small steps:
 *
 *   // 1. The town's area file: stamp the buildings onto the map (top-left corner of a 5 × 4
 *   //    footprint; the door is the middle of the bottom row and opens south).
 *   export const AREA = defineArea(withServices({ ...town }, { care: { x: 3, y: 3 }, store: { x: 11, y: 3 } }));
 *
 *   // 2. One interior file each (`<town>-mending-house.area.ts`, `<town>-store.area.ts`):
 *   export const AREA = defineArea(mendingHouseArea({ town: 'cradlewater', regionId: 'tidewater', name: 'Cradlewater' }));
 *
 *   // 3. The people inside, in the region's `world/scripts.ts` (`townsfolkFor(region)`):
 *   ...T.mendingHouse('cradlewater', { greeting, farewell, folk: [lines, lines] }),
 *   ...T.store('cradlewater', { lines, folk: [lines] }),
 *
 * Interiors use their own legend (below), so they need no region legend entries. The outside
 * tiles are added to the town's legend under characters the legend does not use yet.
 */
import type { AreaSource, Legend, LegendEntry, WarpSource } from '../../src/contracts/area';
import type { RegionId } from '../../src/contracts/ids';
import {
  CARE_PLANS,
  type CarePlanName,
  checkInteriorPlan,
  FURNISHING,
  type InteriorPlan,
  type InteriorStyle,
  type Spot,
  STORE_PLANS,
  type StorePlanName,
} from './interiors';

export type ServiceKind = 'care' | 'store';

/** The interior area of a town's mending house. */
export const mendingHouseId = (town: string): string => `${town}-mending-house`;
/** The interior area of a town's store. */
export const storeId = (town: string): string => `${town}-store`;

/** The door warp's id on the town map. */
export const SERVICE_DOOR: Readonly<Record<ServiceKind, string>> = {
  care: 'mending-door',
  store: 'store-door',
};
/** The warp's id inside, at the door. */
export const SERVICE_ENTRANCE = 'entrance';

/** The NPC ids inside (fixed, so the sprites read them as a healer and a shopkeeper). */
export const SERVICE_NPCS = {
  healer: 'healer',
  careFolk: ['visitor', 'resident'],
  clerk: 'shop-clerk',
  storeFolk: ['shopper'],
  /**
   * The mending house's coach: trains move mastery up to the training cap (track ECON) and
   * runs the combo workshop (track gap-combos).
   */
  coach: 'coach',
} as const;

/**
 * The ids of the first `n` visitors of a mending house (`care`) or store (track TOWNLIFE-CORE):
 * the fixed ids first, then `visitor-3`, `visitor-4`… or `shopper-2`…, for a plan with more
 * visitor spots (`./interiors.ts`). `T.mendingHouse` and `T.store` give folk lines in this order.
 */
export function serviceFolkIds(kind: ServiceKind, n: number): string[] {
  const fixed: readonly string[] = kind === 'care' ? SERVICE_NPCS.careFolk : SERVICE_NPCS.storeFolk;
  const stem = kind === 'care' ? 'visitor' : 'shopper';
  return Array.from({ length: n }, (_, i) => fixed[i] ?? `${stem}-${i + 1}`);
}

/** Where the coach stands in the mending house: by the mat, facing the room. */
export const COACH_SPOT = { x: 10, y: 7, facing: 'left' as const };

/** The footprint of a service building on the town map: 5 tiles wide, 4 tall. */
export const BUILDING_W = 5;
export const BUILDING_H = 4;

/** What each building is called on its sign and as its area name. */
export const SERVICE_NAMES: Readonly<Record<ServiceKind, string>> = {
  care: 'Mending house',
  store: 'Store',
};

/** The outside tiles: a walled building, its roof and its door. Bright roofs tell them apart. */
const OUTSIDE: Readonly<Record<ServiceKind, { wall: LegendEntry; roof: LegendEntry }>> = {
  care: {
    wall: { tile: 'mending-house', flags: ['SOLID'], color: 0xf0e2c8 },
    roof: { tile: 'mending-roof', color: 0xd0524a },
  },
  store: {
    wall: { tile: 'store-house', flags: ['SOLID'], color: 0xe8e0d0 },
    roof: { tile: 'store-roof', color: 0x3a74c0 },
  },
};
const DOOR: LegendEntry = { tile: 'service-door', color: 0x5a3a28 };

/** Characters tried, in order, for the outside tiles a town's legend lacks. */
const SPARE_CHARS = [...'¤¢£¥§©®°±µ¶¿ÆÐØÞßæðøþ'];

export interface BuildingSpot {
  /** Top-left tile of the footprint (default 5 × 4). */
  x: number;
  y: number;
  /**
   * The footprint's width and height (track TOWNLIFE-CORE: towns vary their buildings). At least
   * 3 × 2; the door is the middle of the bottom row (left of middle on an even width), and the
   * roof covers every row above it, in the service's own colour, so it stays recognisable.
   */
  w?: number;
  h?: number;
  /**
   * The walls in the town's own style (track TOWNLIFE-CORE): `stilt`, `adobe` or `brick`. The
   * roof and the striped awning keep the service's colour, so the building stays recognisable.
   */
  walls?: 'stilt' | 'adobe' | 'brick';
  /** Where the building's sign stands (default: the tile right of the door's front step). */
  sign?: { x: number; y: number };
}

export interface ServiceSpots {
  care?: BuildingSpot;
  store?: BuildingSpot;
}

/** A legend character for `entry`, reusing one with the same tile or taking a spare one. */
function charFor(legend: Record<string, LegendEntry>, entry: LegendEntry): string {
  for (const [ch, e] of Object.entries(legend)) if (e.tile === entry.tile) return ch;
  const ch = SPARE_CHARS.find((c) => !(c in legend));
  if (!ch) throw new Error('withServices: no spare legend character left');
  legend[ch] = entry;
  return ch;
}

function setChar(rows: string[], x: number, y: number, ch: string): void {
  const row = [...(rows[y] ?? '')];
  row[x] = ch;
  rows[y] = row.join('');
}

/**
 * The town with its service buildings stamped on: building and roof tiles, a door warp into the
 * interior, and a sign. Throws when a footprint leaves the map, covers an object, a warp or a
 * gate, or when the step in front of the door is not open ground.
 */
export function withServices(town: AreaSource, spots: ServiceSpots): AreaSource {
  const legend: Record<string, LegendEntry> = { ...town.legend };
  const ground = [...town.ground];
  const height = ground.length;
  const width = [...(ground[0] ?? '')].length;
  const overhead = town.overhead ? [...town.overhead] : ground.map(() => ' '.repeat(width));
  const warps: WarpSource[] = [...(town.warps ?? [])];
  const objects = [...(town.objects ?? [])];
  const doorCh = charFor(legend, DOOR);

  for (const kind of ['care', 'store'] as const) {
    const spot = spots[kind];
    if (!spot) continue;
    const where = `${town.id} ${kind} building at (${spot.x}, ${spot.y})`;
    const { x, y } = spot;
    const bw = spot.w ?? BUILDING_W;
    const bh = spot.h ?? BUILDING_H;
    if (!Number.isInteger(bw) || !Number.isInteger(bh) || bw < 3 || bh < 2)
      throw new Error(`${where}: the footprint must be at least 3 × 2 whole tiles`);
    if (x < 0 || y < 0 || x + bw > width || y + bh + 1 > height)
      throw new Error(`${where}: footprint and front step must fit on the map`);
    const inside = (px: number, py: number) => px >= x && px < x + bw && py >= y && py < y + bh;
    for (const o of objects) if (inside(o.x, o.y)) throw new Error(`${where}: covers object "${o.id}"`);
    for (const w of warps) if (inside(w.x, w.y)) throw new Error(`${where}: covers warp "${w.id}"`);
    for (const g of town.gates ?? [])
      if (inside(g.x, g.y)) throw new Error(`${where}: covers gate "${g.id}"`);

    const base = OUTSIDE[kind].wall;
    const wall = charFor(
      legend,
      spot.walls
        ? { ...base, tile: `${kind === 'care' ? 'mending-house' : 'store-house'}-${spot.walls}` }
        : base,
    );
    const roof = charFor(legend, OUTSIDE[kind].roof);
    const door = { x: x + Math.floor((bw - 1) / 2), y: y + bh - 1 };
    for (let py = y; py < y + bh; py++)
      for (let px = x; px < x + bw; px++) {
        setChar(ground, px, py, px === door.x && py === door.y ? doorCh : wall);
        // The roof covers every row but the front one, so the facade and its door show.
        if (py < door.y) setChar(overhead, px, py, roof);
      }
    const front = { x: door.x, y: door.y + 1 };
    const frontEntry = legend[[...(ground[front.y] ?? '')][front.x] ?? ''];
    const blocked = (frontEntry?.flags ?? []).some((f) => f === 'SOLID' || f === 'WATER');
    if (!frontEntry || blocked) throw new Error(`${where}: the step in front of the door is not open ground`);
    if (objects.some((o) => o.x === front.x && o.y === front.y))
      throw new Error(`${where}: an object stands in front of the door`);

    const interior = kind === 'care' ? mendingHouseId(town.id) : storeId(town.id);
    warps.push({
      id: SERVICE_DOOR[kind],
      x: door.x,
      y: door.y,
      to: { areaId: interior, warpId: SERVICE_ENTRANCE },
      exit: 'down',
    });
    const sign = spot.sign ?? { x: front.x + 1, y: front.y };
    const signEntry = legend[[...(ground[sign.y] ?? '')][sign.x] ?? ''];
    if (!signEntry || (signEntry.flags ?? []).some((f) => f === 'SOLID' || f === 'WATER'))
      throw new Error(`${where}: the sign at (${sign.x}, ${sign.y}) is not on open ground; pass \`sign\``);
    if (objects.some((o) => o.x === sign.x && o.y === sign.y))
      throw new Error(`${where}: the sign's tile (${sign.x}, ${sign.y}) is taken`);
    objects.push({
      kind: 'sign',
      id: `${kind === 'care' ? 'mending' : 'store'}-house-sign`,
      x: sign.x,
      y: sign.y,
      text:
        kind === 'care'
          ? `${town.name} mending house. Free rest for every Kindrel.`
          : `${town.name} store. Orbs, salves and charms.`,
    });
  }
  return { ...town, legend, ground, overhead, warps, objects };
}

// ---- Interiors -----------------------------------------------------------------------------

/** One legend for every service interior. */
const interiorLegend = (kind: ServiceKind): Legend => ({
  W: { tile: 'inner-wall', flags: ['SOLID'], color: kind === 'care' ? 0xe8d8c0 : 0xd8d4c8 },
  f: { tile: 'floor', color: kind === 'care' ? 0xf2e8d8 : 0xe0d8c8 },
  m: { tile: 'mat', color: kind === 'care' ? 0xd06a5a : 0x4a7ac0 },
  // The healer works at a plain desk; the store keeps the market counter with its awning.
  k: { tile: kind === 'care' ? 'desk' : 'counter', flags: ['SOLID'], color: 0x8a6a48 },
  Q: { tile: 'fountain', flags: ['SOLID'], color: 0x7ac0d8 },
  P: { tile: 'flowerbed', flags: ['SOLID'], color: 0x6aa050 },
  S: { tile: 'desk', flags: ['SOLID'], color: 0x9a7a50 },
  D: DOOR,
});

export interface InteriorOptions<P extends string = string> {
  /** The town's area id. */
  town: string;
  regionId: RegionId;
  /** The town's display name. */
  name: string;
  /**
   * The room's own look (track TOWNLIFE-CORE, owner direction v0.69): a plan, tiles, props and
   * signs (`./interiors.ts`). Without it the room is the classic one.
   */
  style?: InteriorStyle<P>;
}

function interior(kind: ServiceKind, o: InteriorOptions): AreaSource {
  const careHouse = kind === 'care';
  const st = o.style ?? {};
  const plans: Readonly<Record<string, InteriorPlan>> = careHouse ? CARE_PLANS : STORE_PLANS;
  const named = typeof st.plan === 'string' ? plans[st.plan] : st.plan;
  if (typeof st.plan === 'string' && !named)
    throw new Error(
      `${o.town} ${kind} interior: no ready plan "${st.plan}" (${Object.keys(plans).join(', ')})`,
    );
  const plan = named ?? plans.classic;
  if (!plan) throw new Error('services: the classic plans are missing');
  const base = interiorLegend(kind);
  const legend: Record<string, LegendEntry> = { ...base, ...FURNISHING, ...(plan.legend ?? {}) };
  const retile = (ch: string, tile: string | undefined) => {
    const e = legend[ch];
    if (tile && e) legend[ch] = { ...e, tile };
  };
  retile('f', st.floor);
  retile('W', st.wall);
  retile('m', st.mat);
  // The classic characters always; furnishing only where the plan uses it (the classic room keeps
  // its legend as it was).
  const used = new Set(plan.ground.join(''));
  const areaLegend: Record<string, LegendEntry> = {};
  for (const [ch, e] of Object.entries(legend)) if (ch in base || used.has(ch)) areaLegend[ch] = e;
  const id = careHouse ? mendingHouseId(o.town) : storeId(o.town);
  const props = st.props ?? [];
  const signs = st.signs ?? [];
  const { door } = checkInteriorPlan(plan, areaLegend, `${id} interior`, [...props, ...signs]);
  const fixed = careHouse ? SERVICE_NPCS.careFolk : SERVICE_NPCS.storeFolk;
  if (plan.folk.length < fixed.length)
    throw new Error(`${id} interior: the plan places ${plan.folk.length} visitors; ${fixed.length} needed`);
  const folk = serviceFolkIds(kind, plan.folk.length);
  if (careHouse && !plan.coach) throw new Error(`${id} interior: a mending-house plan needs a coach spot`);
  return {
    id,
    regionId: o.regionId,
    kind: 'interior',
    name: `${o.name} ${SERVICE_NAMES[kind].toLowerCase()}`,
    legend: areaLegend,
    ground: plan.ground,
    warps: [
      {
        id: SERVICE_ENTRANCE,
        x: door.x,
        y: door.y,
        to: { areaId: o.town, warpId: SERVICE_DOOR[kind] },
        exit: 'up',
      },
    ],
    objects: [
      {
        kind: 'npc',
        id: careHouse ? SERVICE_NPCS.healer : SERVICE_NPCS.clerk,
        x: plan.keeper.x,
        y: plan.keeper.y,
        facing: 'down',
      },
      ...folk.map((fid, i) => {
        const at = plan.folk[i] as Spot;
        return { kind: 'npc' as const, id: fid, x: at.x, y: at.y, facing: at.facing ?? 'down' };
      }),
      ...(careHouse && plan.coach
        ? [
            {
              kind: 'npc' as const,
              id: SERVICE_NPCS.coach,
              x: plan.coach.x,
              y: plan.coach.y,
              facing: plan.coach.facing ?? 'down',
            },
          ]
        : []),
      ...props.map((p) => ({ kind: 'npc' as const, id: p.id, x: p.x, y: p.y })),
      {
        kind: 'sign',
        id: 'notice',
        x: plan.notice.x,
        y: plan.notice.y,
        text:
          st.notice ??
          (careHouse
            ? 'Rest is free. If your team falls in battle, you wake up here.'
            : 'Orbs to catch with, salves to heal, charms to hold.'),
      },
      ...signs.map((sg) => ({ kind: 'sign' as const, ...sg })),
    ],
    spawn: { x: door.x, y: door.y - 1, facing: 'up' },
  };
}

/** A town's mending house interior (`<town>-mending-house.area.ts`). */
export function mendingHouseArea(o: InteriorOptions<CarePlanName>): AreaSource {
  return interior('care', o);
}

/** A town's store interior (`<town>-store.area.ts`). */
export function storeArea(o: InteriorOptions<StorePlanName>): AreaSource {
  return interior('store', o);
}
