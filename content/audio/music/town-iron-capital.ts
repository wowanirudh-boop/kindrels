import type { SongDef } from '../../../src/contracts/audio';
import { BASS, BELL, FLUTE, KEYS, KIT } from '../voices';

export const TOWN_IRON_CAPITAL: SongDef = {
  id: 'town-iron-capital',
  title: 'Foundry Bells at Shift Change',
  bpm: 94,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: KEYS,
    harmony: { ...BELL, gain: 0.085, pan: -0.18 },
    bass: BASS,
    drums: KIT,
    answer: { ...FLUTE, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'F4:2 E4 D4:2 A4 F4:2 | E4:3 C4 A4:2 r:2 | D4:3 F4 Bb4:2 A4:2 | E4:4 r:4 | D4 F4:2 A4 D5:2 C5:2 | A4:2 G4 F4:2 A4 C4:2 | D4:2 G4:2 Bb4 A4 G4:2 | A4:4 r:4',
      harmony:
        'r D4+F4:2 r A3 r D4+F4:2 | r C4+E4:2 r A3 r C4+E4:2 | r D4+F4:2 r Bb3 r D4+F4:2 | A3+C#4+E4:8 | r D4+F4:2 r A3 r D4+F4:2 | r C4+F4:2 r A3 r C4+F4:2 | r Bb3+D4:2 r G3 r Bb3+D4:2 | A3+C#4+E4:8',
      bass: 'D3:2 r A3 r D3:2 r | A2:2 r E3 r A2:2 r | Bb2:2 r F3 r Bb2:2 r | A2:3 r:5 | D3:2 r A3 r D3:2 r | F2:2 r C3 r F2:2 r | G2:2 r D3 r G2:2 r | A2:3 r:5',
      drums:
        'k:4 t:2 r:2 | k:4 t:2 r:2 | k:4 t:2 r:2 | k:4 r:2 t:2 | k:4 t:2 r:2 | k:4 t:2 r:2 | k:4 t:2 r:2 | k:4 r:2 t:2',
      answer: 'r:8 | r:8 | r:8 | r:4 C#5:2 A4 C#4 | r:8 | r:8 | r:8 | r:4 C#5:2 A4 C#4',
    },
    b: {
      lead: 'Bb4:2 F4 D4:2 F4 Bb4:2 | G4:2 C4:2 E4:3 G4 | A4:3 G4 F4:2 C4:2 | D4:4 r:4 | D4:2 Bb4:2 A4 G4 D4:2 | F4:2 A4:2 D5:3 A4 | E4:2 C#4:2 A4:2 E4:2 | D4:5 r:3',
      harmony:
        'D4+F4:4 r Bb3 D4 r | G3:2 C4:2 E4:3 C4 | C4+F4:4 r A3 C4 r | A3+D4+F4:8 | Bb3+D4:4 r G3 Bb3 r | A3:2 D4:2 F4:3 D4 | C#4+E4:4 r A3 C#4 r | A3+D4+F4:8',
      bass: 'Bb2:4 F3:2 r F3 | C3:4 G3:2 r G3 | F2:4 C3:2 r C3 | D3:3 r:5 | G2:4 D3:2 r D3 | D3:4 A3:2 r A3 | A2:4 E3:2 r E3 | D3:3 r:5',
      drums:
        'k:4 t:2 r:2 | k:4 t:2 r:2 | k:4 t:2 r:2 | k:4 r:2 t:2 | k:4 t:2 r:2 | k:4 t:2 r:2 | k:4 t:2 r:2 | k:4 r:2 t:2',
      answer: 'F4:3 D4 Bb3:3 r | r:8 | r:8 | r:4 D5:2 A4 D4 | D4:3 Bb3 G3:3 r | r:8 | r:8 | r:4 D5:2 A4 D4',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'D minor, 4/4',
    motif: 'Two uneven descending phrases and a reply from a distant shift bell soften the factory rhythm.',
    originality:
      'Original Kindrels score. The keys line was written over Dm – Am – Bb – A, with a separate bell accompaniment.',
  },
};
