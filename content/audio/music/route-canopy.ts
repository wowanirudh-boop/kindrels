import type { SongDef } from '../../../src/contracts/audio';
import { BASS, CHIP, KIT, PLUCK, REED } from '../voices';

export const ROUTE_CANOPY: SongDef = {
  id: 'route-canopy',
  title: 'Sinkhole Scramble',
  bpm: 116,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: PLUCK,
    harmony: { ...REED, gain: 0.085, pan: -0.18 },
    bass: BASS,
    drums: KIT,
    answer: { ...CHIP, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'C4:2 G4 Eb4 r G4 C4:2 | D4:2 Bb4 F4:2 D4 Bb4:2 | Ab4:2 G4 Eb4:2 C4 Eb4:2 | D4:4 r:4 | G4 Eb4 C4:2 G4:2 Bb4:2 | Ab4:2 F4 C5:2 Ab4 F4:2 | Eb4:2 G4:2 Bb4 G4 Eb4:2 | D4:4 r:4',
      harmony:
        'r G3 C4+Eb4:2 r Eb4 C4:2 | r Bb3 D4+F4:2 r F4 D4:2 | r Ab3 C4+Eb4:2 r Eb4 C4:2 | G3+B3+D4:8 | r G3 C4+Eb4:2 r Eb4 C4:2 | r Ab3 C4+F4:2 r F4 C4:2 | r G3 Bb3+Eb4:2 r Eb4 Bb3:2 | G3+B3+D4:8',
      bass: 'C3:2 r G3 r C3 G3 r | Bb2:2 r F3 r Bb2 F3 r | Ab2:2 r Eb3 r Ab2 Eb3 r | G2:3 r:5 | C3:2 r G3 r C3 G3 r | F2:2 r C3 r F2 C3 r | Eb2:2 r Bb2 r Eb2 Bb2 r | G2:3 r:5',
      drums:
        'k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:4 r:2 t:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:4 r:2 t:2',
      answer: 'r:8 | r:8 | r:8 | r:4 B4:2 G4 B3 | r:8 | r:8 | r:8 | r:4 B4:2 G4 B3',
    },
    b: {
      lead: 'C5:2 Ab4:2 G4:3 Eb4 | D4 F4:2 Bb4 D4:2 F4:2 | G4:3 C4 Eb4:2 G4:2 | Bb4:4 r:4 | F4:2 C5:2 Ab4:2 F4:2 | Eb4:3 Bb4 G4:2 Eb4:2 | D4 B4 G4:2 D4:2 B4:2 | C4:5 r:3',
      harmony:
        'C4+Eb4:4 r Ab3 C4 r | Bb3:2 D4:2 F4:3 D4 | C4+Eb4:4 r G3 C4 r | G3+Bb3+D4:8 | C4+F4:4 r Ab3 C4 r | G3:2 Bb3:2 Eb4:3 Bb3 | B3+D4:4 r G3 B3 r | G3+C4+Eb4:8',
      bass: 'Ab2:4 Eb3:2 r Eb3 | Bb2:4 F3:2 r F3 | C3:4 G3:2 r G3 | G2:3 r:5 | F2:4 C3:2 r C3 | Eb2:4 Bb2:2 r Bb2 | G2:4 D3:2 r D3 | C3:3 r:5',
      drums:
        'k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:4 r:2 t:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:3 t r:2 s:2 | k:4 r:2 t:2',
      answer:
        'Eb4:3 C4 Ab3:3 r | r:8 | r:8 | r:4 Bb4:2 G4 Bb3 | F4:3 C4 Ab3:3 r | r:8 | r:8 | r:4 C5:2 G4 C4',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'C minor, 4/4',
    motif: 'The gap after the third note interrupts the climb, like a hop across an uneven stone path.',
    originality:
      'Original Kindrels score. The pluck line was written over Cm – Bb – Ab – G, with a separate reed accompaniment.',
  },
};
