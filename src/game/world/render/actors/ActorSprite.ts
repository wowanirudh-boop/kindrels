/**
 * One character on the overworld (track C1): an image showing frames of its baked sheet.
 * Facing and motion pick the frame; the scene or the actor layer moves it.
 */
import type Phaser from 'phaser';
import type { CharacterLook } from '../../../../../content/art/characters/types';
import type { Facing } from './paint';
import { BAKE_SCALE, ensureSheet, FOOT_ORIGIN_Y, frameName, type Motion, POSES } from './sheet';

/**
 * Motion sheets: the player's, and an NPC's: standing only, widened with the walk cycle
 * (`addMotions`) the first time a script walks it.
 */
export const PLAYER_MOTIONS: readonly Motion[] = ['idle', 'walk', 'run'];
export const NPC_MOTIONS: readonly Motion[] = ['idle'];
export const NPC_WALK_MOTIONS: readonly Motion[] = ['idle', 'walk'];

export class ActorSprite {
  readonly image: Phaser.GameObjects.Image;
  private key: string | null = null;
  private facing: Facing = 'down';
  private motion: Motion = 'idle';
  private index = 0;
  /** Shown once baked (a deferred bake keeps the sprite hidden until then). */
  private wantVisible = true;

  /** With no look, the sprite stays hidden until `setLook` (a deferred bake). */
  constructor(
    private readonly scene: Phaser.Scene,
    look: CharacterLook | null,
    private motions: readonly Motion[] = NPC_MOTIONS,
  ) {
    this.image = scene.add
      .image(0, 0, '__DEFAULT')
      .setOrigin(0.5, FOOT_ORIGIN_Y)
      .setScale(1 / BAKE_SCALE);
    if (look) this.setLook(look);
    else this.image.setVisible(false);
  }

  get baked(): boolean {
    return this.key !== null;
  }

  /** Bakes (if needed) and shows the look, keeping facing and frame. */
  setLook(look: CharacterLook): this {
    const key = ensureSheet(this.scene, look, this.motions);
    if (key !== this.key) {
      const first = this.key === null;
      this.key = key;
      this.image.setTexture(key, frameName(this.facing, this.motion, this.index));
      if (first) this.image.setVisible(this.wantVisible);
    }
    return this;
  }

  /**
   * Widens the sheet to `motions` (an NPC that starts walking): rebakes `look` with them, or
   * leaves the bake to a later `setLook` when `look` is null. A no-op when it has them all.
   */
  addMotions(motions: readonly Motion[], look: CharacterLook | null): this {
    if (motions.every((m) => this.motions.includes(m))) return this;
    const all: readonly Motion[] = ['idle', 'walk', 'run'];
    this.motions = all.filter((m) => this.motions.includes(m) || motions.includes(m));
    if (look) this.setLook(look);
    return this;
  }

  get currentFacing(): Facing {
    return this.facing;
  }

  /** Shows a frame; `index` wraps over the motion's frames. A motion the sheet lacks falls back (run → walk → idle). */
  show(facing: Facing, motion: Motion, index: number): this {
    let m: Motion = motion;
    if (m === 'run' && !this.motions.includes('run')) m = 'walk';
    if (m === 'walk' && !this.motions.includes('walk')) m = 'idle';
    const n = POSES[m].length;
    const i = ((index % n) + n) % n;
    if (facing !== this.facing || m !== this.motion || i !== this.index) {
      this.facing = facing;
      this.motion = m;
      this.index = i;
      if (this.key) this.image.setFrame(frameName(facing, m, i));
    }
    return this;
  }

  /** Places the feet at (x, y) world pixels. */
  place(x: number, y: number, depth: number): this {
    this.image.setPosition(x, y).setDepth(depth);
    return this;
  }

  setVisible(v: boolean): this {
    this.wantVisible = v;
    this.image.setVisible(v && this.key !== null);
    return this;
  }

  destroy(): void {
    this.image.destroy();
  }
}
