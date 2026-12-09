/**
 * What the player asks the overworld for at a step boundary (track FIX-MOVEMENT; blind speedrun
 * playtests: "a quick tap of an arrow key does not move; the key must be held", "many of my
 * holds were absorbed by walls", "no run toggle").
 *
 * - **Taps.** The world polls held keys once per frame, so a tap whose key-down and key-up both
 *   fall between two frames was lost. Every direction press is remembered until the next step
 *   boundary (the next frame when standing still): when no direction is held there, it steps one
 *   tile (or turns the player, when the tile is blocked) and is used up. One press made during a
 *   step is kept for the boundary that ends it, however long that step takes in wall time (the
 *   newest press; taps are not queued, so they cannot overshoot). A busy world (a dialogue, a
 *   battle, a script) clears it (`reset`, every busy frame).
 * - **Holds.** The direction held first keeps priority while it is held (unchanged); the other
 *   held directions, newest first, come back as `alt`, which the movement system takes when the
 *   first is blocked, so holding Right + Up along a wall slides up instead of standing still.
 * - **Run.** `run` is the Run button XOR the "Always run" option: with the option on, the
 *   player runs and holding Run walks.
 */
import type { Direction } from '../../engine/world/format';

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

/**
 * A tap survives a busy spell this short (ms): a one-frame script or an autosave at the tile the
 * player just reached must not eat the tap that follows. A longer spell (a dialogue, a cutscene)
 * clears it, so nothing walks on after the world was taken over.
 */
export const BUSY_GRACE_MS = 250;

export class MoveIntent {
  private lastDir: Direction | null = null;
  private tap: { dir: Direction; at: number } | null = null;
  private readonly pressedAt = new Map<Direction, number>();
  private busySince: number | null = null;

  /** A direction was pressed (an edge, not a repeat). A press while the world is busy is dropped. */
  press(dir: Direction, now: number, busy = false): void {
    this.pressedAt.set(dir, now);
    if (!busy) this.tap = { dir, at: now };
  }

  /** A tap waits for the next step boundary (the next frame when standing still). */
  get pending(): boolean {
    return this.tap !== null;
  }

  /**
   * Called every frame with the world's busy state: a busy spell longer than `BUSY_GRACE_MS`
   * clears the buffer; a shorter one keeps it.
   */
  frame(busy: boolean, now: number): void {
    if (!busy) {
      this.busySince = null;
      return;
    }
    this.busySince ??= now;
    if (now - this.busySince > BUSY_GRACE_MS) this.reset();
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
    } else if (this.tap) {
      // Kept until the first boundary after it, however long the step it landed in took: at a low
      // frame rate a 290 ms step takes far longer in wall time (each frame's advance is capped), and
      // the old 250 ms limit dropped about 1 tap in 20 on a slow runner (integ-w34 CI).
      dir = this.tap.dir;
      this.tap = null;
    }
    this.lastDir = held.length > 0 ? dir : null;
    const alt = held
      .filter((d) => d !== dir)
      .sort((a, b) => (this.pressedAt.get(b) ?? 0) - (this.pressedAt.get(a) ?? 0));
    return { dir, alt, run };
  }
}
