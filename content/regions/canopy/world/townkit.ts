/**
 * The Canopy town kit (track TOWNLIFE-canopy): small helpers so each town and room can be
 * hand-authored in plain ASCII and still read as its own place.
 *
 * - `townLegend` gives a town its own house look and roof colour (the renderer tints roofs and
 *   walls by the legend colour, and `stilt-house`, `adobe-house`, `brick-building` and
 *   `church-ruin` change the building style), on top of the region legend.
 * - `withRoofs` lays a roof over every house tile that has another house tile below it, so a
 *   footprint of any size shows its roof and its front face.
 * - `room` builds an interior from an ASCII plan: one door (`D`) back to the town, people and
 *   signs marked by characters the room legend does not use.
 *
 * Every tile key here has art in the shared material table (`content/art/environment`).
 */
import type { AreaObjectSource, AreaSource, Legend, LegendEntry } from '../../../../src/contracts/area';
import { SERVICE_ENTRANCE } from '../../../_lib/services';
import { CANOPY_LEGEND } from './legend';

type Direction = 'up' | 'down' | 'left' | 'right';

/** House characters in town maps: `H` the town's main house style, `h` its second style. */
export const HOUSE_CHARS = ['H', 'h'] as const;

export interface TownLook {
  /** The main house tile (`house`, `stilt-house`, `adobe-house`, `brick-building`, `church-ruin`). */
  house: string;
  houseColor: number;
  /** A second house style for `h` (default: the main one). */
  house2?: string;
  house2Color?: number;
  roofColor: number;
}

/** The region legend with this town's houses and roofs. */
export function townLegend(look: TownLook, extra: Record<string, LegendEntry> = {}): Legend {
  return {
    ...CANOPY_LEGEND,
    H: { tile: look.house, flags: ['SOLID'], color: look.houseColor },
    h: {
      tile: look.house2 ?? look.house,
      flags: ['SOLID'],
      color: look.house2Color ?? look.houseColor,
    },
    r: { tile: 'roof', color: look.roofColor },
    ...extra,
  };
}

/**
 * An overhead layer with a roof over each house tile that has a house tile below it, merged
 * with `base` (a canopy layer, say), which wins where it has something.
 */
export function withRoofs(ground: readonly string[], base?: readonly string[]): string[] {
  const isHouse = (x: number, y: number) =>
    (HOUSE_CHARS as readonly string[]).includes([...(ground[y] ?? '')][x] ?? '');
  return ground.map((row, y) =>
    [...row]
      .map((_, x) => {
        const b = [...(base?.[y] ?? '')][x];
        if (b && b !== ' ' && b !== '.') return b;
        return isHouse(x, y) && isHouse(x, y + 1) ? 'r' : ' ';
      })
      .join(''),
  );
}

/** Finds every tile of `ch` in a plan. */
export function tilesOf(plan: readonly string[], ch: string): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  plan.forEach((row, y) => {
    [...row].forEach((c, x) => {
      if (c === ch) out.push({ x, y });
    });
  });
  return out;
}

// ---- Rooms ---------------------------------------------------------------------------------

