/**
 * The song cursor (track A1): walks a compiled song on the audio clock, pass after pass, and
 * hands out the notes due before a given time. The music player asks it for a short window
 * ahead on a slow timer and schedules those notes on the Web Audio clock, so timing never
 * depends on frame rate or timer jitter. Pure; tested in Node.
 */
import type { CompiledSong, ScoreNote } from './score';

export interface TimedNote extends ScoreNote {
  /** Start and length in seconds, on the audio clock. */
  time: number;
  dur: number;
  /** 0 for the first pass, then 1, 2, … for each loop. */
  pass: number;
}

export class SongCursor {
  private pass = 0;
  private idx = 0;
  private readonly loopIdx: number;

  constructor(
    readonly c: CompiledSong,
    /** Audio-clock time of the song's first step. */
    readonly t0: number,
  ) {
    const ls = c.loopStep;
    this.loopIdx = ls === null ? c.notes.length : c.notes.findIndex((n) => n.step >= ls);
    if (this.loopIdx < 0) this.loopIdx = c.notes.length;
  }

  /** Audio-clock time of step 0 of the given pass (loop passes are shifted back by the intro). */
  passOrigin(pass: number): number {
    const { c } = this;
    if (pass === 0 || c.loopStep === null) return this.t0;
    const loopLen = c.endStep - c.loopStep;
    return this.t0 + (c.endStep + (pass - 1) * loopLen - c.loopStep) * c.stepSec;
  }

  /** When a one-shot song ends (Infinity for a looping one). */
  get endTime(): number {
    return this.c.loopStep === null ? this.t0 + this.c.endStep * this.c.stepSec : Number.POSITIVE_INFINITY;
  }

  get done(): boolean {
    return this.c.loopStep === null && this.idx >= this.c.notes.length;
  }

  /**
   * The notes that start before `until`, in order; each is returned once. Notes that should have
   * started before `skipBefore` (the player fell behind: a throttled background tab) are
   * dropped rather than played late in a burst.
   */
  take(until: number, skipBefore = Number.NEGATIVE_INFINITY): TimedNote[] {
    const { c } = this;
    const out: TimedNote[] = [];
    const loops = c.loopStep !== null && c.endStep > c.loopStep;
    for (let guard = 0; guard < 100_000; guard++) {
      if (this.idx >= c.notes.length) {
        if (!loops) break;
        // Start the next pass at the loop point (if it would begin in time).
        if (this.passOrigin(this.pass + 1) + (c.loopStep as number) * c.stepSec >= until) break;
        this.pass++;
        this.idx = this.loopIdx;
        if (this.idx >= c.notes.length) break;
        continue;
      }
      const n = c.notes[this.idx] as ScoreNote;
      const time = this.passOrigin(this.pass) + n.step * c.stepSec;
      if (time >= until) break;
      this.idx++;
      if (time < skipBefore) continue;
      out.push({ ...n, time, dur: n.len * c.stepSec, pass: this.pass });
    }
    return out;
  }
}
