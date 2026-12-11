/**
 * The battle field on the canvas: a flat background with a pad under each stage box, and one
 * Kindrel sprite per active slot, sized and placed by ./staging. The plates, strips and command
 * panel are DOM (./hud), laid over the canvas from the same layout.
 *
 * Motion levels (ui-ux §3.7): `full` plays the art's clips and idles; `reduced` replaces clips
 * with fades of 150 ms or less and stops idling; `minimal` runs no tweens and no clips at all:
 * sprites appear and disappear at once.
 */
import Phaser from 'phaser';
import type { ClipId, StatusLook } from '../../contracts/art';
import type { BattleFormat, SideId } from '../../contracts/battle';
import type { FormId } from '../../contracts/ids';
import type { Settings, Viewport } from '../../contracts/ui';
import { gameArtManifest } from '../art/bake/library';
import type { ManifestEntry } from '../art/bake/manifest';
import { displayHeightOf } from '../art/kindrel/display';
import { createKindrelSprite, type PhaserKindrelSprite } from '../art/kindrel/KindrelSprite';
import { CLIP_MS, HIDING_CLIPS } from '../art/kindrel/pose';
import { REDUCED_MAX_MS } from '../ui/kit/tokens';
import { canvasImage, css, ellipsePath } from './canvasShapes';
import { STUB_ARTS, type StubArt } from './fixtures';
import type { BattleLayout, Rect, StageBox } from './layout';
import { facingOf, type Placement, type StageSide, stageSprite } from './staging';

export const BATTLE_SCENE_KEY = 'battle';

export type Motion = Settings['motion'];

export type BattleBackdropId =
  | 'plains'
  | 'coast'
  | 'forest'
  | 'mountain'
  | 'desert'
  | 'sky'
  | 'snow'
  | 'cave'
  | 'hall'
  | 'championship';

const BACKDROP_CACHE = new Map<BattleBackdropId, HTMLImageElement | 'failed'>();

function loadBackdrop(id: BattleBackdropId, onLoad: () => void): HTMLImageElement | null {
  const cached = BACKDROP_CACHE.get(id);
  if (cached === 'failed') return null;
  if (cached) return cached.complete && cached.naturalWidth > 0 ? cached : null;
  if (typeof Image === 'undefined') return null;
  const img = new Image();
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
  img.decoding = 'async';
  img.onload = () => onLoad();
  img.onerror = () => BACKDROP_CACHE.set(id, 'failed');
  BACKDROP_CACHE.set(id, img);
  img.src = `${base}art/backdrops/${id}.webp`;
  return null;
}

/** Background colours: flat fills in the paper-and-ink palette (M2 defaults). */
export const FIELD_COLOURS = {
  sky: 0xe6ece4,
  skyBand: 0xd9e3da,
  ground: 0xd8cbab,
  pad: 0xc4b48d,
  padEdge: 0x8a7e6e,
  ring: 0xf0b429,
  ringEdge: 0x1b1712,
} as const;

/** The manifest entry of a form, real or stub. */
export function artEntry(id: FormId | string): ManifestEntry | undefined {
  return STUB_ARTS[id]?.entry ?? gameArtManifest().forms.get(id as FormId);
}

interface SlotSprite {
  readonly formId: string;
  readonly side: StageSide;
  readonly placement: Placement;
  readonly outer: Phaser.GameObjects.Container;
  readonly ready: Promise<void>;
  play(clip: ClipId, target?: [number, number]): Promise<void>;
  setIdle(on: boolean): void;
  setStatusLook(s: StatusLook): void;
  /** The drawn bounds on the canvas, CSS px. */
  bounds(): Rect;
  destroy(): void;
}

const key = (side: SideId, slot: number) => `${side}:${slot}`;

export class BattleScene extends Phaser.Scene {
  /** The field (sky, ground, pads), painted with Canvas 2D so its edges stay smooth (PERFBAL). */
  private bg: Phaser.GameObjects.Image | null = null;
  /** The target rings in doubles, likewise. */
  private rings: Phaser.GameObjects.Image | null = null;
  private layout: BattleLayout | null = null;
  private viewport: Viewport | null = null;
  private readonly sprites = new Map<string, SlotSprite>();
  private motion: Motion = 'full';
  private backdropId: BattleBackdropId | null = 'plains';
  /** Tweens and clips started (tests check `minimal` starts none). */
  effects = 0;

