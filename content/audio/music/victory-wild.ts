/** Victory over a wild creature: a short, bright fanfare in G major at 132. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, LEAD, SQUARE } from '../voices';

export const VICTORY_WILD: SongDef = {
  id: 'victory-wild',
  title: 'Dust Settles Gold',
  bpm: 132,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.2 },
    harm: { ...SQUARE, gain: 0.1, pan: -0.2 },
    bass: { ...BASS, gain: 0.55 },
    drums: { ...KIT, gain: 0.38 },
  },
  sections: {
    fanfare: {
      lead: bars('G5:2 A5 B5 A5:2 G5:2 E5:2 G5:2 C6:4', 'A5:2 C6:2 B5:2 F#5:2 G5:8'),
      harm: bars('B4+D5:2 r:2 B4+D5:2 r:2 C5+E5:2 r:2 C5+E5:2 r:2', 'C5+F#5:2 r:2 C5+F#5:2 r:2 B4+D5:8'),
      bass: bars('G2:2 D3:2 G2:2 D3:2 C3:2 G2:2 C3:2 E3:2', 'D3:2 A2:2 D3:2 F#2:2 G2:8'),
      drums: bars('k:2 h:2 s:2 h:2 k:2 h:2 s:2 h:2', 'k:2 h:2 s:2 s s o:8'),
    },
  },
  order: ['fanfare'],
  loopFrom: null,
  meta: {
    key: 'G major (I–IV–V7–I), 4/4',
    motif:
      'A little turn around the tonic (G–A–B–A–G), a lift to C, then a stepwise fall onto the leading tone and a held G chord.',
    originality:
      'Written from scratch over a plain I–IV–V7–I cadence: the tune is a neighbour-note turn and a short leap rather than a triad arpeggio, so it avoids the rising-arpeggio victory and level-up clichés of the genre. Not derived from existing music.',
  },
};
