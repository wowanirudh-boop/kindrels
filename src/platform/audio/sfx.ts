/**
 * The effects player (track A1): fires a `SfxDef`'s layers on the effects bus. The same effect
 * fired again within `RETRIGGER_S` is ignored (a held key in a menu does not stack clicks), and
 * a looping effect (the low-HP warning) repeats on a slow timer, scheduled ahead on the clock.
 */
import type { SfxDef } from '../../contracts/audio';
import type { Timers } from './music';
import { playLayer } from './synth';

export const RETRIGGER_S = 0.035;

/** A sound effect's length in seconds (its last layer's end plus release). */
export function sfxSeconds(def: SfxDef): number {
  return Math.max(0, ...def.layers.map((l) => l.at + l.dur + (l.r ?? 0.03)));
}

const defaultTimers: Timers = {
  setInterval: (fn, ms) => globalThis.setInterval(fn, ms),
  clearInterval: (id) => globalThis.clearInterval(id as number),
};

export class SfxPlayer {
  private last = new Map<string, number>();
  private loops = new Map<string, { timer: unknown; next: number }>();

  constructor(
    private readonly ctx: BaseAudioContext,
    private readonly bus: AudioNode,
    private readonly timers: Timers = defaultTimers,
  ) {}

  /** Plays `def` now (or `delay` seconds from now); returns its start time, or null if skipped. */
  play(def: SfxDef, delay = 0): number | null {
    const t = this.ctx.currentTime + 0.005 + Math.max(0, delay);
    const prev = this.last.get(def.id);
    if (delay === 0 && prev !== undefined && t - prev < RETRIGGER_S) return null;
    this.last.set(def.id, t);
    for (const layer of def.layers) playLayer(this.ctx, this.bus, layer, t);
    return t;
  }

  /** Starts a repeating effect (`def.repeatEvery`); a no-op when it is already running. */
  startLoop(def: SfxDef): void {
    if (this.loops.has(def.id)) return;
    const every = def.repeatEvery ?? sfxSeconds(def) + 0.2;
    const state = { timer: null as unknown, next: this.ctx.currentTime + 0.01 };
    const schedule = () => {
      const horizon = this.ctx.currentTime + 0.4;
      // Never more than a couple behind: a throttled tab skips, it does not burst.
      if (state.next < this.ctx.currentTime) state.next = this.ctx.currentTime + 0.01;
      while (state.next < horizon) {
        for (const layer of def.layers) playLayer(this.ctx, this.bus, layer, state.next);
        state.next += every;
      }
    };
    schedule();
    state.timer = this.timers.setInterval(schedule, 150);
    this.loops.set(def.id, state);
  }

  stopLoop(id: string): void {
    const l = this.loops.get(id);
    if (!l) return;
    this.timers.clearInterval(l.timer);
    this.loops.delete(id);
  }

  looping(id: string): boolean {
    return this.loops.has(id);
  }

  dispose(): void {
    for (const id of [...this.loops.keys()]) this.stopLoop(id);
  }
}
