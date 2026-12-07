/** Fjord Isles town: a stomping minor sea shanty in 6/8 for the cliff villages and the lighthouse quay. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, SQUARE, THIN } from '../voices';

// The accordion pumps twice after each stomp of the bass, on every beat of the 6/8 bar.
const pump = (chord: string, second = chord) => `r ${chord} ${chord} r ${second} ${second}`;
// The stomping bass: root on beat one, fifth on beat two.
const stomp = (root: string, fifth: string) => `${root}:2 r ${fifth}:2 r`;

const A_LEAD = bars(
  'D5:2 A4 D5:2 F5',
  'E5:2 D5 A4:3',
  'C5:2 G4 C5:2 E5',
  'A4:2 C5 F5:3',
  'F5:2 D5 Bb4:2 D5',
  'G5:2 F5 D5:2 Bb4',
  'E5:2 C#5 A4:2 C#5',
  'D5:4 r:2',
);
const A_CHORDS = bars(
  pump('D4+F4+A4'),
  pump('D4+F4+A4'),
  pump('C4+E4+G4'),
  pump('C4+F4+A4'),
  pump('D4+F4+Bb4'),
  pump('D4+G4+Bb4'),
  pump('C#4+E4+A4'),
  pump('D4+F4+A4'),
);
const A_BASS = bars(
  stomp('D2', 'A2'),
  stomp('D2', 'A1'),
  stomp('C2', 'G2'),
  stomp('F2', 'C2'),
  stomp('Bb1', 'F2'),
  stomp('G1', 'D2'),
  stomp('A1', 'E2'),
  'D2:2 r D2:2 A1',
);
const A_DRUMS = bars(
  'k h h s h h',
  'k h h s h h',
  'k h h s h h',
  'k h h s h k',
  'k h h s h h',
  'k h h s h h',
  'k h h s h k',
  'k h t s t o',
);

export const TOWN_FJORD: SongDef = {
  id: 'town-fjord',
  title: 'Lanterns on the Herring Quay',
  bpm: 100,
  beatsPerBar: 2,
  stepsPerBeat: 3,
  voices: {
    lead: { ...SQUARE, gain: 0.21, pan: 0.1 },
    squeeze: { wave: 'pulse', duty: 0.5, env: { a: 0.01, d: 0.12, s: 0.35, r: 0.06 }, gain: 0.1, pan: -0.2 },
    drone: { ...THIN, gain: 0.1, env: { a: 0.04, d: 0.2, s: 0.6, r: 0.15 }, pan: -0.35 },
    bass: { ...BASS, gain: 0.58 },
    drums: { ...KIT, gain: 0.34 },
  },
  sections: {
    intro: {
      squeeze: bars(pump('D4+F4+A4'), pump('C#4+E4+A4')),
      bass: bars(stomp('D2', 'A1'), stomp('A1', 'E2')),
      drums: bars('k h h s h h', 'k h h s t o'),
    },
    a: { lead: A_LEAD, squeeze: A_CHORDS, bass: A_BASS, drums: A_DRUMS },
    b: {
      lead: bars(
        'C5:2 F5 A5:3',
        'G5:2 E5 C5:3',
        'D5:2 F5 A5:2 F5',
        'E5:2 C5 A4:3',
        'D5:2 F5 Bb5:3',
        'A5:2 G5 F5:2 C5',
        'Bb4:2 D5 C#5:2 E5',
        'D5:4 r:2',
      ),
      squeeze: bars(
        pump('F4+A4+C5'),
        pump('E4+G4+C5'),
        pump('D4+F4+A4'),
        pump('C4+E4+A4'),
        pump('D4+F4+Bb4'),
        pump('F4+A4+C5'),
        pump('Bb3+D4+G4', 'C#4+E4+A4'),
        pump('D4+F4+A4'),
      ),
      bass: bars(
        stomp('F2', 'C3'),
        stomp('C2', 'G2'),
        stomp('D2', 'A2'),
        stomp('A1', 'E2'),
        stomp('Bb1', 'F2'),
        stomp('F2', 'C2'),
        stomp('G1', 'A1'),
        'D2:2 r A1:2 r',
      ),
      drums: bars(
        'k h h s h h',
        'k h h s h h',
        'k h h s h h',
        'k h h s t t',
        'k h h s h h',
        'k h h s h h',
        'k h k s h k',
        'k h t s t o',
      ),
    },
    a2: {
      lead: A_LEAD,
      squeeze: A_CHORDS,
      drone: bars('F4:6', 'A4:3 F4:3', 'E4:6', 'F4:3 A4:3', 'D4:6', 'D4:3 Bb3:3', 'C#4:3 E4:3', 'D4:6'),
      bass: A_BASS,
      drums: A_DRUMS,
    },
  },
  order: ['intro', 'a', 'b', 'a2', 'b'],
  loopFrom: 1,
  meta: {
    key: 'D minor (B section lifts to F major), 6/8',
    motif:
      'A bouncing D–A–D–F leap figure that sinks back to A, restated a step lower on C; ends on a plain V–i cadence.',
    originality:
      'Written from scratch for this game over a i–VII–III–VI–iv–V–i minor progression with a stomp-and-pump accompaniment. The bounce-and-sink contour is original and is not derived from any traditional shanty, game or film tune; it avoids the stock rising "heave-ho" call-and-response cliché.',
  },
};
