import type { SongDef } from '../../../src/contracts/audio';
import { BASS, CHIP, HORN, KIT, PLUCK } from '../voices';

export const ROUTE_IRON_CAPITAL: SongDef = {
  id: 'route-iron-capital',
  title: 'Ore Carts on the Night Line',
  bpm: 119,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: CHIP,
    harmony: { ...PLUCK, gain: 0.085, pan: -0.18 },
    bass: BASS,
    drums: KIT,
    answer: { ...HORN, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'D4 D4 A4:2 F4:2 E4 D4 | C4:2 E4:2 G4:3 r | F4 F4 D4:2 Bb4:2 A4 F4 | E4:4 r:4 | A4:2 F4 D4:2 F4 A4:2 | G4:2 D4:2 Bb4:2 G4:2 | F4 A4 C5:2 A4 G4 F4:2 | E4:4 r:4',
      harmony:
        'r:2 A3+D4+F4 r:2 D4 D4+F4 r | r:2 G3+C4+E4 r:2 C4 C4+E4 r | r:2 Bb3+D4+F4 r:2 D4 D4+F4 r | A3+C#4+E4:8 | r:2 A3+D4+F4 r:2 D4 D4+F4 r | r:2 G3+Bb3+D4 r:2 Bb3 Bb3+D4 r | r:2 A3+C4+F4 r:2 C4 C4+F4 r | A3+C#4+E4:8',
      bass: 'D3:2 A3 r D3:2 A3 r | C3:2 G3 r C3:2 G3 r | Bb2:2 F3 r Bb2:2 F3 r | A2:3 r:5 | D3:2 A3 r D3:2 A3 r | G2:2 D3 r G2:2 D3 r | F2:2 C3 r F2:2 C3 r | A2:3 r:5',
      drums:
        'k:2 s:2 k:2 t:2 | k:2 s:2 k:2 t:2 | k:2 s:2 k:2 t:2 | k:4 r:2 t:2 | k:2 s:2 k:2 t:2 | k:2 s:2 k:2 t:2 | k:2 s:2 k:2 t:2 | k:4 r:2 t:2',
      answer: 'r:8 | r:8 | r:8 | r:4 C#5:2 A4 C#4 | r:8 | r:8 | r:8 | r:4 C#5:2 A4 C#4',
    },
    b: {
      lead: 'D4:3 F4 Bb4:2 A4:2 | C5:3 A4 F4:2 r:2 | E4:2 G4:2 C5:2 Bb4:2 | A4:4 r:4 | Bb4:2 G4 D4:2 G4 A4:2 | F4 D4:2 F4 Bb4:2 A4:2 | A4:2 E4:2 C#4:2 E4:2 | D4:5 r:3',
      harmony:
        'D4+F4:4 r Bb3 D4 r | A3:2 C4:2 F4:3 C4 | C4+E4:4 r G3 C4 r | A3+D4+F4:8 | Bb3+D4:4 r G3 Bb3 r | Bb3:2 D4:2 F4:3 D4 | C#4+E4:4 r A3 C#4 r | A3+D4+F4:8',
      bass: 'Bb2:4 F3:2 r F3 | F2:4 C3:2 r C3 | C3:4 G3:2 r G3 | D3:3 r:5 | G2:4 D3:2 r D3 | Bb2:4 F3:2 r F3 | A2:4 E3:2 r E3 | D3:3 r:5',
      drums:
        'k:2 s:2 k:2 t:2 | k:2 s:2 k:2 t:2 | k:2 s:2 k:2 t:2 | k:4 r:2 t:2 | k:2 s:2 k:2 t:2 | k:2 s:2 k:2 t:2 | k:2 s:2 k:2 t:2 | k:4 r:2 t:2',
      answer: 'F4:3 D4 Bb3:3 r | r:8 | r:8 | r:4 D5:2 A4 D4 | D4:3 Bb3 G3:3 r | r:8 | r:8 | r:4 D5:2 A4 D4',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'D minor, 4/4',
    motif: 'A double tap and a held fifth turn the rail rhythm into a clipped tune for the night shift.',
    originality:
      'Original Kindrels score. The chip line was written over Dm – C – Bb – A, with a separate pluck accompaniment.',
  },
};
