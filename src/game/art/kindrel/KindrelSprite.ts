/**
 * The battle sprite of a Kindrel (creature-design §4): the baked rig layers in a container, posed
 * every frame by `poseAt` (idle, clips, status looks). The container's origin is the form's ground
 * point; place it at the slot's ground anchor. The form is pinned in the atlas while the sprite lives.
 */
import Phaser from 'phaser';
import type { ClipId, FormArt, StatusLook } from '../../../contracts/art';
import type { FormId, TypeId } from '../../../contracts/ids';
import { REFERENCE_SCREEN_H } from '../../../engine/art-render';
import type { BakedArt, FormArtBakery } from '../bake/bakery';
import { bakeryFor } from '../bake/phaser';
import type { RigLayout } from '../bake/rig';
import { ensureRasterTexture, type RasterSpriteInfo, rasterSpriteOf } from '../rasterSprites';
import { displayHeightOf } from './display';
import { CAST_AT, CLIP_MS, type ClipState, HIDING_CLIPS, poseAt } from './pose';

export interface KindrelSprite {
  play(clip: ClipId, o?: { type?: TypeId; target?: [number, number] }): Promise<void>;
  setIdle(on: boolean): void;
  setStatusLook(s: StatusLook): void;
  destroy(): void;
}

export interface KindrelSpriteOptions {
  /** 1: facing right, as drawn; -1: mirrored, facing left. */
  facing: 1 | -1;
  /** The slot box; the sprite's ground point goes at its bottom centre when placed with `placeInBox`. */
  box: { w: number; h: number };
  format: 'singles' | 'doubles';
  /** Screen height the layout is for (default: the 720 px reference). */
  refH?: number;
  /** The bakery (default: the scene's texture manager's). */
  bakery?: FormArtBakery;
  /** Force the SVG rig bakery (used by the T11 SVG-rig acceptance probe). */
  preferSvg?: boolean;
}

let nextSeed = 1;

export class PhaserKindrelSprite implements KindrelSprite {
  readonly container: Phaser.GameObjects.Container;
  /** Resolves when the rig is baked and shown. */
  readonly ready: Promise<void>;
  /** Target display height of the art (outline excluded), px. */
  readonly displayH: number;
  private readonly bakery: FormArtBakery;
  private art: FormArt | undefined;
  private baked: BakedArt | undefined;
  private raster: RasterSpriteInfo | null = null;
  private rasterRig: RigLayout | undefined;
  private images: Phaser.GameObjects.Image[] = [];
  private placeholder: Phaser.GameObjects.Ellipse | undefined;
  private idle = true;
  private status: StatusLook = 'none';
  private clip: (ClipState & { start: number; done: () => void; cast?: boolean }) | undefined;
  private hidden = false;
  private frozen: number | null = null;
  private destroyed = false;
  private readonly seed = nextSeed++;
  private readonly onUpdate = () => this.update();

