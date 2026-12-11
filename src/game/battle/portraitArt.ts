/**
 * Trainer busts on the battle field (track C1): each portrayed trainer's look, resolved as the
 * overworld resolves it (`npcLook` with the T24 trainer index), painted once by the overworld
 * painter at a larger scale into a canvas texture (cached by look), cropped to head, shoulders
 * and hips, on a paper card. The bust slides in from the field's edge with the intro line and
 * slides back out as its trainer's Kindrel is sent out.
 *
 * Motion levels follow the field (./scene): `full` slides, `reduced` fades (≤ 150 ms),
 * `minimal` shows and hides at once. Times scale with the battle speed; speed 0 runs none.
 */
import type Phaser from 'phaser';
import type { CharacterLook } from '../../../content/art/characters/types';
import type { SideId } from '../../contracts/battle';
import type { Viewport } from '../../contracts/ui';
import { REDUCED_MAX_MS } from '../ui/kit/tokens';
import { paintFrame, STILL } from '../world/render/actors/paint';
import { lookFor, lookKey } from '../world/render/actors/resolve';
import { loadTrainerIndex, npcLook } from '../world/render/actors/stage';
import { canvasImage, css, roundRectPath } from './canvasShapes';
import type { BattleLayout, Rect } from './layout';
import { BUST_CROP, PORTRAIT_IN_MS, PORTRAIT_OUT_MS, type PortraitTrainer, portraitSlots } from './portrait';
import type { BattleScene, Motion } from './scene';

/**
 * The bust's ink outline, px: the creature rigs' weight (`OUTLINE_PX.rig`, 3.5 px), so the
 * trainer and the Kindrels read as one style; the overworld's proportional outline would be
 * three times as heavy at this size.
 */
const BUST_OUTLINE_PX = 3.5;

const CARD = { fill: 0xf4efe2, edge: 0x1b1712, band: 0xe2d8bf } as const;
/** Busts draw above the field's background and below the Kindrels (whose depth is their ground y). */
const DEPTH = -2;

export type TrainerPortraitKey =
  | 'rival-friendly'
  | 'rival-strategist'
  | 'mentor'
  | 'hall-bold'
  | 'hall-tactical'
  | 'villain'
  | 'angler'
  | 'hiker'
  | 'scout'
  | 'scholar'
  | 'miner'
  | 'champion';

/** Maps a trainer id and resolved look to one of the 12 cel-shaded WebP battle portraits. */
export function portraitKeyFor(trainerId: string, look: CharacterLook): TrainerPortraitKey {
  const id = trainerId.toLowerCase();
  if (id.includes('champ') || look.rank === 'council') return 'champion';
  if (id.includes('rival')) {
    return id.includes('sable') || id.includes('verne') || id.includes('strateg')
      ? 'rival-strategist'
      : 'rival-friendly';
  }
  if (id.includes('prof') || id.includes('mentor') || id.includes('dean') || id.includes('elder'))
    return 'mentor';
  if (
    id.includes('villain') ||
    id.includes('cult') ||
    id.includes('syndicate') ||
    id.includes('starfall') ||
    id.includes('agent')
  )
    return 'villain';
  if (look.rank === 'master' || id.includes('master') || id.includes('hall')) {
    return id.includes('tide') || id.includes('fjord') || id.includes('sky') || id.includes('star')
      ? 'hall-tactical'
      : 'hall-bold';
  }
  if (id.includes('angler') || id.includes('fisher') || id.includes('sailor') || id.includes('tide'))
    return 'angler';
  if (id.includes('hiker') || id.includes('climber') || id.includes('terrace') || id.includes('mount'))
    return 'hiker';
  if (id.includes('miner') || id.includes('forge') || id.includes('smith') || id.includes('iron'))
    return 'miner';
  if (id.includes('scholar') || id.includes('student') || id.includes('research') || id.includes('star'))
    return 'scholar';
  return 'scout';
}

const PORTRAIT_IMG_CACHE = new Map<TrainerPortraitKey, Promise<HTMLImageElement | null>>();

function loadPortraitImg(key: TrainerPortraitKey): Promise<HTMLImageElement | null> {
  const existing = PORTRAIT_IMG_CACHE.get(key);
  if (existing) return existing;
  if (typeof Image === 'undefined') return Promise.resolve(null);
  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
    img.decoding = 'async';
    img.onload = () => resolve(img.naturalWidth > 0 ? img : null);
    img.onerror = () => resolve(null);
    img.src = `${base}art/portraits/${key}.webp`;
  });
  PORTRAIT_IMG_CACHE.set(key, p);
  return p;
}

