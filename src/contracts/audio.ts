/**
 * Music and sound-effect data (track A1). Everything is synthesised in code with Web Audio:
 * there are no sample files. Songs are notes per channel, written as short text lines so a
 * piece reads like a score and tests can check every bar.
 *
 * Note text (one string per channel and section):
 * - Tokens are separated by spaces; `|` marks a bar line, and every bar must fill the meter.
 * - A note is a pitch and an optional length in steps: `C5`, `F#4:2`, `Bb3:8`. Without a length
 *   the token lasts one step. A step is `1 / stepsPerBeat` of a beat.
 * - `r` (or `r:4`) is a rest; `~` (or `~:2`) holds the previous note longer (a tie).
 * - On a drum channel the "pitches" are the drum names of `DRUM_HITS`: `k`, `s`, `h`, `o`, `t`.
 * - Chords: `C4+E4+G4:4` sounds the pitches together.
 */

/** Synth voices. `pad` is a soft, slow, filtered pair of detuned oscillators. */
export const VOICE_WAVES = ['pulse', 'triangle', 'noise', 'pad', 'sine', 'drums'] as const;
export type VoiceWave = (typeof VOICE_WAVES)[number];

/** Duty cycles of the pulse voice: thin (12.5%), hollow (25%) or square (50%). */
export const PULSE_DUTIES = [0.125, 0.25, 0.5] as const;
export type PulseDuty = (typeof PULSE_DUTIES)[number];

/** Drum hits for a `drums` channel: kick, snare, closed hat, open hat, tom. */
export const DRUM_HITS = ['k', 's', 'h', 'o', 't'] as const;
export type DrumHit = (typeof DRUM_HITS)[number];

/** Attack, decay and release in seconds; sustain is a level 0..1. */
export interface Envelope {
  a: number;
  d: number;
  s: number;
  r: number;
}

export interface Vibrato {
  /** Hz. */
  rate: number;
  /** Cents either side of the pitch. */
  depth: number;
  /** Seconds after the note starts before the vibrato begins. */
  delay?: number;
}

export interface VoiceDef {
  /** Optional sine partials, from the fundamental upward, for pitched instruments. */
  harmonics?: readonly number[];
  wave: VoiceWave;
  /** Pulse only (default 0.5). */
  duty?: PulseDuty;
  env: Envelope;
  /** Channel level 0..1 before the music gain. */
  gain: number;
  vibrato?: Vibrato;
  /** Pad and pulse: detune of the second oscillator, cents (pad default 8). */
  detune?: number;
  /** Pad: low-pass cutoff in Hz (default 1800). */
  cutoff?: number;
  /** Stereo position -1..1 (default 0). */
  pan?: number;
}

/** One section's notes per channel; a missing channel rests for the whole section. */
export type SectionDef = Readonly<Record<string, string>>;

export interface SongDef {
  id: string;
  title: string;
  /** Beats per minute. */
  bpm: number;
  /** Beats in a bar. */
  beatsPerBar: number;
  /** Steps per beat: 4 for straight sixteenths, 3 for a lilting triple feel. */
  stepsPerBeat: 2 | 3 | 4;
  /** Channel name → voice. */
  voices: Readonly<Record<string, VoiceDef>>;
  /** Section name → notes. */
  sections: Readonly<Record<string, SectionDef>>;
  /** The sections in play order. */
  order: readonly string[];
  /**
   * Index into `order` where the loop restarts once the end is reached. Sections before it play
   * once (an intro). `null` for a one-shot piece (fanfares, jingles, stingers).
   */
  loopFrom: number | null;
  /** Provenance, mirrored in planning/audio/register.md. */
  meta: SongMeta;
}

export interface SongMeta {
  key: string;
  motif: string;
  /** How the piece was written and why it is not derived from existing music. */
  originality: string;
}

/** One layer of a sound effect: a tone (or noise burst) with an optional pitch slide. */
export interface SfxLayer {
  wave: Exclude<VoiceWave, 'drums' | 'pad'>;
  duty?: PulseDuty;
  /** Start, seconds from the trigger. */
  at: number;
  /** Length, seconds (before the release). */
  dur: number;
  /** Start frequency, Hz (for noise: the band-pass centre). */
  freq: number;
  /** End frequency of a slide, Hz. */
  to?: number;
  /** Peak level 0..1. */
  gain: number;
  /** Attack and release, seconds (defaults 0.004 and 0.03). */
  a?: number;
  r?: number;
}

export interface SfxDef {
  id: string;
  layers: readonly SfxLayer[];
  /** For a looping effect (the low-HP warning): seconds between repeats. */
  repeatEvery?: number;
}
