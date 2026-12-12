import type { SongDef } from '../../../src/contracts/audio';
import { BASS, KEYS, KIT, PLUCK, REED } from '../voices';

export const ROUTE_TIDEWATER: SongDef = {
  id: 'route-tidewater',
  title: 'Reed Maze Ramble',
  bpm: 112,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: REED,
    harmony: { ...KEYS, gain: 0.085, pan: -0.18 },
    bass: BASS,
    drums: KIT,
    answer: { ...PLUCK, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'G4:2 B4 A4:2 D4 G4:2 | F#4:2 A4:2 D4:2 r:2 | E4 G4:2 A4 B4:2 D5:2 | C5:3 B4 G4:2 r:2 | B4:2 A4 G4:2 D4 B4:2 | A4:2 F#4:2 D4:2 r:2 | E4:2 G4:2 C5:2 B4:2 | A4:4 r:4',
      harmony:
        'r G3 B3+D4:2 r D4 B3:2 | r A3 D4+F#4:2 r F#4 D4:2 | r G3 B3+E4:2 r E4 B3:2 | G3+C4+E4:8 | r G3 B3+D4:2 r D4 B3:2 | r B3 D4+F#4:2 r F#4 D4:2 | r G3 C4+E4:2 r E4 C4:2 | A3+D4+F#4:8',
      bass: 'G2:2 r D3 r G2 D3 r | D3:2 r A3 r D3 A3 r | E2:2 r B2 r E2 B2 r | C3:3 r:5 | G2:2 r D3 r G2 D3 r | B2:2 r F#3 r B2 F#3 r | C3:2 r G3 r C3 G3 r | D3:3 r:5',
      drums:
        'k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:4 r:2 t:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:4 r:2 t:2',
      answer: 'r:8 | r:8 | r:8 | r:4 C5:2 G4 C4 | r:8 | r:8 | r:8 | r:4 D5:2 A4 D4',
    },
    b: {
      lead: 'C4:2 E4 A4:2 G4 E4:2 | D4 F#4:2 A4 D5:3 r | B4:2 G4:2 D4:2 B4:2 | E4:3 G4 B4:2 r:2 | C5:2 B4 A4:2 G4 E4:2 | A4:3 G4 E4:2 C4:2 | D4:2 A4:2 F#4:2 D4:2 | G4:4 r:4',
      harmony:
        'C4+E4:4 r A3 C4 r | A3:2 D4:2 F#4:3 D4 | B3+D4:4 r G3 B3 r | G3+B3+E4:8 | C4+E4:4 r G3 C4 r | A3:2 C4:2 E4:3 C4 | D4+F#4:4 r A3 D4 r | G3+B3+D4:8',
      bass: 'A2:4 E3:2 r E3 | D3:4 A3:2 r A3 | G2:4 D3:2 r D3 | E2:3 r:5 | C3:4 G3:2 r G3 | A2:4 E3:2 r E3 | D3:4 A3:2 r A3 | G2:3 r:5',
      drums:
        'k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:4 r:2 t:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:4 r:2 t:2',
      answer: 'E4:3 C4 A3:3 r | r:8 | r:8 | r:4 B4:2 G4 B3 | E4:3 C4 G3:3 r | r:8 | r:8 | r:4 B4:2 G4 B3',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'G major, 4/4',
    motif: 'Short skips out from G and a dip to D give the reed path a springy walking rhythm.',
    originality:
      'Original Kindrels score. The reed line was written over G – D – Em – C, with a separate keys accompaniment.',
  },
};
