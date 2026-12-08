/**
 * The Area authoring format (world-regions draft §3.1–3.2; track T6). One `*.area.ts` module per
 * Area exports an `AreaSource`: ASCII layers read through a legend, plus typed links, objects
 * and zones. `compileArea` in `src/engine/world/format` turns it into runtime data; the step
 * rule there gives each tile flag its meaning.
 *
 * Coordinates are tiles, x to the right and y down, (0, 0) at the top-left.
 */
import type { RegionId } from './ids';
import type { AreaKind, Climate, WeatherTable } from './world';

/** Collision flags: one 16-bit mask per tile. */
export const TILE_FLAGS = {
  /** Blocks movement at the tile's own elevation. */
  SOLID: 1 << 0,
  /** Needs the `water` capability. */
  WATER: 1 << 1,
  /** One-way ledges: crossed only moving in the named direction (north = up the screen). */
  LEDGE_N: 1 << 2,
  LEDGE_E: 1 << 3,
  LEDGE_S: 1 << 4,
  LEDGE_W: 1 << 5,
  /** Wild encounters may start here (rolled by the encounter system). */
  ENCOUNTER: 1 << 6,
  /** Slows movement without the `sand` capability. */
  DEEP_SAND: 1 << 7,
  /** Needs the `climb` capability. */
  CLIMB: 1 << 8,
  /** Needs the `light` capability. */
  DARK: 1 << 9,
  /** An excavation spot (needs `dig` to dig, not to walk). */
  DIG: 1 << 10,
  /** Running is not allowed (indoors, narrow planks). */
  NO_RUN: 1 << 11,
  /** A deck at the tile's elevation (≥ 1); solid for anything beneath it. */
  BRIDGE: 1 << 12,
  /** Stairs or a ramp: steps onto or off this tile may change elevation by one. */
  STAIRS: 1 << 13,
  /** Needs the `dive` capability (a dive zone). */
  DIVE: 1 << 14,
} as const;

export type TileFlagName = keyof typeof TILE_FLAGS;
export const TILE_FLAG_NAMES = Object.keys(TILE_FLAGS) as TileFlagName[];

export const LEDGE_MASK = TILE_FLAGS.LEDGE_N | TILE_FLAGS.LEDGE_E | TILE_FLAGS.LEDGE_S | TILE_FLAGS.LEDGE_W;

export const DIRECTIONS = ['up', 'down', 'left', 'right'] as const;
export type Direction = (typeof DIRECTIONS)[number];

/** One legend entry: what a character of the ground (or overhead) layer means. */
export interface LegendEntry {
  /** Visual key of the tile, e.g. 'grass', 'water-deep'; the asset manifest lists them. */
  tile: string;
  flags?: readonly TileFlagName[];
  /** Elevation 0–3 when the elevation layer leaves this tile at '.'. */
  elevation?: number;
  /** Placeholder colour (0xRRGGBB) until real environment art exists. */
  color?: number;
}

/** Character → entry. A region shares one legend; an area may extend it. */
export type Legend = Readonly<Record<string, LegendEntry>>;

/** A door, stair, hole or fixed-transport stop. Arriving puts the actor one tile past `exit`. */
export interface WarpSource {
  id: string;
  x: number;
  y: number;
  /** The destination warp, in this area or another. */
  to: { areaId: string; warpId: string };
  /** The side an actor arriving here steps out to; also its facing on arrival. */
  exit: Direction;
  /** Declares a deliberate one-way link (a drop, a slide); otherwise the target must link back. */
  oneWay?: boolean;
}

/** A seamless edge: walking off `edge` continues into `areaId`. */
export interface SeamSource {
  edge: Direction;
  areaId: string;
  /**
   * Where this area's coordinates sit along the edge in the neighbour's frame: for a left or
   * right seam, a tile at row y continues at row y + offset over there; for an up or down
   * seam, column x continues at column x + offset. The neighbour's seam carries −offset.
   */
  offset: number;
  /** The rows (left/right) or columns (up/down) of this edge the seam covers, [from, to). Default: all. */
  range?: readonly [number, number];
}

/** A region gate: a warp that leaves the region and may be closed (expedition lock). */
export interface GateSource {
  id: string;
  /** The trigger rectangle (tiles). */
  x: number;
  y: number;
  w?: number;
  h?: number;
  to: { areaId: string; warpId: string };
  /** The region (or the hub) on the far side. */
  leadsTo: RegionId | 'hub';
  /** Open only while this flag is set; without it the gate's openness is the travel system's call. */
  opensWhen?: string;
  /** Shown when the gate is closed. */
  closedText?: string;
}

export type AreaObjectSource =
  /**
   * An item on the ground or handed over by a fixed NPC; `itemId` may be a travel item. Picked
   * up once (`item-<area>-<id>-taken`). Track NPC-CORE adds: `qty` (default 1); `hidden`, an
   * item not drawn and found only by inspecting its tile (a sparkle); `when`, a flag expression
   * the item is there only while it holds (a side quest's find).
   */
  | {
      kind: 'item';
      id: string;
      x: number;
      y: number;
      itemId: string;
      via?: 'pickup' | 'npc';
      qty?: number;
      hidden?: boolean;
      when?: string;
    }
  | { kind: 'sign'; id: string; x: number; y: number; text: string }
  | {
      kind: 'npc';
      id: string;
      x: number;
      y: number;
      facing?: Direction;
      sprite?: string;
      /**
       * Idle walking (track NPC-CORE): the NPC strolls within `radius` tiles (each axis) of its
       * authored tile, never onto a warp, a gate or the tile in front of one. The player may
       * swap places with a wandering NPC that stands in the way.
       */
      wander?: { radius: number };
      /**
       * Present only while this flag expression holds (track TOWNLIFE-CORE): a roadblock guard
       * who steps aside once the story clears the way (`!flag`), or someone who arrives with a
       * quest (`flag`). Absent: always there. Not with `wander`.
       */
      when?: string;
    }
  | { kind: 'dig'; id: string; x: number; y: number };

/** A rectangle [x, y, w, h] in tiles. */
export type Rect = readonly [number, number, number, number];

export interface AreaSource {
  id: string;
  regionId: RegionId | 'hub';
  kind: AreaKind;
  name: string;
  /** Required for outdoor and underground kinds (town, route, underground, venue). */
  climate?: Climate;
  /** Climate zones; `weather` replaces the zone climate's default weather table. */
  climateZones?: readonly { rect: Rect; climate: Climate; weather?: WeatherTable }[];
  legend: Legend;
  /** The ground layer: one string per row, one legend character per tile. */
  ground: readonly string[];
  /** Per-tile elevation digits 0–3; '.' keeps the legend's elevation. Same size as ground. */
  elevation?: readonly string[];
  /** Drawn above actors (roofs, canopies); ' ' or '.' for none. Purely visual. */
  overhead?: readonly string[];
  warps?: readonly WarpSource[];
  seams?: readonly SeamSource[];
  gates?: readonly GateSource[];
  objects?: readonly AreaObjectSource[];
  /** Where habitats spawn; the encounter system reads them. */
  habitats?: readonly { habitatId: string; rect: Rect }[];
  /** The default spawn point (new games, debug entry). */
  spawn?: { x: number; y: number; facing?: Direction };
}
