/** Tidewater routes: a brisk 12/8 walk through reed mazes and tidal flats; mallets under a pulse lead. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, barsOf, KIT, LEAD, MALLET } from '../voices';

/** One beat of the mallet: a rest, then a dyad for two steps. */
const lilt = (...beats: string[]) => beats.map((d) => `r ${d}:2`).join(' ');

export const ROUTE_TIDEWATER: SongDef = {
  id: 'route-tidewater',
  title: 'Reed Maze Ramble',
  bpm: 104,
  beatsPerBar: 4,
  stepsPerBeat: 3,
  voices: {
    lead: LEAD,
    mallet: { ...MALLET, gain: 0.32, pan: -0.25 },
    bass: BASS,
    drums: { ...KIT, gain: 0.32 },
  },
  sections: {
    intro: {
      mallet: bars(lilt('B3+D4', 'B3+D4', 'B3+D4', 'B3+D4'), lilt('C4+E4', 'C4+E4', 'D4+F#4', 'D4+F#4')),
      bass: bars('G2:3 D3:3 G2:3 D3:3', 'C3:3 G2:3 D3:3 A2:3'),
      drums: bars('k h h s h h k h k s h h', 'k h h s h h k h k s s s'),
    },
    a: {
      lead: bars(
        'G4:2 B4 D5:3 E5:2 D5 B4:3',
        'C5:2 E5 G5:3 F#5:2 E5 D5:3',
        'B4:2 D5 G5:3 A5:2 G5 E5:3',
        'D5:6 r:3 A4:3',
        'G4:2 B4 D5:3 E5:2 G5 E5:3',
        'C5:2 E5 A5:3 G5:2 F#5 E5:3',
        'D5:2 E5 F#5:3 A5:2 G5 F#5:3',
        'G5:9 r:3',
      ),
      mallet: bars(
        lilt('B3+D4', 'B3+D4', 'B3+D4', 'B3+D4'),
        lilt('C4+E4', 'C4+E4', 'D4+F#4', 'D4+F#4'),
        lilt('B3+E4', 'B3+E4', 'B3+D4', 'B3+D4'),
        lilt('D4+F#4', 'D4+F#4', 'C4+F#4', 'C4+F#4'),
        lilt('B3+D4', 'B3+D4', 'C4+E4', 'C4+E4'),
        lilt('C4+E4', 'C4+E4', 'C4+E4', 'C4+E4'),
        lilt('D4+F#4', 'D4+F#4', 'C4+F#4', 'C4+F#4'),
        lilt('B3+D4', 'B3+D4', 'B3+D4', 'D4+G4'),
      ),
      bass: bars(
        'G2:3 D3:3 G2:3 D3:3',
        'C3:3 G2:3 D3:3 A2:3',
        'E2:3 B2:3 G2:3 D3:3',
        'D2:3 A2:3 D3:3 A2:3',
        'G2:3 D3:3 C3:3 G2:3',
        'A2:3 E3:3 A2:3 E3:3',
        'D2:3 A2:3 D3:3 F#2:3',
        'G2:3 D3:3 G2:6',
      ),
      drums: barsOf('k h h s h h k h k s h h', 8),
    },
    b: {
      lead: bars(
        'E5:3 B4:3 E5:2 F#5 G5:3',
        'F#5:3 D5:3 A4:6',
        'C5:3 E5:3 G5:2 F#5 E5:3',
        'D5:9 B4:3',
        'E5:3 G5:3 B5:2 A5 G5:3',
        'A5:3 F#5:3 D5:6',
        'C5:2 D5 E5:3 D5:2 C5 A4:3',
        'D5:6 F#4:3 A4:3',
      ),
      mallet: bars(
        lilt('G4+B4', 'G4+B4', 'G4+B4', 'G4+B4'),
        lilt('F#4+A4', 'F#4+A4', 'F#4+A4', 'F#4+A4'),
        lilt('E4+G4', 'E4+G4', 'E4+G4', 'E4+G4'),
        lilt('D4+G4', 'D4+G4', 'D4+G4', 'D4+G4'),
        lilt('G4+B4', 'G4+B4', 'G4+B4', 'G4+B4'),
        lilt('F#4+A4', 'F#4+A4', 'F#4+A4', 'F#4+A4'),
        lilt('E4+G4', 'E4+G4', 'C4+E4', 'C4+E4'),
        lilt('D4+F#4', 'D4+F#4', 'D4+A4', 'D4+A4'),
      ),
      bass: bars(
        'E2:3 B2:3 E3:3 B2:3',
        'D2:3 A2:3 D3:3 A2:3',
        'C2:3 G2:3 C3:3 G2:3',
        'G2:3 D3:3 G2:3 D3:3',
        'E2:3 B2:3 E3:3 B2:3',
        'D2:3 A2:3 D3:3 A2:3',
        'C3:3 G2:3 A2:3 E2:3',
        'D2:3 A2:3 D3:3 C3:3',
      ),
      drums: barsOf('k h h s h h k h h s h o', 8),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'G major (B section through E minor), 12/8',
    motif: 'A broken G triad climbing to E and falling back (G–B–D–E–D–B), repeated a fourth higher on C.',
    originality:
      'Composed from scratch for this game: a sequence of the same arch shape on I, IV and vi, over a walking 12/8 bass. Not transcribed or adapted from any existing piece.',
  },
};
