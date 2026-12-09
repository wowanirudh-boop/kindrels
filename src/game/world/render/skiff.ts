/**
 * The Reed Skiff, drawn (track FIX-MOVEMENT; speedrun-tidewater: "the skiff has no sprite, so the
 * player does not see a boat"). An ART PLACEHOLDER: a small reed hull painted on a canvas, shown
 * on the water tile while "Board the skiff?" is asked, and under the player while afloat. Final
 * art belongs to the art tracks.
 */
import type Phaser from 'phaser';
import { TILE_PX } from './tileset';

const KEY = 'world-skiff-placeholder';
const W = 28;
const H = 16;

function ensureTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(KEY)) return;
  const tex = scene.textures.createCanvas(KEY, W, H);
  const ctx = tex?.getContext();
  if (!tex || !ctx) return;
  // Hull: a bound-reed boat seen from above, pointed at both ends.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.moveTo(1, H / 2);
  ctx.quadraticCurveTo(W / 2, -3, W - 1, H / 2);
  ctx.quadraticCurveTo(W / 2, H + 3, 1, H / 2);
  ctx.fill();
  // Deck of reed bundles.
  ctx.fillStyle = '#c9a25e';
  ctx.beginPath();
  ctx.moveTo(5, H / 2);
  ctx.quadraticCurveTo(W / 2, 1, W - 5, H / 2);
  ctx.quadraticCurveTo(W / 2, H - 1, 5, H / 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a34';
  ctx.lineWidth = 1;
  for (const x of [9, 14, 19]) {
    ctx.beginPath();
    ctx.moveTo(x, 4);
    ctx.lineTo(x, H - 4);
    ctx.stroke();
  }
  tex.refresh();
}

export type SkiffShown = 'afloat' | 'offered' | null;

export class SkiffSprite {
  private readonly image: Phaser.GameObjects.Image;
  shown: SkiffShown = null;

  constructor(scene: Phaser.Scene) {
    ensureTexture(scene);
    this.image = scene.add.image(0, 0, KEY).setVisible(false);
  }

  /** Shows the skiff centred on tile (x, y) of the current area, drawn at `depth`. */
  show(how: Exclude<SkiffShown, null>, x: number, y: number, depth: number): void {
    this.shown = how;
    // Afloat, the hull sits larger and lower so it shows around the player's feet.
    const afloat = how === 'afloat';
    this.image
      .setPosition(x * TILE_PX + TILE_PX / 2, y * TILE_PX + TILE_PX / 2 + (afloat ? 10 : 4))
      .setScale(afloat ? 1.5 : 1)
      .setDepth(depth)
      .setVisible(true);
  }

  hide(): void {
    this.shown = null;
    this.image.setVisible(false);
  }
}
