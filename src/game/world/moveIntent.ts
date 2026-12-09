/**
 * What the player asks the overworld for at a step boundary (track FIX-MOVEMENT; blind speedrun
 * playtests: "a quick tap of an arrow key does not move; the key must be held", "many of my
 * holds were absorbed by walls", "no run toggle").
 *
 * - **Taps.** The world polls held keys once per frame, so a tap whose key-down and key-up both
 *   fall between two frames was lost. Every direction press is remembered for `TAP_BUFFER_MS`;
 *   when no direction is held at a step boundary, a remembered press steps one tile (or turns the
 *   player, when the tile is blocked) and is then used up. One press made during a step is
 *   kept for the next boundary (the newest; taps are not queued, so they cannot overshoot).
 * - **Holds.** The direction held first keeps priority while it is held (unchanged); the other
 *   held directions, newest first, come back as `alt`, which the movement system takes when the
 *   first is blocked, so holding Right + Up along a wall slides up instead of standing still.
 * - **Run.** `run` is the Run button XOR the "Always run" option: with the option on, the
 *   player runs and holding Run walks.
 */
import type { Direction } from '../../engine/world/format';

/** A direction press is stepped on if no key is held at a step boundary within this (ms). */
export const TAP_BUFFER_MS = 250;

export const MOVE_DIRS: readonly Direction[] = ['up', 'down', 'left', 'right'];

export interface MoveWant {
  dir: Direction | null;
  /** Other held directions, newest press first: taken when `dir` is blocked. */
  alt: Direction[];
  run: boolean;
}

export interface MoveInputs {
  /** Is this direction held now (keys, pad buttons, the D-pad, a deflected stick)? */
  held(d: Direction): boolean;
  /** The Run button (Shift, pad B, the touch toggle). */
  runHeld: boolean;
  /** The "Always run" option. */
  alwaysRun: boolean;
  /** A direction from the analogue stick when no direction is held, or null. */
  stick: Direction | null;
  now: number;
}

export class MoveIntent {
  private lastDir: Direction | null = null;
  private tap: { dir: Direction; at: number } | null = null;
  private readonly pressedAt = new Map<Direction, number>();

  /** A direction was pressed (an edge, not a repeat). */
  press(dir: Direction, now: number): void {
    this.tap = { dir, at: now };
    this.pressedAt.set(dir, now);
  }

  /** Forgets everything (a dialogue or a battle took over; a new scene). */
  reset(): void {
    this.lastDir = null;
    this.tap = null;
  }

  /** The run state alone (asked while the world is busy, too). */
  static run(i: Pick<MoveInputs, 'runHeld' | 'alwaysRun'>): boolean {
    return i.runHeld !== i.alwaysRun;
  }

  /**
   * What to do at this step boundary. `filter` lets the caller adjust the held or stick
   * direction (the touch stick's tile gate) before a buffered tap is considered.
   */
  next(i: MoveInputs, filter?: (dir: Direction | null) => Direction | null): MoveWant {
    const run = MoveIntent.run(i);
    const held = MOVE_DIRS.filter((d) => i.held(d));
    let dir: Direction | null =
      this.lastDir && held.includes(this.lastDir) ? this.lastDir : (held[0] ?? null);
    if (dir && this.lastDir !== dir && held.length > 1) {
      // A new hold of two keys: the newer press leads.
      dir = [...held].sort((a, b) => (this.pressedAt.get(b) ?? 0) - (this.pressedAt.get(a) ?? 0))[0] ?? dir;
    }
    if (!dir) dir = i.stick;
    if (filter) dir = filter(dir);
    if (held.length > 0 || dir) {
      // A held key or the stick decides; the press that began it is not a separate tap.
      this.tap = null;
    } else if (this.tap && i.now - this.tap.at <= TAP_BUFFER_MS) {
      dir = this.tap.dir;
      this.tap = null;
    } else {
      this.tap = null;
    }
    this.lastDir = held.length > 0 ? dir : null;
    const alt = held
      .filter((d) => d !== dir)
      .sort((a, b) => (this.pressedAt.get(b) ?? 0) - (this.pressedAt.get(a) ?? 0));
    return { dir, alt, run };
  }
}
