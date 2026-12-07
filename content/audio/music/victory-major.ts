/** Victory after a hall master, championship or rival battle: a grand fanfare in D major at 126. */
import type { SongDef } from '../../../src/contracts/audio';
import { BASS, bars, KIT, LEAD, PAD, THIN } from '../voices';

export const VICTORY_MAJOR: SongDef = {
  id: 'victory-major',
  title: 'Crown of the Horizon',
  bpm: 126,
  beatsPerBar: 4,
  stepsPerBeat: 4,
  voices: {
    lead: { ...LEAD, gain: 0.2 },
    counter: { ...THIN, gain: 0.12, pan: -0.25 },
    bass: { ...BASS, gain: 0.55 },
    pad: { ...PAD, gain: 0.14, env: { a: 0.1, d: 0.3, s: 0.75, r: 0.7 } },
    drums: { ...KIT, gain: 0.4 },
  },
  sections: {
    fanfare: {
      lead: bars('F#5:4 E5:2 F#5:2 G5:6 B5:2', 'D6:4 C6:2 Bb5:2 C6:2 G5:2 E6:4', 'D6:16'),
      counter: bars('A4:4 C#5:2 D5:2 D5:6 G5:2', 'F5:4 F5:2 D5:2 E5:2 C5:2 G5:4', 'F#5+A5:16'),
      bass: bars(
        'D2:2 D3:2 A2:2 D3:2 G2:2 G3:2 D3:2 B2:2',
        'Bb1:2 Bb2:2 F2:2 Bb2:2 C2:2 C3:2 G2:2 C3:2',
        'D2:16',
      ),
      pad: bars('D4+F#4+A4:8 D4+G4+B4:8', 'D4+F4+Bb4:8 E4+G4+C5:8', 'D4+F#4+A4:16'),
      drums: bars('k:2 s s k:2 s:2 k:2 s s k:2 s:2', 't:2 t:2 s:2 t:2 k:2 s s s s s s', 'k:4 o:12'),
    },
  },
  order: ['fanfare'],
  loopFrom: null,
  meta: {
    key: 'D major with a borrowed bVI–bVII (Bb, C) before the final tonic, 4/4',
    motif:
      'A broad hymn-like rise F#–E–F#–G, a lift to D6, then over the bright bVI–bVII climb to E6 and a long held D6 above the full tonic chord.',
    originality:
      'Written from scratch: a slow stepwise rise over I–IV, then a borrowed bVI–bVII–I cadence carrying the tune up to a held tonic. Its contour (step, step, swell, step down onto the tonic) avoids the triad-arpeggio and rapid repeated-note openings typical of genre victory fanfares. Not derived from existing music.',
  },
};
