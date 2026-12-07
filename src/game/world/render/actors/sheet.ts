/**
 * Baked character sheets (track C1): every frame of a look painted once into one canvas
 * texture, then shown by frame name. A sheet holds four facings × the motions it was asked
 * for: two idle frames, four walk and four run frames. The player bakes all three; NPCs, who
 * stand still for now, bake idle only (a third of the cost). Equal looks share one sheet.
 */
import type Phaser from 'phaser';
import type { CharacterLook } from '../../../../../content/art/characters/types';
import { CELL_H, CELL_W, type Facing, type Pose, paintFrame } from './paint';
import { lookKey } from './resolve';

/** Pixels baked per world pixel: sharp under the camera's 2× and 3× zooms. */
export const BAKE_SCALE = 2;
export const FACINGS: readonly Facing[] = ['down', 'left', 'right', 'up'];
export type Motion = 'idle' | 'walk' | 'run';

const walk = (stride: number, bob: number): Pose => ({ stride, reach: 1, bob, lean: 0, breath: 0 });
const run = (stride: number, bob: number): Pose => ({ stride, reach: 1.6, bob, lean: 1, breath: 0 });

export const POSES: Readonly<Record<Motion, readonly Pose[]>> = {
  idle: [walk(0, 0), { stride: 0, reach: 1, bob: 0, lean: 0, breath: 0.6 }],
  walk: [walk(1, 0), walk(0, -1), walk(-1, 0), walk(0, -1)],
  run: [run(1, 0.3), run(0, -1.5), run(-1, 0.3), run(0, -1.5)],
};

export const frameName = (facing: Facing, motion: Motion, i: number): string => `${facing}-${motion}-${i}`;

/** The foot point as a fraction of the cell height (the sprite's origin). */
export const FOOT_ORIGIN_Y = 44.4 / CELL_H;

/** Bakes (once) and returns the texture key of `look`'s sheet with `motions`. */
export function ensureSheet(scene: Phaser.Scene, look: CharacterLook, motions: readonly Motion[]): string {
  const key = `actor:${motions.join('+')}:${lookKey(look)}`;
  if (scene.textures.exists(key)) return key;
  const cols = motions.reduce((n, m) => n + POSES[m].length, 0);
  const cw = CELL_W * BAKE_SCALE;
  const ch = CELL_H * BAKE_SCALE;
  const tex = scene.textures.createCanvas(key, cols * cw, FACINGS.length * ch);
  if (!tex) return key;
  const ctx = tex.getContext();
  FACINGS.forEach((facing, row) => {
    let col = 0;
    for (const m of motions) {
      POSES[m].forEach((pose, i) => {
        const x = col * cw;
        const y = row * ch;
        paintFrame({ ctx, x, y, scale: BAKE_SCALE }, look, facing, pose);
        tex.add(frameName(facing, m, i), 0, x, y, cw, ch);
        col++;
      });
    }
  });
  tex.refresh();
  return key;
}
