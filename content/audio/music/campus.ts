/** Campus hub: a bouncy, homely shuffle in B-flat major for the academy the player returns to between expeditions. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, barsOf, KIT, MALLET, rep, SQUARE, STAB } from '../voices';

/** Oom-pah bass on the beats: root, fifth, root, fifth. */
const bounce = (r: string, f: string) => `${r}:3 ${f}:3 ${r}:3 ${f}:3`;
/** Swung off-beat chord chips (the third step of each beat). */
const chip = (c: string) => rep(`r:2 ${c}`, 4);

const BB = 'D4+F4+Bb4';
const GM = 'D4+G4+Bb4';
const CM = 'Eb4+G4+C5';
const F = 'C4+F4+A4';
const EB = 'Eb4+G4+Bb4';
const C7 = 'E4+G4+Bb4';

const BEAT = 'k:2 h s:2 h k:2 h s:2 h';

export const CAMPUS: SongDef = {
  id: 'campus',
  title: 'Bells Between Classes',
  bpm: 112,
  beatsPerBar: 4,
  stepsPerBeat: 3,
  voices: {
    lead: { ...SQUARE, gain: 0.19, pan: 0.1 },
    bell: { ...MALLET, gain: 0.24, pan: 0.35 },
    chords: { ...STAB, gain: 0.1, pan: -0.3 },
    bass: { ...BASS, gain: 0.55 },
    drums: { ...KIT, gain: 0.3 },
  },
  sections: {
    intro: {
      chords: bars(chip(BB), chip(F)),
      bass: bars(bounce('Bb1', 'F2'), bounce('F1', 'C2')),
      drums: bars(BEAT, 'k:2 h s:2 h k:2 s s s s'),
    },
    a: {
      lead: bars(
        'D5:2 F5 Bb5:3 A5:2 Bb5 F5:3',
        'G5:2 F5 D5:3 Bb4:6',
        'Eb5:2 G5 C6:3 Bb5:2 C6 G5:3',
        'A5:2 G5 F5:3 C5:6',
        'D5:2 F5 Bb5:3 C6:2 D6 Bb5:3',
        'G5:2 Bb5 Eb6:3 D6:2 C6 Bb5:3',
        'C6:2 Bb5 G5:3 A5:2 C6 F5:3',
        'Bb5:6 F5:2 D5 Bb4:3',
      ),
      bell: bars('r:12', 'r:6 F5:3 G5:3', 'r:12', 'r:6 A4:3 Bb4:3', 'r:12', 'r:12', 'r:12', 'r:6 D5:3 F5:3'),
      chords: bars(
        chip(BB),
        chip(GM),
        chip(CM),
        chip(F),
        chip(BB),
        chip(EB),
        `r:2 ${CM} r:2 ${CM} r:2 ${F} r:2 ${F}`,
        chip(BB),
      ),
      bass: bars(
        bounce('Bb1', 'F2'),
        bounce('G1', 'D2'),
        bounce('C2', 'G2'),
        bounce('F1', 'C2'),
        bounce('Bb1', 'F2'),
        bounce('Eb2', 'Bb1'),
        'C2:3 G2:3 F1:3 C2:3',
        bounce('Bb1', 'F2'),
      ),
      drums: barsOf(BEAT, 8),
    },
    b: {
      lead: bars(
        'Bb4:2 Eb5 G5:3 G5:2 F5 Eb5:3',
        'F5:2 D5 Bb4:3 D5:2 F5 Bb5:3',
        'G5:2 Eb5 C5:3 Eb5:2 G5 C6:3',
        'Bb5:2 A5 G5:3 D5:6',
        'Eb5:2 F5 G5:3 Bb5:2 C6 Bb5:3',
        'D6:6 C6:2 Bb5 F5:3',
        'E5:2 F5 G5:3 C6:2 Bb5 G5:3',
        'A5:6 G5:2 F5 Eb5:3',
      ),
      bell: bars('r:12', 'r:12', 'r:12', 'r:6 G4:3 A4:3', 'r:12', 'r:12', 'r:12', 'r:6 C5:3 r:3'),
      chords: bars(chip(EB), chip(BB), chip(CM), chip(GM), chip(EB), chip(BB), chip(C7), chip(F)),
      bass: bars(
        bounce('Eb2', 'Bb1'),
        bounce('Bb1', 'F2'),
        bounce('C2', 'G2'),
        bounce('G1', 'D2'),
        bounce('Eb2', 'Bb1'),
        bounce('Bb1', 'F2'),
        bounce('C2', 'G2'),
        'F1:3 C2:3 F2:3 A1:3',
      ),
      drums: bars(barsOf(BEAT, 7), 'k:2 h s:2 h k:2 s s s s'),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'B-flat major, 4/4 with a swung (triplet) feel',
    motif:
      'A skipping rise D–F–Bb with a neighbour-note bounce (A–Bb) before dropping to F, then repeated up a step on C minor.',
    originality:
      'Written from scratch for this game over I–vi–ii–V and a IV–I–ii–vi bridge that turns through a C7 (V of V) back home. The shuffle rhythm and sequenced skip-and-bounce contour were chosen to feel like a cheerful school hallway; the theme is not derived from any existing music and avoids the stock "home town" lullaby waltz.',
  },
};
