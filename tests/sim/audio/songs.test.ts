import { describe, expect, it } from 'vitest';
import { MUSIC } from '../../../content/audio/music';
import type { SongDef } from '../../../src/contracts/audio';
import { checkSong, compileSong, songSeconds } from '../../../src/platform/audio/score';

const ids = Object.keys(MUSIC);
const song = (id: string) => MUSIC[id] as SongDef;

describe('song data', () => {
  it.each(ids)('%s is well formed (pitches, lengths, every bar full)', (id) => {
    expect(song(id).id).toBe(id);
    expect(checkSong(song(id))).toEqual([]);
  });

  it.each(ids)('%s has a sensible length and loop point', (id) => {
    const c = compileSong(song(id));
    const { total, loop } = songSeconds(c);
    if (c.loopStep === null) expect(total).toBeLessThan(12);
    else {
      expect(loop).toBeGreaterThan(12);
      expect(c.loopStep % c.stepsPerBar).toBe(0);
      expect(c.loopStep).toBeLessThan(c.endStep);
    }
    // Every channel plays something.
    for (const ch of Object.keys(c.song.voices)) expect(c.notes.some((n) => n.channel === ch)).toBe(true);
  });

  it.each(ids)('%s records its provenance', (id) => {
    const m = song(id).meta;
    expect(m.key.length).toBeGreaterThan(3);
    expect(m.motif.length).toBeGreaterThan(10);
    expect(m.originality.length).toBeGreaterThan(30);
  });
});
