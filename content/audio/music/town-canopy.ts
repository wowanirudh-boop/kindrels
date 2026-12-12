import type { SongDef } from '../../../src/contracts/audio';
import { BASS, BELL, KEYS, PLUCK } from '../voices';

export const TOWN_CANOPY: SongDef = {
  id: 'town-canopy',
  title: 'Vines over the Sunken Steps',
  bpm: 90,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: KEYS,
    harmony: { ...PLUCK, gain: 0.085, pan: -0.18 },
    bass: BASS,
    answer: { ...BELL, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'E4:2 G4 C4:2 D4 E4:2 | B4:3 G4 E4:2 r:2 | F4:2 E4 D4:2 F4 A4:2 | G4:4 r:4 | A4:2 E4 C4:2 E4 G4:2 | F4:3 A4 C5:2 r:2 | D4:2 F4:2 A4:2 G4 F4 | D4:4 r:4',
      harmony:
        'G3:2 r C4 E4:2 r C4 | G3:2 r B3 E4:2 r B3 | A3:2 r D4 F4:2 r D4 | G3+B3+D4:8 | A3:2 r C4 E4:2 r C4 | A3:2 r C4 F4:2 r C4 | A3:2 r D4 F4:2 r D4 | G3+B3+D4:8',
      bass: 'C3:3 r G3:3 r | E2:3 r B2:3 r | D3:3 r A3:3 r | G2:3 r:5 | A2:3 r E3:3 r | F2:3 r C3:3 r | D3:3 r A3:3 r | G2:3 r:5',
      answer: 'r:8 | r:8 | r:8 | r:4 B4:2 G4 B3 | r:8 | r:8 | r:8 | r:4 B4:2 G4 B3',
    },
    b: {
      lead: 'A4:3 C5 F4:2 G4:2 | E4:2 B4 G4:2 E4 D4:2 | C4:2 E4:2 A4:3 G4 | B4:4 r:4 | F4:2 A4:2 D5:2 A4:2 | C5:3 G4 F4:2 A4:2 | G4:2 B4 D4:2 G4 B4:2 | C5:5 r:3',
      harmony:
        'C4+F4:4 r A3 C4 r | G3:2 B3:2 E4:3 B3 | C4+E4:4 r A3 C4 r | G3+B3+D4:8 | D4+F4:4 r A3 D4 r | A3:2 C4:2 F4:3 C4 | B3+D4:4 r G3 B3 r | G3+C4+E4:8',
      bass: 'F2:4 C3:2 r C3 | E2:4 B2:2 r B2 | A2:4 E3:2 r E3 | G2:3 r:5 | D3:4 A3:2 r A3 | F2:4 C3:2 r C3 | G2:4 D3:2 r D3 | C3:3 r:5',
      answer: 'F4:3 C4 A3:3 r | r:8 | r:8 | r:4 B4:2 G4 B3 | F4:3 D4 A3:3 r | r:8 | r:8 | r:4 C5:2 G4 C4',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'C major, 4/4',
    motif: 'Short falling thirds leave space for little bell replies in the gaps between branches.',
    originality:
      'Original Kindrels score. The keys line was written over C – Em – Dm – G, with a separate pluck accompaniment.',
  },
};
