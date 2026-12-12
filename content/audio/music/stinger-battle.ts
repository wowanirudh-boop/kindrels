import type { SongDef } from '../../../src/contracts/audio';
import { BASS, PLUCK, REED } from '../voices';

export const STINGER_BATTLE: SongDef = {
  id: 'stinger-battle',
  title: 'Gauntlet Thrown',
  bpm: 148,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: { lead: REED, harmony: { ...PLUCK, gain: 0.1, pan: -0.18 }, bass: BASS },
  sections: {
    a: {
      lead: 'B4 G4 E4:2 r E4 G4 B4 | F#4:2 Eb4:2 B4:3 r',
      harmony: 'G3:2 B3:2 E4:2 B3:2 | B3+Eb4+F#4:8',
      bass: 'E2:3 r B2:2 r:2 | B2:3 r:5',
    },
  },
  order: ['a'],
  loopFrom: null,
  meta: {
    key: 'E minor, 4/4',
    motif: 'A quick downward flick reverses course before the battle opens.',
    originality:
      'Original Kindrels score. The reed line was written over Em – B, with a separate pluck accompaniment.',
  },
};
