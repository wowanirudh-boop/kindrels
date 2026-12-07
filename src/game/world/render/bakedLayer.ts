/**
 * A static tile layer (the ground, the overhead) baked into chunk textures of 16 × 16 tiles,
 * created around the camera as it moves and dropped behind it. One textured quad per chunk
 * fills the screen far more cheaply than one quad per tile, which matters on software and
 * low-end GPUs; these layers never change while an area is shown, so baking loses nothing.
 * Memory stays bounded: only chunks near the view exist, and empty chunks have no texture.
 */
import type Phaser from 'phaser';
import type { CompiledArea } from '../../../engine/world/format';
import { NEAREST_FILTER, TILE_PX } from './tileset';

/** Chunk side in tiles. */
export const CHUNK_TILES = 16;
/** Chunks kept beyond the visible ones on each side. */
const KEEP_MARGIN = 1;
/** Margin chunks baked per update; visible chunks are always baked at once. */
const MARGIN_BAKES_PER_UPDATE = 1;

interface Chunk {
  key: string;
  /** Null for a chunk with no tiles in it. */
  image: Phaser.GameObjects.Image | null;
  cx: number;
  cy: number;
  /** Offset of the cropped image inside its chunk, in pixels. */
  dx: number;
  dy: number;
}

/** What a layer draws: which tiles hold art, and how to paint a block of tiles. */
export interface LayerPainter {
  /** True when tile index i has art on this layer. */
  has(i: number): boolean;
  /** Paints tiles [tx0, tx0 + w) × [ty0, ty0 + h) with tile (tx0, ty0) at (0, 0). */
  paint(ctx: CanvasRenderingContext2D, tx0: number, ty0: number, w: number, h: number): void;
}