  constructor(
    private readonly scene: Phaser.Scene,
    readonly formId: FormId,
    private readonly o: KindrelSpriteOptions,
  ) {
    this.bakery = o.bakery ?? bakeryFor(scene.textures);
    const entry = this.bakery.library.manifest.forms.get(formId);
    if (!entry) throw new Error(`no form-art manifest entry for ${formId}`);
    this.displayH = displayHeightOf(entry, o.format, o.refH ?? REFERENCE_SCREEN_H);
    this.container = scene.add.container(0, 0);
    // Placeholder while the art loads: an ellipse in the form's dominant colour.
    const pw = (this.displayH * entry.bbox[0]) / Math.max(1, entry.bbox[1]);
    this.placeholder = scene.add.ellipse(0, -this.displayH / 2, pw * 0.8, this.displayH * 0.9);
    this.placeholder.setFillStyle(Number.parseInt(entry.colour.slice(1), 16), 0.35);
    this.container.add(this.placeholder);
    this.bakery.pin(formId);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.onUpdate);
    const raster = o.preferSvg ? null : rasterSpriteOf(formId);
    if (raster) {
      this.ready = ensureRasterTexture(scene.textures, raster).then((ok) => {
        if (this.destroyed) return;
        if (ok) {
          this.raster = raster;
          this.buildRaster(raster);
          return;
        }
        return this.bakery.ensure([formId], 'rig').then(() => this.build());
      });
    } else {
      this.ready = this.bakery.ensure([formId], 'rig').then(() => this.build());
    }
  }

  /** Puts the ground point at the bottom centre of a box whose top-left is (x, y). */
  placeInBox(x: number, y: number): this {
    return this.setPosition(x + this.o.box.w / 2, y + this.o.box.h);
  }

  private buildRaster(r: RasterSpriteInfo): void {
    if (this.destroyed) return;
    this.placeholder?.destroy();
    this.placeholder = undefined;
    const cx = r.width / 2;
    const cy = r.height;
    this.rasterRig = {
      frameW: r.width,
      frameH: r.height,
      pxPerUnit: 1,
      artH: r.height,
      ground: [cx, cy],
      sockets: {
        ground: [cx, cy],
        center: [cx, cy / 2],
        head: [cx, cy * 0.25],
        mouth: [cx * 1.35, cy * 0.3],
        cast: [cx * 1.4, cy * 0.45],
        status: [cx, cy * 0.1],
      },
      layers: [
        {
          id: 'body',
          bone: 'body',
          x: 0,
          y: 0,
          w: r.width,
          h: r.height,
          pivot: [cx, cy],
          sx: 0,
          sy: 0,
        },
      ],
      sheetW: r.width,
      sheetH: r.height,
    };
    const img = this.scene.add.image(0, 0, r.textureKey);
    img.setOrigin(0.5, 1);
    this.images = [img];
    this.container.add(img);
    this.update();
  }

  private build(): void {
    if (this.destroyed) return;
    this.art = this.bakery.library.art(this.formId);
    this.baked = this.bakery.get(this.formId, 'rig');
    const rig = this.baked?.rig;
    if (!this.baked || !rig) throw new Error(`rig for ${this.formId} was not baked`);
    this.placeholder?.destroy();
    this.placeholder = undefined;
    const inv = 1 / this.baked.scale;
    this.images = rig.layers.map((l, i) => {
      const img = this.scene.add.image(0, 0, this.baked?.pageKey as string, this.baked?.frames[i]);
      img.setOrigin((l.pivot[0] - l.x) / l.w, (l.pivot[1] - l.y) / l.h);
      img.setScale(inv);
      return img;
    });
    this.container.add(this.images);
    this.update();
  }

  private now(): number {
    return this.scene.time.now;
  }

  private update(): void {
    if (this.destroyed) return;
    const t = this.now();
    const c = this.clip;
    if (c && this.frozen !== null) c.elapsed = this.frozen;
    else if (c) {
      // A clip's clock starts at the first frame after play(), not at a stale frame time.
      if (Number.isNaN(c.start)) c.start = t;
      c.elapsed = t - c.start;
      if (!c.cast && c.clip === 'attackSpecial' && c.elapsed >= CLIP_MS.attackSpecial * CAST_AT) {
        c.cast = true;
        this.container.emit('cast', this);
      }
      if (c.elapsed >= CLIP_MS[c.clip]) {
        this.hidden = HIDING_CLIPS.has(c.clip);
        this.clip = undefined;
        c.done();
      }
    }
    const rig = this.rasterRig ?? this.baked?.rig;
    const k =
      this.raster && rig
        ? Math.min(
            this.displayH / rig.artH,
            this.o.box.w / Math.max(1, this.raster.width),
            this.o.box.h / Math.max(1, rig.artH),
          )
        : rig
          ? this.displayH / rig.artH
          : 1;
    this.container.setVisible(!this.hidden || this.clip !== undefined);
    if (!rig || (!this.art && !this.raster)) {
      this.container.setScale(this.o.facing, 1);
      return;
    }
    const pose = poseAt({
      layout: rig,
      motion: this.art?.motion ?? { idle: 'breathe', tempo: 0.45, amp: 0.025, attack: 'lunge' },
      t,
      idle: this.idle,
      status: this.status,
      seed: this.seed,
      ...(this.clip ? { clip: this.clip } : {}),
    });
    const r = pose.root;
    const [gx, gy] = rig.ground;
    this.container.setScale(this.o.facing * k * r.sx, k * r.sy);
    this.container.setRotation(this.o.facing * r.rot);
    this.container.setAlpha(r.alpha);
    // dx, dy are in frame px: scale them to the screen.
    this.container.setPosition(this.anchor[0] + r.dx * k * this.o.facing, this.anchor[1] + r.dy * k);
    const inv = this.raster ? 1 : 1 / (this.baked?.scale ?? 1);
    pose.layers.forEach((lp, i) => {
      const img = this.images[i];
      if (!img) return;
      img.setPosition(this.raster ? 0 : lp.x - gx, this.raster ? 0 : lp.y - gy);
      img.setRotation(lp.rot);
      img.setScale(inv * lp.sx, inv * lp.sy);
      if (r.flash) {
        img.setTintMode(Phaser.TintModes.FILL);
        img.setTint(0xffffff);
      } else {
        img.setTintMode(Phaser.TintModes.MULTIPLY);
        img.setTint(r.tint);
      }
    });
  }

  private anchor: [number, number] = [0, 0];

  /** Moves the ground point (use instead of moving the container directly). */
  setPosition(x: number, y: number): this {
    this.anchor = [x, y];
    this.container.setPosition(x, y);
    return this;
  }

  play(clip: ClipId, o: { type?: TypeId; target?: [number, number] } = {}): Promise<void> {
    if (this.destroyed) return Promise.resolve();
    // A new clip replaces a running one; the old promise resolves at once.
    this.clip?.done();
    if (clip === 'enter') this.hidden = false;
    return new Promise<void>((done) => {
      const rig = this.rasterRig ?? this.baked?.rig;
      const k = rig ? this.displayH / rig.artH : 1;
      const target: [number, number] | undefined = o.target
        ? [(o.target[0] - this.anchor[0]) / (k * this.o.facing), (o.target[1] - this.anchor[1]) / k]
        : undefined;
      this.clip = {
        clip,
        elapsed: 0,
        start: Number.NaN,
        attack: this.art?.motion.attack ?? 'lunge',
        done,
        ...(target ? { target } : {}),
      };
    });
  }

  /** Review and test hook: holds the running clip at `elapsed` ms (null resumes). */
  freezeAt(elapsed: number | null): void {
    this.frozen = elapsed;
  }

  setIdle(on: boolean): void {
    this.idle = on;
  }

  setStatusLook(s: StatusLook): void {
    this.status = s;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.clip?.done();
    this.clip = undefined;
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.onUpdate);
    this.container.destroy();
    this.bakery.unpin(this.formId);
  }
}

/** creature-design §4. */
export function createKindrelSprite(
  scene: Phaser.Scene,
  id: FormId,
  o: KindrelSpriteOptions,
): PhaserKindrelSprite {
  return new PhaserKindrelSprite(scene, id, o);
}
