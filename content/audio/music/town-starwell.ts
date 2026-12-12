import type { SongDef } from '../../../src/contracts/audio';
import { BASS, BELL, FLUTE, KEYS } from '../voices';

export const TOWN_STARWELL: SongDef = {
  id: 'town-starwell',
  title: 'Lanterns at the Observatory',
  bpm: 78,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: BELL,
    harmony: { ...KEYS, gain: 0.073, pan: -0.18 },
    bass: BASS,
    answer: { ...FLUTE, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'E4:3 A4 C5:3 r | B4:2 G4:2 E4:3 r | A4:3 G4 F4:2 E4:2 | D4:4 r:4 | E4:3 G4 C5:2 B4:2 | A4:2 E4:2 C4:3 r | F4:3 A4 D5:2 C5:2 | B4:4 r:4',
      harmony:
        'A3+C4+E4:6 r:2 | G3:2 B3:2 E4:3 r | A3+C4+F4:6 r:2 | G3+B3+D4:8 | G3+C4+E4:6 r:2 | A3:2 C4:2 E4:3 r | A3+D4+F4:6 r:2 | Ab3+B3+E4:8',
      bass: 'A2:5 r:3 | E2:5 r:3 | F2:5 r:3 | G2:3 r:5 | C3:5 r:3 | A2:5 r:3 | D3:5 r:3 | E2:3 r:5',
      answer: 'r:8 | r:8 | r:8 | r:4 B4:2 G4 B3 | r:8 | r:8 | r:8 | r:4 B4:2 Ab4 B3',
    },
    b: {
      lead: 'C5:2 A4:2 F4:3 A4 | G4:3 D4 B4:2 G4:2 | B4:2 G4:2 E4:2 D4:2 | C4:4 r:4 | D4 E4 F4:2 A4:3 C5 | A4:3 F4 C4:3 r | E4:2 B4:2 Ab4:2 E4:2 | A4:5 r:3',
      harmony:
        'C4+F4:4 r A3 C4 r | G3:2 B3:2 D4:3 B3 | B3+E4:4 r G3 B3 r | A3+C4+E4:8 | D4+F4:4 r A3 D4 r | A3:2 C4:2 F4:3 C4 | B3+E4:4 r Ab3 B3 r | A3+C4+E4:8',
      bass: 'F2:4 C3:2 r C3 | G2:4 D3:2 r D3 | E2:4 B2:2 r B2 | A2:3 r:5 | D3:4 A3:2 r A3 | F2:4 C3:2 r C3 | E2:4 B2:2 r B2 | A2:3 r:5',
      answer: 'F4:3 C4 A3:3 r | r:8 | r:8 | r:4 C5:2 A4 C4 | F4:3 D4 A3:3 r | r:8 | r:8 | r:4 C5:2 A4 C4',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'A minor, 4/4',
    motif: 'A hanging C natural and a soft answering flute mark the slow turn of the observatory.',
    originality:
      'Original Kindrels score. The bell line was written over Am – Em – F – G, with a separate keys accompaniment.',
  },
};
