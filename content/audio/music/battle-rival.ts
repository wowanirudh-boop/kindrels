/** Rival battle: cheeky, bold and syncopated, in G minor at 170. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, LEAD, rep, SQUARE, STAB } from '../voices';

/** Syncopated half-bar bass: root, a skipped beat, a push on the fifth. */
const syn = (root: string, fifth: string) => `${root}:2 r ${root} r ${fifth}:2 ${root}`;
/** Syncopated half-bar chord stabs. */
const jab = (chord: string) => `r ${chord} r:2 ${chord} r ${chord}:2`;
/** A whole bar of each. */
const syn2 = (root: string, fifth: string) => rep(syn(root, fifth), 2);
const jab2 = (chord: string) => rep(jab(chord), 2);

const GM = 'Bb3+D4+G4';
const EB = 'Bb3+Eb4+G4';
const D = 'A3+D4+F#4';
const CM = 'C4+Eb4+G4';
const BB = 'Bb3+D4+F4';
const AB = 'Ab3+C4+Eb4';

export const BATTLE_RIVAL: SongDef = {
  id: 'battle-rival',
  title: 'Not You Again!',
  bpm: 170,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...SQUARE, gain: 0.18, vibrato: { rate: 6, depth: 10, delay: 0.15 } },
    counter: { ...LEAD, gain: 0.11, pan: 0.35 },
    stabs: { ...STAB, gain: 0.1, pan: -0.3 },
    bass: { ...BASS, gain: 0.55, env: { a: 0.003, d: 0.06, s: 0.7, r: 0.03 } },
    drums: { ...KIT, gain: 0.4 },
  },
  sections: {
    intro: {
      lead: bars('D5 r D5 r G5:2 r:2 F#5 G5 r A5 Bb5:4', 'A5 r A5 r D6:2 r:2 C6 Bb5 A5:2 F#5:4'),
      stabs: bars(jab2(GM), jab2(D)),
      bass: bars('G1:2 r G2 r:2 G1 G2 r:2 G1:2 D2 F2 F#2:2', 'D2:2 r D3 r:2 D2 D3 r:2 D2:2 C3 A2 F#2:2'),
      drums: bars('k:2 r s r:2 k k s:2 k:2 s s s:2', 'k:2 r s r:2 k k s:2 s s o:4'),
    },
    a: {
      lead: bars(
        'G5:2 r Bb5 r:2 D6:2 r C6 Bb5:2 A5 G5:3',
        'r:2 D5 G5 Bb5:3 A5:2 G5 F#5:2 G5:4',
        'G5:2 r Bb5 r:2 Eb6:2 r D6 C6:2 Bb5 G5:3',
        'F#5:3 A5:3 D6:2 C6:3 A5:3 F#5:2',
        'D6:2 r Bb5 r:2 G5:2 r A5 Bb5:2 C6 D6:3',
        'Eb6:3 D6 C6:2 G5:2 r:2 C6 r Eb6:2 D6:2',
        'Bb5:2 G5 Bb5 Eb6:4 A5:2 F#5 A5 D6:4',
        'Bb5 A5 G5:2 r:2 D5 r G5:2 r:6',
      ),
      counter: bars('r:16', 'r:16', 'r:16', 'r:16', 'r:16', 'r:16', 'r:16', 'r:10 D6 C6 Bb5 A5 G5:2'),
      stabs: bars(
        jab2(GM),
        jab2(GM),
        jab2(EB),
        jab2(D),
        jab2(GM),
        jab2(CM),
        `${jab(EB)} ${jab(D)}`,
        jab2(GM),
      ),
      bass: bars(
        syn2('G1', 'D2'),
        syn2('G1', 'D2'),
        syn2('Eb2', 'Bb2'),
        syn2('D2', 'A2'),
        syn2('G1', 'D2'),
        syn2('C2', 'G2'),
        `${syn('Eb2', 'Bb2')} ${syn('D2', 'A2')}`,
        syn2('G1', 'D2'),
      ),
      drums: rep('k:2 h s h k h s:2 r h k:2 s h h |', 7).concat(' k:2 h s h k h s:2 s s s s s o:2'),
    },
    b: {
      lead: bars(
        'C6:3 Eb6:3 G6:6 F6:2 Eb6:2',
        'D6:3 F#6:3 A6:6 G6:2 F#6:2',
        'F6:3 D6:3 Bb5:4 C6:2 D6:2 F6:2',
        'G6:3 Eb6:3 Bb5:10',
        'r:2 G5 C6 Eb6:2 G5 C6 Eb6:2 G6:2 F6:2 Eb6:2',
        'r:2 A5 D6 F#6:2 A5 D6 F#6:2 A6:2 G6:2 F#6:2',
        'G6:3 F6:3 Eb6:2 Bb5:3 G5:3 Bb5:2',
        'A5:3 F#5:3 D5:2 C6:4 A5:4',
      ),
      counter: bars(
        'Eb5:6 G5:6 r:4',
        'F#5:6 A5:6 r:4',
        'D5:6 F5:6 r:4',
        'Eb5:6 G5:6 r:4',
        'r:4 C5:4 Eb5:4 G5:4',
        'r:4 D5:4 F#5:4 A5:4',
        'Eb5:6 Bb4:6 Eb5:4',
        'F#5:6 D5:6 F#5:4',
      ),
      stabs: bars(jab2(CM), jab2(D), jab2(BB), jab2(EB), jab2(CM), jab2(D), jab2(EB), jab2(D)),
      bass: bars(
        syn2('C2', 'G2'),
        syn2('D2', 'A2'),
        syn2('Bb1', 'F2'),
        syn2('Eb2', 'Bb2'),
        syn2('C2', 'G2'),
        syn2('D2', 'A2'),
        syn2('Eb2', 'Bb2'),
        syn2('D2', 'A2'),
      ),
      drums: rep('k:2 h:2 s:2 h k r k s:2 h:2 s h |', 7).concat(' k:2 h:2 s:2 h k r k s s s s o:2'),
    },
    c: {
      lead: bars(
        'G5 r G5 r Bb5 r G5 r D6 r C6 r Bb5 r A5 r',
        'Ab5 r Ab5 r C6 r Ab5 r Eb6 r C6 r Ab5 r G5 r',
        'G5 r G5 r Bb5 r G5 r D6 r Bb5 r G5 r D5 r',
        'F#5:2 A5:2 C6:2 D6:2 r:2 D6 r D6:4',
      ),
      stabs: bars(jab2(GM), jab2(AB), jab2(GM), jab2(D)),
      bass: bars(syn2('G1', 'D2'), syn2('Ab1', 'Eb2'), syn2('G1', 'D2'), syn2('D2', 'A2')),
      drums: bars(
        'k r h r s r h r k r h r s r h h',
        'k r h r s r h r k r h r s r h h',
        'k r h r s r h r k r h r s r h h',
        'k r s r k r s r s s s s s s o:2',
      ),
    },
  },
  order: ['intro', 'a', 'b', 'c'],
  loopFrom: 1,
  meta: {
    key: 'G minor (D major dominant, a cheeky flat-sixth A-flat in the bridge), 4/4',
    motif:
      'A pushed, off-beat G–Bb–D climb that lands early and tumbles back down Bb–A–G, over a bass that skips the second beat; the chorus answers with bold leaps to held high notes.',
    originality:
      'Written from scratch for this game: a i–i–VI–V verse built on anticipations and skipped beats, a iv–V–III chorus of wide leaps, and a staccato bridge that sidesteps to the flat sixth. It avoids the fast descending chromatic opening common to the genre; no existing rival theme was used as a model.',
  },
};
