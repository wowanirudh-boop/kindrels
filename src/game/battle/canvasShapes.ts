/**
 * Antialiased shapes for the battle scene (track PERFBAL, integrator ruling 1). The game canvas
 * has no multisampling (it cost the overworld a third of its frame on software GPUs; see
 * `src/game/boot/renderOptions.ts`), so shapes drawn with Phaser's Graphics get stair-stepped
 * edges. The battle's shapes (field pads, target rings, portrait card frames) are painted with
 * Canvas 2D instead, which antialiases, and shown as one textured image each. They are redrawn
 * only when the layout changes or the targets change, never per frame.
 */
import type Phaser from 'phaser';

let serial = 0;

/** `0xrrggbb` → a CSS colour. */
export const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/**
 * A canvas texture of `w` × `h` CSS px painted by `paint`, shown as an image with its top-left at
 * (x, y). Each call makes a texture of its own; `destroy` on the image removes it as well.
 */
export function canvasImage(
  scene: Phaser.Scene,
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
): Phaser.GameObjects.Image {
  const key = `battle-shape:${name}:${++serial}`;
  const cw = Math.max(1, Math.ceil(w));
  const ch = Math.max(1, Math.ceil(h));
  const tex = scene.textures.createCanvas(key, cw, ch);
  if (!tex) throw new Error(`cannot create texture ${key}`);
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, cw, ch);
  paint(ctx);
  tex.refresh();
  const img = scene.add.image(x, y, key).setOrigin(0, 0);
  img.once('destroy', () => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
  });
  return img;
}

/** An ellipse path centred on (cx, cy) with full width `w` and height `h`. */
export function ellipsePath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
): void {
  ctx.beginPath();
  ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
}

/** A rounded rectangle path; `r` is one radius or per corner (top-left, top-right, bottom-right, bottom-left). */
export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | readonly [number, number, number, number],
): void {
  const [tl, tr, br, bl] = typeof r === 'number' ? [r, r, r, r] : r;
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.arcTo(x + w, y, x + w, y + tr, tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
  ctx.lineTo(x + bl, y + h);
  ctx.arcTo(x, y + h, x, y + h - bl, bl);
  ctx.lineTo(x, y + tl);
  ctx.arcTo(x, y, x + tl, y, tl);
  ctx.closePath();
}
