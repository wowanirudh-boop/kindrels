/** Starwell routes: a modal, sparse line over a steady caravan pulse across the dunes and slot canyons. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, barsOf, KIT, LEAD, PAD, THIN } from '../voices';

/** The caravan pulse: root and fifth on every beat, a pickup into the next bar. */
const walk = (root: string, fifth: string) =>
  `${root}:2 r:2 ${fifth}:2 r:2 ${root}:2 r:2 ${fifth}:2 ${root}:2`;

const Am = walk('A1', 'E2');
const Bb = walk('Bb1', 'F2');
const Gm = walk('G1', 'D2');
const Dm = walk('D2', 'A2');
const C = walk('C2', 'G2');

const PAm = 'A3+E4:16';
const PBb = 'Bb3+F4:16';
const PGm = 'G3+D4:16';
const PDm = 'D4+A4:16';
const PC = 'C4+G4:16';

const PULSE = 'k r h r t r h r k r k r t r h h';
const FILL = 'k r h r t r h r k r t r t t t t';

/** A short answer in the lead's rest (beat 3). */
const reply = (a: string, b: string) => `r:8 ${a}:2 ${b}:2 r:4`;

export const ROUTE_STARWELL: SongDef = {
  id: 'route-starwell',
  title: 'Caravan Under Still Stars',
  bpm: 108,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.19, vibrato: { rate: 5.5, depth: 20, delay: 0.18 }, pan: 0.1 },
    reply: { ...THIN, gain: 0.11, pan: -0.35 },
    pad: { ...PAD, gain: 0.13, cutoff: 1100 },
    bass: { ...BASS, gain: 0.52 },
    drums: { ...KIT, gain: 0.34 },
  },
  sections: {
    intro: {
      pad: bars(PAm, PAm),
      bass: bars(Am, Am),
      drums: bars(PULSE, FILL),
    },
    a: {
      lead: bars(
        'E5:3 F5 E5:4 r:4 C5:2 D5:2',
        'E5:6 A4:2 r:8',
        'D5:3 F5 D5:4 r:4 Bb4:2 C5:2',
        'A4:8 r:4 E5:4',
        'G5:3 F5 D5:4 r:4 Bb4:2 D5:2',
        'F5:6 D5:2 r:4 F5:2 G5:2',
        'F5:3 G5 F5:4 D5:2 C5:2 Bb4:4',
        'A4:10 r:6',
      ),
      reply: bars(
        reply('A4', 'C5'),
        'r:8 C5:2 E5:2 A4:4',
        reply('Bb4', 'D5'),
        'r:16',
        reply('Bb4', 'G4'),
        'r:8 Bb4:2 D5:2 r:4',
        'r:16',
        'r:10 E4:2 A4:4',
      ),
      pad: bars(PAm, PAm, PBb, PAm, PGm, PBb, PBb, PAm),
      bass: bars(Am, Am, Bb, Am, Gm, Bb, Bb, Am),
      drums: bars(barsOf(PULSE, 7), FILL),
    },
    b: {
      lead: bars(
        'A5:3 Bb5 A5:4 r:4 F5:2 D5:2',
        'E5:6 G5:2 r:4 E5:2 C5:2',
        'D5:3 F5 Bb5:4 r:4 A5:2 G5:2',
        'A5:8 r:4 E5:4',
        'F5:3 G5 A5:4 r:4 D6:2 C6:2',
        'Bb5:6 G5:2 r:4 D5:2 F5:2',
        'D5:3 C5 Bb4:4 C5:2 D5:2 Bb4:4',
        'A4:12 r:4',
      ),
      reply: bars(
        reply('D5', 'F5'),
        reply('G4', 'C5'),
        'r:8 F4:2 Bb4:2 r:4',
        'r:8 C5:2 E5:2 r:4',
        'r:8 A4:2 D5:2 r:4',
        'r:8 Bb4:2 G4:2 r:4',
        'r:16',
        'r:12 E4:2 A4:2',
      ),
      pad: bars(PDm, PC, PBb, PAm, PDm, PGm, PBb, PAm),
      bass: bars(Dm, C, Bb, Am, Dm, Gm, Bb, Am),
      drums: bars(barsOf(PULSE, 7), FILL),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'A Phrygian, 4/4 (Bb–Am Phrygian cadences)',
    motif:
      'A short E–F–E neighbour-note figure, a held breath of rest, then a two-note pickup; phrases close with the half-step fall Bb to A.',
    originality:
      'Composed from scratch for this game: short call-and-rest phrases in A Phrygian over a plodding root-fifth caravan bass, with a thin reed answering inside the rests. Not derived from any existing music; it deliberately avoids the stock ornamented "desert" scale run.',
  },
};
