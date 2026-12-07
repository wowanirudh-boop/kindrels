/**
 * One character on the overworld (track C1): an image showing frames of its baked sheet.
 * Facing and motion pick the frame; the scene or the actor layer moves it.
 */
import type Phaser from 'phaser';
import type { CharacterLook } from '../../../../../content/art/characters/types';
import type { Facing } from './paint';
import { BAKE_SCALE, ensureSheet, FOOT_ORIGIN_Y, frameName, type Motion, POSES } from './sheet';

export class ActorSprite {
  readonly image: Phaser.GameObjects.Image;
  private key: string;
  private facing: Facing = 'down';
  private motion: Motion = 'idle';
  private index = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    look: CharacterLook,
    private readonly withRun = false,
  ) {
    this.key = ensureSheet(scene, look, withRun);
    this.image = scene.add
      .image(0, 0, this.key, frameName('down', 'idle', 0))
      .setOrigin(0.5, FOOT_ORIGIN_Y)
      .setScale(1 / BAKE_SCALE);
  }

  /** Swaps the look (same facing and frame). */
  setLook(look: CharacterLook): this {
    const key = ensureSheet(this.scene, look, this.withRun);
    if (key !== this.key) {
      this.key = key;
      this.image.setTexture(key, frameName(this.facing, this.motion, this.index));
    }
    return this;
  }

  get currentFacing(): Facing {
    return this.facing;
  }

  /** Shows a frame; `index` wraps over the motion's frames. Run falls back to walk without run frames. */
  show(facing: Facing, motion: Motion, index: number): this {
    const m: Motion = motion === 'run' && !this.withRun ? 'walk' : motion;
    const n = POSES[m].length;
    const i = ((index % n) + n) % n;
    if (facing !== this.facing || m !== this.motion || i !== this.index) {
      this.facing = facing;
      this.motion = m;
      this.index = i;
      this.image.setFrame(frameName(facing, m, i));
    }
    return this;
  }

  /** Places the feet at (x, y) world pixels. */
  place(x: number, y: number, depth: number): this {
    this.image.setPosition(x, y).setDepth(depth);
    return this;
  }

  setVisible(v: boolean): this {
    this.image.setVisible(v);
    return this;
  }

  destroy(): void {
    this.image.destroy();
  }
}
