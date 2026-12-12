import type { SongDef } from '../../../src/contracts/audio';
import { BASS, FLUTE, HORN, KIT, PLUCK } from '../voices';

export const ROUTE_FIRST_WILDS: SongDef = {
  id: 'route-first-wilds',
  title: 'Paths Older Than Maps',
  bpm: 99,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: HORN,
    harmony: { ...PLUCK, gain: 0.085, pan: -0.18 },
    bass: BASS,
    drums: KIT,
    answer: { ...FLUTE, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'E4:2 G4:2 B4 A4 G4:2 | A4:3 E4 C#4:2 E4:2 | D4:2 F#4 A4:2 G4 F#4:2 | E4:4 r:4 | G4:2 D4 G4:2 A4 B4:2 | A4:3 F#4 D4:2 r:2 | C#4 E4 A4:2 B4 A4 E4:2 | G4:4 r:4',
      harmony:
        'G3:2 B3+E4:2 r G3 B3:2 | A3:2 C#4+E4:2 r A3 C#4:2 | A3:2 D4+F#4:2 r A3 D4:2 | G3+B3+E4:8 | G3:2 B3+D4:2 r G3 B3:2 | A3:2 D4+F#4:2 r A3 D4:2 | A3:2 C#4+E4:2 r A3 C#4:2 | G3+B3+E4:8',
      bass: 'E2:2 r B2 E2:2 r B2 | A2:2 r E3 A2:2 r E3 | D3:2 r A3 D3:2 r A3 | E2:3 r:5 | G2:2 r D3 G2:2 r D3 | D3:2 r A3 D3:2 r A3 | A2:2 r E3 A2:2 r E3 | E2:3 r:5',
      drums:
        'k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:4 r:2 t:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:4 r:2 t:2',
      answer: 'r:8 | r:8 | r:8 | r:4 B4:2 G4 B3 | r:8 | r:8 | r:8 | r:4 B4:2 G4 B3',
    },
    b: {
      lead: 'B4:3 D4 F#4:2 B4:2 | C#5:2 A4:2 E4:3 r | G4:2 B4:2 D5:2 B4:2 | A4:4 r:4 | G4:3 E4 B4:2 G4:2 | A4:2 C#4:2 E4 A4 B4:2 | A4:2 F#4 D4:2 E4 F#4:2 | E4:5 r:3',
      harmony:
        'D4+F#4:4 r B3 D4 r | A3:2 C#4:2 E4:3 C#4 | B3+D4:4 r G3 B3 r | A3+D4+F#4:8 | B3+E4:4 r G3 B3 r | A3:2 C#4:2 E4:3 C#4 | D4+F#4:4 r A3 D4 r | G3+B3+E4:8',
      bass: 'B2:4 F#3:2 r F#3 | A2:4 E3:2 r E3 | G2:4 D3:2 r D3 | D3:3 r:5 | E2:4 B2:2 r B2 | A2:4 E3:2 r E3 | D3:4 A3:2 r A3 | E2:3 r:5',
      drums:
        'k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:4 r:2 t:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:4 r:2 t:2',
      answer: 'F#4:3 D4 B3:3 r | r:8 | r:8 | r:4 D5:2 A4 D4 | E4:3 B3 G3:3 r | r:8 | r:8 | r:4 B4:2 G4 B3',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'E Dorian, 4/4',
    motif: 'An E minor call passes through bright C sharp in the reply and rests on an open fifth.',
    originality:
      'Original Kindrels score. The horn line was written over Em – A – D – Em, with a separate pluck accompaniment.',
  },
};
