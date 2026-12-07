/**
 * Placeholder tile art: flat colours with a simple mark per kind of tile, drawn once per area
 * into a canvas texture. Real environment art replaces this module; the tilemap code that
 * uses it stays.
 */
import type Phaser from 'phaser';
import { type CompiledArea, MAX_ELEVATION, TILE_FLAGS } from '../../../engine/world/format';

export const TILE_PX = 32;
/** `Phaser.Textures.FilterMode.NEAREST`, without a runtime import of Phaser here. */
export const NEAREST_FILTER = 1;
const LEVELS = MAX_ELEVATION + 1;
export const TILESET_COLUMNS = 16;

/** The frame of tile-table entry `tile` drawn at elevation `z`. */
export const frameOf = (tile: number, z: number): number => tile * LEVELS + z;

function shade(color: number, f: number): string {
  const ch = (s: number) => Math.max(0, Math.min(255, Math.round(((color >> s) & 0xff) * f)));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

/** The flags of each tile-table entry's first use, to choose its mark. */
function firstFlags(area: CompiledArea): number[] {
  const out = new Array<number>(area.tiles.length).fill(-1);
  for (let i = 0; i < area.ground.length; i++) {
    const t = area.ground[i] ?? 0;
    if (out[t] === -1) out[t] = area.flags[i] ?? 0;
  }
  return out.map((f) => Math.max(0, f));
}

function mark(ctx: CanvasRenderingContext2D, x: number, y: number, flags: number, color: number): void {
  const s = TILE_PX;
  ctx.fillStyle = shade(color, 0.72);
  ctx.strokeStyle = shade(color, 0.72);
  ctx.lineWidth = 2;
  if (flags & TILE_FLAGS.BRIDGE) {
    for (let i = 4; i < s; i += 8) ctx.fillRect(x, y + i, s, 2);
  } else if (flags & TILE_FLAGS.WATER) {
    ctx.fillStyle = shade(color, 1.25);
    ctx.fillRect(x + 5, y + 9, 10, 2);
    ctx.fillRect(x + 17, y + 21, 10, 2);
  } else if (flags & TILE_FLAGS.STAIRS) {
    for (let i = 3; i < s; i += 7) ctx.fillRect(x + 3, y + i, s - 6, 3);
  } else if (flags & (TILE_FLAGS.LEDGE_S | TILE_FLAGS.LEDGE_N | TILE_FLAGS.LEDGE_E | TILE_FLAGS.LEDGE_W)) {
    ctx.fillStyle = shade(color, 0.5);
    ctx.fillRect(x, y + s - 8, s, 8);
  } else if (flags & TILE_FLAGS.ENCOUNTER) {
    for (const [dx, dy] of [
      [6, 10],
      [18, 6],
      [12, 22],
      [24, 20],
    ] as const) {
      ctx.fillRect(x + dx, y + dy, 2, 6);
      ctx.fillRect(x + dx + 3, y + dy + 1, 2, 5);
    }
  } else if (flags & TILE_FLAGS.SOLID) {
    ctx.fillStyle = shade(color, 0.8);
    ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
    ctx.fillStyle = shade(color, 1.2);
    ctx.fillRect(x + 4, y + 4, s - 12, 4);
  } else if (flags & TILE_FLAGS.DEEP_SAND) {
    ctx.fillRect(x + 7, y + 7, 2, 2);
    ctx.fillRect(x + 21, y + 13, 2, 2);
    ctx.fillRect(x + 11, y + 24, 2, 2);
  } else if (flags & TILE_FLAGS.NO_RUN) {
    ctx.fillRect(x, y + 15, s, 2);
  }
}

/** Creates (once) the tileset texture of an area and returns its key and frame count. */
export function ensureTileset(scene: Phaser.Scene, area: CompiledArea): { key: string; frames: number } {
  const key = `world-tiles:${area.meta.id}`;
  const frames = area.tiles.length * LEVELS;
  if (scene.textures.exists(key)) return { key, frames };
  const rows = Math.ceil(frames / TILESET_COLUMNS);
  const tex = scene.textures.createCanvas(key, TILESET_COLUMNS * TILE_PX, Math.max(1, rows) * TILE_PX);
  if (!tex) throw new Error(`cannot create texture ${key}`);
  const ctx = tex.getContext();
  const flags = firstFlags(area);
  area.tiles.forEach((tile, t) => {
    for (let z = 0; z < LEVELS; z++) {
      const f = frameOf(t, z);
      const x = (f % TILESET_COLUMNS) * TILE_PX;
      const y = Math.floor(f / TILESET_COLUMNS) * TILE_PX;
      ctx.fillStyle = shade(tile.color, 1 + 0.1 * z);
      ctx.fillRect(x, y, TILE_PX, TILE_PX);
      mark(ctx, x, y, flags[t] ?? 0, tile.color);
      if (z > 0) {
        // Raised ground gets a lit top edge so elevation reads in flat colours.
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(x, y, TILE_PX, 2);
      }
    }
  });
  tex.refresh();
  // Nearest-neighbour sampling: crisp tiles at whole-number zoom, and cheaper to fill.
  tex.setFilter(NEAREST_FILTER);
  return { key, frames };
}
