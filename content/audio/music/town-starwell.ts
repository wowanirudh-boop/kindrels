/** Starwell Desert town: a sparse, sinuous reed over a held drone and a slow hand drum, for the observatory city. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, MALLET, PAD } from '../voices';

const E = 'E2+B2:16';
const F = 'F2+C3:16';
const Dm = 'D2+A2:16';
const Am = 'A1+E2:16';

const PE = 'E3+G#3+B3:16';
const PF = 'F3+A3+C4:16';
const PDm = 'D3+F3+A3:16';
const PAm = 'A3+C4+E4:16';

const HAND = 'k r r r r r t r k r r r t r h r';
const TURN = 'k r r r r r t r k r t r t t h h';

export const TOWN_STARWELL: SongDef = {
  id: 'town-starwell',
  title: 'Lanterns at the Observatory',
  bpm: 88,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: {
      wave: 'pulse',
      duty: 0.125,
      env: { a: 0.03, d: 0.2, s: 0.65, r: 0.18 },
      gain: 0.17,
      vibrato: { rate: 5.5, depth: 24, delay: 0.22 },
      pan: 0.1,
    },
    bell: { ...MALLET, gain: 0.22, pan: -0.3 },
    pad: { ...PAD, gain: 0.13, cutoff: 1000 },
    drone: { ...BASS, gain: 0.42, env: { a: 0.15, d: 0.3, s: 0.85, r: 0.4 } },
    drums: { ...KIT, gain: 0.3 },
  },
  sections: {
    intro: {
      bell: bars('r:8 E5:4 B4:4', 'r:8 G#4:4 E4:4'),
      pad: bars(PE, PE),
      drone: bars(E, E),
      drums: bars(HAND, TURN),
    },
    a: {
      lead: bars(
        'r:4 E5:2 F5:2 G#5:6 F5:2',
        'E5:8 r:8',
        'r:4 A5:2 G#5:2 F5:4 E5:2 F5:2',
        'G#5:2 F5:2 E5:12',
        'r:4 D5:2 F5:2 A5:6 G#5:2',
        'A5:4 C6:4 A5:2 G#5:2 F5:4',
        'G#5:2 F5:2 E5:2 D5:2 C5:2 D5:2 B4:4',
        'E5:10 r:6',
      ),
      bell: bars('r:16', 'r:8 B4:2 G#4:2 E4:4', 'r:16', 'r:16', 'r:16', 'r:16', 'r:16', 'r:10 B4:2 E5:4'),
      pad: bars(PE, PE, PF, PE, PDm, PF, PE, PE),
      drone: bars(E, E, F, E, Dm, F, E, E),
      drums: bars(HAND, HAND, HAND, TURN, HAND, HAND, HAND, TURN),
    },
    b: {
      lead: bars(
        'r:4 C6:2 B5:2 A5:6 E5:2',
        'A5:8 r:4 E5:2 F5:2',
        'D5:4 F5:2 A5:2 D6:6 C6:2',
        'B5:8 G#5:4 r:4',
        'r:4 A5:2 C6:2 F6:6 E6:2',
        'D6:4 C6:2 A5:2 F5:4 D5:4',
        'r:2 E5:2 F5:2 G#5:2 B5:4 A5:2 G#5:2',
        'F5:2 E5:14',
      ),
      bell: bars('r:16', 'r:8 C5:4 A4:4', 'r:16', 'r:12 E5:4', 'r:16', 'r:16', 'r:16', 'r:16'),
      pad: bars(PAm, PAm, PDm, PE, PF, PDm, PE, PE),
      drone: bars(Am, Am, Dm, E, F, Dm, E, E),
      drums: bars(HAND, HAND, HAND, TURN, HAND, HAND, HAND, TURN),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'E Phrygian dominant over an E drone (B section through A minor), 4/4',
    motif:
      'A rest, then E–F rising to a held G sharp and sinking back by half step: the augmented second sighs over the drone.',
    originality:
      'Composed from scratch for this game around a held E drone, with the lead drawn from the Phrygian-dominant scale and each phrase opened by a rest to leave space. Not derived from any existing melody; it avoids the overused "snake charmer" desert riff by keeping the line slow and vocal rather than ornamented.',
  },
};