function webpBustTexture(scene: Phaser.Scene, key: TrainerPortraitKey, img: HTMLImageElement): string {
  const texKey = `portrait-webp:${key}`;
  if (scene.textures.exists(texKey)) return texKey;
  const tex = scene.textures.createCanvas(texKey, img.naturalWidth, img.naturalHeight);
  if (!tex) return texKey;
  tex.getContext().drawImage(img, 0, 0);
  tex.refresh();
  return texKey;
}

/** The look a trainer wears in the overworld (the trainer index's region; `hub` for others). */
export async function trainerLook(trainerId: string): Promise<CharacterLook | null> {
  try {
    const index = await loadTrainerIndex();
    return npcLook(trainerId, index.get(trainerId)?.regionId ?? 'hub');
  } catch {
    return lookFor(trainerId, { regionId: 'hub' });
  }
}

/** Bakes (once per look and scale) the bust of `look`; returns its texture key. */
export function bustTexture(scene: Phaser.Scene, look: CharacterLook, scale: number): string {
  const key = `portrait:${scale}:${lookKey(look)}`;
  if (scene.textures.exists(key)) return key;
  const w = (BUST_CROP.right - BUST_CROP.left) * scale;
  const h = (BUST_CROP.bottom - BUST_CROP.top) * scale;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return key;
  // The cell is painted shifted by the crop's top-left corner; everything outside the crop (legs,
  // ground shadow) falls outside the canvas.
  paintFrame(
    {
      ctx: tex.getContext(),
      x: -BUST_CROP.left * scale,
      y: -BUST_CROP.top * scale,
      scale,
      outlinePx: BUST_OUTLINE_PX,
    },
    look,
    'down',
    STILL,
  );
  tex.refresh();
  return key;
}

/** The bake scale for a bust drawn `cssH` px tall: one cell unit ≥ one screen px. */
export const bakeScale = (cssH: number): number =>
  Math.max(3, Math.min(12, Math.ceil(cssH / (BUST_CROP.bottom - BUST_CROP.top))));

interface Bust {
  t: PortraitTrainer;
  look: CharacterLook | null;
  webpKey: TrainerPortraitKey | null;
  webpImg: HTMLImageElement | null;
  slot: Rect | null;
  obj: Phaser.GameObjects.Container | null;
  visible: boolean;
}

export interface PortraitDeps {
  scene: BattleScene;
  motion: Motion;
  /** 0 skips every wait (tests); 1 is normal. */
  speed(): number;
}

/** What the browser checks read. */
export interface PortraitState {
  trainerId: string;
  side: SideId;
  rank: CharacterLook['rank'] | null;
  /** Shown at some point of this battle. */
  shown: boolean;
  visible: boolean;
  /** The card's rect when shown, CSS px. */
  rect: Rect | null;
}

export class TrainerPortraits {
  private readonly busts: Bust[];
  private layout: BattleLayout | null = null;
  private viewport: Viewport | null = null;
  private readonly shown = new Set<number>();
  private readonly shownRects = new Map<number, Rect>();
  readonly ready: Promise<void>;

  constructor(
    private readonly d: PortraitDeps,
    trainers: readonly PortraitTrainer[],
  ) {
    this.busts = trainers.map((t) => ({
      t,
      look: null,
      webpKey: null,
      webpImg: null,
      slot: null,
      obj: null,
      visible: false,
    }));
    this.ready = Promise.all(
      this.busts.map(async (b) => {
        b.look = await trainerLook(b.t.trainerId);
        if (b.look) {
          b.webpKey = portraitKeyFor(b.t.trainerId, b.look);
          b.webpImg = await loadPortraitImg(b.webpKey);
        }
      }),
    ).then(() => undefined);
  }

  get count(): number {
    return this.busts.length;
  }

  /** Places the busts for a layout (first time, or after a resize). */
  setLayout(layout: BattleLayout, viewport: Viewport): void {
    this.layout = layout;
    this.viewport = viewport;
    const slots = portraitSlots(
      layout,
      this.busts.map((b) => b.t),
    );
    this.busts.forEach((b, i) => {
      b.slot = slots[i] ?? null;
      const was = b.visible;
      b.obj?.destroy();
      b.obj = null;
      if (was) {
        b.obj = this.build(b);
        if (!b.obj) b.visible = false;
      }
    });
  }

