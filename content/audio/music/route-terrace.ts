/** Terrace routes: the pentatonic highland flute on a skipping climb up switchbacks and terraces. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, barsOf, KIT, rep, STAB } from '../voices';

/** Skipping bass: root, fifth, octave, fifth in dotted-eighth/sixteenth pairs. */
const skip = (lo: string, fifth: string, hi: string) => rep(`${lo}:3 ${fifth} ${hi}:3 ${fifth}`, 2);
/** Off-beat chord stabs, one per beat. */
const off = (chord: string) => rep(`r:2 ${chord}:2`, 4);

const G = skip('G2', 'D3', 'G3');
const C = skip('C2', 'G2', 'C3');
const Em = skip('E2', 'B2', 'E3');
const D = skip('D2', 'A2', 'D3');
const Am = skip('A1', 'E2', 'A2');

const CG = off('G4+B4+D5');
const CC = off('G4+C5+E5');
const CEm = off('G4+B4+E5');
const CD = off('F#4+A4+D5');
const CAm = off('A4+C5+E5');

const BEAT = 'k r r h s r r h k r k h s r r h';
const FILL = 'k r r h s r r h k r k h s s s s';

export const ROUTE_TERRACE: SongDef = {
  id: 'route-terrace',
  title: 'Switchback Steps',
  bpm: 120,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: {
      wave: 'pulse',
      duty: 0.5,
      env: { a: 0.02, d: 0.12, s: 0.65, r: 0.1 },
      gain: 0.19,
      vibrato: { rate: 5.5, depth: 14, delay: 0.16 },
      pan: 0.1,
    },
    chords: { ...STAB, pan: -0.25 },
    bass: { ...BASS, gain: 0.55 },
    drums: { ...KIT, gain: 0.34 },
  },
  sections: {
    intro: {
      chords: bars(CG, CD),
      bass: bars(G, D),
      drums: bars(BEAT, FILL),
    },
    a: {
      lead: bars(
        'D5:3 E5 G5:3 E5 D5:3 B4 A4:2 B4:2',
        'D5:3 B4 A4:3 G4 A4:4 B4:4',
        'E5:3 G5 E5:3 D5 E5:2 G5:2 A5:4',
        'G5:3 E5 D5:4 B4:4 r:4',
        'B4:3 D5 E5:3 G5 B5:4 A5:2 G5:2',
        'E5:3 G5 E5:3 D5 E5:4 G5:4',
        'A5:3 G5 E5:3 D5 E5:2 D5:2 A4:4',
        'G4:3 A4 B4:3 D5 G5:6 r:2',
      ),
      chords: bars(CG, CG, CC, CG, CEm, CC, CD, CG),
      bass: bars(G, G, C, G, Em, C, D, G),
      drums: bars(barsOf(BEAT, 7), FILL),
    },
    b: {
      lead: bars(
        'G5:3 E5 G5:3 A5 G5:4 E5:4',
        'D5:3 B4 D5:3 E5 D5:8',
        'E5:3 A5 E5:3 D5 E5:4 A4:4',
        'B4:3 D5 E5:3 G5 B4:8',
        'G5:3 A5 G5:3 E5 D5:2 E5:2 G5:4',
        'B5:3 A5 G5:3 E5 D5:4 B4:4',
        'A4:3 B4 D5:3 E5 A5:4 G5:2 E5:2',
        'D5:3 E5 D5:3 B4 A4:8',
      ),
      chords: bars(CC, CG, CAm, CEm, CC, CG, CD, CD),
      bass: bars(C, G, Am, Em, C, G, D, D),
      drums: bars(barsOf(BEAT, 7), FILL),
    },
  },
  order: ['intro', 'a', 'b', 'a'],
  loopFrom: 1,
  meta: {
    key: 'G major pentatonic, 4/4 with a dotted (skipping) rhythm',
    motif: 'A skipping D–E–G–E figure that climbs a step at a time and lands on the tonic an octave up.',
    originality:
      'Written from scratch for this game: each phrase is a dotted-rhythm climb through the G pentatonic over I–IV–vi–V, with the B section ending on a half cadence that hands back to the A theme. Not adapted from any existing piece; it avoids the common route-theme habit of an opening rising major arpeggio fanfare.',
  },
};