/** One legend for Canopy rooms (the shared service rooms' keys, plus Canopy décor). */
export function roomLegend(o: { wall: number; floor: number; mat: number }): Legend {
  return {
    W: { tile: 'inner-wall', flags: ['SOLID'], color: o.wall },
    f: { tile: 'floor', color: o.floor },
    m: { tile: 'mat', color: o.mat },
    o: { tile: 'hall-moss', color: 0x7aa060 },
    p: { tile: 'plank-floor', color: 0xa07850 },
    u: { tile: 'stone-floor', color: 0xb0a890 },
    s: { tile: 'sand-floor', color: 0xe0cc98 },
    // The store counter and the healer's desk.
    k: { tile: 'counter', flags: ['SOLID'], color: 0x8a6a48 },
    j: { tile: 'desk', flags: ['SOLID'], color: 0x8a6a48 },
    // Shelves and tables.
    S: { tile: 'desk', flags: ['SOLID'], color: 0x9a7a50 },
    Q: { tile: 'fountain', flags: ['SOLID'], color: 0x7ac0d8 },
    P: { tile: 'flowerbed', flags: ['SOLID'], color: 0x6aa050 },
    G: { tile: 'crop-rows', flags: ['SOLID'], color: 0x7a9a40 },
    B: { tile: 'hall-hive', flags: ['SOLID'], color: 0xc89a40 },
    R: { tile: 'root-pillar', flags: ['SOLID'], color: 0x4a3a28 },
    X: { tile: 'hall-ruin-pillar', flags: ['SOLID'], color: 0x8a8a70 },
    L: { tile: 'hall-lamp', flags: ['SOLID'], color: 0xe0b060 },
    Z: { tile: 'brazier', flags: ['SOLID'], color: 0xd2701a },
    w: { tile: 'hall-pool', flags: ['SOLID'], color: 0x3f86c0 },
    F: { tile: 'fence', flags: ['SOLID'], color: 0x8a6a48 },
    b: { tile: 'stone-block', flags: ['SOLID'], color: 0x8a7a60 },
    K: { tile: 'fossil-bone', flags: ['SOLID'], color: 0xd8d0b8 },
    A: { tile: 'astra-crystal', flags: ['SOLID'], color: 0x9a7ad8 },
    V: { tile: 'steam-vent', flags: ['SOLID'], color: 0x7a6a66 },
    Y: { tile: 'prayer-flags', flags: ['SOLID'], color: 0xd0524a },
    N: { tile: 'hall-curtain', flags: ['SOLID'], color: 0x4a6a8a },
    D: { tile: 'service-door', color: 0x5a3a28 },
  };
}

export interface RoomSpec {
  id: string;
  name: string;
  /** Where the door leads back to: the town and the door's warp id there. */
  back: { areaId: string; warpId: string };
  /** The plan: one `D` in the bottom wall; marker characters for people and signs. */
  plan: readonly string[];
  /** Marker → person. The marker's tile becomes `under` (default floor). */
  people?: Readonly<Record<string, { id: string; facing: Direction; wander?: number }>>;
  /** Marker → sign. */
  signs?: Readonly<Record<string, { id: string; text: string }>>;
  /** The floor character a marker's tile becomes (default `f`). */
  under?: string;
  colors: { wall: number; floor: number; mat: number };
}

/** An interior area from a plan. The player arrives on the tile inside the door. */
export function room(s: RoomSpec): AreaSource {
  const legend = roomLegend(s.colors);
  const markers = new Set([...Object.keys(s.people ?? {}), ...Object.keys(s.signs ?? {})]);
  const under = s.under ?? 'f';
  for (const m of markers) if (m in legend) throw new Error(`${s.id}: marker "${m}" is a legend character`);
  const ground = s.plan.map((row) => [...row].map((c) => (markers.has(c) ? under : c)).join(''));
  const doors = tilesOf(s.plan, 'D');
  const door = doors[0];
  if (!door || doors.length !== 1) throw new Error(`${s.id}: the plan needs exactly one door`);
  const objects: AreaObjectSource[] = [];
  for (const [m, p] of Object.entries(s.people ?? {})) {
    const at = tilesOf(s.plan, m);
    if (at.length !== 1 || !at[0]) throw new Error(`${s.id}: person marker "${m}" must appear once`);
    objects.push({
      kind: 'npc',
      id: p.id,
      x: at[0].x,
      y: at[0].y,
      facing: p.facing,
      ...(p.wander ? { wander: { radius: p.wander } } : {}),
    });
  }
  for (const [m, g] of Object.entries(s.signs ?? {})) {
    const at = tilesOf(s.plan, m);
    if (at.length !== 1 || !at[0]) throw new Error(`${s.id}: sign marker "${m}" must appear once`);
    objects.push({ kind: 'sign', id: g.id, x: at[0].x, y: at[0].y, text: g.text });
  }
  return {
    id: s.id,
    regionId: 'canopy',
    kind: 'interior',
    name: s.name,
    legend,
    ground,
    warps: [{ id: SERVICE_ENTRANCE, x: door.x, y: door.y, to: s.back, exit: 'up' }],
    objects,
    spawn: { x: door.x, y: door.y - 1, facing: 'up' },
  };
}