  constructor() {
    super(BATTLE_SCENE_KEY);
  }

  create(): void {
    this.bg = null;
    this.rings = null;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.bg = null;
      this.rings = null;
      for (const s of this.sprites.values()) s.destroy();
      this.sprites.clear();
    });
  }

  setMotion(m: Motion): void {
    this.motion = m;
    for (const s of this.sprites.values()) s.setIdle(m === 'full');
  }

  /** Selects the painted cel-shaded battle backdrop for this encounter (or null for flat fallback). */
  setBackdrop(id: BattleBackdropId | null): void {
    if (this.backdropId === id) return;
    this.backdropId = id;
    if (this.layout && this.viewport) this.drawBackground();
  }

  /** dp (safe-area relative) → canvas CSS px. */
  toCss(r: Rect): Rect {
    const v = this.viewport as Viewport;
    return { x: v.safe.left + r.x * v.k, y: v.safe.top + r.y * v.k, w: r.w * v.k, h: r.h * v.k };
  }

  private point(x: number, y: number): [number, number] {
    const v = this.viewport as Viewport;
    return [v.safe.left + x * v.k, v.safe.top + y * v.k];
  }

  /** Lays the field out again (first time, or after a resize); sprites are re-placed. */
  setLayout(layout: BattleLayout, viewport: Viewport): void {
    this.layout = layout;
    this.viewport = viewport;
    this.drawBackground();
    const old = [...this.sprites.values()].map((s) => ({
      s,
      k: [...this.sprites.entries()].find(([, v]) => v === s)?.[0],
    }));
    for (const { s, k } of old) {
      if (!k) continue;
      const [side, slot] = k.split(':').map(Number) as [SideId, number];
      const visible = s.outer.visible;
      s.destroy();
      this.sprites.delete(k);
      if (visible) void this.show(side, slot, s.formId);
    }
  }

  private box(side: SideId, slot: number): StageBox | undefined {
    const l = this.layout;
    return l ? (side === 0 ? l.stages.player : l.stages.foe)[slot] : undefined;
  }

  private drawBackground(): void {
    const l = this.layout as BattleLayout;
    const v = this.viewport as Viewport;
    const W = v.cssW;
    const H = v.cssH;
    const [, horizon] = this.point(0, Math.min(...l.stages.foe.map((b) => b.ground.y)) - 10);
    const pads = [...l.stages.foe, ...l.stages.player].map((b) => {
      const [gx, gy] = this.point(b.ground.x, b.ground.y);
      const rw = Math.max(40, b.w * 0.78) * v.k;
      const rh = Math.max(10, b.w * 0.12) * v.k;
      return { gx, gy: gy - rh * 0.15, rw, rh };
    });
    const img = this.backdropId
      ? loadBackdrop(this.backdropId, () => {
          if (this.layout && this.viewport && this.scene.isActive()) this.drawBackground();
        })
      : null;
    this.bg?.destroy();
    this.bg = canvasImage(this, 'field', 0, 0, W, H, (ctx) => {
      if (img) {
        // Cover-fit the 16:9 painted arena backdrop cleanly across any aspect ratio.
        const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        // Subtle soft ground shadows under each combatant (no harsh flat brown ovals).
        for (const p of pads) {
          ellipsePath(ctx, p.gx, p.gy, p.rw * 0.85, p.rh * 0.85);
          ctx.fillStyle = 'rgba(20, 26, 34, 0.28)';
          ctx.fill();
        }
        return;
      }
      ctx.fillStyle = css(FIELD_COLOURS.sky);
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = css(FIELD_COLOURS.skyBand);
      ctx.fillRect(0, horizon - 24 * v.k, W, 24 * v.k);
      ctx.fillStyle = css(FIELD_COLOURS.ground);
      ctx.fillRect(0, horizon, W, H - horizon);
      for (const p of pads) {
        ellipsePath(ctx, p.gx, p.gy, p.rw, p.rh);
        ctx.fillStyle = css(FIELD_COLOURS.pad);
        ctx.fill();
        ctx.lineWidth = Math.max(1, 1.5 * v.k);
        ctx.strokeStyle = css(FIELD_COLOURS.padEdge);
        ctx.stroke();
      }
    }).setDepth(-10);
  }

  /** Places a Kindrel in a slot (replacing what was there); resolves when its art is shown. */
  show(side: SideId, slot: number, formId: string, format?: BattleFormat): Promise<void> {
    const k = key(side, slot);
    this.sprites.get(k)?.destroy();
    this.sprites.delete(k);
    const box = this.box(side, slot);
    const entry = artEntry(formId);
    if (!box || !entry || !this.layout) return Promise.resolve();
    const stageSide: StageSide = side === 0 ? 'player' : 'foe';
    const fmt = format ?? this.layout.format;
    const placement = stageSprite(entry, box, stageSide, fmt);
    const s = STUB_ARTS[formId]
      ? new StubSprite(this, formId, STUB_ARTS[formId] as StubArt, placement, stageSide, (p) => this.toCss(p))
      : new RigSprite(this, formId, entry, placement, stageSide, fmt, (x, y) => this.point(x, y), box);
    s.outer.setDepth(placement.ground.y);
    s.setIdle(this.motion === 'full');
    this.sprites.set(k, s);
    return s.ready;
  }

  hide(side: SideId, slot: number): void {
    const s = this.sprites.get(key(side, slot));
    if (s) s.outer.setVisible(false);
  }

  has(side: SideId, slot: number): boolean {
    return this.sprites.get(key(side, slot))?.outer.visible ?? false;
  }

  setStatusLook(side: SideId, slot: number, look: StatusLook): void {
    this.sprites.get(key(side, slot))?.setStatusLook(look);
  }

  /** The ground point of a slot in canvas px (a clip's target). */
  groundOf(side: SideId, slot: number): [number, number] | undefined {
    const b = this.box(side, slot);
    return b ? this.point(b.ground.x, b.ground.y) : undefined;
  }

  /** Plays a clip at the current motion level. */
  async clip(side: SideId, slot: number, clip: ClipId, target?: [number, number]): Promise<void> {
    const s = this.sprites.get(key(side, slot));
    if (!s) return;
    await s.ready;
    const hides = HIDING_CLIPS.has(clip);
    if (this.motion === 'minimal') {
      if (hides) s.outer.setVisible(false);
      if (clip === 'enter') s.outer.setVisible(true).setAlpha(1);
      return;
    }
    if (this.motion === 'reduced') {
      if (clip === 'enter') {
        s.outer.setVisible(true).setAlpha(0);
        await this.fade(s.outer, 1);
      } else if (hides) {
        await this.fade(s.outer, 0);
        s.outer.setVisible(false).setAlpha(1);
      } else if (clip === 'hit' || clip === 'hitCritical') {
        await this.fade(s.outer, 0.4);
        s.outer.setAlpha(1);
      }
      return;
    }
    this.effects++;
    if (clip === 'enter') s.outer.setVisible(true).setAlpha(1);
    await s.play(clip, target);
    if (hides) s.outer.setVisible(false);
  }

  private fade(o: Phaser.GameObjects.Container, alpha: number): Promise<void> {
    this.effects++;
    return new Promise((done) => {
      this.tweens.add({ targets: o, alpha, duration: REDUCED_MAX_MS, onComplete: () => done() });
    });
  }

  /** Shakes the field for a heavy hit (ux1); only at the `full` motion level. */
  shake(strong: boolean): void {
    if (this.motion !== 'full' || !this.cameras?.main) return;
    this.cameras.main.shake(strong ? 260 : 160, strong ? 0.012 : 0.006);
  }

  /** Rings under the valid targets' pads (targeting in doubles). */
  highlight(refs: readonly { side: SideId; slot: number }[]): void {
    this.rings?.destroy();
    this.rings = null;
    const v = this.viewport;
    if (!v) return;
    const rings: { gx: number; gy: number; rw: number; rh: number }[] = [];
    for (const r of refs) {
      const b = this.box(r.side, r.slot);
      if (!b) continue;
      const [gx, gy] = this.point(b.ground.x, b.ground.y);
      const rw = Math.max(48, b.w * 0.86) * v.k;
      const rh = Math.max(14, b.w * 0.16) * v.k;
      rings.push({ gx, gy: gy - rh * 0.15, rw, rh });
    }
    if (rings.length === 0) return;
    this.rings = canvasImage(this, 'rings', 0, 0, v.cssW, v.cssH, (ctx) => {
      for (const p of rings) {
        ellipsePath(ctx, p.gx, p.gy, p.rw, p.rh);
        ctx.lineWidth = 7 * v.k;
        ctx.strokeStyle = css(FIELD_COLOURS.ringEdge);
        ctx.stroke();
        ctx.lineWidth = 4 * v.k;
        ctx.strokeStyle = css(FIELD_COLOURS.ring);
        ctx.stroke();
      }
    }).setDepth(-5);
  }

  /** Every visible sprite's placement and drawn bounds, CSS px (tests and screenshots). */
  geometry(): {
    side: SideId;
    slot: number;
    formId: string;
    rect: Rect;
    drawn: Rect;
    heightDp: number;
    by: string;
  }[] {
    const out: ReturnType<BattleScene['geometry']> = [];
    for (const [k, s] of this.sprites) {
      if (!s.outer.visible) continue;
      const [side, slot] = k.split(':').map(Number) as [SideId, number];
      out.push({
        side,
        slot,
        formId: s.formId,
        rect: this.toCss(s.placement.rect),
        drawn: s.bounds(),
        heightDp: s.placement.heightDp,
        by: s.placement.by,
      });
    }
    return out;
  }

  /** Waits for every sprite's art. */
  async ready(): Promise<void> {
    await Promise.all([...this.sprites.values()].map((s) => s.ready));
  }

  setIdleAll(on: boolean): void {
    for (const s of this.sprites.values()) s.setIdle(on);
  }
}

