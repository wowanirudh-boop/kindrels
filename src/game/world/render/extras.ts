/**
 * Small environment extras (track E1): the signpost drawn for `sign` objects, and water glints,
 * a handful of sparkles that fade in and out on open water in view. The glints are the cheap
 * stand-in for animated water: a fixed pool of tiny images, no per-frame texture work.
 */
import type Phaser from 'phaser';
import { type CompiledArea, TILE_FLAGS } from '../../../engine/world/format';
import { css, INK, inked, Rng, volume } from './paint/util';
import { TILE_PX } from './tileset';

export const SIGN_KEY = 'env-signpost';
const GLINT_KEY = 'env-glint';
const GLINTS = 10;
/** Milliseconds between two glints starting. */
const GLINT_EVERY_MS = 220;

export function ensureSignTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(SIGN_KEY)) return;
  const tex = scene.textures.createCanvas(SIGN_KEY, 26, 30);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.fillStyle = css(INK, 0.25);
  ctx.beginPath();
  ctx.ellipse(13, 27, 7, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.rect(11, 12, 4, 16);
  inked(ctx, css(0x7a5a3a), 1.6);
  ctx.beginPath();
  ctx.rect(2, 2, 22, 13);
  inked(ctx, css(0xb08458), 2);
  ctx.beginPath();
  ctx.rect(2, 2, 22, 13);
  volume(ctx, 2, 2, 22, 13, 0.8);
  ctx.fillStyle = css(0x5a3a24, 0.8);
  for (const y of [6, 9, 12]) ctx.fillRect(6, y, 14, 1);
  tex.refresh();
}

function ensureGlintTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(GLINT_KEY)) return;
  const tex = scene.textures.createCanvas(GLINT_KEY, 10, 4);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(1, 3);
  ctx.quadraticCurveTo(5, 0, 9, 3);
  ctx.stroke();
  tex.refresh();
}

export class WaterGlints {
  private readonly pool: Phaser.GameObjects.Image[] = [];
  private readonly timer: Phaser.Time.TimerEvent;
  private readonly rng = new Rng(7);
  private view = { x: 0, y: 0, width: 0, height: 0 };
  private ox = 0;
  private oy = 0;
  private next = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly area: CompiledArea,
  ) {
    ensureGlintTexture(scene);
    for (let i = 0; i < GLINTS; i++) this.pool.push(scene.add.image(0, 0, GLINT_KEY).setAlpha(0).setDepth(1));
    this.timer = scene.time.addEvent({ delay: GLINT_EVERY_MS, loop: true, callback: () => this.spark() });
  }

  setOrigin(ox: number, oy: number): void {
    this.ox = ox;
    this.oy = oy;
  }

  update(view: { x: number; y: number; width: number; height: number }): void {
    this.view = view;
  }

  private spark(): void {
    const a = this.area;
    const tx = Math.floor((this.view.x + this.rng.next() * this.view.width) / TILE_PX) - this.ox;
    const ty = Math.floor((this.view.y + this.rng.next() * this.view.height) / TILE_PX) - this.oy;
    if (tx < 0 || ty < 0 || tx >= a.width || ty >= a.height) return;
    const f = a.flags[ty * a.width + tx] ?? 0;
    if (!(f & TILE_FLAGS.WATER) || f & (TILE_FLAGS.DARK | TILE_FLAGS.BRIDGE)) return;
    const img = this.pool[this.next];
    this.next = (this.next + 1) % this.pool.length;
    if (!img) return;
    this.scene.tweens.killTweensOf(img);
    img.setPosition(
      (tx + this.ox) * TILE_PX + 6 + this.rng.next() * 20,
      (ty + this.oy) * TILE_PX + 6 + this.rng.next() * 20,
    );
    img.setAlpha(0);
    this.scene.tweens.add({
      targets: img,
      alpha: 0.85,
      duration: 450,
      yoyo: true,
      hold: 200,
      ease: 'Sine.easeInOut',
    });
  }

  destroy(): void {
    this.timer.remove();
    for (const g of this.pool) {
      this.scene.tweens.killTweensOf(g);
      g.destroy();
    }
    this.pool.length = 0;
  }
}
