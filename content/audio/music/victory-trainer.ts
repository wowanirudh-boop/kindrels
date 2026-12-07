/** Victory over a trainer: a fuller, prouder fanfare in F major at 150. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, LEAD, PAD, SQUARE } from '../voices';

export const VICTORY_TRAINER: SongDef = {
  id: 'victory-trainer',
  title: 'Well Earned',
  bpm: 150,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.2 },
    harm: { ...SQUARE, gain: 0.09, pan: -0.25 },
    bass: { ...BASS, gain: 0.55 },
    pad: { ...PAD, gain: 0.12, env: { a: 0.08, d: 0.3, s: 0.7, r: 0.6 } },
    drums: { ...KIT, gain: 0.38 },
  },
  sections: {
    fanfare: {
      lead: bars(
        'A5:2 A5 Bb5 C6:4 D6:2 C6:2 Bb5:2 D6:2',
        'D6:3 C6 A5:2 F5:2 E5:2 G5:2 Bb5:2 C6:2',
        'C6:2 E6:2 F6:12',
      ),
      harm: bars(
        'F4+A4:2 r F4+A4 F4+A4:4 F4+Bb4+D5:2 r:2 F4+Bb4+D5:4',
        'F4+A4+D5:2 r:2 F4+A4+D5:4 E4+G4+Bb4:2 r:2 E4+G4+Bb4:4',
        'Bb4+E5:4 A4+C5+F5:12',
      ),
      bass: bars(
        'F2:2 F2 F2 C3:2 F2:2 Bb1:2 Bb1:2 D2:2 F2:2',
        'D2:2 A2:2 D2:2 F2:2 C2:2 G2:2 C3:2 Bb2:2',
        'C3:4 F2:12',
      ),
      pad: bars('F4+A4+C5:8 F4+Bb4+D5:8', 'F4+A4+D5:8 E4+G4+C5:8', 'F4+A4+C5:16'),
      drums: bars('k:2 h s s:2 h:2 k:2 h:2 s:2 h:2', 'k:2 h:2 s:2 h:2 k:2 s s s:2 s s', 'k:4 o:8 r:4'),
    },
  },
  order: ['fanfare'],
  loopFrom: null,
  meta: {
    key: 'F major (I–IV–vi–V7–I), 4/4',
    motif:
      'A repeated-note pickup (A–A–Bb) pushing up to C, a proud D–C–Bb–D answer, then a climb through the C7 chord to a held high F.',
    originality:
      'Written from scratch over I–IV–vi–V7–I: the opening is a repeated-note push and the close a scalewise climb to the leading tone and tonic, not the leaping-fourth or triad-arpeggio openings common to genre victory fanfares. Not derived from existing music.',
  },
};
