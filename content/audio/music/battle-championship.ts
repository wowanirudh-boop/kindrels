/** Championship battle: the grandest battle theme, in C minor at 158, breaking into C major. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, LEAD, rep, SQUARE, THIN } from '../voices';

/** A brass-like chord hit pattern for one bar. */
const hit = (chord: string) => `${chord}:4 r:2 ${chord}:2 ${chord}:4 ${chord}:4`;
/** Tresillo bass (3+3+2) on a root for one bar. */
const tres = (root: string, high: string) => rep(`${root}:3 ${root}:3 ${high}:2`, 2);
/** Four-note sixteenth arpeggio filling one bar. */
const arp = (notes: string) => rep(notes, 4);

const CM = 'C4+Eb4+G4';
const AB = 'Ab3+C4+Eb4';
const FM = 'F3+Ab3+C4';
const G = 'G3+B3+D4';
const EB = 'Eb4+G4+Bb4';
const BB = 'Bb3+D4+F4';
const C = 'C4+E4+G4';

export const BATTLE_CHAMPIONSHIP: SongDef = {
  id: 'battle-championship',
  title: 'Summit of All Horizons',
  bpm: 158,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.2, vibrato: { rate: 5.5, depth: 14, delay: 0.15 } },
    brass: { ...SQUARE, gain: 0.11, pan: -0.25 },
    arp: { ...THIN, gain: 0.1, pan: 0.3 },
    bass: { ...BASS, gain: 0.56, env: { a: 0.003, d: 0.07, s: 0.75, r: 0.03 } },
    drums: { ...KIT, gain: 0.42 },
  },
  sections: {
    intro: {
      lead: bars('C5:4 G5:4 C6:8', 'Eb6:4 C6:4 Ab5:8', 'D6:4 Bb5:4 F6:8', 'G6:4 F6:2 Eb6:2 D6:4 B5:4'),
      brass: bars(
        `${CM}:4 r:2 ${CM}:2 ${CM}:8`,
        `${AB}:4 r:2 ${AB}:2 ${AB}:8`,
        `${BB}:4 r:2 ${BB}:2 ${BB}:8`,
        `${G}:4 r:2 ${G}:2 G3+B3+D4+F4:8`,
      ),
      bass: bars(
        'C2:4 r:2 C2:2 C2:8',
        'Ab1:4 r:2 Ab1:2 Ab1:8',
        'Bb1:4 r:2 Bb1:2 Bb1:8',
        'G1:4 r:2 G1:2 G1:2 G2:2 G1:2 G2:2',
      ),
      drums: bars(
        'k:4 r:2 k:2 t:2 t:2 t t t t',
        'k:4 r:2 k:2 t:2 t:2 t t t t',
        'k:4 r:2 k:2 t:2 t:2 t t t t',
        's:2 s:2 s s s s s:2 s:2 s s s s',
      ),
    },
    a: {
      lead: bars(
        'G5:6 C6:2 Eb6:4 D6:2 C6:2',
        'C6:6 Ab5:2 Eb6:4 C6:4',
        'F5:2 Ab5:2 C6:2 F6:2 Eb6:4 C6:4',
        'D6:6 B5:2 G5:8',
        'G5:6 C6:2 Eb6:4 G6:4',
        'G6:6 F6:2 Eb6:4 Bb5:4',
        'C6:4 Eb6:4 Ab6:4 G6:2 F6:2',
        'G6:8 D6:4 B5:4',
      ),
      brass: bars(hit(CM), hit(AB), hit(FM), hit(G), hit(CM), hit(EB), hit(AB), hit(G)),
      arp: bars(
        arp('C5 Eb5 G5 Eb5'),
        arp('C5 Eb5 Ab5 Eb5'),
        arp('C5 F5 Ab5 F5'),
        arp('B4 D5 G5 D5'),
        arp('C5 Eb5 G5 Eb5'),
        arp('Bb4 Eb5 G5 Eb5'),
        arp('C5 Eb5 Ab5 Eb5'),
        arp('B4 D5 G5 D5'),
      ),
      bass: bars(
        tres('C2', 'C3'),
        tres('Ab1', 'Ab2'),
        tres('F1', 'F2'),
        tres('G1', 'G2'),
        tres('C2', 'C3'),
        tres('Eb2', 'Eb3'),
        tres('Ab1', 'Ab2'),
        tres('G1', 'G2'),
      ),
      drums: rep('k:2 h:2 s:2 h:2 k:2 h:2 s:2 k:2 |', 7).concat(' k:2 h:2 s:2 h:2 k:2 s s s:2 s:2'),
    },
    b: {
      lead: bars(
        'Eb6:8 C6:4 Ab5:4',
        'D6:8 F6:4 Bb5:4',
        'G6:6 F6:2 Eb6:4 Bb5:4',
        'Eb6:12 r:4',
        'C6:6 Eb6:2 Ab6:8',
        'Bb5:6 D6:2 F6:4 Ab6:4',
        'G6:6 E6:2 C6:4 E6:4',
        'G6:12 r:4',
      ),
      brass: bars(hit(AB), hit(BB), hit(EB), hit(EB), hit(AB), hit(BB), hit(C), hit(C)),
      arp: bars(
        arp('C5 Eb5 Ab5 Eb5'),
        arp('D5 F5 Bb5 F5'),
        arp('Eb5 G5 Bb5 G5'),
        arp('Eb5 G5 Bb5 G5'),
        arp('C5 Eb5 Ab5 Eb5'),
        arp('D5 F5 Bb5 F5'),
        arp('C5 E5 G5 E5'),
        arp('C5 E5 G5 C6'),
      ),
      bass: bars(
        tres('Ab1', 'Ab2'),
        tres('Bb1', 'Bb2'),
        tres('Eb2', 'Eb3'),
        tres('Eb2', 'Eb3'),
        tres('Ab1', 'Ab2'),
        tres('Bb1', 'Bb2'),
        tres('C2', 'C3'),
        tres('C2', 'C3'),
      ),
      drums: rep('k:2 o:2 s:2 o:2 k:2 o:2 s:2 o:2 |', 7).concat(' k:2 o:2 s:2 o:2 k:2 s:2 t:2 t:2'),
    },
    c: {
      lead: bars(
        'F6:4 Eb6:4 C6:4 Ab5:4',
        'Ab5:4 C6:4 Eb6:4 Ab6:4',
        'G6:4 F6:4 D6:4 B5:4',
        'D6:2 Eb6:2 D6:2 C6:2 B5:4 D6:4',
      ),
      brass: bars(hit(FM), hit(AB), hit(G), hit('G3+B3+D4+F4')),
      arp: bars(arp('C5 F5 Ab5 F5'), arp('C5 Eb5 Ab5 Eb5'), arp('B4 D5 G5 D5'), arp('B4 D5 F5 D5')),
      bass: bars(tres('F1', 'F2'), tres('Ab1', 'Ab2'), tres('G1', 'G2'), tres('G1', 'G2')),
      drums: bars(
        't:2 t:2 s:2 t:2 t:2 t:2 s:2 s:2',
        't:2 t:2 s:2 t:2 t:2 t:2 s:2 s:2',
        't:2 t:2 s:2 t:2 t:2 t:2 s:2 s:2',
        's s s s s s s s s:2 s:2 k:2 s:2',
      ),
    },
  },
  order: ['intro', 'a', 'b', 'c'],
  loopFrom: 1,
  meta: {
    key: 'C minor, opening into E-flat major and a C major climax; 4/4',
    motif:
      'A fanfare of rising fourths and fifths (C–G–C, then up through the chords); the tune lifts G–C–Eb and settles, then the chorus climbs to a triumphant C major before falling back to the minor.',
    originality:
      'Written from scratch for this game: an i–VI–iv–V verse, a VI–VII–III chorus that resolves to a major tonic, and a iv–VI–V bridge, with a tresillo bass and brass-like chord hits. The big intro is built from open-interval chord hits rather than a fast descending run, avoiding that common genre opening; no existing championship or final-battle theme was used as a model.',
  },
};
