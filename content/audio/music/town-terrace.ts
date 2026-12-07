/** Terrace Highlands town: an unhurried pentatonic flute over open-fifth drones, for monasteries and rope bridges. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, MALLET, PAD } from '../voices';

/** A held open fifth for half a bar, then root and fifth plucked again. */
const fifth = (root: string, top: string) => `${root}+${top}:8 ${root}:4 ${top}:4`;

const D = fifth('D2', 'A2');
const G = fifth('G1', 'D2');
const Bm = fifth('B1', 'F#2');
const A = fifth('A1', 'E2');
const Em = fifth('E2', 'B2');

const PD = 'D4+F#4+A4:16';
const PG = 'G3+B3+D4:16';
const PBm = 'B3+D4+F#4:16';
const PA = 'A3+D4+E4:8 A3+C#4+E4:8';
const PEm = 'G3+B3+E4:16';

const BEAT = 'k r r r h r r r t r r h h r r r';
const TURN = 'k r r r h r r r t r t r t r h r';

export const TOWN_TERRACE: SongDef = {
  id: 'town-terrace',
  title: 'Prayer Flags Above the Clouds',
  bpm: 92,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: {
      wave: 'pulse',
      duty: 0.5,
      env: { a: 0.04, d: 0.15, s: 0.7, r: 0.15 },
      gain: 0.17,
      vibrato: { rate: 5, depth: 18, delay: 0.2 },
      pan: 0.1,
    },
    echo: { ...MALLET, gain: 0.22, pan: -0.3 },
    pad: { ...PAD, gain: 0.14, cutoff: 1200 },
    bass: { ...BASS, gain: 0.52, env: { a: 0.02, d: 0.2, s: 0.85, r: 0.2 } },
    drums: { ...KIT, gain: 0.26 },
  },
  sections: {
    intro: {
      echo: bars('r:8 A4:4 D5:4', 'E5:4 D5:4 A4:8'),
      pad: bars(PD, PD),
      bass: bars(D, D),
      drums: bars(BEAT, TURN),
    },
    a: {
      lead: bars(
        'A4:4 B4:2 D5:2 E5:6 D5:2',
        'F#5:4 E5:2 D5:2 B4:4 A4:4',
        'B4:2 D5:2 G5:4 E5:4 D5:2 B4:2',
        'A4:12 r:4',
        'B4:4 D5:2 F#5:2 A5:6 F#5:2',
        'G5:4 E5:2 D5:2 B4:4 D5:4',
        'E5:6 D5:2 B4:4 E5:4',
        'D5:12 r:4',
      ),
      echo: bars('r:16', 'r:16', 'r:16', 'r:8 D5:2 E5:2 F#5:4', 'r:16', 'r:16', 'r:16', 'r:8 A4:2 B4:2 A4:4'),
      pad: bars(PD, PD, PG, PD, PBm, PG, PA, PD),
      bass: bars(D, D, G, D, Bm, G, A, D),
      drums: bars(BEAT, BEAT, BEAT, TURN, BEAT, BEAT, BEAT, TURN),
    },
    b: {
      lead: bars(
        'D5:2 E5:2 G5:4 B5:6 A5:2',
        'A5:4 F#5:4 E5:2 D5:2 A4:4',
        'B4:2 D5:2 E5:4 G5:4 E5:4',
        'F#5:8 D5:4 B4:4',
        'D5:2 E5:2 G5:4 B5:4 A5:2 G5:2',
        'A5:6 F#5:2 E5:4 D5:4',
        'E5:4 A5:4 B5:2 A5:2 E5:4',
        'D5:8 r:4 A4:4',
      ),
      echo: bars('r:16', 'r:16', 'r:16', 'r:8 B4:4 D5:4', 'r:16', 'r:16', 'r:16', 'r:8 F#4:4 r:4'),
      pad: bars(PG, PD, PEm, PBm, PG, PD, PA, PD),
      bass: bars(G, D, Em, Bm, G, D, A, D),
      drums: bars(BEAT, BEAT, BEAT, TURN, BEAT, BEAT, BEAT, TURN),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'D major pentatonic over open-fifth drones, 4/4',
    motif:
      'A rising A–B–D to a held E, falling back by step through the pentatonic; a mallet answers each phrase end.',
    originality:
      'Composed from scratch for this game using only the five pentatonic notes over a slow I–IV–vi–V–I drone progression; the contour (rise to a held ninth, then a stepwise descent) was chosen to suggest a breath over a valley. It is not derived from any existing melody and avoids the stock "mountain flute" glissando cliché.',
  },
};