export class BakedLayer {
  private readonly chunks = new Map<string, Chunk>();
  private ox = 0;
  private oy = 0;
  private lastRange = '';
  private complete = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly area: CompiledArea,
    private readonly painter: LayerPainter,
    private readonly depth: number,
    private readonly name: string,
  ) {}

  get count(): number {
    return this.chunks.size;
  }

  /** Moves the area's top-left corner to tile (ox, oy) of the current frame. */
  setOrigin(ox: number, oy: number): void {
    this.ox = ox;
    this.oy = oy;
    for (const c of this.chunks.values())
      c.image?.setPosition(this.chunkX(c.cx) + c.dx, this.chunkY(c.cy) + c.dy);
    this.lastRange = '';
  }

  /**
   * Ensures the chunks under `view` (world pixels) exist, bakes at most one chunk of the
   * margin around it per call (so running never bakes a whole row in one frame), and drops
   * chunks beyond the margin.
   */
  update(view: { x: number; y: number; width: number; height: number }): void {
    const size = CHUNK_TILES * TILE_PX;
    const maxCx = Math.ceil(this.area.width / CHUNK_TILES) - 1;
    const maxCy = Math.ceil(this.area.height / CHUNK_TILES) - 1;
    const left = view.x - this.ox * TILE_PX;
    const top = view.y - this.oy * TILE_PX;
    const vx0 = Math.max(0, Math.floor(left / size));
    const vy0 = Math.max(0, Math.floor(top / size));
    const vx1 = Math.min(maxCx, Math.floor((left + view.width) / size));
    const vy1 = Math.min(maxCy, Math.floor((top + view.height) / size));
    const x0 = Math.max(0, vx0 - KEEP_MARGIN);
    const y0 = Math.max(0, vy0 - KEEP_MARGIN);
    const x1 = Math.min(maxCx, vx1 + KEEP_MARGIN);
    const y1 = Math.min(maxCy, vy1 + KEEP_MARGIN);
    const range = `${x0},${y0},${x1},${y1}`;
    if (range === this.lastRange && this.complete) return;
    this.lastRange = range;
    for (const [id, c] of this.chunks)
      if (c.cx < x0 || c.cx > x1 || c.cy < y0 || c.cy > y1) {
        this.drop(c);
        this.chunks.delete(id);
      }
    let budget = MARGIN_BAKES_PER_UPDATE;
    let missing = 0;
    for (let cy = y0; cy <= y1; cy++)
      for (let cx = x0; cx <= x1; cx++) {
        const id = `${cx},${cy}`;
        if (this.chunks.has(id)) continue;
        const visible = cx >= vx0 && cx <= vx1 && cy >= vy0 && cy <= vy1;
        if (visible || budget > 0) {
          if (!visible) budget--;
          this.chunks.set(id, this.bake(cx, cy));
        } else missing++;
      }
    this.complete = missing === 0;
  }

  /**
   * Drops the chunks along one edge of the area, so they bake again with what now lies across
   * that edge (a seam neighbour whose art arrived after they were baked).
   */
  invalidateEdge(edge: 'up' | 'down' | 'left' | 'right'): void {
    const maxCx = Math.ceil(this.area.width / CHUNK_TILES) - 1;
    const maxCy = Math.ceil(this.area.height / CHUNK_TILES) - 1;
    for (const [id, c] of this.chunks) {
      const hit =
        (edge === 'left' && c.cx === 0) ||
        (edge === 'right' && c.cx === maxCx) ||
        (edge === 'up' && c.cy === 0) ||
        (edge === 'down' && c.cy === maxCy);
      if (!hit) continue;
      this.drop(c);
      this.chunks.delete(id);
    }
    this.lastRange = '';
    this.complete = false;
  }

  destroy(): void {
    for (const c of this.chunks.values()) this.drop(c);
    this.chunks.clear();
  }

  private chunkX(cx: number): number {
    return (this.ox + cx * CHUNK_TILES) * TILE_PX;
  }

  private chunkY(cy: number): number {
    return (this.oy + cy * CHUNK_TILES) * TILE_PX;
  }

  private bake(cx: number, cy: number): Chunk {
    const a = this.area;
    const cw = Math.min(CHUNK_TILES, a.width - cx * CHUNK_TILES);
    const ch = Math.min(CHUNK_TILES, a.height - cy * CHUNK_TILES);
    const key = `world-${this.name}:${a.meta.id}:${cx}:${cy}`;
    // Crop to the tiles actually present: a sparse layer (roofs, canopy) then fills little.
    let bx0 = cw;
    let by0 = ch;
    let bx1 = -1;
    let by1 = -1;
    for (let y = 0; y < ch; y++)
      for (let x = 0; x < cw; x++)
        if (this.painter.has((cy * CHUNK_TILES + y) * a.width + cx * CHUNK_TILES + x)) {
          bx0 = Math.min(bx0, x);
          by0 = Math.min(by0, y);
          bx1 = Math.max(bx1, x);
          by1 = Math.max(by1, y);
        }
    if (bx1 < 0) return { key, image: null, cx, cy, dx: 0, dy: 0 };
    const tx0 = cx * CHUNK_TILES + bx0;
    const ty0 = cy * CHUNK_TILES + by0;
    const w = bx1 - bx0 + 1;
    const h = by1 - by0 + 1;
    if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
    const tex = this.scene.textures.createCanvas(key, w * TILE_PX, h * TILE_PX);
    if (!tex) throw new Error(`cannot create texture ${key}`);
    this.painter.paint(tex.getContext(), tx0, ty0, w, h);
    tex.refresh();
    tex.setFilter(NEAREST_FILTER);
    const image = this.scene.add
      .image(this.chunkX(cx) + bx0 * TILE_PX, this.chunkY(cy) + by0 * TILE_PX, key)
      .setOrigin(0, 0)
      .setDepth(this.depth);
    return { key, image, cx, cy, dx: bx0 * TILE_PX, dy: by0 * TILE_PX };
  }

  private drop(c: Chunk): void {
    c.image?.destroy();
    if (this.scene.textures.exists(c.key)) this.scene.textures.remove(c.key);
  }
}
