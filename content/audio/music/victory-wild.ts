import type { SongDef } from '../../../src/contracts/audio';
import { BASS, KEYS, PLUCK } from '../voices';

export const VICTORY_WILD: SongDef = {
  id: 'victory-wild',
  title: 'Dust Settles Gold',
  bpm: 134,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: { lead: KEYS, harmony: { ...PLUCK, gain: 0.1, pan: -0.18 }, bass: BASS },
  sections: {
    a: {
      lead: 'E4 G4:2 C5 B4:2 G4:2 | A4:2 F#4 D4:2 A4 F#4:2 | G4:5 r:3',
      harmony: 'G3:2 C4:2 E4:2 C4:2 | D4:2 F#4:2 A3:2 D4:2 | G3+B3+D4:8',
      bass: 'C3:3 r G3:2 r:2 | D3:3 r A3:2 r:2 | G2:3 r:5',
    },
  },
  order: ['a'],
  loopFrom: null,
  meta: {
    key: 'G major, 4/4',
    motif: 'A small upward hop from the fourth chord settles into a light cadence.',
    originality:
      'Original Kindrels score. The keys line was written over C – D – G, with a separate pluck accompaniment.',
  },
};