/** A pilot form: T11's rigged sprite, sized to its placement. */
class RigSprite implements SlotSprite {
  readonly outer: Phaser.GameObjects.Container;
  readonly ready: Promise<void>;
  private readonly sprite: PhaserKindrelSprite;

  constructor(
    scene: Phaser.Scene,
    readonly formId: string,
    entry: ManifestEntry,
    readonly placement: Placement,
    readonly side: StageSide,
    format: BattleFormat,
    point: (x: number, y: number) => [number, number],
    box: StageBox,
  ) {
    const k = (scene as BattleScene).toCss({ x: 0, y: 0, w: 1, h: 1 }).w;
    // KindrelSprite sizes by class at a screen height; choose the height that gives our size.
    const base = displayHeightOf(entry, format, 720);
    const refH = (720 * placement.heightDp * k) / Math.max(1e-6, base);
    this.outer = scene.add.container(0, 0);
    this.sprite = createKindrelSprite(scene, formId as FormId, {
      facing: facingOf(side),
      box: { w: box.w * k, h: box.h * k },
      format,
      refH,
    });
    this.outer.add(this.sprite.container);
    const [gx, gy] = point(placement.ground.x, placement.ground.y);
    this.sprite.setPosition(gx, gy);
    this.ready = this.sprite.ready;
  }

