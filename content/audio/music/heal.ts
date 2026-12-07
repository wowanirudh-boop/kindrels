/** Healing jingle: a gentle turn and stepwise sigh on mallet and bell over a pad, in Eb major. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, MALLET, PAD } from '../voices';

export const HEAL: SongDef = {
  id: 'heal',
  title: 'Mended and Well',
  bpm: 126,
  beatsPerBar: 3,
  stepsPerBeat: 4,
  voices: {
    mallet: { ...MALLET, gain: 0.5, env: { a: 0.003, d: 0.45, s: 0, r: 0.15 } },
    bell: { wave: 'sine', env: { a: 0.002, d: 0.7, s: 0, r: 0.4 }, gain: 0.12, pan: 0.25 },
    pad: { ...PAD, gain: 0.14, env: { a: 0.15, d: 0.4, s: 0.7, r: 0.8 } },
    bass: { ...BASS, gain: 0.4, env: { a: 0.01, d: 0.2, s: 0.6, r: 0.3 } },
  },
  sections: {
    jingle: {
      mallet: bars('G5:2 Ab5 G5 F5:2 G5:2 Bb5:4', 'C6:2 Ab5:2 G5:2 F5:2 Eb5:4'),
      bell: bars('r:8 Bb6:4', 'r:8 Eb7:4'),
      pad: bars('Eb4+G4+Bb4:12', 'Eb4+Ab4+C5:4 D4+F4+Bb4:4 Eb4+G4+Bb4:4'),
      bass: bars('Eb2:12', 'Ab2:4 Bb2:4 Eb2:4'),
    },
  },
  order: ['jingle'],
  loopFrom: null,
  meta: {
    key: 'Eb major (I, then IV–V–I), 3/4',
    motif:
      'A soft turn around G (G–Ab–G–F–G) that lifts to Bb, then a stepwise sigh down C–Ab–G–F to rest on Eb.',
    originality:
      'Written from scratch in a lilting 3/4: a neighbour-note turn rising to the fifth, answered by a falling stepwise sigh over IV–V–I. It deliberately avoids the short ascending-arpeggio-and-resolution shape familiar from genre healing jingles. Not derived from existing music.',
  },
};
