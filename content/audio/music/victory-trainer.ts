import type { SongDef } from '../../../src/contracts/audio';
import { BASS, KEYS, KIT, REED } from '../voices';

export const VICTORY_TRAINER: SongDef = {
  id: 'victory-trainer',
  title: 'Well Earned',
  bpm: 128,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: { lead: REED, harmony: { ...KEYS, gain: 0.1, pan: -0.18 }, bass: BASS, drums: KIT },
  sections: {
    a: {
      lead: 'B4:2 A4 G4:2 D4 G4:2 | F#4 A4 D5:2 A4:3 r | B4:2 A4:2 E4 F#4 E4:2 | D4:6 r:2',
      harmony: 'G3:2 B3+D4:2 r G3 B3:2 | A3:2 D4+F#4:2 r A3 D4:2 | A3:2 C#4+E4:2 r A3 C#4:2 | A3+D4+F#4:8',
      bass: 'G2:2 r D3 G2:2 r D3 | D3:2 r A3 D3:2 r A3 | A2:2 r E3 A2:2 r E3 | D3:3 r:5',
      drums: 'k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:4 r:2 t:2',
    },
  },
  order: ['a'],
  loopFrom: null,
  meta: {
    key: 'D major, 4/4',
    motif: 'The trainer salute starts up high and echoes a fifth lower over the final chord.',
    originality:
      'Original Kindrels score. The reed line was written over G – D – A – D, with a separate keys accompaniment.',
  },
};
