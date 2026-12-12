import type { SongDef } from '../../../src/contracts/audio';
import { BASS, CHIP, KEYS, KIT, PLUCK } from '../voices';

export const BATTLE_RIVAL: SongDef = {
  id: 'battle-rival',
  title: 'Not You Again!',
  bpm: 148,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: CHIP,
    harmony: { ...KEYS, gain: 0.085, pan: -0.18 },
    bass: BASS,
    drums: KIT,
    answer: { ...PLUCK, gain: 0.105, pan: 0.21 },
  },
  sections: {
    intro: {
      lead: 'D4:2 G4:3 A4 Bb4:2 r:2 A4:2 G4:4 | Eb4:2 G4:3 A4 Bb4:2 A4:4 F#4:4',
      harmony: 'r:2 G3+D4:4 r:4 Bb3+D4:4 r:2 | Eb4:4 G4:4 D4:6 r:2',
      bass: 'G2:4 r:2 D3:2 G2:6 r:2 | Eb3:6 r:2 D3:8',
      drums: 'k:4 r:4 t:4 s:4 | k:4 s:4 r:4 t:4',
    },
    a: {
      lead: 'G4:2 D4:2 G4:4 Bb4:2 A4:2 G4:4 | F4:4 A4:4 C4:4 r:4 | G4:2 Eb4:2 G4:4 C5:2 Bb4:2 G4:4 | A4:6 F#4:2 r:8 | G4:2 D4:2 G4:4 Bb4:2 C5:2 D5:4 | F4:4 D5:4 Bb4:6 r:2 | C5:2 G4:4 Eb4:2 G4:4 C5:4 | A4:8 r:8',
      harmony:
        'r:2 Bb3+D4:4 G3:2 r:2 Bb3+D4:4 Bb3:2 | A3:2 C4:2 F4:4 C4:2 r:2 A3:2 C4:2 | r:2 Bb3+Eb4:4 G3:2 r:2 Bb3+Eb4:4 Bb3:2 | A3+D4+F#4:16 | r:2 Bb3+D4:4 G3:2 r:2 Bb3+D4:4 Bb3:2 | Bb3:2 D4:2 F4:4 D4:2 r:2 Bb3:2 D4:2 | r:2 C4+Eb4:4 G3:2 r:2 C4+Eb4:4 C4:2 | A3+D4+F#4:16',
      bass: 'G2:2 r:2 D3:2 G2:4 r:2 D3:2 r:2 | F2:2 r:2 C3:2 F2:4 r:2 C3:2 r:2 | Eb2:2 r:2 Bb2:2 Eb2:4 r:2 Bb2:2 r:2 | D3:6 r:10 | G2:2 r:2 D3:2 G2:4 r:2 D3:2 r:2 | Bb2:2 r:2 F3:2 Bb2:4 r:2 F3:2 r:2 | C3:2 r:2 G3:2 C3:4 r:2 G3:2 r:2 | D3:6 r:10',
      drums:
        'k:4 s:4 r:2 k:2 t:4 | k:4 s:4 r:2 k:2 t:4 | k:4 s:4 r:2 k:2 t:4 | k:4 r:4 t:2 r:2 s:4 | k:4 s:4 r:2 k:2 t:4 | k:4 s:4 r:2 k:2 t:4 | k:4 s:4 r:2 k:2 t:4 | k:4 r:4 t:2 r:2 s:4',
      answer: 'r:16 | r:16 | r:16 | r:8 D5:4 A4:2 D4:2 | r:16 | r:16 | r:16 | r:8 D5:4 A4:2 D4:2',
    },
    b: {
      lead: 'Bb4:6 G4:2 Eb4:4 G4:4 | A4:4 F4:4 C5:4 A4:4 | Bb4:2 A4:2 G4:4 D4:4 Bb4:4 | A4:6 F#4:2 r:8 | F4:4 Bb4:2 A4:4 F4:2 D4:4 | Eb4:4 G4:4 C5:6 Bb4:2 | A4:4 D4:2 F#4:4 A4:2 F#4:4 | G4:10 r:6',
      harmony:
        'Bb3+Eb4:8 r:2 G3:2 Bb3:2 r:2 | A3:4 C4:4 F4:6 C4:2 | Bb3+D4:8 r:2 G3:2 Bb3:2 r:2 | A3+D4+F#4:16 | D4+F4:8 r:2 Bb3:2 D4:2 r:2 | G3:4 C4:4 Eb4:6 C4:2 | D4+F#4:8 r:2 A3:2 D4:2 r:2 | G3+Bb3+D4:16',
      bass: 'Eb2:8 Bb2:4 r:2 Bb2:2 | F2:8 C3:4 r:2 C3:2 | G2:8 D3:4 r:2 D3:2 | D3:6 r:10 | Bb2:8 F3:4 r:2 F3:2 | C3:8 G3:4 r:2 G3:2 | D3:8 A3:4 r:2 A3:2 | G2:6 r:10',
      drums:
        'k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:6 t:2 r:4 s:4 | k:4 r:4 t:2 r:2 s:4',
      answer:
        'Eb4:6 Bb3:2 G3:6 r:2 | r:16 | r:16 | r:8 D5:4 A4:2 D4:2 | F4:6 D4:2 Bb3:6 r:2 | r:16 | r:16 | r:8 Bb4:4 G4:2 Bb3:2',
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'G minor, 4/4',
    motif: 'A cheeky back-and-forth between G and D climbs an extra step each time the rival answers.',
    originality:
      'Original Kindrels score. The chip line was written over Gm – F – Eb – D, with a separate keys accompaniment.',
  },
};