  play(clip: ClipId, target?: [number, number]): Promise<void> {
    return this.sprite.play(clip, target ? { target } : {});
  }
  setIdle(on: boolean): void {
    this.sprite.setIdle(on);
  }
  setStatusLook(s: StatusLook): void {
    this.sprite.setStatusLook(s);
  }
  bounds(): Rect {
    const b = this.sprite.container.getBounds();
    return { x: b.x, y: b.y, w: b.width, h: b.height };
  }
  destroy(): void {
    this.sprite.destroy();
    this.outer.destroy();
  }
}

/**
 * Stub art for layout fixtures: a flat shape with the automatic cel shade (the lower 30% in a
 * darker tone) and an ink outline, posed by the same clip lengths as real art.
 */
class StubSprite implements SlotSprite {
  readonly outer: Phaser.GameObjects.Container;
  readonly ready = Promise.resolve();
  private readonly body: Phaser.GameObjects.Container;
  private clipState: { clip: ClipId; start: number; done: () => void } | null = null;
  private idle = false;
  private readonly onUpdate = () => this.update();
  private readonly baseX: number;
  private readonly baseY: number;
  private readonly scale: number;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly formId: string,
    art: StubArt,
    readonly placement: Placement,
    readonly side: StageSide,
    toCss: (r: Rect) => Rect,
  ) {
    const g = toCss({ x: placement.ground.x, y: placement.ground.y, w: placement.s, h: 0 });
    this.scale = g.w;
    this.baseX = g.x;
    this.baseY = g.y;
    const [w, h] = art.entry.bbox;
    const [ax, ay] = art.entry.anchor;
    const colour = Number.parseInt(art.entry.colour.slice(1), 16);
    const shade = darken(colour, 0.72);
    const gr = scene.add.graphics();
    const x0 = -ax;
    const y0 = -ay;
    const outline = 2.5 / this.scale;
    const shape = (fill: number, clipTop: number) => {
      gr.fillStyle(fill, 1);
      if (art.shape === 'round') {
        gr.fillEllipse(x0 + w / 2, y0 + h * 0.62, w, h * 0.76);
        gr.fillCircle(x0 + w * 0.72, y0 + h * 0.24, h * 0.22);
      } else gr.fillRoundedRect(x0, y0 + clipTop, w, h - clipTop, Math.min(w, h) * 0.3);
    };
    shape(colour, 0);
    // Cel shade: the lower 30% darker.
    gr.fillStyle(shade, 1);
    if (art.shape === 'round') gr.fillEllipse(x0 + w / 2, y0 + h * 0.86, w * 0.86, h * 0.28);
    else gr.fillRoundedRect(x0, y0 + h * 0.7, w, h * 0.3, Math.min(w, h) * 0.3 * 0.5);
    gr.lineStyle(outline, 0x1b1712, 1);
    if (art.shape === 'round') {
      gr.strokeEllipse(x0 + w / 2, y0 + h * 0.62, w, h * 0.76);
      gr.strokeCircle(x0 + w * 0.72, y0 + h * 0.24, h * 0.22);
    } else gr.strokeRoundedRect(x0, y0, w, h, Math.min(w, h) * 0.3);
    // An eye, facing right as authored.
    const ex = art.shape === 'round' ? x0 + w * 0.8 : x0 + w * 0.78;
    const ey = art.shape === 'round' ? y0 + h * 0.22 : y0 + Math.min(h * 0.3, 30);
    const er = Math.max(4, Math.min(w, h) * 0.07);
    gr.fillStyle(0xfffbf4, 1).fillCircle(ex, ey, er);
    gr.fillStyle(0x1b1712, 1).fillCircle(ex + er * 0.3, ey, er * 0.55);
    this.body = scene.add.container(0, 0, [gr]);
    this.outer = scene.add.container(0, 0, [this.body]);
    this.place(0, 0, 1);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.onUpdate);
  }

  private place(dx: number, dy: number, sy: number): void {
    const f = facingOf(this.side);
    this.body.setPosition(this.baseX + dx * f, this.baseY + dy);
    this.body.setScale(f * this.scale, this.scale * sy);
  }

  private update(): void {
    const t = this.scene.time.now;
    const c = this.clipState;
    let dx = 0;
    let dy = 0;
    let sy = this.idle ? 1 + 0.03 * Math.sin((t / 1000) * 2 * Math.PI * 0.4) : 1;
    let alpha = 1;
    if (c) {
      const u = Math.min(1, (t - c.start) / CLIP_MS[c.clip]);
      const bump = Math.sin(Math.PI * u);
      const h = this.placement.heightDp * this.scale;
      if (c.clip === 'attackPhysical') dx = bump * h * 0.25;
      else if (c.clip === 'attackSpecial' || c.clip === 'status') sy *= 1 + 0.06 * bump;
      else if (c.clip === 'hit' || c.clip === 'hitCritical') {
        dx = -bump * h * 0.08;
        alpha = u < 0.15 ? 0.5 : 1;
      } else if (HIDING_CLIPS.has(c.clip)) {
        dy = u * h * 0.2;
        alpha = 1 - u;
      } else if (c.clip === 'enter') alpha = u;
      if (u >= 1) {
        this.clipState = null;
        c.done();
      }
    }
    this.body.setAlpha(alpha);
    this.place(dx, dy, sy);
  }

  play(clip: ClipId): Promise<void> {
    this.clipState?.done();
    return new Promise((done) => {
      this.clipState = { clip, start: this.scene.time.now, done };
    });
  }
  setIdle(on: boolean): void {
    this.idle = on;
  }
  setStatusLook(): void {}
  bounds(): Rect {
    const b = this.body.getBounds();
    return { x: b.x, y: b.y, w: b.width, h: b.height };
  }
  destroy(): void {
    this.clipState?.done();
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.onUpdate);
    this.outer.destroy();
  }
}

function darken(rgb: number, f: number): number {
  const r = Math.round(((rgb >> 16) & 255) * f);
  const g = Math.round(((rgb >> 8) & 255) * f);
  const b = Math.round((rgb & 255) * f);
  return (r << 16) | (g << 8) | b;
}
