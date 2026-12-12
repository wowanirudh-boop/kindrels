import type { SongDef } from '../../../src/contracts/audio';
import { BASS, KEYS, REED } from '../voices';

export const ROUTE_FJORD: SongDef = {
  id: 'route-fjord',
  title: 'Spray over the Skerries',
  bpm: 94,
  beatsPerBar: 2,
  stepsPerBeat: 3,
  voices: { lead: REED, harmony: { ...KEYS, gain: 0.085, pan: -0.18 }, bass: BASS },
  sections: {
    a: {
      lead: 'E4 B4 G4 F#4:2 E4 | A4:2 F#4 D4:3 | G4 A4 B4 D5:2 B4 | A4:3 r:3 | G4:2 E4 C5:2 B4 | A4:2 G4 E4:2 C4 | D4 F#4 A4 D5 A4 F#4 | B4:3 r:3',
      harmony:
        'r G3 B3 E4:2 B3 | A3 D4 F#4:2 D4:2 | r G3 B3 D4:2 B3 | B3+D4+F#4:6 | r G3 C4 E4:2 C4 | A3 C4 E4:2 C4:2 | r A3 D4 F#4:2 D4 | B3+Eb4+F#4:6',
      bass: 'E2:2 r B2:2 r | D3:2 r A3:2 r | G2:2 r D3:2 r | B2:3 r:3 | C3:2 r G3:2 r | A2:2 r E3:2 r | D3:2 r A3:2 r | B2:3 r:3',
    },
    b: {
      lead: 'B4:2 G4 E4:2 B4 | D5:2 B4 G4 A4 B4 | A4:2 D4 F#4:2 A4 | E4:3 r:3 | C4 E4 G4 C5:2 G4 | D4:2 F#4 A4 D5 A4 | F#4:2 Eb4 B4:2 F#4 | E4:4 r:2',
      harmony:
        'r G3 B3 E4:2 B3 | G3 B3 D4:2 B3:2 | r A3 D4 F#4:2 D4 | A3+C4+E4:6 | r G3 C4 E4:2 C4 | A3 D4 F#4:2 D4:2 | r B3 Eb4 F#4:2 Eb4 | G3+B3+E4:6',
      bass: 'E2:2 r B2:2 r | G2:2 r D3:2 r | D3:2 r A3:2 r | A2:3 r:3 | C3:2 r G3:2 r | D3:2 r A3:2 r | B2:2 r F#3:2 r | E2:3 r:3',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'E minor, 6/8',
    motif:
      'A skipping leap to B catches the swell. The later answering phrase begins on the other end of the leap.',
    originality:
      'Original Kindrels score. The reed line was written over Em – D – G – Bm, with a separate keys accompaniment.',
  },
};
