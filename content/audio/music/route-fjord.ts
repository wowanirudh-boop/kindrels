/** Fjord routes: a driving 12/8 shanty in E minor for the spray-soaked cliff paths and pine islands. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, LEAD, THIN } from '../voices';

/** The accordion pump: on each beat, a rest then two quick chord hits (one per bar of `beats`). */
const pump = (...beats: string[]) => beats.map((c) => `r ${c} ${c}`).join(' ');
/** A galloping bass for half a bar (two beats): root, fifth, root, fifth. */
const gallop = (root: string, fifth: string) => `${root}:2 ${fifth} ${root}:2 ${fifth}`;
/** Spray: a rising triplet arpeggio repeated on each of the given beats. */
const spray = (...beats: string[]) => beats.join(' ');

export const ROUTE_FJORD: SongDef = {
  id: 'route-fjord',
  title: 'Spray over the Skerries',
  bpm: 124,
  beatsPerBar: 4,
  stepsPerBeat: 3,
  voices: {
    lead: { ...LEAD, gain: 0.21, pan: 0.1 },
    squeeze: { wave: 'pulse', duty: 0.5, env: { a: 0.008, d: 0.1, s: 0.3, r: 0.05 }, gain: 0.1, pan: -0.2 },
    spray: { ...THIN, gain: 0.1, pan: 0.35 },
    bass: { ...BASS, gain: 0.58 },
    drums: { ...KIT, gain: 0.36 },
  },
  sections: {
    intro: {
      squeeze: bars(
        pump('E4+G4+B4', 'E4+G4+B4', 'E4+G4+B4', 'E4+G4+B4'),
        pump('D#4+F#4+A4', 'D#4+F#4+A4', 'D#4+F#4+A4', 'D#4+F#4+B4'),
      ),
      bass: bars(
        `${gallop('E2', 'B1')} ${gallop('E2', 'B1')}`,
        `${gallop('B1', 'F#2')} ${gallop('B1', 'F#2')}`,
      ),
      drums: bars('k h h s h k k h h s h h', 'k h h s h k k h s s s o'),
    },
    a: {
      lead: bars(
        'E5:2 B4 E5:2 G5 F#5:2 E5 B4:3',
        'D5:2 A4 D5:2 F#5 A5:3 F#5:3',
        'G5:2 E5 C5:2 E5 G5:2 A5 G5:2 E5',
        'F#5:3 D#5:3 B4:3 A4:3',
        'E5:2 B4 E5:2 G5 B5:3 A5:2 G5',
        'D5:2 B4 G5:2 B5 D6:3 B5:3',
        'C6:3 A5:2 E5 F#5:3 D#5:2 B4',
        'E5:6 r:3 B4:3',
      ),
      squeeze: bars(
        pump('E4+G4+B4', 'E4+G4+B4', 'E4+G4+B4', 'E4+G4+B4'),
        pump('D4+F#4+A4', 'D4+F#4+A4', 'D4+F#4+A4', 'D4+F#4+A4'),
        pump('C4+E4+G4', 'C4+E4+G4', 'C4+E4+G4', 'C4+E4+G4'),
        pump('D#4+F#4+A4', 'D#4+F#4+A4', 'D#4+F#4+A4', 'D#4+F#4+B4'),
        pump('E4+G4+B4', 'E4+G4+B4', 'E4+G4+B4', 'E4+G4+B4'),
        pump('D4+G4+B4', 'D4+G4+B4', 'D4+G4+B4', 'D4+G4+B4'),
        pump('C4+E4+A4', 'C4+E4+A4', 'D#4+F#4+B4', 'D#4+F#4+B4'),
        pump('E4+G4+B4', 'E4+G4+B4', 'E4+G4+B4', 'D#4+F#4+B4'),
      ),
      bass: bars(
        `${gallop('E2', 'B1')} ${gallop('E2', 'B2')}`,
        `${gallop('D2', 'A1')} ${gallop('D2', 'A2')}`,
        `${gallop('C2', 'G1')} ${gallop('C2', 'G2')}`,
        `${gallop('B1', 'F#2')} ${gallop('B1', 'F#2')}`,
        `${gallop('E2', 'B1')} ${gallop('E2', 'B2')}`,
        `${gallop('G1', 'D2')} ${gallop('G2', 'D2')}`,
        `${gallop('A1', 'E2')} ${gallop('B1', 'F#2')}`,
        'E2:3 B1:3 E2:3 B1:3',
      ),
      drums: bars(
        'k h h s h k k h h s h h',
        'k h h s h k k h h s h h',
        'k h h s h k k h h s h h',
        'k h h s h k k h s s h o',
        'k h h s h k k h h s h h',
        'k h h s h k k h h s h h',
        'k h h s h k k h k s h h',
        'k h t s t t k t t s s o',
      ),
    },
    b: {
      lead: bars(
        'E5:3 G5:3 C6:3 B5:2 A5',
        'B5:3 G5:3 D5:6',
        'A5:3 F#5:2 D5 A5:2 B5 A5:2 F#5',
        'G5:9 E5:3',
        'E5:2 G5 C6:2 G5 E6:3 C6:3',
        'B5:2 D6 B5:2 G5 D5:6',
        'C6:2 B5 A5:2 E5 F#5:2 A5 D#5:2 F#5',
        'E5:9 r:3',
      ),
      squeeze: bars(
        pump('C4+E4+G4', 'C4+E4+G4', 'C4+E4+G4', 'C4+E4+G4'),
        pump('D4+G4+B4', 'D4+G4+B4', 'D4+G4+B4', 'D4+G4+B4'),
        pump('D4+F#4+A4', 'D4+F#4+A4', 'D4+F#4+A4', 'D4+F#4+A4'),
        pump('E4+G4+B4', 'E4+G4+B4', 'E4+G4+B4', 'E4+G4+B4'),
        pump('C4+E4+G4', 'C4+E4+G4', 'C4+E4+G4', 'C4+E4+G4'),
        pump('D4+G4+B4', 'D4+G4+B4', 'D4+G4+B4', 'D4+G4+B4'),
        pump('C4+E4+A4', 'C4+E4+A4', 'D#4+F#4+A4', 'D#4+F#4+A4'),
        pump('E4+G4+B4', 'E4+G4+B4', 'E4+G4+B4', 'E4+G4+B4'),
      ),
      spray: bars(
        spray('G4 C5 E5', 'G4 C5 E5', 'G4 C5 E5', 'G4 C5 E5'),
        spray('G4 B4 D5', 'G4 B4 D5', 'G4 B4 D5', 'G4 B4 D5'),
        spray('F#4 A4 D5', 'F#4 A4 D5', 'F#4 A4 D5', 'F#4 A4 D5'),
        spray('G4 B4 E5', 'G4 B4 E5', 'G4 B4 E5', 'G4 B4 E5'),
        spray('G4 C5 E5', 'G4 C5 E5', 'G4 C5 E5', 'G4 C5 E5'),
        spray('G4 B4 D5', 'G4 B4 D5', 'G4 B4 D5', 'G4 B4 D5'),
        spray('A4 C5 E5', 'A4 C5 E5', 'F#4 A4 D#5', 'F#4 A4 D#5'),
        spray('G4 B4 E5', 'G4 B4 E5', 'G4 B4 E5', 'r:3'),
      ),
      bass: bars(
        `${gallop('C2', 'G1')} ${gallop('C2', 'G2')}`,
        `${gallop('G1', 'D2')} ${gallop('G2', 'D2')}`,
        `${gallop('D2', 'A1')} ${gallop('D2', 'A2')}`,
        `${gallop('E2', 'B1')} ${gallop('E2', 'B2')}`,
        `${gallop('C2', 'G1')} ${gallop('C2', 'G2')}`,
        `${gallop('G1', 'D2')} ${gallop('G2', 'D2')}`,
        `${gallop('A1', 'E2')} ${gallop('B1', 'F#2')}`,
        'E2:3 B1:3 E2:3 B1:3',
      ),
      drums: bars(
        'k h h s h k k h h s h k',
        'k h h s h k k h h s h k',
        'k h h s h k k h h s h k',
        'k h h s h k k h s s h o',
        'k h h s h k k h h s h k',
        'k h h s h k k h h s h k',
        'k h k s h k k h k s s s',
        'k t t s t t k t t s s o',
      ),
    },
  },
  order: ['intro', 'a', 'b'],
  loopFrom: 1,
  meta: {
    key: 'E minor (B section lifts to G and C), 12/8',
    motif:
      'The fjord bounce (E–B–E–G leap figure) sliding down a step to D and C, with a sea-spray triplet arpeggio in the second half.',
    originality:
      'Composed from scratch for this game as the driving route partner of the fjord town theme: the same bounce-and-sink contour over i–VII–VI–V7, with a galloping 12/8 bass. Not transcribed, adapted or paraphrased from any existing shanty, game or film music.',
  },
};
