import type { SongDef } from '../../../src/contracts/audio';
import { BASS, BELL, PLUCK, REED } from '../voices';

export const ROUTE_STARWELL: SongDef = {
  id: 'route-starwell',
  title: 'Caravan Under Still Stars',
  bpm: 104,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: REED,
    harmony: { ...PLUCK, gain: 0.085, pan: -0.18 },
    bass: BASS,
    answer: { ...BELL, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'A4:3 G4 E4:2 C4:2 | D4:2 F4 Bb4:2 A4 F4:2 | E4:3 C4 A4:2 G4:2 | D4:4 r:4 | F4 A4:2 G4 F4:2 C4:2 | E4:2 G4:2 C4:3 r | Bb4:3 A4 F4:2 D4:2 | E4:4 r:4',
      harmony:
        'A3:2 r C4 E4:2 r C4 | Bb3:2 r D4 F4:2 r D4 | A3:2 r C4 E4:2 r C4 | G3+Bb3+D4:8 | A3:2 r C4 F4:2 r C4 | G3:2 r C4 E4:2 r C4 | Bb3:2 r D4 F4:2 r D4 | A3+C4+E4:8',
      bass: 'A2:3 r E3:3 r | Bb2:3 r F3:3 r | A2:3 r E3:3 r | G2:3 r:5 | F2:3 r C3:3 r | C3:3 r G3:3 r | Bb2:3 r F3:3 r | A2:3 r:5',
      answer: 'r:8 | r:8 | r:8 | r:4 Bb4:2 G4 Bb3 | r:8 | r:8 | r:8 | r:4 C5:2 A4 C4',
    },
    b: {
      lead: 'A4:2 D4:2 F4 A4 D5:2 | C5:3 A4 E4:2 r:2 | G4:2 Bb4 A4:2 G4 D4:2 | F4:4 r:4 | A4:3 C4 F4:2 A4:2 | G4:2 D4:2 Bb4:2 G4:2 | F4:2 D4:2 Bb4:3 A4 | A4:5 r:3',
      harmony:
        'D4+F4:4 r A3 D4 r | A3:2 C4:2 E4:3 C4 | Bb3+D4:4 r G3 Bb3 r | Bb3+D4+F4:8 | C4+F4:4 r A3 C4 r | G3:2 Bb3:2 D4:3 Bb3 | D4+F4:4 r Bb3 D4 r | A3+C4+E4:8',
      bass: 'D3:4 A3:2 r A3 | A2:4 E3:2 r E3 | G2:4 D3:2 r D3 | Bb2:3 r:5 | F2:4 C3:2 r C3 | G2:4 D3:2 r D3 | Bb2:4 F3:2 r F3 | A2:3 r:5',
      answer: 'F4:3 D4 A3:3 r | r:8 | r:8 | r:4 D5:2 Bb4 D4 | F4:3 C4 A3:3 r | r:8 | r:8 | r:4 C5:2 A4 C4',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'A Phrygian, 4/4',
    motif: 'A close B flat to A sigh over a slowly rocking pluck evokes a long caravan ride.',
    originality:
      'Original Kindrels score. The reed line was written over Am – Bb – Am – Gm, with a separate pluck accompaniment.',
  },
};