  private build(b: Bust): Phaser.GameObjects.Container | null {
    if (!b.look || !b.slot || !this.layout) return null;
    const scene = this.d.scene;
    const r = scene.toCss(b.slot);
    const k = this.viewport?.k ?? 1;
    const rad = Math.min(14 * k, r.w * 0.08);
    const edge = Math.max(1.5, 2 * k);
    // A paper card with a deeper band at the foot, so the cropped figure stands in a frame. Card
    // and frame are painted with Canvas 2D, so their corners stay smooth (PERFBAL).
    const g = canvasImage(scene, 'bust-card', 0, 0, r.w, r.h, (ctx) => {
      roundRectPath(ctx, 0, 0, r.w, r.h, rad);
      ctx.fillStyle = css(CARD.fill);
      ctx.fill();
      roundRectPath(ctx, 0, r.h * 0.72, r.w, r.h * 0.28, [0, 0, rad, rad]);
      ctx.fillStyle = css(CARD.band);
      ctx.fill();
    });
    const key =
      b.webpKey && b.webpImg
        ? webpBustTexture(scene, b.webpKey, b.webpImg)
        : bustTexture(scene, b.look, bakeScale(r.h));
    const img = scene.add.image(r.w / 2, r.h, key).setOrigin(0.5, 1);
    const fit = Math.min((r.w * 0.94) / Math.max(1, img.width), (r.h * 0.96) / Math.max(1, img.height));
    img.setScale(b.webpImg ? fit : r.h / img.height);
    const frame = canvasImage(scene, 'bust-frame', 0, 0, r.w, r.h, (ctx) => {
      roundRectPath(ctx, edge / 2, edge / 2, r.w - edge, r.h - edge, Math.max(0, rad - edge / 2));
      ctx.lineWidth = edge;
      ctx.strokeStyle = css(CARD.edge);
      ctx.stroke();
    });
    const c = scene.add.container(r.x, r.y, [g, img, frame]).setDepth(DEPTH);
    this.shownRects.set(this.busts.indexOf(b), r);
    return c;
  }

  private ms(base: number): number {
    const s = this.d.speed();
    if (s <= 0 || this.d.motion === 'minimal') return 0;
    return this.d.motion === 'reduced' ? Math.min(REDUCED_MAX_MS, base / s) : base / s;
  }

  /** How far off the field's edge a bust starts, CSS px (it enters from its own side's edge). */
  private offstage(b: Bust, r: Rect): number {
    const v = this.viewport as Viewport;
    return b.t.side === 1 ? v.cssW - r.x + 8 : -(r.x + r.w + 8);
  }

  private tween(c: Phaser.GameObjects.Container, props: object, ms: number): Promise<void> {
    if (ms <= 0) return Promise.resolve();
    this.d.scene.effects++;
    return new Promise((done) => {
      this.d.scene.tweens.add({
        targets: c,
        ...props,
        duration: ms,
        ease: 'Cubic.easeOut',
        onComplete: () => done(),
      });
    });
  }

  /** Brings every bust on (the intro line). */
  async show(): Promise<void> {
    await this.ready;
    await Promise.all(
      this.busts.map(async (b, i) => {
        if (b.visible) return;
        b.obj?.destroy();
        b.obj = this.build(b);
        const c = b.obj;
        if (!c) return;
        b.visible = true;
        this.shown.add(i);
        const ms = this.ms(PORTRAIT_IN_MS);
        if (ms <= 0) return;
        const r = this.shownRects.get(i) as Rect;
        if (this.d.motion === 'reduced') {
          c.setAlpha(0);
          await this.tween(c, { alpha: 1 }, ms);
        } else {
          c.x = r.x + this.offstage(b, r);
          await this.tween(c, { x: r.x }, ms);
        }
      }),
    );
  }

  /** Takes off the bust whose trainer sends a Kindrel into `slot` of `side`. */
  async hideFor(side: SideId, slot: number): Promise<void> {
    await Promise.all(
      this.busts.map(async (b, i) => {
        if (!b.visible || b.t.side !== side || b.t.slot !== slot) return;
        b.visible = false;
        const c = b.obj;
        b.obj = null;
        if (!c) return;
        const ms = this.ms(PORTRAIT_OUT_MS);
        const r = this.shownRects.get(i) as Rect;
        if (ms > 0)
          await this.tween(
            c,
            this.d.motion === 'reduced' ? { alpha: 0 } : { x: r.x + this.offstage(b, r), alpha: 0.6 },
            ms,
          );
        c.destroy();
      }),
    );
  }

  /** Takes every bust off at once (the battle ends or the view closes). */
  clear(): void {
    for (const b of this.busts) {
      b.obj?.destroy();
      b.obj = null;
      b.visible = false;
    }
  }

  state(): PortraitState[] {
    return this.busts.map((b, i) => ({
      trainerId: b.t.trainerId,
      side: b.t.side,
      rank: b.look?.rank ?? null,
      shown: this.shown.has(i),
      visible: b.visible,
      rect: this.shownRects.get(i) ?? null,
    }));
  }
}
