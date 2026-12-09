/**
 * Service interiors with their own look (track TOWNLIFE-CORE, owner direction v0.69 ruling 3):
 * mending houses and stores differ from town to town in shape, furnishing and props, while the
 * healer's and the clerk's counter stays readable: a straight counter facing the door, the
 * keeper in its gap, and a clear walk from the door to the front of it.
 *
 * A town picks a ready plan, or draws its own, and dresses it:
 *
 *   // <town>-mending-house.area.ts
 *   export const AREA = defineArea(
 *     mendingHouseArea({
 *       town: 'stiltmoor', regionId: 'tidewater', name: 'Stiltmoor',
 *       style: {
 *         plan: 'long-hall',                       // or your own InteriorPlan
 *         floor: 'interior-planks',                // tile keys for the floor, walls and mat
 *         props: [{ id: 'net-crate', x: 2, y: 9 }], // NPC-object props (last word: crate, board…)
 *         notice: 'Nets mended here too, on Fridays.',
 *       },
 *     }),
 *   );
 *
 * `checkInteriorPlan` throws on a plan that breaks the counter rules; the town's area then fails
 * to load, so a broken room never reaches the game. Plans use the shared interior legend
 * (`INTERIOR_CHARS`); a plan may add characters with `legend`.
 */
import type { Direction, Legend, LegendEntry } from '../../src/contracts/area';

export type ServiceRoomKind = 'care' | 'store';

/** A person or prop's tile, and which way a person faces. */
export interface Spot {
  x: number;
  y: number;
  facing?: Direction;
}

/** One room plan: its rows and where the people inside stand. */
export interface InteriorPlan {
  /**
   * The rows, one character a tile (`INTERIOR_CHARS`, or the plan's own `legend`). The last row
   * is the front wall with the one door `D`; the counter is a straight run of `k` with one gap,
   * where the keeper stands.
   */
  ground: readonly string[];
  /** The keeper's tile: the gap in the counter. The keeper faces down, towards the door. */
  keeper: { x: number; y: number };
  /** The visitors' tiles (mending house: two; store: one), in `SERVICE_NPCS` order. */
  folk: readonly Spot[];
  /** The mending house coach's tile (stores have none). */
  coach?: Spot;
  /** The notice sign's tile. */
  notice: { x: number; y: number };
  /** Extra legend characters this plan uses. */
  legend?: Legend;
}

/** The shared interior legend: what each plan character is. */
export const INTERIOR_CHARS = {
  /** Walls, floor, the mat by the door, the counter (`k`) and the door. */
  wall: 'W',
  floor: 'f',
  mat: 'm',
  counter: 'k',
  door: 'D',
} as const;

/** Furnishing characters beyond the classic set; each is solid unless noted. */
export const FURNISHING: Readonly<Record<string, LegendEntry>> = {
  /** A rug (walkable). */
  r: { tile: 'rug', color: 0xb85a4a },
  /** A bench. */
  B: { tile: 'bench', flags: ['SOLID'], color: 0x8a6440 },
  /** A stack of crates. */
  c: { tile: 'crate-stack', flags: ['SOLID'], color: 0x9a7a4a },
  /** A pillar. */
  p: { tile: 'interior-pillar', flags: ['SOLID'], color: 0xc8c0b0 },
  /** A hearth. */
  h: { tile: 'hearth', flags: ['SOLID'], color: 0xc0603a },
  /** A table. */
  t: { tile: 'table', flags: ['SOLID'], color: 0x8a6a48 },
  /** A planter. */
  l: { tile: 'planter', flags: ['SOLID'], color: 0x5a9a48 },
  /** A lamp stand. */
  L: { tile: 'lamp', flags: ['SOLID'], color: 0xe0c060 },
  /** A drape on the back wall. */
  d: { tile: 'drape', flags: ['SOLID'], color: 0x7a4a8a },
};

// ---- Ready plans ----------------------------------------------------------------------------

