import type { SongDef } from '../../../src/contracts/audio';
import { BASS, BELL, FLUTE, KEYS } from '../voices';

export const TITLE: SongDef = {
  id: 'title',
  title: 'Eight Horizons',
  bpm: 102,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: FLUTE,
    harmony: { ...KEYS, gain: 0.085, pan: -0.18 },
    bass: BASS,
    answer: { ...BELL, gain: 0.105, pan: 0.21 },
  },
  sections: {
    intro: {
      lead: 'r:4 A4:2 B4:2 | D5:3 C#5 B4:2 A4:2 | G4:3 A4 F#4:2 E4:2 | A4:4 r:4',
      harmony: 'D4:2 F#4:2 A4:2 D5:2 | B3:2 F#4:2 D4:4 | G3:2 D4:2 B3:2 D4:2 | A3:2 E4:2 C#4:2 E4:2',
      bass: 'D3:6 r:2 | B2:6 r:2 | G2:4 D3:3 r | A2:5 r:3',
      answer: 'F#5:2 E5:2 r:4 | r:8 | r:8 | r:4 E5:2 C#5:2',
    },
    a: {
      lead: 'F#4:3 E4 A4:2 F#4 E4 | C#4:3 D4 E4:2 r:2 | D4:2 F#4 A4 B4:3 A4 | G4:4 r:4 | A4:3 F#4 E4:2 D4:2 | C#4:2 E4:2 F#4:3 r | G4:2 F#4 E4 B4:2 G4:2 | E4:4 r:4',
      harmony:
        'A3:2 D4:2 F#4:2 D4:2 | C#4:2 E4:2 A3:2 C#4:2 | B3:2 D4:2 F#4:2 D4:2 | G3+B3+D4:8 | A3:2 D4:2 F#4:2 D4:2 | C#4:2 F#4:2 A3:2 C#4:2 | G3:2 B3:2 E4:2 B3:2 | A3+C#4+E4:8',
      bass: 'D3:3 r A3:2 r:2 | A2:3 r E3:2 r:2 | B2:3 r F#3:2 r:2 | G2:3 r:5 | D3:3 r A3:2 r:2 | F#2:3 r C#3:2 r:2 | E2:3 r B2:2 r:2 | A2:3 r:5',
      answer: 'r:8 | r:8 | r:8 | r:4 B4:2 A4 G4 | r:8 | r:8 | r:8 | r:4 C#5:2 B4 A4',
    },
    b: {
      lead: 'B4:2 A4 G4:2 F#4 E4:2 | A4:3 E4 F#4:2 G4:2 | A4:2 C#5:2 E4:2 F#4:2 | D4:4 r:4 | D4 E4 G4:2 B4:2 A4:2 | F#4:3 A4 D5:2 A4:2 | E4:2 F#4 G4 E4:2 C#4:2 | D4:5 r:3',
      harmony:
        'B3+D4:4 r G3 B3 r | A3:2 C#4:2 E4:3 C#4 | C#4+F#4:4 r A3 C#4 r | B3+D4+F#4:8 | B3+D4:4 r G3 B3 r | A3:2 D4:2 F#4:3 D4 | C#4+E4:4 r A3 C#4 r | A3+D4+F#4:8',
      bass: 'G2:4 D3:2 r D3 | A2:4 E3:2 r E3 | F#2:4 C#3:2 r C#3 | B2:3 r:5 | G2:4 D3:2 r D3 | D3:4 A3:2 r A3 | A2:4 E3:2 r E3 | D3:3 r:5',
      answer: 'D4:3 B3 G3:3 r | r:8 | r:8 | r:4 D5:2 C#5 B4 | D4:3 B3 G3:3 r | r:8 | r:8 | r:4 F#4:2 E4 D4',
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'D major, 4/4',
    motif:
      'A rising fourth answers a falling step. The second half opens out to high D before the quiet home note.',
    originality:
      'Original Kindrels score. The flute line was written over D – A – Bm – G, with a separate keys accompaniment.',
  },
};
