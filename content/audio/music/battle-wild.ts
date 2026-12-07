/** Wild battle: fast, bright and urgent, in E minor at 152. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, barsOf, KIT, LEAD, rep, THIN } from '../voices';

/** Eighth-note octave bass on a root for `n` beats. */
const oct = (low: string, high: string, n: number) => rep(`${low}:2 ${high}:2`, n);
/** Four-note sixteenth arpeggio, `n` times. */
const arp = (notes: string, n: number) => rep(notes, n);

export const BATTLE_WILD: SongDef = {
  id: 'battle-wild',
  title: 'Rustle in the Grass',
  bpm: 152,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.2 },
    arp: { ...THIN, pan: 0.3 },
    bass: { ...BASS, gain: 0.55, env: { a: 0.003, d: 0.06, s: 0.7, r: 0.03 } },
    drums: { ...KIT, gain: 0.42 },
  },
  sections: {
    intro: {
      lead: bars('E5:3 E5:3 E5:2 D5:3 D5:3 G5:2', 'F#5:3 F#5:3 F#5:2 A5:4 B5:4'),
      bass: bars(`${oct('E2', 'E3', 2)} ${oct('D2', 'D3', 2)}`, oct('B1', 'B2', 4)),
      drums: bars('k:3 k:3 s:2 k:3 k:3 s:2', 'k:3 k:3 s:2 s:2 s:2 s s s s'),
    },
    a: {
      lead: bars(
        'B4:2 E5:2 G5:2 F#5 E5 D5:2 E5:2 B4:4',
        'C5:2 E5:2 A5:2 G5 F#5 E5:4 r:4',
        'D5:2 F#5:2 A5:2 B5 A5 G5:2 F#5:2 D5:4',
        'E5:6 F#5:2 G5:4 B5:4',
        'C6:2 B5:2 A5:2 G5:2 A5:4 E5:4',
        'B5:2 A5:2 G5:2 F#5:2 G5:4 D5:4',
        'E5:2 G5:2 C6:4 B5:2 A5:2 F#5:4',
        'F#5:4 D#5:4 E5:8',
      ),
      bass: bars(
        oct('E2', 'E3', 4),
        oct('A1', 'A2', 4),
        oct('D2', 'D3', 4),
        oct('E2', 'E3', 4),
        oct('A1', 'A2', 4),
        oct('G1', 'G2', 4),
        `${oct('C2', 'C3', 2)} ${oct('D2', 'D3', 2)}`,
        `${oct('B1', 'B2', 2)} ${oct('E2', 'E3', 2)}`,
      ),
      drums: barsOf('k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2', 8),
    },
    b: {
      lead: bars(
        'G5:8 A5:4 B5:4',
        'A5:8 G5:4 F#5:4',
        'G5:4 E5:4 B4:8',
        'C5:4 D5:4 E5:4 G5:4',
        'A5:8 B5:4 C6:4',
        'B5:8 A5:4 G5:4',
        'F#5:4 G5:4 A5:4 B5:4',
        'B5:12 r:4',
      ),
      arp: bars(
        arp('C5 E5 G5 E5', 4),
        arp('D5 F#5 A5 F#5', 4),
        arp('E5 G5 B5 G5', 4),
        arp('C5 E5 G5 E5', 4),
        arp('A4 C5 E5 C5', 4),
        arp('B4 D#5 F#5 D#5', 4),
        `${arp('C5 E5 G5 E5', 2)} ${arp('D5 F#5 A5 F#5', 2)}`,
        arp('B4 D#5 F#5 A5', 4),
      ),
      bass: bars(
        oct('C2', 'C3', 4),
        oct('D2', 'D3', 4),
        oct('E2', 'E3', 4),
        oct('C2', 'C3', 4),
        oct('A1', 'A2', 4),
        oct('B1', 'B2', 4),
        `${oct('C2', 'C3', 2)} ${oct('D2', 'D3', 2)}`,
        oct('B1', 'B2', 4),
      ),
      drums: barsOf('k:2 h:2 s:2 h h k:2 h:2 s:2 s h', 8),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'E minor (harmonic minor colour from D#), 4/4',
    motif:
      'Three repeated stabs on E, then on D, rising to a held B; the tune climbs a minor triad and turns on F#–E–D.',
    originality:
      'Written from scratch for this game. The intro is a rhythmic three-hit figure rather than a scale run, so it avoids the descending chromatic openings common to the genre; no existing battle theme was used as a model.',
  },
};
