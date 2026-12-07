/** Trainer battle: driving and confident, in A minor at 164, with a heroic turn to A major. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, barsOf, KIT, LEAD, rep, STAB } from '../voices';

/** Galloping bass on a root for one bar: long, two short, octave, root. */
const drive = (low: string, high: string) => rep(`${low}:2 ${low} ${low} ${high}:2 ${low}:2`, 2);
/** Root and fifth in eighths for one bar. */
const fifths = (root: string, fifth: string) => rep(`${root}:2 ${fifth}:2`, 4);
/** Off-beat chord stabs for one bar. */
const off = (chord: string) => rep(`r:2 ${chord}:2`, 4);

const AM = 'A4+C5+E5';
const F = 'A4+C5+F5';
const G = 'B4+D5+G5';
const EM = 'B4+E5+G5';
const E = 'G#4+B4+E5';
const C = 'C5+E5+G5';
const DM = 'A4+D5+F5';
const A = 'A4+C#5+E5';

export const BATTLE_TRAINER: SongDef = {
  id: 'battle-trainer',
  title: 'Sleeves Rolled Up',
  bpm: 164,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.2, pan: 0.1 },
    chords: { ...STAB, gain: 0.1, pan: -0.25 },
    bass: { ...BASS, gain: 0.55, env: { a: 0.003, d: 0.06, s: 0.7, r: 0.03 } },
    drums: { ...KIT, gain: 0.4 },
  },
  sections: {
    intro: {
      lead: bars('A4 C5 E5 A5 C5 E5 A5 C6 E5 A5 C6 E6:5', 'E6:2 r:2 B5:2 r:2 G#5:4 B5:4'),
      chords: bars(off(AM), off(E)),
      bass: bars(rep('A1:2 A2:2', 4), rep('E2:2 E3:2', 4)),
      drums: bars('k:2 h:2 s:2 h:2 k:2 h:2 s:2 h:2', 's s s s s:2 s:2 k:2 s:2 o:4'),
    },
    a: {
      lead: bars(
        'A4:2 E5:3 A5:3 G5:2 A5:2 C6:4',
        'C6:3 A5:3 F5:2 G5:2 A5:2 C6:4',
        'B5:3 G5:3 D5:2 E5:2 F5:2 G5:4',
        'E5:6 G5:2 B5:4 r:4',
        'A5:3 C6:3 F6:2 E6:2 D6:2 C6:4',
        'B5:3 D6:3 G6:2 F6:2 E6:2 D6:4',
        'E6:4 D6:2 C6:2 B5:4 G#5:4',
        'A5:8 E5:4 A4:4',
      ),
      chords: bars(off(AM), off(F), off(G), off(EM), off(F), off(G), off(E), off(AM)),
      bass: bars(
        drive('A1', 'A2'),
        drive('F1', 'F2'),
        drive('G1', 'G2'),
        drive('E2', 'E3'),
        drive('F1', 'F2'),
        drive('G1', 'G2'),
        drive('E2', 'E3'),
        drive('A1', 'A2'),
      ),
      drums: barsOf('k:2 h:2 s:2 h k k:2 h:2 s:2 h:2', 8),
    },
    b: {
      lead: bars(
        'A5:6 G5:2 F5:4 A5:4',
        'B5:6 C6:2 D6:8',
        'E6:6 D6:2 C6:4 G5:4',
        'A5:8 C6:4 E6:4',
        'F6:6 E6:2 C6:4 A5:4',
        'D6:6 B5:2 G5:4 D6:4',
        'C#6:4 E6:4 A6:8',
        'A6:12 r:4',
      ),
      chords: bars(off(F), off(G), off(C), off(AM), off(F), off(G), off(A), off(A)),
      bass: bars(
        fifths('F2', 'C3'),
        fifths('G2', 'D3'),
        fifths('C2', 'G2'),
        fifths('A2', 'E3'),
        fifths('F2', 'C3'),
        fifths('G2', 'D3'),
        fifths('A2', 'E3'),
        fifths('A2', 'E3'),
      ),
      drums: barsOf('k:2 h:2 s:2 h:2 k:2 k:2 s:2 o:2', 8),
    },
    c: {
      lead: bars(
        'F5:2 F5 F5 A5:2 F5:2 D6:4 C6:4',
        'D6:2 D6 D6 C6:2 A5:2 F5:4 A5:4',
        'G#5:2 G#5 G#5 B5:2 G#5:2 E6:4 D6:4',
        'E6:2 D6:2 C6:2 B5:2 A5:2 G#5:2 B5:4',
      ),
      chords: bars(off(DM), off(DM), off(E), off(E)),
      bass: bars(drive('D2', 'D3'), drive('D2', 'D3'), drive('E2', 'E3'), drive('E2', 'E3')),
      drums: bars(
        'k:2 h:2 s:2 h k k:2 h:2 s:2 h:2',
        'k:2 h:2 s:2 h k k:2 h:2 s:2 h:2',
        'k:2 s:2 k:2 s:2 k:2 s:2 k:2 s:2',
        's:2 s:2 s:2 s:2 s s s s s s s s',
      ),
    },
  },
  order: ['intro', 'a', 'b', 'c'],
  loopFrom: 1,
  meta: {
    key: 'A minor (harmonic minor colour from G#), turning to A major at the climax; 4/4',
    motif:
      'A low A leaps a fifth and an octave and steps on to a held C; answered by a galloping bass, it climbs to a soaring F–G–A-major peak.',
    originality:
      'Written from scratch for this game: the verse sequences a leap-then-step figure over i–VI–VII, and the chorus climbs bVI–bVII–I to a major tonic. The intro is a rising minor sweep into a dominant chord rather than a descending chromatic run, avoiding the usual battle-intro cliche; no existing theme was used as a model.',
  },
};
