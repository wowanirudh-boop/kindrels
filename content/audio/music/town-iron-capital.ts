/** Iron Capital town: a stern C-minor march over a mechanical ostinato bass and clanking noise percussion. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, SQUARE, STAB } from '../voices';

/** The machine: one bar of a fixed bass rhythm on root, fifth and octave. */
const gear = (r: string, f: string, o: string) =>
  `${r}:2 ${r} ${r} ${o}:2 ${r}:2 ${f}:2 ${r}:2 ${o}:2 ${f}:2`;
/** Half a bar of the machine (for bars with two chords). */
const halfGear = (r: string, f: string, o: string) => `${r}:2 ${r} ${r} ${o}:2 ${f}:2`;
/** Off-beat chord stabs for `n` beats. */
const hiss = (chord: string, n = 4) => Array.from({ length: n }, () => `r:2 ${chord}:2`).join(' ');

const CLANK = 'k r h k s r h t k r h k s h o h';
const CLANK_END = 'k r h k s r t t k k h r s s o t';

export const TOWN_IRON_CAPITAL: SongDef = {
  id: 'town-iron-capital',
  title: 'Foundry Bells at Shift Change',
  bpm: 118,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...SQUARE, gain: 0.2, pan: 0.1 },
    stabs: { ...STAB, gain: 0.1, pan: -0.3 },
    bass: { ...BASS, gain: 0.6, env: { a: 0.003, d: 0.06, s: 0.65, r: 0.03 } },
    drums: { ...KIT, gain: 0.42 },
  },
  sections: {
    intro: {
      bass: bars(gear('C2', 'G2', 'C3'), gear('C2', 'G2', 'C3')),
      drums: bars(CLANK, 'k r h k s r h t k r t r t t s s'),
    },
    a: {
      lead: bars(
        'G4:4 C5:2 D5:2 Eb5:6 D5:2',
        'C5:4 G4:4 Eb5:4 G5:4',
        'Ab5:6 G5:2 F5:2 Eb5:2 C5:4',
        'D5:6 Eb5:2 F5:8',
        'G5:4 Eb5:2 F5:2 G5:6 C6:2',
        'C6:4 Ab5:4 F5:4 Ab5:4',
        'G5:4 F5:2 Eb5:2 D5:4 B4:4',
        'C5:12 r:4',
      ),
      stabs: bars(
        hiss('C4+Eb4+G4'),
        hiss('C4+Eb4+G4'),
        hiss('C4+Eb4+Ab4'),
        hiss('D4+F4+Bb4'),
        hiss('C4+Eb4+G4'),
        hiss('C4+F4+Ab4'),
        hiss('B3+D4+G4'),
        hiss('C4+Eb4+G4'),
      ),
      bass: bars(
        gear('C2', 'G2', 'C3'),
        gear('C2', 'G2', 'C3'),
        gear('Ab1', 'Eb2', 'Ab2'),
        gear('Bb1', 'F2', 'Bb2'),
        gear('C2', 'G2', 'C3'),
        gear('F1', 'C2', 'F2'),
        gear('G1', 'D2', 'G2'),
        gear('C2', 'G2', 'C3'),
      ),
      drums: bars(CLANK, CLANK, CLANK, CLANK_END, CLANK, CLANK, CLANK, CLANK_END),
    },
    b: {
      lead: bars(
        'Ab5:4 G5:2 F5:2 C6:8',
        'Bb5:4 G5:4 Eb5:8',
        'F5:4 Ab5:4 Db6:6 C6:2',
        'B5:4 D6:4 F5:8',
        'Eb5:4 Ab5:4 C6:6 Bb5:2',
        'G5:6 F5:2 Eb5:8',
        'F5:4 Ab5:4 B5:4 D5:4',
        'C5:4 Eb5:2 D5:2 C5:8',
      ),
      stabs: bars(
        hiss('C4+F4+Ab4'),
        hiss('Eb4+G4+Bb4'),
        hiss('Db4+F4+Ab4'),
        hiss('B3+D4+F4'),
        hiss('C4+Eb4+Ab4'),
        hiss('Eb4+G4+Bb4'),
        `${hiss('C4+F4+Ab4', 2)} ${hiss('B3+D4+G4', 2)}`,
        hiss('C4+Eb4+G4'),
      ),
      bass: bars(
        gear('F1', 'C2', 'F2'),
        gear('Eb2', 'Bb2', 'Eb3'),
        gear('Db2', 'Ab2', 'Db3'),
        gear('G1', 'D2', 'G2'),
        gear('Ab1', 'Eb2', 'Ab2'),
        gear('Eb2', 'Bb2', 'Eb3'),
        `${halfGear('F1', 'C2', 'F2')} ${halfGear('G1', 'D2', 'G2')}`,
        'C2:2 C2 C2 C3:2 G1:2 C2:8',
      ),
      drums: bars(CLANK, CLANK, CLANK, CLANK_END, CLANK, CLANK, CLANK, 'k r h k s r t t k r t r k r o r'),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'C minor (B section through F minor, E-flat and a D-flat Neapolitan colour)',
    motif:
      'G–C–D–Eb: a stern rising fourth then step-wise climb, held on the minor third, over a geared root-octave-fifth bass.',
    originality:
      'Written from scratch for this game on a plain i – i – bVI – bVII – i – iv – V – i progression with a Neapolitan bII in the B section. The tune is an original march-like rise and fall over a fixed one-bar bass machine; it is not derived from any existing piece and avoids the stock villain-lair cliché of a chromatic descending bass.',
  },
};
