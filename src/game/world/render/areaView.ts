/**
 * One area on screen: the ground and the overhead (above every actor) as baked chunk layers,
 * and placeholder shapes for its objects. Positioned by its origin in the current area's
 * frame, so seam neighbours draw edge to edge with the current area.
 */
import type Phaser from 'phaser';
import type { CompiledArea } from '../../../engine/world/format';
import { isPerson } from './actors/resolve';
import { BakedLayer } from './bakedLayer';
import { ensureTileset, frameOf, TILE_PX } from './tileset';

/** Depth of everything drawn above actors. */
export const OVERHEAD_DEPTH = 1_000_000;
/** Actor depth: foot y in pixels plus half a tile per elevation level (world-regions draft §3.1). */
export const actorDepth = (footY: number, z: number): number => 10 + footY + z * (TILE_PX / 2);

const OBJECT_COLORS = { npc: 0x3050c0, sign: 0x8a5a2a, item: 0xf0d040, dig: 0x5a4030 } as const;

export class AreaView {
  private readonly layers: BakedLayer[] = [];
  private readonly objects: Phaser.GameObjects.Shape[] = [];
  private readonly byId = new Map<string, Phaser.GameObjects.Shape>();
  private ox = 0;
  private oy = 0;

  constructor(
    scene: Phaser.Scene,
    readonly area: CompiledArea,
    /** Objects already taken when the view is built (a picked-up item stays hidden). */
    isHidden: (objectId: string) => boolean = () => false,
  ) {
    const { key } = ensureTileset(scene, area);
    const ground = (i: number) => frameOf(area.ground[i] ?? 0, area.elevation[i] ?? 0);
    this.layers.push(new BakedLayer(scene, area, key, ground, 0, 'ground'));
    if (area.overhead.some((v) => v > 0)) {
      const over = (i: number) => {
        const v = area.overhead[i] ?? 0;
        return v > 0 ? frameOf(v - 1, 0) : -1;
      };
      this.layers.push(new BakedLayer(scene, area, key, over, OVERHEAD_DEPTH, 'overhead'));
    }

    for (const o of area.objects) {
      if (o.kind === 'npc' && isPerson(o.id)) continue; // drawn by the actor stage (track C1)
      const cx = o.x * TILE_PX + TILE_PX / 2;
      const cy = o.y * TILE_PX + TILE_PX / 2;
      const shape =
        o.kind === 'item'
          ? scene.add.circle(cx, cy, 6, OBJECT_COLORS.item)
          : o.kind === 'npc'
            ? scene.add.rectangle(cx, cy, 20, 26, OBJECT_COLORS.npc)
            : o.kind === 'sign'
              ? scene.add.rectangle(cx, cy, 20, 14, OBJECT_COLORS.sign)
              : scene.add.rectangle(cx, cy, 12, 12, OBJECT_COLORS.dig);
      const z = area.elevation[o.y * area.width + o.x] ?? 0;
      shape.setData('base', { x: cx, y: cy, z });
      this.objects.push(shape);
      this.byId.set(o.id, shape);
      if (isHidden(o.id)) shape.setVisible(false);
    }
    this.setOrigin(0, 0);
  }

  /** Places the area's top-left corner at tile (ox, oy) of the current frame. */
  setOrigin(ox: number, oy: number): void {
    this.ox = ox;
    this.oy = oy;
    for (const l of this.layers) l.setOrigin(ox, oy);
    for (const s of this.objects) {
      const base = s.getData('base') as { x: number; y: number; z: number };
      s.setPosition(base.x + ox * TILE_PX, base.y + oy * TILE_PX);
      s.setDepth(actorDepth(base.y + oy * TILE_PX + TILE_PX / 2, base.z));
    }
  }

  /** Stops drawing one object (a picked-up item). */
  hideObject(objectId: string): void {
    this.byId.get(objectId)?.setVisible(false);
  }

  /** Bakes the chunks under the camera's view (world pixels). */
  updateVisible(view: { x: number; y: number; width: number; height: number }): void {
    for (const l of this.layers) l.update(view);
  }

  get origin(): { x: number; y: number } {
    return { x: this.ox, y: this.oy };
  }

  destroy(): void {
    for (const l of this.layers) l.destroy();
    for (const s of this.objects) s.destroy();
    this.layers.length = 0;
    this.objects.length = 0;
    this.byId.clear();
  }
}
