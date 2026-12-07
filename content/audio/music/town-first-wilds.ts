/** First Wilds town: a broad, slow Dorian hymn for the primordial land of the finale and the championship. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, MALLET, PAD, SQUARE } from '../voices';

/** Rocking eighth-note arpeggio over one triad. */
const arp = (x: string, y: string, z: string) => `${x} ${y} ${z} ${y} ${x} ${y} ${z} ${y}`;

const DM = 'D4+F4+A4:8';
const G = 'D4+G4+B4:8';
const C = 'C4+E4+G4:8';
const F = 'C4+F4+A4:8';
const AM = 'C4+E4+A4:8';
const EM = 'B3+E4+G4:8';

export const TOWN_FIRST_WILDS: SongDef = {
  id: 'town-first-wilds',
  title: 'Where the First Ones Woke',
  bpm: 80,
  beatsPerBar: 4,
  stepsPerBeat: 2,
  voices: {
    lead: {
      ...SQUARE,
      gain: 0.17,
      env: { a: 0.04, d: 0.2, s: 0.65, r: 0.25 },
      vibrato: { rate: 4.8, depth: 14, delay: 0.3 },
    },
    arp: { ...MALLET, gain: 0.22, pan: -0.3 },
    pad: { ...PAD, gain: 0.15, pan: 0.2 },
    bass: { ...BASS, gain: 0.55 },
    drums: { ...KIT, gain: 0.26 },
  },
  sections: {
    intro: {
      arp: bars(arp('D4', 'F4', 'A4'), arp('D4', 'G4', 'B4')),
      pad: bars(DM, G),
      bass: bars('D2:4 A2:4', 'G1:4 D2:4'),
      drums: bars('k:4 t:2 k:2', 'k:4 t t t t'),
    },
    a: {
      lead: bars(
        'A4:2 D5:4 E5:2',
        'B4:4 D5:2 G5:2',
        'F5:6 E5:2',
        'E5:2 D5:2 C5:4',
        'A4:2 C5:2 F5:4',
        'D5:2 G5:4 B5:2',
        'A5:4 G5:2 E5:2',
        'D5:8',
      ),
      arp: bars(
        arp('D4', 'F4', 'A4'),
        arp('D4', 'G4', 'B4'),
        arp('D4', 'F4', 'A4'),
        arp('C4', 'E4', 'G4'),
        arp('C4', 'F4', 'A4'),
        arp('D4', 'G4', 'B4'),
        arp('C4', 'E4', 'A4'),
        arp('D4', 'F4', 'A4'),
      ),
      pad: bars(DM, G, DM, C, F, G, AM, DM),
      bass: bars(
        'D2:4 A2:4',
        'G1:4 D2:4',
        'D2:4 A2:4',
        'C2:4 G2:4',
        'F1:4 C2:4',
        'G1:4 D2:4',
        'A1:4 E2:4',
        'D2:4 A1:4',
      ),
      drums: bars(
        'k:4 t:2 k:2',
        'k:4 t:2 k:2',
        'k:4 t:2 k:2',
        'k:4 t:2 t:2',
        'k:4 t:2 k:2',
        'k:4 t:2 k:2',
        'k:4 t:2 k:2',
        'k:4 t t t t',
      ),
    },
    b: {
      lead: bars(
        'E5:2 G5:2 C6:4',
        'B5:4 D6:2 B5:2',
        'C6:4 A5:2 E5:2',
        'B5:2 G5:2 E5:4',
        'G5:2 B5:2 D6:2 C6:2',
        'A5:2 F5:2 D5:4',
      ),
      arp: bars(
        arp('C4', 'E4', 'G4'),
        arp('D4', 'G4', 'B4'),
        arp('C4', 'E4', 'A4'),
        arp('B3', 'E4', 'G4'),
        arp('D4', 'G4', 'B4'),
        arp('D4', 'F4', 'A4'),
      ),
      pad: bars(C, G, AM, EM, G, DM),
      bass: bars('C2:4 G2:4', 'G1:4 D2:4', 'A1:4 E2:4', 'E2:4 B1:4', 'G1:4 D2:4', 'D2:8'),
      drums: bars('k:4 t:2 k:2', 'k:4 t:2 k:2', 'k:4 t:2 k:2', 'k:4 t:2 t:2', 'k:4 t:2 k:2', 'k:4 t t o:2'),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'D Dorian (major IV chord, G), 4/4',
    motif:
      'A rising fourth A–D stepping on to E, answered by a G-major climb B–D–G: the bright Dorian IV against the minor home chord.',
    originality:
      'Composed from scratch for this game over a modal i–IV–i–VII–III–IV–v–i progression, with a plagal IV–i close in the B section. The slow, wide contour (fourths and triad climbs in half notes) was written for an ancient, hymn-like feel; it avoids the usual stately minor-key descending-bass cliché and is not derived from any existing music.',
  },
};
