import type { SongDef } from '../../../src/contracts/audio';
import { BASS, HORN, KEYS, KIT, REED } from '../voices';

export const BATTLE_CHAMPIONSHIP: SongDef = {
  id: 'battle-championship',
  title: 'Summit of All Horizons',
  bpm: 139,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: HORN,
    harmony: { ...REED, gain: 0.085, pan: -0.18 },
    bass: BASS,
    drums: KIT,
    answer: { ...KEYS, gain: 0.105, pan: 0.21 },
  },
  sections: {
    intro: {
      lead: 'G4:6 C5:2 Bb4:4 G4:4 | F4:4 Eb4:4 D4:8 | Ab4:6 C5:2 Eb5:4 C5:4 | B4:8 r:4 D4:4',
      harmony: 'C4:4 G4:4 Eb4:4 G4:4 | Bb3:4 D4:4 F4:4 D4:4 | Ab3:4 C4:4 Eb4:4 Ab4:4 | G3+B3+D4:12 r:4',
      bass: 'C3:12 r:4 | Bb2:12 r:4 | Ab2:12 r:4 | G2:6 D3:6 G2:4',
      drums: 'k:8 t:4 s:4 | k:8 r:4 t:4 | k:4 t:4 s:4 r:4 | k:8 t:2 t:2 s:4',
    },
    a: {
      lead: 'G4:6 Eb4:2 C4:4 D4:2 Eb4:2 | F4:4 Eb4:2 C4:4 G4:2 Ab4:4 | Bb4:6 G4:2 Eb4:4 G4:4 | D4:8 r:8 | F4:6 G4:2 Ab4:4 C5:4 | Eb4:4 G4:4 C5:4 Bb4:4 | Ab4:2 G4:2 F4:4 Eb4:4 C4:4 | D4:8 r:8',
      harmony:
        'C4+Eb4:4 r:2 G3:2 C4+Eb4:2 r:2 C4:2 Eb4:2 | C4+Eb4:4 r:2 Ab3:2 C4+Eb4:2 r:2 C4:2 Eb4:2 | Bb3+Eb4:4 r:2 G3:2 Bb3+Eb4:2 r:2 Bb3:2 Eb4:2 | Bb3+D4+F4:16 | C4+F4:4 r:2 Ab3:2 C4+F4:2 r:2 C4:2 F4:2 | C4+Eb4:4 r:2 G3:2 C4+Eb4:2 r:2 C4:2 Eb4:2 | C4+Eb4:4 r:2 Ab3:2 C4+Eb4:2 r:2 C4:2 Eb4:2 | G3+B3+D4:16',
      bass: 'C3:4 C3:2 r:2 G3:2 C3:4 G3:2 | Ab2:4 Ab2:2 r:2 Eb3:2 Ab2:4 Eb3:2 | Eb2:4 Eb2:2 r:2 Bb2:2 Eb2:4 Bb2:2 | Bb2:6 r:10 | F2:4 F2:2 r:2 C3:2 F2:4 C3:2 | C3:4 C3:2 r:2 G3:2 C3:4 G3:2 | Ab2:4 Ab2:2 r:2 Eb3:2 Ab2:4 Eb3:2 | G2:6 r:10',
      drums:
        'k:3 k s:4 k:4 s:2 r:2 | k:3 k s:4 k:4 s:2 r:2 | k:3 k s:4 k:4 s:2 r:2 | k:4 r:4 t:2 r:2 s:4 | k:3 k s:4 k:4 s:2 r:2 | k:3 k s:4 k:4 s:2 r:2 | k:3 k s:4 k:4 s:2 r:2 | k:4 r:4 t:2 r:2 s:4',
      answer: 'r:16 | r:16 | r:16 | r:8 D5:4 Bb4:2 D4:2 | r:16 | r:16 | r:16 | r:8 B4:4 G4:2 B3:2',
    },
    b: {
      lead: 'Eb4:4 Bb4:2 G4:4 Eb4:2 G4:4 | F4:4 D4:4 Bb4:4 F4:4 | G4:4 C5:2 Bb4:4 G4:2 Eb4:4 | D4:8 r:8 | C4:4 Eb4:2 G4:4 Ab4:2 C5:4 | F4:6 Ab4:2 C5:4 Ab4:4 | B4:4 G4:2 D4:4 B4:2 G4:4 | C5:10 r:6',
      harmony:
        'Bb3+Eb4:8 r:2 G3:2 Bb3:2 r:2 | Bb3:4 D4:4 F4:6 D4:2 | C4+Eb4:8 r:2 G3:2 C4:2 r:2 | G3+Bb3+D4:16 | C4+Eb4:8 r:2 Ab3:2 C4:2 r:2 | Ab3:4 C4:4 F4:6 C4:2 | B3+D4:8 r:2 G3:2 B3:2 r:2 | G3+C4+Eb4:16',
      bass: 'Eb2:8 Bb2:4 r:2 Bb2:2 | Bb2:8 F3:4 r:2 F3:2 | C3:8 G3:4 r:2 G3:2 | G2:6 r:10 | Ab2:8 Eb3:4 r:2 Eb3:2 | F2:8 C3:4 r:2 C3:2 | G2:8 D3:4 r:2 D3:2 | C3:6 r:10',
      drums:
        'k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4',
      answer:
        'Eb4:6 Bb3:2 G3:6 r:2 | r:16 | r:16 | r:8 Bb4:4 G4:2 Bb3:2 | Eb4:6 C4:2 Ab3:6 r:2 | r:16 | r:16 | r:8 C5:4 G4:2 C4:2',
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'C minor, 4/4',
    motif:
      'The horn starts on the fifth and folds inward. The last cadence stretches that shape to an octave.',
    originality:
      'Original Kindrels score. The horn line was written over Cm – Ab – Eb – Bb, with a separate reed accompaniment.',
  },
};
