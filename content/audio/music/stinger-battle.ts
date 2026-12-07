/** Battle-start stinger: a quick rising quartal climb and an open-fifth hit, in E at 168. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, KIT, LEAD, THIN } from '../voices';

export const STINGER_BATTLE: SongDef = {
  id: 'stinger-battle',
  title: 'Gauntlet Thrown',
  bpm: 168,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.2, vibrato: undefined },
    stab: { ...THIN, gain: 0.12, pan: -0.25 },
    bass: { ...BASS, gain: 0.55, env: { a: 0.003, d: 0.06, s: 0.7, r: 0.05 } },
    drums: { ...KIT, gain: 0.42 },
  },
  sections: {
    hit: {
      lead: 'E4 B4 A4 E5 D5 A5 G5 D6 E5+B5+E6:6 r:2',
      stab: 'r:8 E4+B4:6 r:2',
      bass: 'E2:2 G2:2 A2:2 B2:2 E2:6 r:2',
      drums: 't t t t s s s s k:6 r:2',
    },
  },
  order: ['hit'],
  loopFrom: null,
  meta: {
    key: 'E (open fifth, no third, so it leads into a major or minor battle theme), 4/4',
    motif:
      'Eight sixteenths climbing in zigzag fourths (up a fifth, down a step) to an open-fifth E hit on beat 3.',
    originality:
      'Written from scratch: a rising zigzag of fourths and fifths over a climbing bass, ending on a bare-fifth hit. It deliberately rises rather than falls and uses no chromatic steps, avoiding the descending chromatic run that opens familiar wild-battle themes in the genre.',
  },
};
