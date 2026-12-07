/** Title screen: a heroic D-major call to set out across the eight lands; a brass-like fanfare intro, then the loop. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, barsOf, KIT, LEAD, PAD, rep, STAB } from '../voices';

/** Galloping root-and-fifth bass. */
const gal = (r: string, f: string) => `${r}:3 ${r}:3 ${r}:2 ${f}:3 ${f}:3 ${f}:2`;
/** Off-beat chord stabs. */
const off = (c: string) => rep(`r:2 ${c}:2`, 4);
/** The intro's three-hit call. */
const hit = (c: string) => `${c}:3 ${c}:3 ${c}:2 r:8`;

const D = 'D4+F#4+A4';
const BM = 'D4+F#4+B4';
const G = 'D4+G4+B4';
const A = 'C#4+E4+A4';
const FSM = 'C#4+F#4+A4';
const EM = 'E4+G4+B4';

const BEAT = 'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2';
const FILL = 'k:2 h:2 s:2 h:2 s s s s t:2 o:2';

export const TITLE: SongDef = {
  id: 'title',
  title: 'Eight Horizons',
  bpm: 116,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.21 },
    stab: { ...STAB, gain: 0.1, pan: -0.25 },
    pad: { ...PAD, gain: 0.12, pan: 0.25 },
    bass: { ...BASS, gain: 0.55 },
    drums: { ...KIT, gain: 0.38 },
  },
  sections: {
    intro: {
      lead: bars(
        'A4:3 E5:3 D5:2 r:8',
        'G4:3 D5:3 C5:2 r:8',
        'F#4:3 E5:3 D5:2 r:8',
        'A4:2 B4:2 C#5:2 E5:2 G5:4 E5:4',
      ),
      stab: bars(hit(D), hit('C4+E4+G4'), hit('B3+D4+G4'), 'r:16'),
      pad: bars('D3+A3:16', 'C3+G3:16', 'G2+D3:16', 'A2+E3:16'),
      bass: bars('D2:3 D2:3 D2:2 r:8', 'C2:3 C2:3 C2:2 r:8', 'G1:3 G1:3 G1:2 r:8', 'A1:16'),
      drums: bars('k:3 k:3 s:2 r:8', 'k:3 k:3 s:2 r:8', 'k:3 k:3 s:2 r:8', rep('s', 16)),
    },
    a: {
      lead: bars(
        'A4:3 F#5:1 E5:4 D5:2 E5:2 B4:4',
        'D5:3 B5:1 A5:4 F#5:4 G5:2 F#5:2',
        'G5:2 A5:2 B5:4 D6:4 B5:4',
        'A5:8 E5:4 C#5:4',
        'A4:3 F#5:1 E5:4 D5:2 E5:2 F#5:2 A5:2',
        'C#6:4 A5:2 F#5:2 C#6:4 E6:4',
        'D6:6 B5:2 G5:4 A5:4',
        'E6:4 C#6:4 A5:8',
      ),
      stab: bars(off(D), off(BM), off(G), off(A), off(D), off(FSM), off(G), off(A)),
      pad: bars(
        'D3+A3:16',
        'B2+F#3:16',
        'G2+D3:16',
        'A2+E3:16',
        'D3+A3:16',
        'F#2+C#3:16',
        'G2+D3:16',
        'A2+E3:16',
      ),
      bass: bars(
        gal('D2', 'A2'),
        gal('B1', 'F#2'),
        gal('G1', 'D2'),
        gal('A1', 'E2'),
        gal('D2', 'A2'),
        gal('F#2', 'C#3'),
        gal('G1', 'D2'),
        gal('A1', 'E2'),
      ),
      drums: bars(barsOf(BEAT, 7), FILL),
    },
    b: {
      lead: bars(
        'B5:6 A5:2 G5:4 E5:4',
        'C#6:6 B5:2 A5:4 E5:4',
        'A5:6 F#5:2 C#6:8',
        'D6:4 C#6:2 B5:2 F#5:8',
        'G5:2 A5:2 B5:4 D6:4 E6:4',
        'E6:6 D6:2 C#6:4 A5:4',
        'B5:4 D6:4 C#6:4 E6:4',
        'D6:12 r:4',
      ),
      stab: bars(
        off(EM),
        off(A),
        off(FSM),
        off(BM),
        off(G),
        off(A),
        `r:2 ${G}:2 r:2 ${G}:2 r:2 ${A}:2 r:2 ${A}:2`,
        `${D}:4 r:12`,
      ),
      pad: bars(
        'E3+B3:16',
        'A2+E3:16',
        'F#2+C#3:16',
        'B2+F#3:16',
        'G2+D3:16',
        'A2+E3:16',
        'G2+D3:8 A2+E3:8',
        'D3+A3:16',
      ),
      bass: bars(
        gal('E2', 'B2'),
        gal('A1', 'E2'),
        gal('F#2', 'C#3'),
        gal('B1', 'F#2'),
        gal('G1', 'D2'),
        gal('A1', 'E2'),
        'G1:3 G1:3 G1:2 A1:3 A1:3 A1:2',
        'D2:4 r:4 A1:4 C#2:4',
      ),
      drums: bars(barsOf(BEAT, 7), 'k:4 r:4 s s s s t:2 o:2'),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'D major (intro passes through C major), 4/4',
    motif:
      'A dotted leap of a major sixth (A4–F#5) that lands on the ninth, E, before stepping down; repeated a third higher over B minor (D5–B5 landing on A, the seventh). The intro calls are a fifth or seventh leap onto a ninth that resolves down a step.',
    originality:
      'Composed from scratch for this game: a three-hit fanfare on I–bVII–IV–V for the intro, then a I–vi–IV–V loop whose B section climbs through ii, V, iii and vi before a IV–V–I cadence. The contour was written fresh and is not derived from any existing title theme or film score. After an integrator review flagged the rising tonic-triad horn call of the first draft as too stock, the intro calls and the main motif were rewritten: no phrase climbs a plain tonic arpeggio, and each call leaps a sixth or seventh in a dotted rhythm onto a non-chord tone (a ninth or a seventh) that then resolves by step.',
  },
};
