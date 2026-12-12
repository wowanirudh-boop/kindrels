import type { SongDef } from '../../../src/contracts/audio';
import { BASS, CHIP, KEYS, KIT, REED } from '../voices';

export const BATTLE_TRAINER: SongDef = {
  id: 'battle-trainer',
  title: 'Sleeves Rolled Up',
  bpm: 142,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: REED,
    harmony: { ...KEYS, gain: 0.085, pan: -0.18 },
    bass: BASS,
    drums: KIT,
    answer: { ...CHIP, gain: 0.105, pan: 0.21 },
  },
  sections: {
    intro: {
      lead: 'E4:3 A4 C5:2 B4:2 r:2 A4:4 E4:2 | F4:2 E4:2 D4:3 C4 B3:4 E4:4',
      harmony: 'A3+E4:6 r:2 C4:4 r:4 | D4:4 A3:4 G#3+B3:6 r:2',
      bass: 'A2:6 E3:2 A2:4 r:4 | D3:4 A2:4 E2:8',
      drums: 'k:4 s:4 r:2 k:2 t:4 | k:4 r:2 t:2 k:4 s:4',
    },
    a: {
      lead: 'A4:4 E4:2 A4:2 C5:4 B4:2 A4:2 | C4:4 A4:4 F4:4 r:4 | G4:6 D4:2 B4:4 A4:2 G4:2 | E4:6 G#4:2 B4:4 r:4 | A4:4 E4:2 A4:2 C5:4 D5:2 E5:2 | D5:6 A4:2 F4:4 r:4 | A4:4 G4:2 F4:4 C4:2 A4:4 | G#4:8 r:8',
      harmony:
        'r:2 C4+E4:4 A3:2 r:2 C4+E4:4 C4:2 | A3:2 C4:2 F4:4 C4:2 r:2 A3:2 C4:2 | r:2 B3+D4:4 G3:2 r:2 B3+D4:4 B3:2 | G#3+B3+E4:16 | r:2 C4+E4:4 A3:2 r:2 C4+E4:4 C4:2 | A3:2 D4:2 F4:4 D4:2 r:2 A3:2 D4:2 | r:2 C4+F4:4 A3:2 r:2 C4+F4:4 C4:2 | G#3+B3+E4:16',
      bass: 'A2:2 r:2 E3:2 A2:4 r:2 E3:2 r:2 | F2:2 r:2 C3:2 F2:4 r:2 C3:2 r:2 | G2:2 r:2 D3:2 G2:4 r:2 D3:2 r:2 | E2:6 r:10 | A2:2 r:2 E3:2 A2:4 r:2 E3:2 r:2 | D3:2 r:2 A3:2 D3:4 r:2 A3:2 r:2 | F2:2 r:2 C3:2 F2:4 r:2 C3:2 r:2 | E2:6 r:10',
      drums:
        'k:4 s:4 r:2 k:2 t:4 | k:4 s:4 r:2 k:2 t:4 | k:4 s:4 r:2 k:2 t:4 | k:4 r:4 t:2 r:2 s:4 | k:4 s:4 r:2 k:2 t:4 | k:4 s:4 r:2 k:2 t:4 | k:4 s:4 r:2 k:2 t:4 | k:4 r:4 t:2 r:2 s:4',
      answer: 'r:16 | r:16 | r:16 | r:8 B4:4 G#4:2 B3:2 | r:16 | r:16 | r:16 | r:8 B4:4 G#4:2 B3:2',
    },
    b: {
      lead: 'D4:4 F4:2 A4:4 D5:2 C5:2 A4:2 | B4:6 A4:2 G4:4 D4:4 | E4:2 G4:2 C5:4 B4:4 G4:4 | A4:8 r:8 | C4:2 F4:4 A4:2 C5:4 A4:4 | F4:4 E4:2 D4:4 A4:2 F4:4 | B4:4 G#4:2 E4:4 B4:2 G#4:4 | A4:8 r:8',
      harmony:
        'D4+F4:8 r:2 A3:2 D4:2 r:2 | G3:4 B3:4 D4:6 B3:2 | C4+E4:8 r:2 G3:2 C4:2 r:2 | A3+C4+E4:16 | C4+F4:8 r:2 A3:2 C4:2 r:2 | A3:4 D4:4 F4:6 D4:2 | B3+E4:8 r:2 G#3:2 B3:2 r:2 | A3+C4+E4:16',
      bass: 'D3:8 A3:4 r:2 A3:2 | G2:8 D3:4 r:2 D3:2 | C3:8 G3:4 r:2 G3:2 | A2:6 r:10 | F2:8 C3:4 r:2 C3:2 | D3:8 A3:4 r:2 A3:2 | E2:8 B2:4 r:2 B2:2 | A2:6 r:10',
      drums:
        'k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4',
      answer:
        'F4:6 D4:2 A3:6 r:2 | r:16 | r:16 | r:8 C5:4 A4:2 C4:2 | F4:6 C4:2 A3:6 r:2 | r:16 | r:16 | r:8 C5:4 A4:2 C4:2',
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'A minor, 4/4',
    motif: 'A clipped leap and two quick steps pivot on A. A longer D minor reply gives the opponent space.',
    originality:
      'Original Kindrels score. The reed line was written over Am – F – G – E, with a separate keys accompaniment.',
  },
};
