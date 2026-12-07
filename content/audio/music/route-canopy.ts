/** Canopy routes: an urgent jungle run in C minor; mallets play three-against-four over a busy kit. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, LEAD, MALLET, rep } from '../voices';

/** Three notes cycling through a whole bar of sixteenths: a three-against-four mallet line. */
const tri = (a: string, b: string, c: string) => `${rep(`${a} ${b} ${c}`, 5)} ${a}`;
/** The same cycle for half a bar (eight sixteenths). */
const triHalf = (a: string, b: string, c: string) => `${a} ${b} ${c} ${a} ${b} ${c} ${a} ${b}`;
/** Dotted eighths in a low mallet: five against the bar, then a pickup. */
const dots = (x: string, y: string) => `${x}:3 ${y}:3 ${x}:3 ${y}:3 ${x}:3 ${y}`;
/** A pushing bass for half a bar: root, root, octave. */
const pushHalf = (root: string, high: string) => `${root}:3 ${root}:3 ${high}:2`;
/** The full-bar bass: 3+3+2, then root, fifth, octave, fifth in eighths. */
const push = (root: string, fifth: string, high: string) =>
  `${pushHalf(root, high)} ${root}:2 ${fifth}:2 ${high}:2 ${fifth}:2`;

const RUN = 'k h t s h t k h t k s t h t s o';
const RUN_FILL = 'k t t s t t k t s s t t s s t o';

export const ROUTE_CANOPY: SongDef = {
  id: 'route-canopy',
  title: 'Sinkhole Scramble',
  bpm: 126,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.2, pan: 0.1 },
    mallet: { ...MALLET, gain: 0.32, pan: -0.3 },
    wood: { ...MALLET, gain: 0.22, env: { a: 0.002, d: 0.18, s: 0, r: 0.05 }, pan: 0.35 },
    bass: { ...BASS, gain: 0.55 },
    drums: { ...KIT, gain: 0.42 },
  },
  sections: {
    intro: {
      mallet: bars(tri('G4', 'C5', 'Eb5'), tri('G4', 'C5', 'Eb5')),
      bass: bars('r:16', push('C2', 'G2', 'C3')),
      drums: bars(RUN, RUN_FILL),
    },
    a: {
      lead: bars(
        'C5:2 Eb5 G5 r C6:2 G5 Bb5:2 G5 Eb5:2 C5:3',
        'Ab5:3 G5 Eb5:2 C5:2 Eb5:3 G5 Ab5:4',
        'Bb5:2 F5 D5 r F5:2 Bb5 D6:3 C6 Bb5:2 F5:2',
        'G5:6 Eb5 D5 C5:8',
        'C5:2 Eb5 G5 r C6:2 G5 Eb6:3 D6 C6:4',
        'C6:2 Ab5 Eb5 r Ab5:2 C6 Eb6:4 C6:4',
        'F5:2 Ab5 C6 Ab5:2 F5:2 D5:2 G5 B5 D6:2 B5:2',
        'C6:4 G5:4 C5:4 r:4',
      ),
      mallet: bars(
        tri('G4', 'C5', 'Eb5'),
        tri('Ab4', 'C5', 'Eb5'),
        tri('F4', 'Bb4', 'D5'),
        tri('G4', 'C5', 'Eb5'),
        tri('G4', 'C5', 'Eb5'),
        tri('Ab4', 'C5', 'Eb5'),
        `${triHalf('F4', 'Ab4', 'C5')} ${triHalf('G4', 'B4', 'D5')}`,
        tri('G4', 'C5', 'Eb5'),
      ),
      bass: bars(
        push('C2', 'G2', 'C3'),
        push('Ab1', 'Eb2', 'Ab2'),
        push('Bb1', 'F2', 'Bb2'),
        push('C2', 'G2', 'C3'),
        push('C2', 'G2', 'C3'),
        push('Ab1', 'Eb2', 'Ab2'),
        `${pushHalf('F1', 'F2')} ${pushHalf('G1', 'G2')}`,
        'C2:3 C2:3 C3:2 G1:8',
      ),
      drums: bars(RUN, RUN, RUN, RUN_FILL, RUN, RUN, RUN, RUN_FILL),
    },
    b: {
      lead: bars(
        'Eb5:4 Ab5:4 C6:6 Bb5 Ab5',
        'G5:4 Eb5:4 Bb4:8',
        'D5:4 F5:4 Bb5:6 C6 D6',
        'Eb6:8 D6:2 C6:2 G5:4',
        'C6:2 Ab5 Eb5 C6:2 Ab5 Eb5 Ab5:4 C6:4',
        'Bb5:2 G5 Eb5 Bb5:2 G5 Eb5 G5:4 Bb5:4',
        'Ab5:3 G5 F5:2 C5:2 F5:3 G5 Ab5:4',
        'G5:4 B5:4 D6:4 r:4',
      ),
      mallet: bars(
        tri('Ab4', 'C5', 'Eb5'),
        tri('G4', 'Bb4', 'Eb5'),
        tri('F4', 'Bb4', 'D5'),
        tri('G4', 'C5', 'Eb5'),
        tri('Ab4', 'C5', 'Eb5'),
        tri('G4', 'Bb4', 'Eb5'),
        tri('F4', 'Ab4', 'C5'),
        tri('G4', 'B4', 'D5'),
      ),
      wood: bars(
        dots('Ab3', 'Eb4'),
        dots('Eb3', 'Bb3'),
        dots('Bb3', 'F4'),
        dots('C4', 'G4'),
        dots('Ab3', 'Eb4'),
        dots('Eb3', 'Bb3'),
        dots('F3', 'C4'),
        dots('G3', 'D4'),
      ),
      bass: bars(
        push('Ab1', 'Eb2', 'Ab2'),
        push('Eb2', 'Bb2', 'Eb3'),
        push('Bb1', 'F2', 'Bb2'),
        push('C2', 'G2', 'C3'),
        push('Ab1', 'Eb2', 'Ab2'),
        push('Eb2', 'Bb2', 'Eb3'),
        push('F1', 'C2', 'F2'),
        push('G1', 'D2', 'G2'),
      ),
      drums: bars(RUN, RUN, RUN, RUN_FILL, RUN, RUN, RUN, RUN_FILL),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'C minor (B section through E-flat major, half cadence on G)',
    motif:
      'A quick C–E-flat–G scramble up to the top C that drops back through B-flat, over mallets cycling three notes against four.',
    originality:
      'Composed from scratch for this game over i–VI–VII–i and VI–III–VII–i–iv–V, with a three-against-four mallet cycle and a dotted-eighth counter-mallet for polyrhythm. Not derived from any existing game, film or traditional music; it avoids the stock tribal-drum-and-chant jungle cliché.',
  },
};
