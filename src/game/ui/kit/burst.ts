/**
 * The Confirm burst guard (track FIX3b; blind playtests speedrun-e…h). A player pressing Confirm
 * again and again to hurry dialogue along must not also answer a lasting choice (the first
 * partner, a region's booking) or re-open the conversation that just ended. The idea is the battle
 * commands' input guard (src/game/battle/commands.ts), with one change: a press that arrives while
 * the guard holds extends it, so a burst of any length is held back until the player pauses.
 *
 * Only keyboard and gamepad Confirm goes through a guard; a pointer or a tap is never held back.
 */

/** A press this soon before a guarded control appears arms its guard (ms). */
export const BURST_ARM_MS = 1000;
/** The pause that ends a burst (ms): Confirm works again once no press came for this long. */
export const BURST_GAP_MS = 350;

const realNow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
let source: () => number = realNow;
/** Every guard reads this clock, so browser tests can drive it (`setBurstClock`). */
const clock = () => source();

/**
 * Test builds only (`window.__kindrels.burstClock`): replaces the guards' clock, or restores the
 * real one with null. A browser test's presses arrive at the mercy of the runner's speed; with a
 * clock it advances itself, "a press every 90 ms" stays exactly that on a slow machine.
 */
export function setBurstClock(fn: (() => number) | null): void {
  source = fn ?? realNow;
}

export class ConfirmBurst {
  private until = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly now: () => number = clock,
    private readonly gapMs = BURST_GAP_MS,
  ) {}

  /** Holds Confirm back for one gap from now. */
  hold(): void {
    this.until = this.now() + this.gapMs;
  }

  /** Whether Confirm is held back now. */
  held(): boolean {
    return this.now() < this.until;
  }

  /**
   * A keyboard or gamepad Confirm press: true if it may act. A press while held back is dropped
   * and holds Confirm back for one more gap.
   */
  pass(): boolean {
    const t = this.now();
    if (t < this.until) {
      this.until = t + this.gapMs;
      return false;
    }
    return true;
  }
}

let lastConfirmAt = Number.NEGATIVE_INFINITY;

/** A dialogue box saw a Confirm press (it advanced or closed a line). */
export function noteDialogueConfirm(now = clock()): void {
  lastConfirmAt = now;
}

/** Whether a dialogue box saw a Confirm press within `BURST_ARM_MS`. */
export function confirmedRecently(now = clock()): boolean {
  return now - lastConfirmAt < BURST_ARM_MS;
}

/**
 * Held for one gap whenever a dialogue box closes. The world asks it before Confirm re-opens the
 * conversation that just ended (FIX3b: Enter on a healer's last line started the speech again).
 */
export const afterDialogue = new ConfirmBurst();
