import type { SongDef } from '../../../src/contracts/audio';
import { BASS, BELL, FLUTE, KEYS } from '../voices';

export const TOWN_FIRST_WILDS: SongDef = {
  id: 'town-first-wilds',
  title: 'Where the First Ones Woke',
  bpm: 82,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: BELL,
    harmony: { ...FLUTE, gain: 0.073, pan: -0.18 },
    bass: BASS,
    answer: { ...KEYS, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'G4:3 E4 D4:2 C4:2 | B4:3 G4 D4:2 r:2 | E4:2 A4:2 C5:3 B4 | G4:4 r:4 | F4:2 A4 C4:2 E4 F4:2 | G4:3 C4 E4:2 r:2 | F4:2 D4 A4:2 G4 F4:2 | D4:4 r:4',
      harmony:
        'G3+C4+E4:6 r:2 | G3:2 B3:2 D4:3 r | A3+C4+E4:6 r:2 | G3+B3+E4:8 | A3+C4+F4:6 r:2 | G3:2 C4:2 E4:3 r | A3+D4+F4:6 r:2 | G3+B3+D4:8',
      bass: 'C3:5 r:3 | G2:5 r:3 | A2:5 r:3 | E2:3 r:5 | F2:5 r:3 | C3:5 r:3 | D3:5 r:3 | G2:3 r:5',
      answer: 'r:8 | r:8 | r:8 | r:4 B4:2 G4 B3 | r:8 | r:8 | r:8 | r:4 B4:2 G4 B3',
    },
    b: {
      lead: 'E4:3 C4 A4:2 B4:2 | C5:2 A4:2 F4:3 r | E4:2 C4:2 G4:2 E4:2 | D4:4 r:4 | C4 F4:2 A4 C5:2 G4:2 | A4:2 D4:2 F4:2 A4:2 | B4:3 G4 D4:2 B4:2 | C5:5 r:3',
      harmony:
        'C4+E4:4 r A3 C4 r | A3:2 C4:2 F4:3 C4 | C4+E4:4 r G3 C4 r | G3+B3+D4:8 | C4+F4:4 r A3 C4 r | A3:2 D4:2 F4:3 D4 | B3+D4:4 r G3 B3 r | G3+C4+E4:8',
      bass: 'A2:4 E3:2 r E3 | F2:4 C3:2 r C3 | C3:4 G3:2 r G3 | G2:3 r:5 | F2:4 C3:2 r C3 | D3:4 A3:2 r A3 | G2:4 D3:2 r D3 | C3:3 r:5',
      answer: 'E4:3 C4 A3:3 r | r:8 | r:8 | r:4 B4:2 G4 B3 | F4:3 C4 A3:3 r | r:8 | r:8 | r:4 C5:2 G4 C4',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'C major, 4/4',
    motif: 'A slow bell reaches down to middle C and the last phrase retraces the shape upwards.',
    originality:
      'Original Kindrels score. The bell line was written over C – G – Am – Em, with a separate flute accompaniment.',
  },
};
