/** Iron Capital routes: a fast D-minor drive through the hinterland, mines and metro, on a sixteenth-note engine bass. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, LEAD, rep, STAB } from '../voices';

/** The engine: root, octave and fifth in sixteenths, a full bar. */
const engine = (r: string, f: string, o: string) => rep(`${r} ${r} ${o} ${r} ${f} ${r} ${o} ${r}`, 2);
/** Half a bar of the engine. */
const halfEngine = (r: string, f: string, o: string) => `${r} ${r} ${o} ${r} ${f} ${r} ${o} ${r}`;
/** Off-beat chord stabs for `n` beats. */
const hiss = (chord: string, n = 4) => Array.from({ length: n }, () => `r:2 ${chord}:2`).join(' ');

const RAIL = 'k r h r s r h k r k h r s r t t';
const RAIL_END = 'k r h r s r h k r k t r s s o t';

export const ROUTE_IRON_CAPITAL: SongDef = {
  id: 'route-iron-capital',
  title: 'Ore Carts on the Night Line',
  bpm: 136,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.2, pan: 0.1 },
    stabs: { ...STAB, gain: 0.09, pan: -0.3 },
    bass: { ...BASS, gain: 0.56, env: { a: 0.003, d: 0.05, s: 0.6, r: 0.02 } },
    drums: { ...KIT, gain: 0.42 },
  },
  sections: {
    intro: {
      bass: bars(engine('D2', 'A2', 'D3'), engine('D2', 'A2', 'D3')),
      drums: bars(RAIL, 'k r h r s r h k t t t t s s s o'),
    },
    a: {
      lead: bars(
        'A4:2 D5:2 F5:4 E5:2 F5:2 A5:4',
        'Bb5:6 A5:2 F5:4 D5:4',
        'G5:4 E5:2 F5:2 G5:4 C6:4',
        'C#6:6 A5:2 E5:8',
        'D6:4 A5:2 F5:2 D5:4 F5:4',
        'G5:4 Bb5:4 D6:4 Bb5:4',
        'A5:4 G5:2 E5:2 C#5:4 E5:4',
        'D5:12 r:4',
      ),
      stabs: bars(
        hiss('D4+F4+A4'),
        hiss('D4+F4+Bb4'),
        hiss('C4+E4+G4'),
        hiss('C#4+E4+A4'),
        hiss('D4+F4+A4'),
        hiss('D4+G4+Bb4'),
        hiss('C#4+E4+G4'),
        hiss('D4+F4+A4'),
      ),
      bass: bars(
        engine('D2', 'A2', 'D3'),
        engine('Bb1', 'F2', 'Bb2'),
        engine('C2', 'G2', 'C3'),
        engine('A1', 'E2', 'A2'),
        engine('D2', 'A2', 'D3'),
        engine('G1', 'D2', 'G2'),
        engine('A1', 'E2', 'A2'),
        engine('D2', 'A2', 'D3'),
      ),
      drums: bars(RAIL, RAIL, RAIL, RAIL_END, RAIL, RAIL, RAIL, RAIL_END),
    },
    b: {
      lead: bars(
        'D5:4 G5:4 Bb5:6 A5:2',
        'A5:4 F5:4 D5:8',
        'Eb5:4 G5:4 Bb5:6 G5:2',
        'A5:4 C#6:4 E6:8',
        'D6:6 C6:2 Bb5:8',
        'C6:6 Bb5:2 G5:8',
        'Bb5:4 A5:2 G5:2 D5:4 G5:4',
        'E5:4 A5:4 C#6:8',
      ),
      stabs: bars(
        hiss('D4+G4+Bb4'),
        hiss('D4+F4+A4'),
        hiss('Eb4+G4+Bb4'),
        hiss('C#4+E4+A4'),
        hiss('D4+F4+Bb4'),
        hiss('C4+E4+G4'),
        hiss('D4+G4+Bb4'),
        `${hiss('C#4+E4+A4', 2)} ${hiss('C#4+E4+G4', 2)}`,
      ),
      bass: bars(
        engine('G1', 'D2', 'G2'),
        engine('D2', 'A2', 'D3'),
        engine('Eb2', 'Bb2', 'Eb3'),
        engine('A1', 'E2', 'A2'),
        engine('Bb1', 'F2', 'Bb2'),
        engine('C2', 'G2', 'C3'),
        engine('G1', 'D2', 'G2'),
        `${halfEngine('A1', 'E2', 'A2')} A1:2 A2:2 C#3:2 E3:2`,
      ),
      drums: bars(RAIL, RAIL, RAIL, RAIL_END, RAIL, RAIL, RAIL, 'k r h r s r h k t r t r t t s s'),
    },
  },
  order: ['intro', 'a', 'b', 'a'],
  loopFrom: 1,
  meta: {
    key: 'D minor (B section through G minor and an E-flat Neapolitan, ending on the dominant)',
    motif:
      'A–D–F rising to an E–F turn and up to A: a minor triad climbed like a ladder, over a sixteenth-note engine bass.',
    originality:
      'Composed from scratch for this game: a i – bVI – bVII – V / i – iv – V – i progression, then a B section through iv and a Neapolitan bII to a half cadence that hands back to the A theme. The melody is an original ladder-like triadic climb; it is not derived from any existing piece and avoids the common minecart-level cliché of a galloping chromatic riff.',
  },
};
