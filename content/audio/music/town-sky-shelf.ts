import type { SongDef } from '../../../src/contracts/audio';
import { BASS, BELL, FLUTE, KEYS } from '../voices';

export const TOWN_SKY_SHELF: SongDef = {
  id: 'town-sky-shelf',
  title: 'Moorings in Thin Air',
  bpm: 84,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: FLUTE,
    harmony: { ...BELL, gain: 0.073, pan: -0.18 },
    bass: BASS,
    answer: { ...KEYS, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'Ab4:3 F#4 B4:3 E4 | Eb4:2 F#4:2 B4:3 r | E4:2 Ab4 B4:2 Ab4 E4:2 | A4:4 r:4 | B4:2 Ab4:2 F#4:2 E4:2 | Eb4:3 B4 Ab4:3 r | A4:2 Ab4 F#4:2 A4 C#5:2 | B4:4 r:4',
      harmony:
        'Ab3+B3+E4:6 r:2 | B3:2 Eb4:2 F#4:3 r | Ab3+C#4+E4:6 r:2 | A3+C#4+E4:8 | Ab3+B3+E4:6 r:2 | Ab3:2 B3:2 Eb4:3 r | A3+C#4+F#4:6 r:2 | B3+Eb4+F#4:8',
      bass: 'E2:5 r:3 | B2:5 r:3 | C#3:5 r:3 | A2:3 r:5 | E2:5 r:3 | Ab2:5 r:3 | F#2:5 r:3 | B2:3 r:5',
      answer: 'r:8 | r:8 | r:8 | r:4 C#5:2 A4 C#4 | r:8 | r:8 | r:8 | r:4 Eb5:2 B4 Eb4',
    },
    b: {
      lead: 'C#5:2 B4 A4:2 E4 F#4:2 | B4:3 F#4 Eb4:2 r:2 | E4:2 B4 Ab4:2 E4 B4:2 | C#5:4 r:4 | A4:3 Ab4 F#4:2 E4:2 | C#4 E4:2 A4 C#5:2 A4:2 | B4:2 F#4:2 Eb4:2 F#4:2 | E4:5 r:3',
      harmony:
        'C#4+E4:4 r A3 C#4 r | B3:2 Eb4:2 F#4:3 Eb4 | B3+E4:4 r Ab3 B3 r | Ab3+C#4+E4:8 | C#4+F#4:4 r A3 C#4 r | A3:2 C#4:2 E4:3 C#4 | Eb4+F#4:4 r B3 Eb4 r | Ab3+B3+E4:8',
      bass: 'A2:4 E3:2 r E3 | B2:4 F#3:2 r F#3 | E2:4 B2:2 r B2 | C#3:3 r:5 | F#2:4 C#3:2 r C#3 | A2:4 E3:2 r E3 | B2:4 F#3:2 r F#3 | E2:3 r:5',
      answer:
        'E4:3 C#4 A3:3 r | r:8 | r:8 | r:4 C#5:2 Ab4 C#4 | F#4:3 C#4 A3:3 r | r:8 | r:8 | r:4 B4:2 Ab4 B3',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'E major, 4/4',
    motif: 'The floating B returns in different octaves as the harmony changes beneath it.',
    originality:
      'Original Kindrels score. The flute line was written over E – B – C#m – A, with a separate bell accompaniment.',
  },
};