/** The classic mending house (track WD-CORE): kept as it was, the default. */
const CARE_CLASSIC: InteriorPlan = {
  ground: [
    'WWWWWWWWWWWWW',
    'WWWWWWWWWWWWW',
    'WPfffQQQfffPW',
    'WfffffffffffW',
    'WkkkkkfkkkkkW',
    'WfffffffffffW',
    'WffmmmmmmmffW',
    'WffmmmmmmmffW',
    'WfffffffffffW',
    'WWWWWWDWWWWWW',
  ],
  keeper: { x: 6, y: 4 },
  folk: [
    { x: 2, y: 7, facing: 'right' },
    { x: 10, y: 5, facing: 'left' },
  ],
  coach: { x: 10, y: 7, facing: 'left' },
  notice: { x: 1, y: 5 },
};

/** The classic store (track WD-CORE): kept as it was, the default. */
const STORE_CLASSIC: InteriorPlan = {
  ground: [
    'WWWWWWWWWWWWW',
    'WWWWWWWWWWWWW',
    'WSSSfffffSSSW',
    'WfffffffffffW',
    'WkkkkkfkkkkkW',
    'WfffffffffffW',
    'WSfffmmmfffSW',
    'WSfffmmmfffSW',
    'WfffffffffffW',
    'WWWWWWDWWWWWW',
  ],
  keeper: { x: 6, y: 4 },
  folk: [{ x: 9, y: 7, facing: 'up' }],
  notice: { x: 1, y: 5 },
};

/**
 * Ready mending-house plans. `long-hall`: a narrow, deep hall with benches down both sides, like
 * a chapel; `wide-hall`: a broad room with the door to one side and the counter across the back;
 * `garden`: planters and a spring in the middle of the floor; `hearth`: a low room round a fire.
 */
export const CARE_PLANS = {
  classic: CARE_CLASSIC,
  'long-hall': {
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WlffQQQfflW',
      'WfffffffffW',
      'WkkkkfkkkkW',
      'WfffffffffW',
      'WBBfffffBBW',
      'WfffffffffW',
      'WBBfrrrfBBW',
      'WfffrrrfffW',
      'WBBfrrrfBBW',
      'WfffmmmfffW',
      'WWWWWDWWWWW',
    ],
    keeper: { x: 5, y: 4 },
    folk: [
      { x: 1, y: 7, facing: 'right' },
      { x: 8, y: 9, facing: 'left' },
    ],
    coach: { x: 8, y: 5, facing: 'left' },
    notice: { x: 1, y: 5 },
  },
  'wide-hall': {
    ground: [
      'WWWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWWW',
      'WLffdddQQQdddffLW',
      'WfffffffffffffffW',
      'WkkkkkkkfkkkkkkkW',
      'WfffffffffffffffW',
      'WffBBfffffffftffW',
      'WfffffffffffffffW',
      'WfmmmfffffffffffW',
      'WWWDWWWWWWWWWWWWW',
    ],
    keeper: { x: 8, y: 4 },
    folk: [
      { x: 13, y: 7, facing: 'left' },
      { x: 6, y: 6, facing: 'down' },
    ],
    coach: { x: 14, y: 5, facing: 'left' },
    notice: { x: 1, y: 5 },
  },
  garden: {
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WllfffQQQfffllW',
      'WfffffffffffffW',
      'WlkkkkkfkkkkklW',
      'WfffffffffffffW',
      'WlffffQQQfffflW',
      'WfffffQQQfffffW',
      'WlffffffffffflW',
      'WffffmmmmmffffW',
      'WWWWWWWDWWWWWWW',
    ],
    keeper: { x: 7, y: 4 },
    folk: [
      { x: 3, y: 7, facing: 'right' },
      { x: 11, y: 5, facing: 'left' },
    ],
    coach: { x: 11, y: 8, facing: 'left' },
    notice: { x: 1, y: 5 },
  },
  hearth: {
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WhhffQQQfftlW',
      'WfffffffffffW',
      'WlkkkkfkkkklW',
      'WfffffffffffW',
      'WtffrrrrrfftW',
      'WffffrrrffffW',
      'WWWWWWDWWWWWW',
    ],
    keeper: { x: 6, y: 4 },
    folk: [
      { x: 1, y: 5, facing: 'right' },
      { x: 10, y: 7, facing: 'left' },
    ],
    coach: { x: 11, y: 5, facing: 'left' },
    notice: { x: 1, y: 7 },
  },
} as const satisfies Record<string, InteriorPlan>;

