/**
 * The music player (track A1). One slow timer (every `TICK_MS`) asks each playing track's
 * cursor for the notes due in the next `LOOKAHEAD_S` seconds and schedules them on the audio
 * clock; nothing runs per frame. Each track has its own gain into the music bus, so a change of
 * track is a crossfade, and a stinger can lead straight into the next track on the beat.
 */
import type { SongDef } from '../../contracts/audio';
import { type CompiledSong, compileSong } from './score';
import { SongCursor } from './sequencer';
import { playVoice } from './synth';

export const TICK_MS = 50;
export const LOOKAHEAD_S = 0.3;
/** Notes later than this behind the clock are dropped (the tab was throttled). */
export const LATE_S = 0.05;

export interface Timers {
  setInterval(fn: () => void, ms: number): unknown;
  clearInterval(id: unknown): void;
}

const defaultTimers: Timers = {
  setInterval: (fn, ms) => globalThis.setInterval(fn, ms),
  clearInterval: (id) => globalThis.clearInterval(id as number),
};

interface Track {
  id: string;
  cursor: SongCursor;
  gain: GainNode;
  channels: Map<string, AudioNode>;
  /** When the track stops being scheduled (after a fade out). */
  stopAt: number;
}

const compiled = new Map<string, CompiledSong>();
function compiledOf(song: SongDef): CompiledSong {
  let c = compiled.get(song.id);
  if (!c || c.song !== song) {
    c = compileSong(song);
    compiled.set(song.id, c);
  }
  return c;
}

export interface PlayOptions {
  /** Fade-in and the fade-out of the track it replaces, seconds (default 0.6). */
  fade?: number;
  /** Start at this audio-clock time (default: now plus a few milliseconds). */
  at?: number;
}

export class MusicPlayer {
  private tracks: Track[] = [];
  private timer: unknown = null;
  /** Scheduler cost: ticks run and their total main-thread time, ms (profiling and tests). */
  readonly stats = { ticks: 0, busyMs: 0, maxMs: 0 };

  constructor(
    private readonly ctx: BaseAudioContext,
    private readonly bus: AudioNode,
    private readonly timers: Timers = defaultTimers,
  ) {}

  /** The id of the track playing (or about to), if any. */
  get current(): string | null {
    const live = this.tracks.filter((t) => t.stopAt === Number.POSITIVE_INFINITY);
    return live.at(-1)?.id ?? null;
  }

  /** Crossfades to `song`; a no-op when it is already the current track. */
  play(song: SongDef, o: PlayOptions = {}): void {
    if (this.current === song.id && o.at === undefined) return;
    const fade = o.fade ?? 0.6;
    const now = this.ctx.currentTime;
    const at = Math.max(o.at ?? now + 0.02, now + 0.005);
    // The old track is silent by the time the new one starts (a stinger runs to its end).
    this.fadeOutAll(fade, o.at === undefined ? now + fade : at);
    const gain = this.ctx.createGain();
    gain.connect(this.bus);
    if (fade > 0 && o.at === undefined) {
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(1, now + fade);
    } else gain.gain.value = 1;
    const channels = new Map<string, AudioNode>();
    let auxIdx = 0;
    for (const [name, v] of Object.entries(song.voices)) {
      const ch = this.ctx.createGain();
      ch.gain.value = v.gain;
      const pan = channelPan(name, v.wave, v.pan, auxIdx++);
      if (pan !== 0 && typeof this.ctx.createStereoPanner === 'function') {
        const p = this.ctx.createStereoPanner();
        p.pan.value = pan;
        ch.connect(p).connect(gain);
      } else ch.connect(gain);
      channels.set(name, ch);
    }
    this.tracks.push({
      id: song.id,
      cursor: new SongCursor(compiledOf(song), at),
      gain,
      channels,
      stopAt: Number.POSITIVE_INFINITY,
    });
    this.tick();
    this.ensureTimer();
  }

  /**
   * Plays a one-shot piece (a battle stinger or a fanfare) now, then `next` from the beat the
   * one-shot ends on. Returns the audio-clock time the one-shot ends.
   */
  playThen(oneShot: SongDef, next: SongDef | null, fade = 0.08): number {
    this.play(oneShot, { fade });
    const end = this.tracks.at(-1)?.cursor.endTime ?? this.ctx.currentTime;
    if (next) this.play(next, { at: end, fade: 0 });
    return end;
  }

