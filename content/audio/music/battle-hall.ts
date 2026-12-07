/** Hall master battle: weighty and determined, in D minor at 150, over a heavy bass riff. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, barsOf, KIT, LEAD, PAD, SQUARE } from '../voices';

/** The one-bar bass riff: root, pickup, octave jab, then a climb through 3–4–5–7. */
const RIFF: Record<string, string> = {
  D: 'D2:2 D2 D3 r D2 F2:2 D2:2 G2:2 A2:2 C3:2',
  Bb: 'Bb1:2 Bb1 Bb2 r Bb1 D2:2 Bb1:2 C2:2 D2:2 F2:2',
  C: 'C2:2 C2 C3 r C2 E2:2 C2:2 F2:2 G2:2 Bb2:2',
  A: 'A1:2 A1 A2 r A1 C#2:2 A1:2 D2:2 E2:2 G2:2',
  G: 'G1:2 G1 G2 r G1 Bb1:2 G1:2 C2:2 D2:2 F2:2',
};
const riff = (...roots: string[]) => bars(...roots.map((r) => RIFF[r] as string));

export const BATTLE_HALL: SongDef = {
  id: 'battle-hall',
  title: 'The Master Stands Firm',
  bpm: 150,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.19 },
    harmony: { ...SQUARE, gain: 0.11, pan: -0.3 },
    pad: { ...PAD, gain: 0.13, pan: 0.25 },
    bass: { ...BASS, gain: 0.6, env: { a: 0.003, d: 0.07, s: 0.75, r: 0.03 } },
    drums: { ...KIT, gain: 0.45 },
  },
  sections: {
    intro: {
      lead: bars('r:16', 'r:16', 'D5:8 F5:8', 'E5:8 C#5:8'),
      bass: riff('D', 'D', 'Bb', 'A'),
      drums: bars(
        'k:4 s:4 k:2 k:2 s:4',
        'k:4 s:4 k:2 k:2 s:4',
        'k:4 s:4 k:2 k:2 s:4',
        'k:2 s:2 k:2 s:2 t:2 t:2 s s s s',
      ),
    },
    a: {
      lead: bars(
        'D5:4 r:2 A4:2 D5:2 E5:2 F5:4',
        'E5:2 D5:2 C5:2 A4:2 D5:8',
        'F5:4 r:2 D5:2 F5:2 G5:2 Bb5:4',
        'A5:2 G5:2 E5:2 C5:2 G5:8',
        'A5:4 r:2 F5:2 A5:2 C6:2 D6:4',
        'C6:2 A5:2 F5:2 E5:2 D5:8',
        'D5:4 G5:4 Bb5:4 A5:2 G5:2',
        'A5:8 C#6:4 E6:4',
      ),
      bass: riff('D', 'D', 'Bb', 'C', 'D', 'D', 'G', 'A'),
      drums: barsOf('k:2 h:2 s:4 k:2 k:2 s:4', 8),
    },
    b: {
      lead: bars(
        'D6:6 C6:2 Bb5:4 F5:4',
        'E6:6 D6:2 C6:4 G5:4',
        'F6:6 E6:2 D6:4 A5:4',
        'D6:2 E6:2 F6:2 G6:2 A6:8',
        'F6:8 D6:4 Bb5:4',
        'G6:8 E6:4 C6:4',
        'E6:4 C#6:4 A5:4 C#6:4',
        'E6:12 r:4',
      ),
      harmony: bars(
        'Bb5:6 A5:2 F5:4 D5:4',
        'C6:6 Bb5:2 G5:4 E5:4',
        'D6:6 C6:2 A5:4 F5:4',
        'A5:2 C6:2 D6:2 E6:2 F6:8',
        'D6:8 Bb5:4 F5:4',
        'E6:8 C6:4 G5:4',
        'C#6:4 A5:4 E5:4 A5:4',
        'C#6:12 r:4',
      ),
      pad: bars(
        'Bb3+D4+F4:16',
        'C4+E4+G4:16',
        'D4+F4+A4:16',
        'D4+F4+A4:16',
        'Bb3+D4+F4:16',
        'C4+E4+G4:16',
        'A3+C#4+E4:16',
        'A3+C#4+E4:16',
      ),
      bass: riff('Bb', 'C', 'D', 'D', 'Bb', 'C', 'A', 'A'),
      drums: bars(
        ...Array.from({ length: 7 }, () => 'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h h'),
        'k:2 s:2 k:2 s:2 t:2 t:2 s s s s',
      ),
    },
    c: {
      lead: bars(
        'G4:2 G4 D5 r Bb4 G4:2 D5:2 Bb4:2 A4:2 G4:2',
        'G5:2 G5 D6 r Bb5 G5:2 D6:2 C6:2 Bb5:2 A5:2',
        'Bb5:2 Bb5 F6 r D6 Bb5:2 F6:2 D6:2 C6:2 Bb5:2',
        'A5:4 C#6:4 E6:4 G6:4',
      ),
      pad: bars('G3+Bb3+D4:16', 'G3+Bb3+D4:16', 'Bb3+D4+F4:16', 'A3+C#4+E4:16'),
      bass: riff('G', 'G', 'Bb', 'A'),
      drums: bars(
        't:2 t:2 s:4 t:2 t:2 s:4',
        't:2 t:2 s:4 t:2 t:2 s:4',
        't:2 t:2 s:4 t:2 t:2 s:4',
        's s s s s:2 s:2 s s s s k:2 s:2',
      ),
    },
  },
  order: ['intro', 'a', 'b', 'c'],
  loopFrom: 1,
  meta: {
    key: 'D minor (A major dominant), 4/4',
    motif:
      'A one-bar bass riff (root, octave jab, climb through the third, fourth, fifth and seventh) under a lead that starts low on D–A–D and climbs by sequence, a step higher each bar, to a high A with a harmony line in thirds.',
    originality:
      'Written from scratch for this game. The piece is built on an original riff transposed over i–VI–VII–V, with the lead rising in sequence across the chorus so the tension grows; no existing boss or leader theme was used as a model, and the opening avoids the descending chromatic run common to the genre.',
  },
};
