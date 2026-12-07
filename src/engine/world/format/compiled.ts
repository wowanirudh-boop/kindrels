/**
 * Runtime area data: flat typed arrays indexed by `y * width + x`, plus the links and objects
 * of the source with branded ids. Produced by `compileArea`; read by the engine, the
 * validators and the game.
 */
import type { AreaId, FlagId, HabitatId, ItemId, RegionId } from '../../../contracts/ids';
import type { AreaMeta } from '../../../contracts/world';
import type { AreaObjectSource, Direction, Rect } from './source';

/** One entry of an area's tile table. */
export interface TileInfo {
  /** Visual key from the legend. */
  key: string;
  /** Placeholder colour (0xRRGGBB). */
  color: number;
}

export interface CompiledWarp {
  id: string;
  x: number;
  y: number;
  to: { areaId: AreaId; warpId: string };
  exit: Direction;
  oneWay: boolean;
}

export interface CompiledSeam {
  edge: Direction;
  areaId: AreaId;
  offset: number;
  /** Rows or columns covered, [from, to). */
  range: readonly [number, number];
}

export interface CompiledGate {
  id: string;
  rect: Rect;
  to: { areaId: AreaId; warpId: string };
  leadsTo: RegionId | 'hub';
  opensWhen?: FlagId;
  closedText?: string;
}

export type CompiledObject = AreaObjectSource & { itemId?: ItemId };

export interface CompiledHabitatZone {
  habitatId: HabitatId;
  rect: Rect;
}

export interface CompiledArea {
  meta: AreaMeta;
  width: number;
  height: number;
  /** The tile table; `ground` and `overhead` index into it. */
  tiles: readonly TileInfo[];
  ground: Uint16Array;
  /** 0 for none, otherwise a tile-table index + 1. */
  overhead: Uint16Array;
  flags: Uint16Array;
  elevation: Uint8Array;
  warps: readonly CompiledWarp[];
  seams: readonly CompiledSeam[];
  gates: readonly CompiledGate[];
  objects: readonly CompiledObject[];
  habitats: readonly CompiledHabitatZone[];
  spawn: { x: number; y: number; facing: Direction };
  /** The visual tile keys this area uses (the asset manifest). */
  manifest: readonly string[];
}

export function inBounds(a: Pick<CompiledArea, 'width' | 'height'>, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < a.width && y < a.height;
}

export function tileIndex(a: Pick<CompiledArea, 'width'>, x: number, y: number): number {
  return y * a.width + x;
}

/** The flag mask at a tile; 0 outside the area. */
export function flagsAt(a: CompiledArea, x: number, y: number): number {
  return inBounds(a, x, y) ? (a.flags[tileIndex(a, x, y)] ?? 0) : 0;
}

/** The elevation at a tile; 0 outside the area. */
export function elevationAt(a: CompiledArea, x: number, y: number): number {
  return inBounds(a, x, y) ? (a.elevation[tileIndex(a, x, y)] ?? 0) : 0;
}

export function inRect(r: Rect, x: number, y: number): boolean {
  return x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3];
}

export function warpAt(a: CompiledArea, x: number, y: number): CompiledWarp | undefined {
  return a.warps.find((w) => w.x === x && w.y === y);
}

export function gateAt(a: CompiledArea, x: number, y: number): CompiledGate | undefined {
  return a.gates.find((g) => inRect(g.rect, x, y));
}

/** The seam crossed by walking off `edge` at row or column `along`. */
export function seamOn(a: CompiledArea, edge: Direction, along: number): CompiledSeam | undefined {
  return a.seams.find((s) => s.edge === edge && along >= s.range[0] && along < s.range[1]);
}