  /** Fades everything out. */
  stop(fade = 0.5): void {
    this.fadeOutAll(fade, this.ctx.currentTime + fade);
  }

  /** Ramps every live track to silence by `end`. */
  private fadeOutAll(fade: number, end: number): void {
    const now = this.ctx.currentTime;
    for (const t of this.tracks) {
      if (t.stopAt !== Number.POSITIVE_INFINITY) continue;
      const g = t.gain.gain;
      const stopAt = Math.max(now + 0.01, end);
      const start = Math.max(now, stopAt - Math.max(0.01, fade));
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.setValueAtTime(g.value, start);
      g.linearRampToValueAtTime(0, stopAt);
      t.stopAt = stopAt;
    }
  }

  /** Schedules what is due; drops finished tracks. Public for tests. */
  tick(): void {
    const t0 = typeof performance === 'undefined' ? 0 : performance.now();
    this.schedule();
    if (t0) {
      const ms = performance.now() - t0;
      this.stats.ticks++;
      this.stats.busyMs += ms;
      this.stats.maxMs = Math.max(this.stats.maxMs, ms);
    }
  }

  private schedule(): void {
    const now = this.ctx.currentTime;
    const until = now + LOOKAHEAD_S;
    for (const t of this.tracks) {
      const notes = t.cursor.take(Math.min(until, t.stopAt), now - LATE_S);
      const voices = t.cursor.c.song.voices;
      for (const n of notes) {
        const voice = voices[n.channel];
        const out = t.channels.get(n.channel);
        if (!voice || !out) continue;
        const start = Math.max(n.time, now);
        if (n.drum) {
          playVoice(this.ctx, out, voice, { drum: n.drum }, start, n.dur);
        } else {
          // Gentle note breathing (slight gate separation on non-pad voices) so phrases articulate
          // crisply like classic handheld RPG scores instead of droning continuously.
          const gate = voice.wave === 'pad' ? n.dur : Math.max(0.035, n.dur * 0.88 - 0.008);
          // Scale chord note velocity by 1/sqrt(count) so 3-note chords never blast 3x louder,
          // and add a subtle 7ms micro-strum for warm polyphonic shimmer.
          const count = n.midi.length;
          const vel = count > 1 ? 1 / Math.sqrt(count) : 1;
          for (let i = 0; i < count; i++) {
            const m = n.midi[i] as number;
            const strum = count > 1 && voice.wave !== 'pad' ? i * 0.007 : 0;
            playVoice(this.ctx, out, voice, { midi: m }, start + strum, Math.max(0.03, gate - strum), vel);
          }
        }
      }
    }
    const keep: Track[] = [];
    for (const t of this.tracks) {
      const over = t.stopAt <= now || (t.cursor.done && t.cursor.endTime + 2 <= now);
      if (over) {
        t.gain.disconnect();
        for (const ch of t.channels.values()) ch.disconnect();
      } else keep.push(t);
    }
    this.tracks = keep;
    if (!this.tracks.length && this.timer !== null) {
      this.timers.clearInterval(this.timer);
      this.timer = null;
    }
  }

  private ensureTimer(): void {
    if (this.timer === null) this.timer = this.timers.setInterval(() => this.tick(), TICK_MS);
  }

  dispose(): void {
    if (this.timer !== null) this.timers.clearInterval(this.timer);
    this.timer = null;
    for (const t of this.tracks) t.gain.disconnect();
    this.tracks = [];
  }
}

/**
 * Stereo placement for a song channel: widens subtle explicit pans and gives unpanned melodic,
 * harmonic and arpeggio voices natural L/R separation while keeping bass, drums and stereo pads
 * anchored in the centre.
 */
function channelPan(name: string, wave: string, explicit: number | undefined, idx: number): number {
  if (explicit !== undefined && explicit !== 0) {
    return Math.max(-0.62, Math.min(0.62, explicit * 1.45));
  }
  if (wave === 'drums' || wave === 'pad') return 0;
  const low = name.toLowerCase();
  if (low.includes('bass') || low.includes('sub') || low.includes('drum') || low.includes('kit')) return 0;
  if (low.includes('lead') || low.includes('melody') || low.includes('main')) return 0.16;
  if (low.includes('echo') || low.includes('counter') || low.includes('harm')) return -0.36;
  if (low.includes('arp') || low.includes('bell') || low.includes('chime')) return 0.36;
  if (low.includes('chord') || low.includes('stab') || low.includes('comp')) return -0.3;
  return idx % 2 === 0 ? 0.24 : -0.24;
}