/**
 * Ready store plans. `aisles`: shelves in rows down the floor; `market`: crates and barrels round
 * a rug, like a covered market; `corner`: a small shop with the door to one side.
 */
export const STORE_PLANS = {
  classic: STORE_CLASSIC,
  aisles: {
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WSSSSffffSSSSSW',
      'WfffffffffffffW',
      'WkkkkkkfkkkkkkW',
      'WfffffffffffffW',
      'WfSSfSSfSSfSSfW',
      'WfffffffffffffW',
      'WfSSfSSfSSfSSfW',
      'WffffffmffffffW',
      'WWWWWWWDWWWWWWW',
    ],
    keeper: { x: 7, y: 4 },
    folk: [{ x: 4, y: 7, facing: 'up' }],
    notice: { x: 1, y: 5 },
  },
  market: {
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WccfffLfffffccW',
      'WfffffffffffffW',
      'WccckkkfkkkcccW',
      'WfffffffffffffW',
      'WcfffrrrrrfffcW',
      'WcfffrrrrrfffcW',
      'WfffffffffffffW',
      'WWWWWWWDWWWWWWW',
    ],
    keeper: { x: 7, y: 4 },
    folk: [{ x: 11, y: 7, facing: 'left' }],
    notice: { x: 1, y: 5 },
  },
  corner: {
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WSSSSffSSSW',
      'WfffffffffW',
      'WkkkkfkkkkW',
      'WfffffffffW',
      'WfffffffSSW',
      'WmmffffffSW',
      'WWDWWWWWWWW',
    ],
    keeper: { x: 5, y: 4 },
    folk: [{ x: 6, y: 6, facing: 'left' }],
    notice: { x: 1, y: 5 },
  },
} as const satisfies Record<string, InteriorPlan>;

export type CarePlanName = keyof typeof CARE_PLANS;
export type StorePlanName = keyof typeof STORE_PLANS;

// ---- Style ----------------------------------------------------------------------------------

/** A prop in the room: an NPC object whose id's last word names a prop (crate, board, statue…). */
export interface InteriorProp {
  id: string;
  x: number;
  y: number;
}

/** How a town dresses its mending house or store. Every field is optional. */
export interface InteriorStyle<P extends string = string> {
  /** A ready plan by name, or the town's own plan. Default: `classic`. */
  plan?: P | InteriorPlan;
  /** Tile keys for the floor, the walls and the mat (e.g. `interior-planks`, `rug`). */
  floor?: string;
  wall?: string;
  mat?: string;
  /** Props: NPC objects drawn as things (`src/game/world/render/actors/props.ts` words). */
  props?: readonly InteriorProp[];
  /** Signs beyond the notice. */
  signs?: readonly { id: string; x: number; y: number; text: string }[];
  /** The notice's text (default: the service's own line). */
  notice?: string;
}

// ---- Rules ----------------------------------------------------------------------------------

const NEAR = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/**
 * Checks a plan against the counter rules and returns where the door is. Throws, naming the
 * rule, when: the rows differ in width; the door is not one `D` in the front wall; the keeper
 * does not stand in the gap of a straight counter, at least two tiles each side, that runs to a
 * wall or a solid fitting at both ends, with open floor in front; the player could get behind it; someone or something stands on the door step, on the keeper's front tile, on a solid
 * tile or on another's tile; or, with everyone in place, the front of the counter or any person
 * cannot be reached from the door.
 */
