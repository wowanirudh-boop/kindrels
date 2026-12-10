/**
 * Browser check page for the art runtime (T11 acceptance; run by kindrel.e2e.mjs and the budget
 * probe). Boots Phaser with only the form-art manifest; family art loads when asked.
 */
import Phaser from 'phaser';
import type { ClipId } from '../../../../contracts/art';
import type { FormId } from '../../../../contracts/ids';
import { gameArtManifest } from '../../bake/library';
import { bakeryFor, ensureFormArt } from '../../bake/phaser';
import { createKindrelSprite, type PhaserKindrelSprite } from '../KindrelSprite';
import { CLIP_MS } from '../pose';

const W = 1280;
const H = 720;
const BG = 0x10141c;

class CheckScene extends Phaser.Scene {
  constructor() {
    super('art-check');
  }
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: BG,
  scale: { mode: Phaser.Scale.NONE },
  scene: [CheckScene],
});

const scene = () => game.scene.getScene('art-check') as CheckScene;
const sprites: PhaserKindrelSprite[] = [];
const clear = () => {
  for (const s of sprites.splice(0)) s.destroy();
};
const frames = (n: number) =>
  new Promise<void>((r) => {
    const step = (i: number) => (i ? requestAnimationFrame(() => step(i - 1)) : r());
    step(n);
  });

/** Bounds of the pixels that differ from the background inside a screen rect. */
function paintedBounds(x: number, y: number, w: number, h: number) {
  return new Promise<{ top: number; bottom: number; left: number; right: number } | null>((resolve) => {
    game.renderer.snapshotArea(x, y, w, h, (img) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d') as CanvasRenderingContext2D;
      ctx.drawImage(img as HTMLImageElement, 0, 0);
      const d = ctx.getImageData(0, 0, w, h).data;
      const [br, bg, bb] = [(BG >> 16) & 255, (BG >> 8) & 255, BG & 255];
      let top = h;
      let bottom = -1;
      let left = w;
      let right = -1;
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const k = (j * w + i) * 4;
          const diff =
            Math.abs((d[k] ?? 0) - br) + Math.abs((d[k + 1] ?? 0) - bg) + Math.abs((d[k + 2] ?? 0) - bb);
          if (diff > 24) {
            top = Math.min(top, j);
            bottom = Math.max(bottom, j);
            left = Math.min(left, i);
            right = Math.max(right, i);
          }
        }
      resolve(bottom < 0 ? null : { top: y + top, bottom: y + bottom, left: x + left, right: x + right });
    });
  });
}

const api = {
  ready: () =>
    new Promise<void>((r) => {
      const go = () => (scene()?.sys.isActive() ? r() : setTimeout(go, 20));
      go();
    }),
  forms: () => [...gameArtManifest().forms.keys()],
  /** Time to load, render and bake forms at a level of detail. */
  async bake(ids: string[], lod: 'icon' | 'card' | 'rig') {
    const t0 = performance.now();
    await ensureFormArt(game.textures, ids as FormId[], lod);
    const ms = performance.now() - t0;
    const b = bakeryFor(game.textures);
    return { ms, pages: b.atlas.pages.size, overBudget: b.atlas.overBudget };
  },
  /** Plays every clip on one sprite and returns how long each promise took to resolve. */
  async clips(id: string) {
    clear();
    const s = createKindrelSprite(scene(), id as FormId, {
      facing: -1,
      box: { w: 220, h: 170 },
      format: 'singles',
      preferSvg: true,
    });
    sprites.push(s);
    s.setPosition(900, 330);
    await s.ready;
    const out: Record<string, number> = {};
    for (const clip of Object.keys(CLIP_MS) as ClipId[]) {
      const t0 = performance.now();
      await s.play(clip, { target: [640, 600] });
      out[clip] = performance.now() - t0;
      if (clip === 'faint' || clip === 'switchOut' || clip === 'capture') await s.play('enter');
    }
    return out;
  },
  /** Shows one foe in singles, idle off, and measures its painted height on screen. */
  async foe(id: string) {
    clear();
    const box = { x: 800, y: 120, w: 220, h: 170 };
    const s = createKindrelSprite(scene(), id as FormId, {
      facing: -1,
      box: { w: box.w, h: box.h },
      format: 'singles',
      preferSvg: true,
    });
    sprites.push(s);
    s.placeInBox(box.x, box.y);
    s.setIdle(false);
    await s.ready;
    await frames(3);
    const b = await paintedBounds(560, 0, 720, 360);
    return { expected: s.displayH, painted: b ? b.bottom - b.top + 1 : 0, bounds: b };
  },
  /** A line-up of forms in singles at the reference size, for a review screenshot. */
  async lineup(ids: string[], status = 'none') {
    clear();
    let x = 20;
    let y = 190;
    for (const id of ids) {
      const s = createKindrelSprite(scene(), id as FormId, {
        facing: 1,
        box: { w: 120, h: 200 },
        format: 'singles',
      });
      await s.ready;
      s.setStatusLook(status as never);
      const bb = gameArtManifest().forms.get(id as FormId)?.bbox ?? [1, 1];
      const w = (s.displayH * bb[0]) / bb[1];
      if (x + w > W - 20) {
        x = 20;
        y += 220;
      }
      s.setPosition(x + w / 2, y);
      x += w + 8;
      sprites.push(s);
    }
    await frames(3);
  },
  /** Freezes one sprite at a fraction through a clip, for the clip strip. */
  async clipFrame(id: string, clip: ClipId, at: number, x: number, y: number, keep: boolean) {
    if (!keep) clear();
    const s = createKindrelSprite(scene(), id as FormId, {
      facing: 1,
      box: { w: 150, h: 170 },
      format: 'singles',
    });
    sprites.push(s);
    s.setPosition(x, y);
    s.setIdle(false);
    await s.ready;
    void s.play(clip, { target: [x - 200, y] });
    s.freezeAt(CLIP_MS[clip] * at);
    await frames(2);
  },
};

declare global {
  interface Window {
    __kindrelCheck: typeof api;
  }
}
window.__kindrelCheck = api;
