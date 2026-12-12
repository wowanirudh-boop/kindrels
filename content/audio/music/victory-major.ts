import type { SongDef } from '../../../src/contracts/audio';
import { BASS, BELL, HORN, KEYS } from '../voices';

export const VICTORY_MAJOR: SongDef = {
  id: 'victory-major',
  title: 'Crown of the Horizon',
  bpm: 117,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: HORN,
    harmony: { ...KEYS, gain: 0.1, pan: -0.18 },
    bass: BASS,
    answer: { ...BELL, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'G4:3 D4 B4:2 A4:2 | E4:2 C#5:2 A4:3 r | A4:3 B4 C#5:2 E4:2 | F#4:2 A4:2 D5:3 r | D5:6 r:2',
      harmony:
        'G3:2 B3:2 D4:2 B3:2 | C#4:2 E4:2 A3:2 C#4:2 | C#4:2 E4:2 A3:2 C#4:2 | A3:2 D4:2 F#4:2 D4:2 | A3+D4+F#4:8',
      bass: 'G2:3 r D3:2 r:2 | A2:3 r E3:2 r:2 | A2:3 r E3:2 r:2 | D3:3 r A3:2 r:2 | D3:3 r:5',
      answer: 'r:8 | r:8 | r:8 | r:8 | r:4 D5:2 A4 D4',
    },
  },
  order: ['a'],
  loopFrom: null,
  meta: {
    key: 'D major, 4/4',
    motif: 'The summit fanfare stretches the title cadence through a rising answer and a held high D.',
    originality:
      'Original Kindrels score. The horn line was written over G – A – A – D, with a separate keys accompaniment.',
  },
};
