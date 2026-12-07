import { describe, expect, it } from 'vitest';
import type { SongDef } from '../../../src/contracts/audio';
import { compileSong, midiOf, songSeconds } from '../../../src/platform/audio/score';
import { SongCursor } from '../../../src/platform/audio/sequencer';

const VOICE = { wave: 'triangle', env: { a: 0.01, d: 0.1, s: 0.5, r: 0.05 }, gain: 0.5 } as const;
const KIT = { wave: 'drums', env: { a: 0, d: 0, s: 1, r: 0 }, gain: 0.5 } as const;

/** 120 bpm, 4/4, sixteenths: a step is 0.125 s and a bar 2 s. */
const SONG: SongDef = {
  id: 'test',
  title: 'Test',
  bpm: 120,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: { lead: VOICE, drums: KIT },
  sections: {
    intro: { lead: 'C4:16' },
    a: { lead: 'E4:4 G4:4 ~:4 r:4 | C5+E5:16', drums: 'k:4 s:4 k:4 s:4 | k:16' },
  },
  order: ['intro', 'a'],
  loopFrom: 1,
  meta: { key: 'C', motif: 'test', originality: 'test' },
};

describe('score', () => {
  it('reads pitches', () => {
    expect(midiOf('C4')).toBe(60);
    expect(midiOf('A4')).toBe(69);
    expect(midiOf('F#3')).toBe(54);
    expect(midiOf('Bb2')).toBe(46);
    expect(midiOf('H2')).toBeNull();
  });

  it('times notes, ties and chords', () => {
    const c = compileSong(SONG);
    expect(c.stepSec).toBeCloseTo(0.125);
    expect(c.loopStep).toBe(16);
    expect(c.endStep).toBe(48);
    const lead = c.notes.filter((n) => n.channel === 'lead');
    expect(lead.map((n) => [n.step, n.len, n.midi])).toEqual([
      [0, 16, [60]],
      [16, 4, [64]],
      [20, 8, [67]],
      [32, 16, [72, 76]],
    ]);
    expect(songSeconds(c)).toEqual({ total: 6, loop: 4 });
  });

  it('reports short bars, unknown pitches and channels without a voice', () => {
    const bad: SongDef = { ...SONG, sections: { intro: { lead: 'C4:15 | X9', bass: 'C2:16' } } };
    const errors = compileSong.bind(null, bad);
    expect(errors).toThrow(/bar 1 has 15 steps/);
    expect(errors).toThrow(/bad pitch "X9"/);
    expect(errors).toThrow(/no voice "bass"/);
  });
});

describe('SongCursor', () => {
  it('plays the intro once, then loops from the loop point on time', () => {
    const cur = new SongCursor(compileSong(SONG), 10);
    const leadTimes = (until: number) =>
      cur
        .take(until)
        .filter((n) => n.channel === 'lead')
        .map((n) => [n.time, n.pass]);
    expect(leadTimes(12)).toEqual([[10, 0]]);
    expect(leadTimes(16)).toEqual([
      [12, 0],
      [12.5, 0],
      [14, 0],
    ]);
    // Second pass: the loop (bars 2–3) starts at 16, its notes at the same offsets.
    expect(leadTimes(20)).toEqual([
      [16, 1],
      [16.5, 1],
      [18, 1],
    ]);
    expect(leadTimes(22.01)).toEqual([
      [20, 2],
      [20.5, 2],
      [22, 2],
    ]);
  });

  it('hands out each note once however the windows fall', () => {
    const a = new SongCursor(compileSong(SONG), 0);
    const b = new SongCursor(compileSong(SONG), 0);
    const all = a.take(30);
    const pieces = [];
    for (let t = 0.05; t <= 30; t += 0.05) pieces.push(...b.take(t));
    expect(pieces.map((n) => n.time)).toEqual(all.map((n) => n.time));
  });

  it('drops notes the player fell behind on instead of bursting them', () => {
    const cur = new SongCursor(compileSong(SONG), 0);
    const notes = cur.take(5, 4.9);
    expect(notes.every((n) => n.time >= 4.9)).toBe(true);
    expect(cur.take(6.6).map((n) => n.time)).toContain(6);
  });

  it('ends a one-shot', () => {
    const shot = { ...SONG, order: ['a'], loopFrom: null };
    const cur = new SongCursor(compileSong(shot), 1);
    expect(cur.endTime).toBe(5);
    expect(cur.take(100).length).toBe(8);
    expect(cur.done).toBe(true);
    expect(cur.take(200)).toEqual([]);
  });
});
