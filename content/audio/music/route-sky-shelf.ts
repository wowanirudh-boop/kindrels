import type { SongDef } from '../../../src/contracts/audio';
import { BASS, FLUTE, KEYS, REED } from '../voices';

export const ROUTE_SKY_SHELF: SongDef = {
  id: 'route-sky-shelf',
  title: 'Crosswind Causeways',
  bpm: 114,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: REED,
    harmony: { ...KEYS, gain: 0.085, pan: -0.18 },
    bass: BASS,
    answer: { ...FLUTE, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'A4:3 E4 F#4 A4 B4:2 | Ab4:2 E4:2 B4:2 r:2 | A4:2 C#5:2 F#4:2 E4:2 | D4:4 r:4 | E4:2 A4 B4:2 C#5 A4:2 | Ab4:2 E4:2 C#4:2 Ab4:2 | F#4:2 B4 A4:2 F#4 D4:2 | E4:4 r:4',
      harmony:
        'A3:2 C#4:2 E4:2 C#4:2 | B3:2 E4:2 Ab3:2 B3:2 | A3:2 C#4:2 F#4:2 C#4:2 | A3+D4+F#4:8 | A3:2 C#4:2 E4:2 C#4:2 | C#4:2 E4:2 Ab3:2 C#4:2 | B3:2 D4:2 F#4:2 D4:2 | Ab3+B3+E4:8',
      bass: 'A2:3 r E3:2 r:2 | E2:3 r B2:2 r:2 | F#2:3 r C#3:2 r:2 | D3:3 r:5 | A2:3 r E3:2 r:2 | C#3:3 r Ab3:2 r:2 | B2:3 r F#3:2 r:2 | E2:3 r:5',
      answer: 'r:8 | r:8 | r:8 | r:4 D5:2 A4 D4 | r:8 | r:8 | r:8 | r:4 B4:2 Ab4 B3',
    },
    b: {
      lead: 'F#4 A4 D5:2 C#5:2 A4:2 | B4:3 Ab4 E4:2 r:2 | Ab4:2 C#5:2 B4:2 Ab4:2 | A4:4 r:4 | D4:2 F#4:2 A4 B4 D5:2 | B4:3 A4 F#4:2 D4:2 | E4:3 B4 Ab4:2 E4:2 | A4:5 r:3',
      harmony:
        'D4+F#4:4 r A3 D4 r | Ab3:2 B3:2 E4:3 B3 | C#4+E4:4 r Ab3 C#4 r | A3+C#4+F#4:8 | D4+F#4:4 r A3 D4 r | B3:2 D4:2 F#4:3 D4 | B3+E4:4 r Ab3 B3 r | A3+C#4+E4:8',
      bass: 'D3:4 A3:2 r A3 | E2:4 B2:2 r B2 | C#3:4 Ab3:2 r Ab3 | F#2:3 r:5 | D3:4 A3:2 r A3 | B2:4 F#3:2 r F#3 | E2:4 B2:2 r B2 | A2:3 r:5',
      answer:
        'F#4:3 D4 A3:3 r | r:8 | r:8 | r:4 C#5:2 A4 C#4 | F#4:3 D4 A3:3 r | r:8 | r:8 | r:4 C#5:2 A4 C#4',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'A major, 4/4',
    motif: 'A long start followed by a quick updraft opens a broad melody above gently broken chords.',
    originality:
      'Original Kindrels score. The reed line was written over A – E – F#m – D, with a separate keys accompaniment.',
  },
};
