/**
 * Voice presets shared by the songs (track A1). A song may use these or define its own; they
 * are plain `VoiceDef` values, so a song can spread one and change a field.
 */
import type { VoiceDef } from '../../src/contracts/audio';

/** A struck, fast-decaying bar: the marimba-like mallet of Tidewater. */
export const MALLET: VoiceDef = { wave: 'triangle', env: { a: 0.004, d: 0.28, s: 0, r: 0.1 }, gain: 0.5 };

/** A warm classic handheld lead (25% pulse) with natural decay and gentle late vibrato. */
export const LEAD: VoiceDef = {
  wave: 'pulse',
  duty: 0.25,
  env: { a: 0.012, d: 0.18, s: 0.42, r: 0.11 },
  gain: 0.2,
  cutoff: 2600,
  vibrato: { rate: 5.2, depth: 10, delay: 0.2 },
};

/** A hollow, round square lead (50% pulse) for warm counter-melodies. */
export const SQUARE: VoiceDef = {
  wave: 'pulse',
  duty: 0.5,
  env: { a: 0.01, d: 0.16, s: 0.36, r: 0.1 },
  gain: 0.16,
  cutoff: 2300,
};

/** A light, plucked 12.5% pulse for sparkling arpeggios and counter-lines. */
export const THIN: VoiceDef = {
  wave: 'pulse',
  duty: 0.125,
  env: { a: 0.005, d: 0.11, s: 0.2, r: 0.06 },
  gain: 0.11,
  cutoff: 2400,
};

/** Crisp, warm off-beat chord stabs. */
export const STAB: VoiceDef = {
  wave: 'pulse',
  duty: 0.25,
  env: { a: 0.005, d: 0.11, s: 0.14, r: 0.07 },
  gain: 0.085,
  cutoff: 2000,
};

/** A round, supportive triangle bass with clean decay. */
export const BASS: VoiceDef = { wave: 'triangle', env: { a: 0.006, d: 0.14, s: 0.58, r: 0.07 }, gain: 0.52 };

/** A soft, wide stereo pad that breathes underneath without droning. */
export const PAD: VoiceDef = {
  wave: 'pad',
  env: { a: 0.4, d: 0.5, s: 0.5, r: 0.7 },
  gain: 0.11,
  cutoff: 1050,
};

/** The softened noise-and-thump kit. */
export const KIT: VoiceDef = { wave: 'drums', env: { a: 0, d: 0, s: 1, r: 0 }, gain: 0.36 };

/** Repeats a note pattern `n` times (a readable shorthand for ostinatos and arpeggios). */
export function rep(pattern: string, n: number): string {
  return Array.from({ length: n }, () => pattern.trim()).join(' ');
}

/** Joins bars with bar lines. */
export function bars(...b: string[]): string {
  return b.map((x) => x.trim()).join(' | ');
}

/** The same bar `n` times, with bar lines. */
export function barsOf(bar: string, n: number): string {
  return bars(...Array.from({ length: n }, () => bar));
}
