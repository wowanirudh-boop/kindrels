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

  /** Holds Confirm back for one more gap from now, but only while it is held back already. */
  extend(): void {
    if (this.held()) this.hold();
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
 * The pause (ms) that ends a burst after a conversation closes, before Confirm may open the same
 * conversation again (FIX-DIALOGUE). Longer than `BURST_GAP_MS`: the blind speedruns
 * (canopy, iron-capital, starwell) pressed Enter about every half second through a healer's and a
 * trader's lines and looped them, so a press within this pause of the last one still belongs to
 * the burst. A player who means to talk again pauses for a moment, or turns to someone else.
 */
export const TALK_REOPEN_GAP_MS = 900;

/**
 * Held for one gap whenever a dialogue box closes. The world asks it before Confirm re-opens the
 * conversation that just ended (FIX3b: Enter on a healer's last line started the speech again).
 * Presses while the conversation's script is still finishing extend it too (`extend`).
 */
export const afterDialogue = new ConfirmBurst(clock, TALK_REOPEN_GAP_MS);
