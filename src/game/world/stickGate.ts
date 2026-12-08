/**
 * Tile-sized steps from the floating touch stick (FIX3b; playtest speedrun-h: a short drag moved
 * one or two tiles, and lining up with a doorway or an NPC took three to six tries, worse while
 * running). One gesture walks exactly one tile until it has been held for `STICK_HOLD_MS`; held
 * longer, it walks on, tile after tile. A flick too short or too slight to hold a direction
 * still steps one tile once released, the way its strongest deflection pointed.
 */
import type { TouchGesture } from '../../platform/input';

export type StepDir = 'up' | 'down' | 'left' | 'right';

/** A gesture held at least this long walks continuously (ms). */
export const STICK_HOLD_MS = 350;
/** A released gesture that took no step steps once if it ended this recently (ms)… */
export const FLICK_WINDOW_MS = 250;
/** …and its strongest deflection reached this (a fraction of full, after the dead zone). */
export const FLICK_MIN = 0.2;

function dirOf(v: { x: number; y: number }): StepDir {
  return Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'right' : 'left') : v.y > 0 ? 'down' : 'up';
}

export class StickGate {
  private gestureId = -1;
  private steps = 0;

  /**
   * Filters the direction the world would walk now. `fromStick`: that direction comes from the
   * touch stick (not a key or a pad). Called whenever the player could start a step.
   */
  filter(
    g: Readonly<TouchGesture> | null,
    now: number,
    dir: StepDir | null,
    fromStick: boolean,
  ): StepDir | null {
    if (!g) return dir;
    if (g.id !== this.gestureId) {
      this.gestureId = g.id;
      this.steps = 0;
    }
    if (g.endedAt === null) {
      if (!dir || !fromStick) return dir;
      if (this.steps >= 1 && now - g.since < STICK_HOLD_MS) return null;
      this.steps++;
      return dir;
    }
    if (
      !dir &&
      this.steps === 0 &&
      now - g.endedAt < FLICK_WINDOW_MS &&
      Math.hypot(g.peak.x, g.peak.y) >= FLICK_MIN
    ) {
      this.steps = 1;
      return dirOf(g.peak);
    }
    return dir;
  }
}
