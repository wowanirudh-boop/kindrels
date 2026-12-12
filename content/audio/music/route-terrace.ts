import type { SongDef } from '../../../src/contracts/audio';
import { BASS, BELL, FLUTE, KIT, PLUCK } from '../voices';

export const ROUTE_TERRACE: SongDef = {
  id: 'route-terrace',
  title: 'Switchback Steps',
  bpm: 118,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: FLUTE,
    harmony: { ...PLUCK, gain: 0.085, pan: -0.18 },
    bass: BASS,
    drums: KIT,
    answer: { ...BELL, gain: 0.105, pan: 0.21 },
  },
  sections: {
    a: {
      lead: 'F#4 A4:2 F#4 E4 D4:2 r | G4:3 F#4 E4:2 D4:2 | A4 E4:2 A4 B4:2 C#4:2 | D4:4 r:4 | D4:2 F#4:2 B4:2 A4 G4 | F#4:3 E4 C#4:2 r:2 | D4 G4:2 B4 A4:2 G4:2 | E4:4 r:4',
      harmony:
        'A3:2 D4+F#4:2 r A3 D4:2 | G3:2 B3+D4:2 r G3 B3:2 | A3:2 C#4+E4:2 r A3 C#4:2 | A3+D4+F#4:8 | B3:2 D4+F#4:2 r B3 D4:2 | A3:2 C#4+F#4:2 r A3 C#4:2 | G3:2 B3+D4:2 r G3 B3:2 | A3+C#4+E4:8',
      bass: 'D3:2 r A3 D3:2 r A3 | G2:2 r D3 G2:2 r D3 | A2:2 r E3 A2:2 r E3 | D3:3 r:5 | B2:2 r F#3 B2:2 r F#3 | F#2:2 r C#3 F#2:2 r C#3 | G2:2 r D3 G2:2 r D3 | A2:3 r:5',
      drums:
        'k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:4 r:2 t:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:4 r:2 t:2',
      answer: 'r:8 | r:8 | r:8 | r:4 D5:2 A4 D4 | r:8 | r:8 | r:8 | r:4 C#5:2 A4 C#4',
    },
    b: {
      lead: 'G4:3 B4 E4:2 G4:2 | A4:2 B4 C#5:2 A4 E4:2 | F#4:2 E4 D4:2 F#4 A4:2 | B4:4 r:4 | B4 A4 G4:2 D4:2 B4:2 | E4:2 G4:2 B4:2 G4:2 | A4:3 G4 F#4:2 E4:2 | D4:5 r:3',
      harmony:
        'B3+E4:4 r G3 B3 r | A3:2 C#4:2 E4:3 C#4 | D4+F#4:4 r A3 D4 r | B3+D4+F#4:8 | B3+D4:4 r G3 B3 r | G3:2 B3:2 E4:3 B3 | C#4+E4:4 r A3 C#4 r | A3+D4+F#4:8',
      bass: 'E2:4 B2:2 r B2 | A2:4 E3:2 r E3 | D3:4 A3:2 r A3 | B2:3 r:5 | G2:4 D3:2 r D3 | E2:4 B2:2 r B2 | A2:4 E3:2 r E3 | D3:3 r:5',
      drums:
        'k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:4 r:2 t:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:2 r:2 s:2 r:2 | k:4 r:2 t:2',
      answer: 'E4:3 B3 G3:3 r | r:8 | r:8 | r:4 D5:2 B4 D4 | D4:3 B3 G3:3 r | r:8 | r:8 | r:4 D5:2 A4 D4',
    },
  },
  order: ['a', 'b'],
  loopFrom: 0,
  meta: {
    key: 'D major, 4/4',
    motif: 'A running pair of notes reaches up, then an even four-step descent follows the switchback.',
    originality:
      'Original Kindrels score. The flute line was written over D – G – A – D, with a separate pluck accompaniment.',
  },
};
