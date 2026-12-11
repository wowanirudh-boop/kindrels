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

const PAINTED_ACTOR_IDS = new Set([
  'player-a',
  'player-b',
  'player-c',
  'player-d',
  'cast-ashdown',
  'cast-cassia',
  'cast-theo',
  'cast-nadia',
  'cast-kasimir',
  'cast-rafe',
]);

export class ActorSprite {
  readonly image: Phaser.GameObjects.Image;
  private key: string | null = null;
  private facing: Facing = 'down';
  private motion: Motion = 'idle';
  private index = 0;
  private paintedKey: string | null = null;
  private destroyed = false;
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
      this.paintedKey = null;
      this.image
        .setOrigin(0.5, FOOT_ORIGIN_Y)
        .setScale(1 / BAKE_SCALE)
        .setFlipX(false)
        .setAngle(0);
      this.image.setTexture(key, frameName(this.facing, this.motion, this.index));
      if (first) this.image.setVisible(this.wantVisible);
    }
    if (PAINTED_ACTOR_IDS.has(look.id)) {
      const paintedKey = `painted-actor:${look.id}`;
      const apply = (): void => {
        if (this.destroyed || this.key !== key) return;
        this.paintedKey = paintedKey;
        this.image.setTexture(paintedKey).setOrigin(0.5, 1).setDisplaySize(28, 38);
        this.paintMotion();
      };
      if (this.scene.textures.exists(paintedKey)) apply();
      else {
        const image = new Image();
        image.onload = () => {
          if (this.destroyed || this.key !== key) return;
          if (!this.scene.textures.exists(paintedKey)) this.scene.textures.addImage(paintedKey, image);
          apply();
        };
        image.src = `${import.meta.env.BASE_URL}art/actors/${look.id}.webp`;
      }
    }
    return this;
  }

  private paintMotion(): void {
    const walking = this.motion !== 'idle';
    const step = this.index % 4;
    this.image
      .setFlipX(this.facing === 'left')
      .setOrigin(0.5, walking && step % 2 === 1 ? 1.025 : 1)
      .setAngle(walking ? [2, 0, -2, 0][step] : 0);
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
      if (this.paintedKey) this.paintMotion();
      else if (this.key) this.image.setFrame(frameName(facing, m, i));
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
    this.destroyed = true;
    this.image.destroy();
  }
}
