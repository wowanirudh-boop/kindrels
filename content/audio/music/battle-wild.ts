import type { SongDef } from '../../../src/contracts/audio';
import { BASS, CHIP, KIT, PLUCK, REED } from '../voices';

export const BATTLE_WILD: SongDef = {
  id: 'battle-wild',
  title: 'Rustle in the Grass',
  bpm: 136,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: CHIP,
    harmony: { ...PLUCK, gain: 0.085, pan: -0.18 },
    bass: BASS,
    drums: KIT,
    answer: { ...REED, gain: 0.105, pan: 0.21 },
  },
  sections: {
    intro: {
      lead: 'r:2 B4 E5 D5:3 B4 G4:2 A4:2 B4:4 | A4:3 G4 F#4:4 r:2 B3:2 D#4:4',
      harmony: 'E4:4 r:2 B3:2 E4:4 r:4 | C4:4 r:4 B3+D#4:6 r:2',
      bass: 'E2:3 r E3:2 B2:2 E2:4 r:4 | C3:6 r:2 B2:4 F#2:4',
      drums: 'k:4 r:4 t:4 s:4 | k:6 s:2 k:4 t:2 s:2',
    },
    a: {
      lead: 'E4:3 B4 E4:4 r:2 G4:2 F#4:2 E4:2 | G4:6 E4:2 C4:4 r:4 | D4:4 A4:2 D4:4 F#4:2 A4:4 | B4:6 F#4:2 D#4:4 r:4 | E4:4 B4:2 E4:4 G4:2 A4:2 B4:2 | D5:6 B4:2 G4:4 r:4 | A4:4 E4:4 C5:4 B4:2 A4:2 | F#4:8 r:8',
      harmony:
        'G3:2 B3:2 r:2 E4:4 B3:2 G3:2 r:2 | G3:2 C4:2 r:2 E4:4 C4:2 G3:2 r:2 | A3:2 D4:2 r:2 F#4:4 D4:2 A3:2 r:2 | B3+D#4+F#4:16 | G3:2 B3:2 r:2 E4:4 B3:2 G3:2 r:2 | G3:2 B3:2 r:2 D4:4 B3:2 G3:2 r:2 | A3:2 C4:2 r:2 E4:4 C4:2 A3:2 r:2 | B3+D#4+F#4:16',
      bass: 'E2:2 r:2 E2:2 B2:4 E2:2 r:2 B2:2 | C3:2 r:2 C3:2 G3:4 C3:2 r:2 G3:2 | D3:2 r:2 D3:2 A3:4 D3:2 r:2 A3:2 | B2:6 r:10 | E2:2 r:2 E2:2 B2:4 E2:2 r:2 B2:2 | G2:2 r:2 G2:2 D3:4 G2:2 r:2 D3:2 | A2:2 r:2 A2:2 E3:4 A2:2 r:2 E3:2 | B2:6 r:10',
      drums:
        'k:4 s:2 k:2 r:4 s:4 | k:4 s:2 k:2 r:4 s:4 | k:4 s:2 k:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4 | k:4 s:2 k:2 r:4 s:4 | k:4 s:2 k:2 r:4 s:4 | k:4 s:2 k:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4',
      answer: 'r:16 | r:16 | r:16 | r:8 D#5:4 B4:2 D#4:2 | r:16 | r:16 | r:16 | r:8 D#5:4 B4:2 D#4:2',
    },
    b: {
      lead: 'G4:4 E4:4 C5:6 B4:2 | A4:2 F#4:2 D4:4 A4:4 F#4:4 | D4:4 F#4:4 B4:6 A4:2 | G4:8 r:8 | A4:4 C5:2 B4:4 A4:2 G4:2 E4:2 | G4:4 E4:4 C4:6 r:2 | B4:4 A4:2 F#4:4 D#4:2 F#4:4 | E4:10 r:6',
      harmony:
        'C4+E4:8 r:2 G3:2 C4:2 r:2 | A3:4 D4:4 F#4:6 D4:2 | D4+F#4:8 r:2 B3:2 D4:2 r:2 | G3+B3+E4:16 | C4+E4:8 r:2 A3:2 C4:2 r:2 | G3:4 C4:4 E4:6 C4:2 | D#4+F#4:8 r:2 B3:2 D#4:2 r:2 | G3+B3+E4:16',
      bass: 'C3:8 G3:4 r:2 G3:2 | D3:8 A3:4 r:2 A3:2 | B2:8 F#3:4 r:2 F#3:2 | E2:6 r:10 | A2:8 E3:4 r:2 E3:2 | C3:8 G3:4 r:2 G3:2 | B2:8 F#3:4 r:2 F#3:2 | E2:6 r:10',
      drums:
        'k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4',
      answer:
        'E4:6 C4:2 G3:6 r:2 | r:16 | r:16 | r:8 B4:4 G4:2 B3:2 | E4:6 C4:2 A3:6 r:2 | r:16 | r:16 | r:8 B4:4 G4:2 B3:2',
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'E minor, 4/4',
    motif: 'Low E and high B bounce back to E. The second strain descends from C over a quieter bass.',
    originality:
      'Original Kindrels score. The chip line was written over Em – C – D – B, with a separate pluck accompaniment.',
  },
};
