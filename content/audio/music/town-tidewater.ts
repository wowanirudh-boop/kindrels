/** Tidewater town: a marimba-like lilt in 6/8 for the stilt towns and floating markets. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, MALLET, STAB } from '../voices';

// Off-beat chord pairs in 6/8: the bass takes beats 1 and 2, the chord answers after each.
const oom = (chord: string) => `r ${chord}:2 r ${chord}:2`;

export const TOWN_TIDEWATER: SongDef = {
  id: 'town-tidewater',
  title: 'Stilts and Market Boats',
  bpm: 92,
  beatsPerBar: 2,
  stepsPerBeat: 3,
  voices: {
    lead: { ...MALLET, pan: 0.15 },
    echo: { ...MALLET, gain: 0.22, pan: -0.35 },
    chords: { ...STAB, pan: -0.15 },
    bass: BASS,
    drums: { ...KIT, gain: 0.28 },
  },
  sections: {
    intro: {
      chords: bars(oom('F4+A4+C5'), oom('E4+G4+C5')),
      bass: bars('F2:3 C3:3', 'C2:3 G2:3'),
      drums: bars('k h h t h h', 'k h h t h o'),
    },
    a: {
      lead: bars(
        'F5:2 A5 C6:2 A5',
        'G5:3 E5:2 C5',
        'D5:2 F5 A5:2 G5',
        'F5:4 r:2',
        'Bb5:2 A5 G5:2 F5',
        'E5:2 G5 C6:3',
        'A5:2 G5 F5:2 E5',
        'F5:6',
      ),
      echo: bars('r:6', 'r:3 C5:3', 'r:6', 'r:3 A4 C5 D5', 'r:6', 'r:3 G4:3', 'r:6', 'r:3 C5 A4 C5'),
      chords: bars(
        oom('F4+A4+C5'),
        oom('E4+G4+C5'),
        oom('D4+F4+A4'),
        oom('F4+A4+C5'),
        oom('D4+F4+Bb4'),
        oom('E4+G4+C5'),
        oom('D4+F4+Bb4'),
        oom('F4+A4+C5'),
      ),
      bass: bars(
        'F2:3 C3:3',
        'C2:3 G2:3',
        'D2:3 A2:3',
        'F2:3 C3:3',
        'Bb1:3 F2:3',
        'C2:3 G2:3',
        'Bb1:3 C2:3',
        'F2:3 C2:3',
      ),
      drums: bars(
        'k h h t h h',
        'k h h t h h',
        'k h h t h h',
        'k h h t h o',
        'k h h t h h',
        'k h h t h h',
        'k h h t h h',
        'k h t t h o',
      ),
    },
    b: {
      lead: bars(
        'D5 E5 F5 A5:3',
        'G5 F5 E5 C5:3',
        'Bb4 C5 D5 F5:2 E5',
        'D5:6',
        'D5 E5 F5 A5:2 C6',
        'Bb5:3 A5:2 G5',
        'A5:2 F5 G5:2 E5',
        'F5:3 C5:3',
      ),
      echo: bars('r:6', 'r:6', 'r:6', 'r:3 F4 A4 D5', 'r:6', 'r:6', 'r:6', 'r:3 A4:3'),
      chords: bars(
        oom('D4+F4+A4'),
        oom('C4+E4+G4'),
        oom('D4+F4+Bb4'),
        oom('D4+F4+A4'),
        oom('D4+F4+A4'),
        oom('D4+G4+Bb4'),
        oom('E4+G4+C5'),
        oom('F4+A4+C5'),
      ),
      bass: bars(
        'D2:3 A2:3',
        'C2:3 G2:3',
        'Bb1:3 F2:3',
        'D2:3 A2:3',
        'D2:3 F2:3',
        'G1:3 G2:3',
        'C2:3 C3:3',
        'F2:3 C3:3',
      ),
      drums: bars(
        'k h h k h h',
        'k h h t h h',
        'k h h k h h',
        'k h h t t o',
        'k h h k h h',
        'k h h t h h',
        'k h h k h h',
        'k h t t h o',
      ),
    },
  },
  order: ['intro', 'a', 'b', 'a'],
  loopFrom: 1,
  meta: {
    key: 'F major (B section leans on D minor), 6/8',
    motif:
      'Rising F–A–C with a step back to A, answered by a falling G–E–C; mallet echoes fill each phrase end.',
    originality:
      'Written note by note for this game from a plain I–V–vi–I progression in compound time. No existing melody was consulted or adapted; the contour (leap up a third twice, then a stepwise fall) was chosen to sound like swaying boats.',
  },
};
