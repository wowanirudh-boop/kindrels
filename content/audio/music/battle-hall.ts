import type { SongDef } from '../../../src/contracts/audio';
import { BASS, FLUTE, HORN, KEYS, KIT } from '../voices';

export const BATTLE_HALL: SongDef = {
  id: 'battle-hall',
  title: 'The Master Stands Firm',
  bpm: 128,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: HORN,
    harmony: { ...KEYS, gain: 0.085, pan: -0.18 },
    bass: BASS,
    drums: KIT,
    answer: { ...FLUTE, gain: 0.105, pan: 0.21 },
  },
  sections: {
    intro: {
      lead: 'A3:4 D4:6 F4:2 A4:4 | Bb4:6 A4:2 E4:4 C#4:4',
      harmony: 'D4+F4:8 r:4 D4:4 | G3+D4:8 A3+E4:8',
      bass: 'D2:8 A2:4 D3:4 | G2:8 A2:8',
      drums: 't:4 k:8 s:4 | k:4 t:4 k:4 s:4',
    },
    a: {
      lead: 'D4:6 A4:2 F4:4 E4:2 D4:2 | F4:4 D4:4 Bb4:4 r:4 | G4:6 D4:2 G4:4 A4:2 Bb4:2 | A4:8 E4:4 r:4 | F4:4 A4:2 D5:4 C5:2 A4:4 | C5:4 A4:4 F4:4 C4:4 | E4:2 G4:4 E4:2 C5:4 G4:4 | A4:8 r:8',
      harmony:
        'D4+F4:4 r:2 A3:2 D4+F4:2 r:2 D4:2 F4:2 | D4+F4:4 r:2 Bb3:2 D4+F4:2 r:2 D4:2 F4:2 | Bb3+D4:4 r:2 G3:2 Bb3+D4:2 r:2 Bb3:2 D4:2 | A3+C#4+E4:16 | D4+F4:4 r:2 A3:2 D4+F4:2 r:2 D4:2 F4:2 | C4+F4:4 r:2 A3:2 C4+F4:2 r:2 C4:2 F4:2 | C4+E4:4 r:2 G3:2 C4+E4:2 r:2 C4:2 E4:2 | A3+C#4+E4:16',
      bass: 'D3:4 D3:2 r:2 A3:2 D3:4 A3:2 | Bb2:4 Bb2:2 r:2 F3:2 Bb2:4 F3:2 | G2:4 G2:2 r:2 D3:2 G2:4 D3:2 | A2:6 r:10 | D3:4 D3:2 r:2 A3:2 D3:4 A3:2 | F2:4 F2:2 r:2 C3:2 F2:4 C3:2 | C3:4 C3:2 r:2 G3:2 C3:4 G3:2 | A2:6 r:10',
      drums:
        'k:3 k s:4 k:4 s:2 r:2 | k:3 k s:4 k:4 s:2 r:2 | k:3 k s:4 k:4 s:2 r:2 | k:4 r:4 t:2 r:2 s:4 | k:3 k s:4 k:4 s:2 r:2 | k:3 k s:4 k:4 s:2 r:2 | k:3 k s:4 k:4 s:2 r:2 | k:4 r:4 t:2 r:2 s:4',
      answer: 'r:16 | r:16 | r:16 | r:8 C#5:4 A4:2 C#4:2 | r:16 | r:16 | r:16 | r:8 C#5:4 A4:2 C#4:2',
    },
    b: {
      lead: 'Bb4:6 A4:2 F4:4 D4:4 | E4:4 G4:4 C5:6 Bb4:2 | A4:2 F4:4 E4:2 D4:4 F4:4 | E4:8 r:8 | G4:4 D4:4 Bb4:4 A4:2 G4:2 | F4:6 D4:2 Bb4:4 A4:4 | A4:4 E4:4 C#4:4 E4:4 | D4:10 r:6',
      harmony:
        'D4+F4:8 r:2 Bb3:2 D4:2 r:2 | G3:4 C4:4 E4:6 C4:2 | D4+F4:8 r:2 A3:2 D4:2 r:2 | A3+C4+E4:16 | Bb3+D4:8 r:2 G3:2 Bb3:2 r:2 | Bb3:4 D4:4 F4:6 D4:2 | C#4+E4:8 r:2 A3:2 C#4:2 r:2 | A3+D4+F4:16',
      bass: 'Bb2:8 F3:4 r:2 F3:2 | C3:8 G3:4 r:2 G3:2 | D3:8 A3:4 r:2 A3:2 | A2:6 r:10 | G2:8 D3:4 r:2 D3:2 | Bb2:8 F3:4 r:2 F3:2 | A2:8 E3:4 r:2 E3:2 | D3:6 r:10',
      drums:
        'k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4',
      answer:
        'F4:6 D4:2 Bb3:6 r:2 | r:16 | r:16 | r:8 C5:4 A4:2 C4:2 | D4:6 Bb3:2 G3:6 r:2 | r:16 | r:16 | r:8 D5:4 A4:2 D4:2',
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'D minor, 4/4',
    motif: 'Firm dotted calls in the lower register turn into an arch above the repeated D minor chord.',
    originality:
      'Original Kindrels score. The horn line was written over Dm – Bb – Gm – A, with a separate keys accompaniment.',
  },
};
