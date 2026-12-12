import type { SongDef } from '../../../src/contracts/audio';
import { BASS, FLUTE, PLUCK } from '../voices';

export const TOWN_TERRACE: SongDef = {
  id: 'town-terrace',
  title: 'Prayer Flags Above the Clouds',
  bpm: 106,
  beatsPerBar: 3,
  stepsPerBeat: 2,
  voices: { lead: PLUCK, harmony: { ...FLUTE, gain: 0.085, pan: -0.18 }, bass: BASS },
  sections: {
    a: {
      lead: 'B4:2 G4 D4 G4 B4 | C5:3 G4:2 r | B4 A4 G4 D4:2 E4 | F#4:3 r:3 | G4:2 B4 E4:2 F#4 | D4:2 F#4 B4:3 | C5:2 B4 A4 G4 E4 | D4:3 r:3',
      harmony:
        'r:2 B3+D4:2 G3:2 | r:2 C4+E4:2 G3:2 | r:2 B3+D4:2 G3:2 | A3+D4+F#4:6 | r:2 B3+E4:2 G3:2 | r:2 D4+F#4:2 B3:2 | r:2 C4+E4:2 G3:2 | A3+D4+F#4:6',
      bass: 'G2:3 D3:2 r | C3:3 G3:2 r | G2:3 D3:2 r | D3:3 r:3 | E2:3 B2:2 r | B2:3 F#3:2 r | C3:3 G3:2 r | D3:3 r:3',
    },
    b: {
      lead: 'E4:2 G4 C5:2 B4 | A4:2 D4 F#4:2 A4 | B4:3 A4 G4 D4 | E4:3 r:3 | A4:2 E4 C4:2 E4 | F#4 A4 D4 E4:2 F#4 | G4:2 B4 D4:2 A4 | G4:4 r:2',
      harmony:
        'r:2 C4+E4:2 G3:2 | r:2 D4+F#4:2 A3:2 | r:2 B3+D4:2 G3:2 | G3+B3+E4:6 | r:2 C4+E4:2 A3:2 | r:2 D4+F#4:2 A3:2 | r:2 B3+D4:2 G3:2 | G3+B3+D4:6',
      bass: 'C3:3 G3:2 r | D3:3 A3:2 r | G2:3 D3:2 r | E2:3 r:3 | A2:3 E3:2 r | D3:3 A3:2 r | G2:3 D3:2 r | G2:3 r:3',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'G major, 3/4',
    motif: 'The three-beat climb from the valley turns into a high answering call over the terraces.',
    originality:
      'Original Kindrels score. The pluck line was written over G – C – G – D, with a separate flute accompaniment.',
  },
};
