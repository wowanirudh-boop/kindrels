/** Sky Shelf routes: wind-like sixteenth arpeggios in E lydian between floating islands; airy, uneasy, moving. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, LEAD, PAD, rep, THIN } from '../voices';

/** Wind: five notes up and back down in sixteenths, twice per bar. */
const wind = (a: string, b: string, c: string, d: string, e: string) =>
  rep(`${a} ${b} ${c} ${d} ${e} ${d} ${c} ${b}`, 2);
/** Half a bar of wind (for bars with two chords). */
const gust = (a: string, b: string, c: string, d: string, e: string) =>
  `${a} ${b} ${c} ${d} ${e} ${d} ${c} ${b}`;
/** Eighth-note octave bass for `n` beats. */
const oct = (low: string, high: string, n: number) => rep(`${low}:2 ${high}:2`, n);

export const ROUTE_SKY_SHELF: SongDef = {
  id: 'route-sky-shelf',
  title: 'Crosswind Causeways',
  bpm: 112,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.2, pan: 0.1 },
    wind: { ...THIN, gain: 0.1, pan: -0.4, env: { a: 0.004, d: 0.1, s: 0.3, r: 0.08 } },
    pad: { ...PAD, gain: 0.13, pan: 0.35 },
    bass: { ...BASS, gain: 0.55 },
    drums: { ...KIT, gain: 0.3 },
  },
  sections: {
    intro: {
      wind: bars(wind('E5', 'G#5', 'B5', 'D#6', 'E6'), wind('E5', 'F#5', 'A#5', 'C#6', 'E6')),
      pad: bars('E4+G#4+B4+D#5:16', 'E4+F#4+A#4+C#5:16'),
      bass: bars(oct('E2', 'E3', 4), oct('E2', 'E3', 4)),
      drums: bars('k r r r h r r r k r r r h r r r', 'k r r r h r r r k r h r s r s s'),
    },
    a: {
      lead: bars(
        'B4:2 E5:2 G#5:4 F#5:2 G#5:2 B5:4',
        'A#5:6 G#5:2 F#5:8',
        'E5:2 G#5:2 B5:4 C#6:4 B5:4',
        'A5:6 G#5:2 F#5:4 C#5:4',
        'B4:2 E5:2 G#5:4 B5:2 D#6:2 E6:4',
        'C#6:4 A#5:4 F#5:4 E5:4',
        'G5:6 E5:2 B4:4 C5:4',
        'D#5:4 F#5:4 B5:8',
      ),
      wind: bars(
        wind('E5', 'G#5', 'B5', 'D#6', 'E6'),
        wind('E5', 'F#5', 'A#5', 'C#6', 'E6'),
        wind('C#5', 'E5', 'G#5', 'B5', 'C#6'),
        wind('D5', 'F#5', 'G#5', 'C#6', 'D6'),
        wind('E5', 'G#5', 'B5', 'D#6', 'E6'),
        wind('E5', 'F#5', 'A#5', 'C#6', 'E6'),
        wind('C5', 'E5', 'G5', 'B5', 'C6'),
        wind('B4', 'D#5', 'F#5', 'A5', 'B5'),
      ),
      pad: bars(
        'E4+G#4+B4+D#5:16',
        'E4+F#4+A#4+C#5:16',
        'C#4+E4+G#4+B4:16',
        'D4+F#4+A4+C#5:16',
        'E4+G#4+B4+D#5:16',
        'E4+F#4+A#4+C#5:16',
        'C4+E4+G4+B4:16',
        'B3+D#4+F#4+A4:16',
      ),
      bass: bars(
        oct('E2', 'E3', 4),
        oct('E2', 'E3', 4),
        oct('C#2', 'C#3', 4),
        oct('D2', 'D3', 4),
        oct('E2', 'E3', 4),
        oct('E2', 'E3', 4),
        oct('C2', 'C3', 4),
        oct('B1', 'B2', 4),
      ),
      drums: bars(
        'k r h r s r h r k r h r s r h r',
        'k r h r s r h r k r h r s r h r',
        'k r h r s r h r k r h r s r h r',
        'k r h r s r h r k r h k s r o r',
        'k r h r s r h r k r h r s r h r',
        'k r h r s r h r k r h r s r h r',
        'k r h r s r h r k r h r s r h r',
        'k r h r s r h r k r t r s s s s',
      ),
    },
    b: {
      lead: bars(
        'C#6:6 B5:2 G#5:8',
        'B5:4 D#6:4 F#5:8',
        'E5:4 G#5:4 C#6:6 B5:2',
        'A#5:12 G#5:4',
        'A5:4 C#6:4 E6:6 D#6:2',
        'D#6:4 B5:4 G#5:8',
        'G#5:4 Bb5:4 A5:4 F#5:4',
        'E5:12 r:4',
      ),
      wind: bars(
        wind('A4', 'C#5', 'E5', 'G#5', 'A5'),
        wind('G#4', 'B4', 'D#5', 'F#5', 'G#5'),
        wind('C#5', 'E5', 'G#5', 'B5', 'C#6'),
        wind('F#4', 'A#4', 'C#5', 'E5', 'F#5'),
        wind('A4', 'C#5', 'E5', 'G#5', 'A5'),
        wind('G#4', 'B4', 'D#5', 'F#5', 'G#5'),
        `${gust('C5', 'E5', 'G#5', 'Bb5', 'C6')} ${gust('B4', 'D#5', 'F#5', 'A5', 'B5')}`,
        wind('E5', 'G#5', 'B5', 'D#6', 'E6'),
      ),
      pad: bars(
        'A3+C#4+E4+G#4:16',
        'G#3+B3+D#4+F#4:16',
        'C#4+E4+G#4+B4:16',
        'F#3+A#3+C#4+E4:16',
        'A3+C#4+E4+G#4:16',
        'G#3+B3+D#4+F#4:16',
        'C4+E4+G#4+Bb4:8 B3+D#4+F#4+A4:8',
        'E4+G#4+B4+D#5:16',
      ),
      bass: bars(
        oct('A1', 'A2', 4),
        oct('G#1', 'G#2', 4),
        oct('C#2', 'C#3', 4),
        oct('F#1', 'F#2', 4),
        oct('A1', 'A2', 4),
        oct('G#1', 'G#2', 4),
        `${oct('C2', 'C3', 2)} ${oct('B1', 'B2', 2)}`,
        'E2:4 B1:4 E2:8',
      ),
      drums: bars(
        'k r h r s r h r k r h r s r h r',
        'k r h r s r h r k r h r s r h r',
        'k r h r s r h r k r h r s r h r',
        'k r h r s r h r k r h k s r o r',
        'k r h r s r h r k r h r s r h r',
        'k r h r s r h r k r h r s r h r',
        'k r h r s r h r k r t r t r t t',
        'k r h r s r h r k r h r s r o r',
      ),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'E lydian (B section around A major and G# minor, with a whole-tone C7#5)',
    motif:
      'B–E–G# climbing into an F#–G# lean, then the lydian A# over an E bass: a gust that rises and hangs.',
    originality:
      'Composed from scratch for this game: a lydian I – II/I – vi – bVII progression with a chromatic bVI and a whole-tone augmented chord before the cadence, under five-note up-and-down sixteenth "wind" figures. The melody is an original rising arch per phrase and is not derived from any existing piece; it avoids the typical bright major-key route march.',
  },
};
