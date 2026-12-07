/**
 * Voice presets shared by the songs (track A1). A song may use these or define its own; they
 * are plain `VoiceDef` values, so a song can spread one and change a field.
 */
import type { VoiceDef } from '../../src/contracts/audio';

/** A struck, fast-decaying bar: the marimba-like mallet of Tidewater. */
export const MALLET: VoiceDef = { wave: 'triangle', env: { a: 0.003, d: 0.32, s: 0, r: 0.08 }, gain: 0.55 };

/** A bright chip lead (25% pulse) with a late, gentle vibrato. */
export const LEAD: VoiceDef = {
  wave: 'pulse',
  duty: 0.25,
  env: { a: 0.01, d: 0.12, s: 0.6, r: 0.08 },
  gain: 0.22,
  vibrato: { rate: 5.5, depth: 12, delay: 0.18 },
};

/** A square lead, hollow and round (50% pulse). */
export const SQUARE: VoiceDef = {
  wave: 'pulse',
  duty: 0.5,
  env: { a: 0.008, d: 0.1, s: 0.55, r: 0.07 },
  gain: 0.18,
};

/** A thin, buzzy pulse (12.5%) for arpeggios and counter-lines. */
export const THIN: VoiceDef = {
  wave: 'pulse',
  duty: 0.125,
  env: { a: 0.004, d: 0.08, s: 0.4, r: 0.04 },
  gain: 0.13,
};

/** Off-beat chord stabs. */
export const STAB: VoiceDef = {
  wave: 'pulse',
  duty: 0.25,
  env: { a: 0.004, d: 0.1, s: 0.25, r: 0.05 },
  gain: 0.09,
};

/** The triangle bass. */
export const BASS: VoiceDef = { wave: 'triangle', env: { a: 0.005, d: 0.08, s: 0.8, r: 0.04 }, gain: 0.6 };

/** A soft, slow pad. */
export const PAD: VoiceDef = {
  wave: 'pad',
  env: { a: 0.35, d: 0.4, s: 0.7, r: 0.6 },
  gain: 0.16,
  cutoff: 1400,
};

/** The noise-and-thump kit. */
export const KIT: VoiceDef = { wave: 'drums', env: { a: 0, d: 0, s: 1, r: 0 }, gain: 0.45 };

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
