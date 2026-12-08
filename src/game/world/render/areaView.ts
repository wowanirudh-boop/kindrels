/**
 * One area on screen: the ground and the overhead (above every actor) as baked chunk layers
 * painted by the environment art (track E1), signposts, a few water glints, and placeholder
 * shapes for the other objects. Positioned by its origin in the current area's frame, so seam
 * neighbours draw edge to edge with the current area.
 */
import type Phaser from 'phaser';
import { type CompiledArea, TILE_FLAGS } from '../../../engine/world/format';
import { BakedLayer } from './bakedLayer';
import { EnvironmentArt } from './environmentArt';
import { ensureSignTexture, SIGN_KEY, WaterGlints } from './extras';
import { TILE_PX } from './tileset';

/** One painter per compiled area, shared by every view of it (sprites are painted once). */
const ART = new WeakMap<CompiledArea, EnvironmentArt>();

export function environmentArtOf(area: CompiledArea): EnvironmentArt {
  let art = ART.get(area);
  if (!art) {
    art = new EnvironmentArt(area);
    ART.set(area, art);
    EnvironmentArt.register(art);
  }
  if (__TEST_HOOKS__) registerArtHook(area, art);
  return art;
}

/** Test and review hook: paints a whole area (ground and overhead) to a PNG data URL. */
function registerArtHook(area: CompiledArea, art: EnvironmentArt): void {
  const w = window as unknown as {
    __kindrelsEnvArt?: {
      arts: Map<string, EnvironmentArt>;
      render: (id: string, scale?: number) => string | null;
    };
  };
  if (!w.__kindrelsEnvArt) {
    const arts = new Map<string, EnvironmentArt>();
    w.__kindrelsEnvArt = {
      arts,
      render: (id, scale = 1) => {
        const a = arts.get(id);
        if (!a) return null;
        const full = document.createElement('canvas');
        full.width = a.area.width * TILE_PX;
        full.height = a.area.height * TILE_PX;
        const ctx = full.getContext('2d');
        if (!ctx) return null;
        a.paintGroundChunk(ctx, 0, 0, a.area.width, a.area.height);
        a.paintOverheadChunk(ctx, 0, 0, a.area.width, a.area.height);
        if (scale === 1) return full.toDataURL('image/png');
        const out = document.createElement('canvas');
        out.width = Math.round(full.width * scale);
        out.height = Math.round(full.height * scale);
        const o = out.getContext('2d');
        if (!o) return null;
        o.imageSmoothingQuality = 'high';
        o.drawImage(full, 0, 0, out.width, out.height);
        return out.toDataURL('image/png');
      },
    };
  }
  w.__kindrelsEnvArt.arts.set(area.meta.id, art);
}

/** Depth of everything drawn above actors. */
export const OVERHEAD_DEPTH = 1_000_000;
/** Actor depth: foot y in pixels plus half a tile per elevation level (world-regions draft §3.1). */
export const actorDepth = (footY: number, z: number): number => 10 + footY + z * (TILE_PX / 2);

const OBJECT_COLORS = { item: 0xf0d040, dig: 0x5a4030 } as const;

export class AreaView {
  private readonly layers: BakedLayer[] = [];
  private readonly objects: (Phaser.GameObjects.Shape | Phaser.GameObjects.Image)[] = [];
  private readonly byId = new Map<string, Phaser.GameObjects.Shape | Phaser.GameObjects.Image>();
  private readonly glints: WaterGlints | null;
  /** Stops listening for seam neighbours' art (E1b). */
  private readonly unlistenSeams: () => void;
  private ox = 0;
  private oy = 0;

  constructor(
    scene: Phaser.Scene,
    readonly area: CompiledArea,
    /** Objects already taken when the view is built (a picked-up item stays hidden). */
    private readonly isHidden: (objectId: string) => boolean = () => false,
  ) {
    const art = environmentArtOf(area);
    const ground = {
      has: () => true,
      paint: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) =>
        art.paintGroundChunk(ctx, x, y, w, h),
    };
    this.layers.push(new BakedLayer(scene, area, ground, 0, 'ground'));
    if (area.overhead.some((v) => v > 0)) {
      const over = {
        has: (i: number) => art.hasOverhead(i),
        paint: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) =>
          art.paintOverheadChunk(ctx, x, y, w, h),
      };
      this.layers.push(new BakedLayer(scene, area, over, OVERHEAD_DEPTH, 'overhead'));
    }
    this.glints = area.flags.some((f) => (f & TILE_FLAGS.WATER) !== 0 && (f & TILE_FLAGS.DARK) === 0)
      ? new WaterGlints(scene, area)
      : null;
    ensureSignTexture(scene);
    // When a seam neighbour's art arrives, repaint the chunks along that edge with it as context.
    this.unlistenSeams = EnvironmentArt.onRegister((id) => {
      for (const sm of area.seams)
        if (sm.areaId === id) for (const l of this.layers) l.invalidateEdge(sm.edge);
    });

    for (const o of area.objects) {
      if (o.kind === 'npc') continue; // people and props are drawn by the actor stage (track C1)
      // A hidden item is never drawn: the player finds it by inspecting its tile (NPC-CORE).
      if (o.kind === 'item' && o.hidden) continue;
      const cx = o.x * TILE_PX + TILE_PX / 2;
      const cy = o.y * TILE_PX + TILE_PX / 2;
      const shape =
        o.kind === 'item'
          ? scene.add.circle(cx, cy, 6, OBJECT_COLORS.item)
          : o.kind === 'sign'
            ? scene.add.image(cx, cy, SIGN_KEY).setOrigin(0.5, 0.72)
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
    this.glints?.setOrigin(ox, oy);
    for (const s of this.objects) {
      const base = s.getData('base') as { x: number; y: number; z: number };
      s.setPosition(base.x + ox * TILE_PX, base.y + oy * TILE_PX);
      s.setDepth(actorDepth(base.y + oy * TILE_PX + TILE_PX / 2, base.z));
    }
  }

  /**
   * Asks again which objects are hidden (an item that appears with a side quest, NPC-CORE).
   * Only objects with a `when` can come back; the rest stay as they are.
   */
  refreshObjects(): void {
    for (const o of this.area.objects)
      if (o.kind === 'item' && o.when !== undefined) this.byId.get(o.id)?.setVisible(!this.isHidden(o.id));
  }

  /** Stops drawing one object (a picked-up item). */
  hideObject(objectId: string): void {
    this.byId.get(objectId)?.setVisible(false);
  }

  /** Bakes the chunks under the camera's view (world pixels). */
  updateVisible(view: { x: number; y: number; width: number; height: number }): void {
    for (const l of this.layers) l.update(view);
    this.glints?.update(view);
  }

  get origin(): { x: number; y: number } {
    return { x: this.ox, y: this.oy };
  }

  destroy(): void {
    for (const l of this.layers) l.destroy();
    for (const s of this.objects) s.destroy();
    this.glints?.destroy();
    this.unlistenSeams();
    this.layers.length = 0;
    this.objects.length = 0;
    this.byId.clear();
  }
}