export function checkInteriorPlan(
  plan: InteriorPlan,
  legend: Legend,
  where: string,
  extra: readonly { x: number; y: number }[] = [],
): { door: { x: number; y: number } } {
  const rows = plan.ground.map((r) => [...r]);
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  const fail = (msg: string): never => {
    throw new Error(`${where}: ${msg}`);
  };
  if (h < 5 || w < 5) fail('the room is smaller than 5 × 5');
  rows.forEach((r, y) => {
    if (r.length !== w) fail(`row ${y} is ${r.length} wide, not ${w}`);
    for (const ch of r) if (!(ch in legend)) fail(`row ${y} uses "${ch}", which the legend lacks`);
  });
  const at = (x: number, y: number) => rows[y]?.[x];
  const solid = (x: number, y: number) => {
    const e = legend[at(x, y) ?? ''];
    return !e || (e.flags ?? []).includes('SOLID');
  };
  const doors: { x: number; y: number }[] = [];
  rows.forEach((r, y) => {
    r.forEach((ch, x) => {
      if (ch === INTERIOR_CHARS.door) doors.push({ x, y });
    });
  });
  const door = doors[0];
  if (doors.length !== 1 || !door || door.y !== h - 1) fail('needs exactly one door "D", in the last row');
  const d = door as { x: number; y: number };
  const step = { x: d.x, y: d.y - 1 };
  if (solid(step.x, step.y)) fail('the tile inside the door is not open floor');

  const k = plan.keeper;
  const front = { x: k.x, y: k.y + 1 };
  if (solid(k.x, k.y)) fail('the keeper stands on a solid tile; the keeper stands in the counter gap');
  if (at(k.x - 1, k.y) !== INTERIOR_CHARS.counter || at(k.x + 1, k.y) !== INTERIOR_CHARS.counter)
    fail('the keeper must stand in a gap of the counter ("k" on both sides)');
  let left = k.x - 1;
  while (at(left, k.y) === INTERIOR_CHARS.counter) left--;
  let right = k.x + 1;
  while (at(right, k.y) === INTERIOR_CHARS.counter) right++;
  if (k.x - left - 1 < 2 || right - k.x - 1 < 2) fail('the counter is shorter than two tiles on a side');
  if (!solid(left, k.y) || !solid(right, k.y))
    fail('the counter must run to a wall or a solid fitting at both ends (no way round it)');
  if (solid(front.x, front.y)) fail('the tile in front of the counter gap is not open floor');

  const people = [...plan.folk, ...(plan.coach ? [plan.coach] : []), plan.notice, ...extra];
  const taken = new Set<string>([`${k.x},${k.y}`]);
  for (const p of people) {
    const key = `${p.x},${p.y}`;
    if (solid(p.x, p.y)) fail(`(${p.x}, ${p.y}) is not open floor`);
    if (taken.has(key)) fail(`two things stand on (${p.x}, ${p.y})`);
    if (key === `${step.x},${step.y}`) fail(`(${p.x}, ${p.y}) blocks the door`);
    if (key === `${front.x},${front.y}`) fail(`(${p.x}, ${p.y}) stands in front of the counter`);
    taken.add(key);
  }
  // Behind the counter is the keeper's side: the player walks only in front of it.
  const reach = new Set<string>([`${step.x},${step.y}`]);
  const queue = [step];
  while (queue.length) {
    const c = queue.shift() as { x: number; y: number };
    for (const [dx, dy] of NEAR) {
      const n = { x: c.x + dx, y: c.y + dy };
      const key = `${n.x},${n.y}`;
      if (reach.has(key) || taken.has(key) || solid(n.x, n.y) || n.y >= h - 1) continue;
      reach.add(key);
      queue.push(n);
    }
  }
  if (!reach.has(`${front.x},${front.y}`)) fail('the front of the counter cannot be reached from the door');
  for (const key of reach)
    if (Number(key.split(',')[1]) <= k.y) fail(`the player can walk behind the counter, at (${key})`);
  for (const p of people) {
    const ok = NEAR.some(([dx, dy]) => reach.has(`${p.x + dx},${p.y + dy}`));
    if (!ok) fail(`nobody can walk up to (${p.x}, ${p.y})`);
  }
  return { door: d };
}
