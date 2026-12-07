/** Sky Shelf town: floating pads and a high thin arpeggio in D lydian, over islands that never quite settle. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, PAD, SQUARE, THIN } from '../voices';

/** Four chord tones rising in eighths, twice: a bar of drifting arpeggio. */
const drift = (a: string, b: string, c: string, d: string) =>
  `${a}:2 ${b}:2 ${c}:2 ${d}:2 ${a}:2 ${b}:2 ${c}:2 ${d}:2`;
/** Half a bar of the same drift (for bars with two chords). */
const half = (a: string, b: string, c: string, d: string) => `${a}:2 ${b}:2 ${c}:2 ${d}:2`;

const D_MAJ7 = 'D4+F#4+A4+C#5:16';
const E_OVER_D = 'D4+E4+G#4+B4:16';

export const TOWN_SKY_SHELF: SongDef = {
  id: 'town-sky-shelf',
  title: 'Moorings in Thin Air',
  bpm: 88,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...SQUARE, gain: 0.19, pan: 0.1, vibrato: { rate: 5, depth: 14, delay: 0.25 } },
    arp: { ...THIN, gain: 0.11, pan: 0.4, env: { a: 0.004, d: 0.18, s: 0.2, r: 0.12 } },
    pad: { ...PAD, gain: 0.17, pan: -0.3 },
    bass: { ...BASS, gain: 0.55 },
    drums: { ...KIT, gain: 0.24 },
  },
  sections: {
    intro: {
      arp: bars(drift('A5', 'C#6', 'D6', 'F#6'), drift('G#5', 'B5', 'D6', 'E6')),
      pad: bars(D_MAJ7, E_OVER_D),
      bass: bars('D2:8 A2:8', 'D2:8 E2:8'),
      drums: bars('r:12 h:4', 'r:12 o:4'),
    },
    a: {
      lead: bars(
        'A5:4 F#5:2 G#5:2 A5:6 E5:2',
        'B5:6 G#5:2 E5:8',
        'F#5:4 D5:2 E5:2 F#5:4 A5:4',
        'G5:8 E5:4 B4:4',
        'A5:4 F#5:2 G#5:2 A5:4 C#6:4',
        'B5:4 E6:4 D6:4 B5:4',
        'A5:6 F5:2 D5:8',
        'E5:4 G#5:4 B5:8',
      ),
      arp: bars(
        drift('A5', 'C#6', 'D6', 'F#6'),
        drift('G#5', 'B5', 'D6', 'E6'),
        drift('F#5', 'A5', 'B5', 'D6'),
        drift('E5', 'G5', 'B5', 'C6'),
        drift('A5', 'C#6', 'D6', 'F#6'),
        drift('G#5', 'B5', 'D6', 'E6'),
        drift('F5', 'A5', 'Bb5', 'D6'),
        drift('G#5', 'B5', 'D6', 'E6'),
      ),
      pad: bars(
        D_MAJ7,
        E_OVER_D,
        'D4+F#4+A4+B4:16',
        'C4+E4+G4+B4:16',
        D_MAJ7,
        E_OVER_D,
        'D4+F4+A4+Bb4:16',
        E_OVER_D,
      ),
      bass: bars(
        'D2:8 A2:8',
        'D2:8 E2:8',
        'B1:8 F#2:8',
        'C2:8 G2:8',
        'D2:8 A2:8',
        'D2:8 E2:8',
        'Bb1:8 F2:8',
        'D2:8 E2:8',
      ),
      drums: bars(
        'k:4 r:4 h:4 r:4',
        'k:4 r:4 h:4 r:4',
        'k:4 r:4 h:4 r:4',
        'k:4 r:4 h:4 h:4',
        'k:4 r:4 h:4 r:4',
        'k:4 r:4 h:4 r:4',
        'k:4 r:4 h:4 r:4',
        'k:4 r:4 t:4 o:4',
      ),
    },
    b: {
      lead: bars(
        'D6:4 C#6:2 B5:2 F#5:8',
        'G5:4 A5:2 B5:2 D6:8',
        'B5:4 A5:2 G5:2 E5:8',
        'E5:4 F#5:4 A#5:8',
        'B5:6 D6:2 C#6:4 B5:4',
        'G5:4 F#5:4 E5:8',
        'G#5:4 B5:4 A5:4 G5:4',
        'F#5:12 r:4',
      ),
      arp: bars(
        drift('F#5', 'A5', 'B5', 'D6'),
        drift('F#5', 'G5', 'B5', 'D6'),
        drift('E5', 'G5', 'B5', 'D6'),
        drift('E5', 'F#5', 'A#5', 'D6'),
        drift('F#5', 'A5', 'B5', 'D6'),
        drift('E5', 'F#5', 'G5', 'B5'),
        `${half('G#5', 'B5', 'D6', 'E6')} ${half('G5', 'A5', 'C#6', 'E6')}`,
        drift('A5', 'C#6', 'D6', 'G#6'),
      ),
      pad: bars(
        'D4+F#4+A4+B4:16',
        'D4+F#4+G4+B4:16',
        'D4+E4+G4+B4:16',
        'E4+F#4+A#4+D5:16',
        'D4+F#4+A4+B4:16',
        'C4+E4+F#4+B4:16',
        'D4+E4+G#4+B4:8 C#4+E4+G4+A4:8',
        D_MAJ7,
      ),
      bass: bars(
        'B1:8 F#2:8',
        'G1:8 D2:8',
        'E2:8 B2:8',
        'F#2:8 C2:8',
        'B1:8 F#2:8',
        'C2:8 G2:8',
        'D2:8 A1:8',
        'D2:16',
      ),
      drums: bars(
        'k:4 r:4 h:4 r:4',
        'k:4 r:4 h:4 r:4',
        'k:4 r:4 h:4 r:4',
        'k:4 r:4 t:4 t:4',
        'k:4 r:4 h:4 r:4',
        'k:4 r:4 h:4 r:4',
        'k:4 r:4 h:4 h:4',
        'k:4 r:8 o:4',
      ),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'D lydian (B section through B minor, with a whole-tone F#7#5)',
    motif: 'A–F#–G#–A: a turn that leans on the raised fourth, rising into the lydian E-over-D chord.',
    originality:
      'Written from scratch for this game over a pedal-heavy lydian progression (I – II/D – vi – bVII) with a whole-tone dominant in the B section. The melody hovers around the raised fourth so it never fully lands; it is not derived from any existing piece, and it avoids the usual cheerful major-key town bounce.',
  },
};
