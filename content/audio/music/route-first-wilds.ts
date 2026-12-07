/** First Wilds routes: an adventurous E Dorian march through the oldest land, with open-fifth pads. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, barsOf, KIT, LEAD, PAD, rep, STAB } from '../voices';

/** Octave-leaping eighth-note bass. */
const oct = (lo: string, hi: string) => rep(`${lo}:2 ${hi}:2`, 4);
/** Off-beat chord stabs. */
const off = (c: string) => rep(`r:2 ${c}:2`, 4);

const EM = 'E4+G4+B4';
const A = 'E4+A4+C#5';
const D = 'D4+F#4+A4';
const G = 'D4+G4+B4';
const BM = 'D4+F#4+B4';

const BEAT = 'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2';
const FILL = 'k:2 h:2 s:2 h:2 s s t t t:2 o:2';

export const ROUTE_FIRST_WILDS: SongDef = {
  id: 'route-first-wilds',
  title: 'Paths Older Than Maps',
  bpm: 108,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.2, pan: 0.1 },
    stab: { ...STAB, gain: 0.1, pan: -0.25 },
    pad: { ...PAD, gain: 0.12, pan: 0.25 },
    bass: { ...BASS, gain: 0.55 },
    drums: { ...KIT, gain: 0.34 },
  },
  sections: {
    intro: {
      stab: bars(off(EM), off(A)),
      pad: bars('E3+B3:16', 'A2+E3:16'),
      bass: bars(oct('E2', 'E3'), oct('A1', 'A2')),
      drums: bars(BEAT, FILL),
    },
    a: {
      lead: bars(
        'E5:3 F#5:1 G5:4 B5:6 A5:2',
        'E5:4 A5:4 C#6:6 B5:2',
        'D6:6 C#6:2 A5:4 F#5:4',
        'G5:4 F#5:2 E5:2 B4:8',
        'E5:3 F#5:1 G5:4 B5:6 D6:2',
        'D6:6 E6:2 D6:4 B5:4',
        'C#6:6 B5:2 A5:4 E5:4',
        'F#5:12 r:4',
      ),
      stab: bars(off(EM), off(A), off(D), off(EM), off(EM), off(G), off(A), off(BM)),
      pad: bars(
        'E3+B3:16',
        'A2+E3:16',
        'D3+A3:16',
        'E3+B3:16',
        'E3+B3:16',
        'G2+D3:16',
        'A2+E3:16',
        'B2+F#3:16',
      ),
      bass: bars(
        oct('E2', 'E3'),
        oct('A1', 'A2'),
        oct('D2', 'D3'),
        oct('E2', 'E3'),
        oct('E2', 'E3'),
        oct('G1', 'G2'),
        oct('A1', 'A2'),
        oct('B1', 'B2'),
      ),
      drums: bars(barsOf(BEAT, 7), FILL),
    },
    b: {
      lead: bars(
        'B4:2 D5:2 G5:4 F#5:2 G5:2 A5:4',
        'C#5:2 E5:2 A5:4 G5:2 A5:2 B5:4',
        'D5:2 F#5:2 B5:8 A5:4',
        'G5:8 E5:8',
        'D6:4 B5:2 G5:2 D6:4 E6:4',
        'F#6:6 E6:2 D6:4 A5:4',
        'E6:4 C#6:2 A5:2 B5:4 C#6:4',
        'G5:2 F#5:2 E5:12',
      ),
      stab: bars(off(G), off(A), off(BM), off(EM), off(G), off(D), off(A), off(EM)),
      pad: bars(
        'G2+D3:16',
        'A2+E3:16',
        'B2+F#3:16',
        'E3+B3:16',
        'G2+D3:16',
        'D3+A3:16',
        'A2+E3:16',
        'E3+B3:16',
      ),
      bass: bars(
        oct('G1', 'G2'),
        oct('A1', 'A2'),
        oct('B1', 'B2'),
        oct('E2', 'E3'),
        oct('G1', 'G2'),
        oct('D2', 'D3'),
        oct('A1', 'A2'),
        oct('E2', 'E3'),
      ),
      drums: bars(barsOf(BEAT, 7), FILL),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'E Dorian (major IV chord, A), 4/4',
    motif:
      'A dotted climb E–F#–G up to a held B, then the same rise lifted onto A major (E–A–C#): the Dorian IV as a bright step forward.',
    originality:
      'Written from scratch for this game: a i–IV–VII–i opening that ends on a v half cadence, then a B section of rising sequences closing IV–i. The melody is built from triad climbs and held peaks; it avoids the common galloping minor-key adventure riff and is not derived from any existing music.',
  },
};
