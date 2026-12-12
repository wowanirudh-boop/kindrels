import type { SongDef } from '../../../src/contracts/audio';
import { BASS, KEYS, PLUCK } from '../voices';

export const TOWN_TIDEWATER: SongDef = {
  id: 'town-tidewater',
  title: 'Stilts and Market Boats',
  bpm: 76,
  beatsPerBar: 2,
  stepsPerBeat: 3,
  voices: { lead: KEYS, harmony: { ...PLUCK, gain: 0.085, pan: -0.18 }, bass: BASS },
  sections: {
    a: {
      lead: 'A4:2 C4 F4:2 G4 | E4:3 G4:2 r | F4:2 A4 D5:2 C5 | Bb4:3 r:3 | A4:2 G4 F4:2 C4 | E4:2 F4 A4:2 r | D4:2 G4 Bb4 A4 G4 | E4:3 r:3',
      harmony:
        'r A3 C4 F4:2 C4 | G3 C4 E4:2 C4:2 | r A3 D4 F4:2 D4 | Bb3+D4+F4:6 | r A3 C4 F4:2 C4 | A3 C4 E4:2 C4:2 | r G3 Bb3 D4:2 Bb3 | G3+C4+E4:6',
      bass: 'F2:2 r C3:2 r | C3:2 r G3:2 r | D3:2 r A3:2 r | Bb2:3 r:3 | F2:2 r C3:2 r | A2:2 r E3:2 r | G2:2 r D3:2 r | C3:3 r:3',
    },
    b: {
      lead: 'D4 F4 Bb4 A4:2 F4 | G4:2 A4 C5:3 | C5:2 A4 E4:2 G4 | F4:3 A4:2 r | G4:2 D4 F4 G4 Bb4 | A4:2 G4 F4:2 D4 | E4 G4 C4 E4:2 G4 | F4:4 r:2',
      harmony:
        'r Bb3 D4 F4:2 D4 | G3 C4 E4:2 C4:2 | r A3 C4 E4:2 C4 | A3+D4+F4:6 | r G3 Bb3 D4:2 Bb3 | A3 C4 F4:2 C4:2 | r G3 C4 E4:2 C4 | A3+C4+F4:6',
      bass: 'Bb2:2 r F3:2 r | C3:2 r G3:2 r | A2:2 r E3:2 r | D3:3 r:3 | G2:2 r D3:2 r | F2:2 r C3:2 r | C3:2 r G3:2 r | F2:3 r:3',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'F major, 6/8',
    motif: 'A rocking low C pickup and two short answers trace boats pulling away from the pier.',
    originality:
      'Original Kindrels score. The keys line was written over F – C – Dm – Bb, with a separate pluck accompaniment.',
  },
};
