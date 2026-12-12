import type { SongDef } from '../../../src/contracts/audio';
import { BASS, BELL, KEYS } from '../voices';

export const HEAL: SongDef = {
  id: 'heal',
  title: 'Mended and Well',
  bpm: 112,
  beatsPerBar: 3,
  stepsPerBeat: 2,
  voices: { lead: BELL, harmony: { ...KEYS, gain: 0.1, pan: -0.18 }, bass: BASS },
  sections: {
    a: {
      lead: 'D4 F4 A4:3 r | G4 E4 C5:2 G4:2 | A4:2 F4:3 r',
      harmony: 'r:2 D4+F4:2 Bb3:2 | r:2 C4+E4:2 G3:2 | A3+C4+F4:6',
      bass: 'Bb2:3 F3:2 r | C3:3 G3:2 r | F2:3 r:3',
    },
  },
  order: ['a'],
  loopFrom: null,
  meta: {
    key: 'F major, 3/4',
    motif: 'A gentle high turn answers the first three notes and settles back on F.',
    originality:
      'Original Kindrels score. The bell line was written over Bb – C – F, with a separate keys accompaniment.',
  },
};
