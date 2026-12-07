/** Canopy Ruins town: a playful, percussive jungle groove in G Dorian with mallet ostinatos. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, MALLET, SQUARE } from '../voices';

/** A syncopated one-bar mallet ostinato over three chord tones (low, middle, high). */
const knock = (lo: string, mid: string, hi: string) =>
  `${lo}:2 ${hi}:2 ${mid} ${hi} r ${lo} ${hi}:2 ${mid}:2 ${hi}:2 ${mid}:2`;
/** The same idea for half a bar. */
const knockHalf = (lo: string, mid: string, hi: string) => `${lo}:2 ${hi}:2 ${mid} ${hi} r ${lo}`;
/** A 3+3+2 bass over half a bar: root, root an octave up, fifth. */
const hop = (root: string, high: string, fifth: string) => `${root}:3 ${high}:3 ${fifth}:2`;

const GROOVE = 'k h t h s h t k h t k h s h t o';
const GROOVE_FILL = 'k h t h s h t k t t k h s t t o';

export const TOWN_CANOPY: SongDef = {
  id: 'town-canopy',
  title: 'Vines over the Sunken Steps',
  bpm: 108,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...SQUARE, gain: 0.19, pan: 0.15 },
    mallet: { ...MALLET, gain: 0.38, pan: -0.25 },
    bass: { ...BASS, gain: 0.55 },
    drums: { ...KIT, gain: 0.4 },
  },
  sections: {
    intro: {
      mallet: bars(knock('G4', 'Bb4', 'D5'), knock('G4', 'Bb4', 'D5')),
      bass: bars('r:16', `${hop('G1', 'G2', 'D2')} ${hop('G1', 'G2', 'D2')}`),
      drums: bars(GROOVE, GROOVE_FILL),
    },
    a: {
      lead: bars(
        'r:2 D5 r G5:2 Bb5:2 A5 G5 r:2 D5:4',
        'r:2 E5 r G5:2 C6:2 Bb5 A5 r:2 G5:4',
        'r:2 D5 r G5:2 Bb5:2 D6:2 C6 Bb5 A5:2 G5:2',
        'F5:3 A5 r:2 C6:2 A5:4 F5:4',
        'G5:2 Bb5 r Eb6:2 D6 C6 Bb5:4 G5:4',
        'A5:2 C6 r F6:2 Eb6 D6 C6:4 A5:4',
        'G5:2 Eb5:2 C5:2 Eb5 G5 F#5:2 A5:2 D5:2 C5:2',
        'Bb4:2 D5:2 G5:8 r:4',
      ),
      mallet: bars(
        knock('G4', 'Bb4', 'D5'),
        knock('G4', 'C5', 'E5'),
        knock('G4', 'Bb4', 'D5'),
        knock('F4', 'A4', 'C5'),
        knock('Eb4', 'G4', 'Bb4'),
        knock('F4', 'A4', 'C5'),
        `${knockHalf('G4', 'C5', 'Eb5')} ${knockHalf('A4', 'D5', 'F#4')}`,
        knock('G4', 'Bb4', 'D5'),
      ),
      bass: bars(
        `${hop('G1', 'G2', 'D2')} ${hop('G1', 'G2', 'D2')}`,
        `${hop('C2', 'C3', 'G2')} ${hop('C2', 'C3', 'G2')}`,
        `${hop('G1', 'G2', 'D2')} ${hop('G1', 'G2', 'D2')}`,
        `${hop('F1', 'F2', 'C2')} ${hop('F1', 'F2', 'C2')}`,
        `${hop('Eb2', 'Eb3', 'Bb2')} ${hop('Eb2', 'Eb3', 'Bb2')}`,
        `${hop('F1', 'F2', 'C2')} ${hop('F1', 'F2', 'C2')}`,
        `${hop('C2', 'C3', 'G2')} ${hop('D2', 'D3', 'A2')}`,
        `${hop('G1', 'G2', 'D2')} G1:8`,
      ),
      drums: bars(GROOVE, GROOVE, GROOVE, GROOVE_FILL, GROOVE, GROOVE, GROOVE, GROOVE_FILL),
    },
    b: {
      lead: bars(
        'D5 F5 Bb5:2 r:4 D5 F5 Bb5:2 r:4',
        'C6:2 A5:2 F5:2 G5 A5 F5:8',
        'D5 G5 Bb5:2 r:4 D5 G5 Bb5:2 r:4',
        'A5:2 F5:2 D5:2 E5 F5 A5:8',
        'Bb5:2 G5 Eb5 r:2 G5 Bb5 Eb6:4 D6:2 C6:2',
        'D6:4 Bb5:2 F5:2 D5:4 F5:4',
        'E5:2 G5 C6 r:2 E5:2 G5:4 A5:2 Bb5:2',
        'A5:4 F#5:4 D5:4 r:4',
      ),
      mallet: bars(
        knock('F4', 'Bb4', 'D5'),
        knock('F4', 'A4', 'C5'),
        knock('G4', 'Bb4', 'D5'),
        knock('F4', 'A4', 'D5'),
        knock('Eb4', 'G4', 'Bb4'),
        knock('F4', 'Bb4', 'D5'),
        knock('G4', 'C5', 'E5'),
        knock('F#4', 'A4', 'D5'),
      ),
      bass: bars(
        `${hop('Bb1', 'Bb2', 'F2')} ${hop('Bb1', 'Bb2', 'F2')}`,
        `${hop('F1', 'F2', 'C2')} ${hop('F1', 'F2', 'C2')}`,
        `${hop('G1', 'G2', 'D2')} ${hop('G1', 'G2', 'D2')}`,
        `${hop('D2', 'D3', 'A2')} ${hop('D2', 'D3', 'A2')}`,
        `${hop('Eb2', 'Eb3', 'Bb2')} ${hop('Eb2', 'Eb3', 'Bb2')}`,
        `${hop('Bb1', 'Bb2', 'F2')} ${hop('Bb1', 'Bb2', 'F2')}`,
        `${hop('C2', 'C3', 'G2')} ${hop('C2', 'C3', 'G2')}`,
        `${hop('D2', 'D3', 'A2')} D2:4 A1:4`,
      ),
      drums: bars(
        'k t t h s h t k h t k t s t t o',
        GROOVE,
        'k t t h s h t k h t k t s t t o',
        GROOVE,
        'k t t h s h t k h t k t s t t o',
        GROOVE,
        'k t t h s h t k h t k t s t t o',
        'k t k t s t k t s s t t s s t o',
      ),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'G Dorian (B section through B-flat major, half cadence on D)',
    motif:
      'An off-beat pickup that hops up the G minor triad (D–G–B-flat) and tumbles back, restated on C with the bright Dorian E.',
    originality:
      'Written from scratch for this game over a i–IV–i–VII–VI–VII–iv–V–i progression, with a 3+3+2 bass and an interlocking tom/hat kit. The hop-and-tumble contour is original and not derived from any existing game, film or traditional music; it avoids the stock "exotic" pentatonic flute riff often used for jungle settings.',
  },
};
