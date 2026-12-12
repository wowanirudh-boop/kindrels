import type { SongDef } from '../../../src/contracts/audio';
import { BASS, FLUTE, KEYS } from '../voices';

export const TOWN_FJORD: SongDef = {
  id: 'town-fjord',
  title: 'Lanterns on the Herring Quay',
  bpm: 74,
  beatsPerBar: 2,
  stepsPerBeat: 3,
  voices: { lead: FLUTE, harmony: { ...KEYS, gain: 0.085, pan: -0.18 }, bass: BASS },
  sections: {
    a: {
      lead: 'A4:2 F#4 E4:2 D4 | C#4 E4 F#4 A4:2 r | B4:3 A4 G4 D4 | E4:3 r:3 | D4:2 F#4 B4:2 A4 | G4:2 E4 D4:3 | E4:2 G4 B4 A4 G4 | A4:3 r:3',
      harmony:
        'r A3 D4 F#4:2 D4 | A3 C#4 F#4:2 C#4:2 | r G3 B3 D4:2 B3 | A3+C#4+E4:6 | r B3 D4 F#4:2 D4 | G3 B3 D4:2 B3:2 | r G3 B3 E4:2 B3 | A3+C#4+E4:6',
      bass: 'D3:2 r A3:2 r | F#2:2 r C#3:2 r | G2:2 r D3:2 r | A2:3 r:3 | B2:2 r F#3:2 r | G2:2 r D3:2 r | E2:2 r B2:2 r | A2:3 r:3',
    },
    b: {
      lead: 'G4:2 B4 D5:2 B4 | A4:3 F#4:2 E4 | G4 F#4 E4 B4:2 G4 | F#4:3 r:3 | G4:2 D4 B4:2 A4 | F#4:2 E4 D4:2 A4 | E4:2 C#4 E4 F#4 E4 | D4:4 r:2',
      harmony:
        'r G3 B3 D4:2 B3 | A3 D4 F#4:2 D4:2 | r G3 B3 E4:2 B3 | B3+D4+F#4:6 | r G3 B3 D4:2 B3 | A3 D4 F#4:2 D4:2 | r A3 C#4 E4:2 C#4 | A3+D4+F#4:6',
      bass: 'G2:2 r D3:2 r | D3:2 r A3:2 r | E2:2 r B2:2 r | B2:3 r:3 | G2:2 r D3:2 r | D3:2 r A3:2 r | A2:2 r E3:2 r | D3:3 r:3',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'D major, 6/8',
    motif: 'The quay song falls in pairs over a gentle six-eight swell, then briefly rises to D.',
    originality:
      'Original Kindrels score. The flute line was written over D – F#m – G – A, with a separate keys accompaniment.',
  },
};
