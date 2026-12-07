/**
 * planning/audio/excerpts.md: the first 8 bars of the lead melody of three representative
 * pieces, as note names with durations, for a by-hand resemblance check. Generated from the
 * song data like the register; `UPDATE_REGISTER=1` rewrites it and the test fails when stale.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MUSIC } from '../../../content/audio/music';
import type { SongDef } from '../../../src/contracts/audio';
import { compileSong } from '../../../src/platform/audio/score';

const PATH = 'planning/audio/excerpts.md';
const PIECES = ['town-tidewater', 'battle-wild', 'title'];
const BARS = 8;
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

function noteName(m: number): string {
  return `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
}

/** Duration names for lengths in sixteenths: w h q e s, a trailing `.` for dotted. */
const DUR: Record<number, string> = {
  1: 's',
  2: 'e',
  3: 'e.',
  4: 'q',
  6: 'q.',
  8: 'h',
  12: 'h.',
  16: 'w',
  24: 'w.',
};

/** A length in steps as note values (ties with `~` when one value does not fit). */
function duration(steps: number, song: SongDef): string {
  // A step is a sixteenth in simple time (4 per beat) and an eighth in compound time (3 or 2).
  let left = steps * (song.stepsPerBeat === 4 ? 1 : 2);
  const parts: string[] = [];
  for (const v of [24, 16, 12, 8, 6, 4, 3, 2, 1])
    while (left >= v) {
      parts.push(DUR[v] as string);
      left -= v;
    }
  return parts.join('~');
}

function meterOf(s: SongDef): string {
  if (s.stepsPerBeat === 3) return `${s.beatsPerBar * 3}/8`;
  if (s.stepsPerBeat === 2) return `${s.beatsPerBar}/4 (eighths)`;
  return `${s.beatsPerBar}/4`;
}

function excerpt(id: string): string {
  const song = MUSIC[id] as SongDef;
  const c = compileSong(song);
  const lead = c.notes.filter((n) => n.channel === 'lead');
  const bars: string[][] = Array.from({ length: BARS }, () => []);
  let at = 0;
  const rest = (from: number, to: number) => {
    // Rests split at bar lines.
    while (from < to && from < BARS * c.stepsPerBar) {
      const bar = Math.floor(from / c.stepsPerBar);
      const end = Math.min(to, (bar + 1) * c.stepsPerBar);
      bars[bar]?.push(`r ${duration(end - from, song)}`);
      from = end;
    }
  };
  for (const n of lead) {
    if (n.step >= BARS * c.stepsPerBar) break;
    if (n.step > at) rest(at, n.step);
    const bar = Math.floor(n.step / c.stepsPerBar);
    bars[bar]?.push(`${n.midi.map(noteName).join('+')} ${duration(n.len, song)}`);
    at = n.step + n.len;
  }
  rest(at, BARS * c.stepsPerBar);
  const sections: string[] = [];
  let bar = 0;
  for (const name of song.order) {
    const len = c.notes.length ? sectionBars(song, name) : 0;
    if (bar >= BARS) break;
    sections.push(`${name} (bars ${bar + 1}–${Math.min(BARS, bar + len)})`);
    bar += len;
  }
  return [
    `## ${id}: "${song.title}"`,
    '',
    `${song.bpm} bpm, ${song.meta.key.includes('/') ? song.meta.key : `${meterOf(song)}, ${song.meta.key}`}. Sections: ${sections.join(', ')}.`,
    '',
    ...bars.map((b, i) => `${i + 1}. ${b.join(', ')}`),
    '',
  ].join('\n');
}

function sectionBars(song: SongDef, name: string): number {
  const one = { ...song, order: [name], loopFrom: null };
  const c = compileSong(one);
  return c.endStep / c.stepsPerBar;
}

function render(): string {
  return [
    '# Melody excerpts for a resemblance check',
    '',
    'The first 8 bars of the lead melody of three representative pieces, generated from the song data',
    'by `tests/sim/audio/excerpts.test.ts` (`UPDATE_REGISTER=1` rewrites it; the test fails when stale).',
    'Durations: w whole, h half, q quarter, e eighth, s sixteenth; `.` dotted; `~` tied; `r` rest.',
    'Chords are joined with `+`. Bars that are all rest are intro bars where only the accompaniment plays.',
    '',
    ...PIECES.map(excerpt),
  ].join('\n');
}

describe('melody excerpts', () => {
  it('match the song data', () => {
    const text = render();
    if (process.env.UPDATE_REGISTER) writeFileSync(PATH, text);
    expect(readFileSync(PATH, 'utf8')).toBe(text);
  });

  it('durations', () => {
    const simple = MUSIC['battle-wild'] as SongDef;
    const compound = MUSIC['town-tidewater'] as SongDef;
    expect(duration(4, simple)).toBe('q');
    expect(duration(3, simple)).toBe('e.');
    expect(duration(5, simple)).toBe('q~s');
    expect(duration(1, compound)).toBe('e');
    expect(duration(3, compound)).toBe('q.');
    expect(duration(6, compound)).toBe('h.');
  });
});
