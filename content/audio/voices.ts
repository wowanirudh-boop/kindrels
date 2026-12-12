import type { VoiceDef } from '../../src/contracts/audio';

export const FLUTE: VoiceDef = {
  wave: 'sine',
  harmonics: [1, 0.17, 0.12, 0.035],
  env: { a: 0.023, d: 0.16, s: 0.74, r: 0.105 },
  gain: 0.22,
  vibrato: { rate: 4.7, depth: 6, delay: 0.26 },
};
export const REED: VoiceDef = {
  wave: 'sine',
  harmonics: [1, 0.13, 0.3, 0.05, 0.072],
  env: { a: 0.013, d: 0.145, s: 0.65, r: 0.074 },
  gain: 0.19,
  vibrato: { rate: 4.7, depth: 5, delay: 0.26 },
};
export const KEYS: VoiceDef = {
  wave: 'sine',
  harmonics: [1, 0.38, 0.14, 0.065, 0.022],
  env: { a: 0.006, d: 0.44, s: 0.19, r: 0.18 },
  gain: 0.255,
};
export const BELL: VoiceDef = {
  wave: 'sine',
  harmonics: [1, 0.07, 0.038, 0.15, 0.012, 0.018],
  env: { a: 0.006, d: 0.39, s: 0.09, r: 0.18 },
  gain: 0.19,
};
export const PLUCK: VoiceDef = {
  wave: 'sine',
  harmonics: [1, 0.49, 0.18, 0.09, 0.043, 0.03],
  env: { a: 0.005, d: 0.22, s: 0.18, r: 0.075 },
  gain: 0.22,
};
export const HORN: VoiceDef = {
  wave: 'sine',
  harmonics: [1, 0.56, 0.31, 0.12, 0.048, 0.013],
  env: { a: 0.022, d: 0.21, s: 0.63, r: 0.087 },
  gain: 0.19,
  vibrato: { rate: 4.7, depth: 5, delay: 0.26 },
};
export const BASS: VoiceDef = {
  wave: 'sine',
  harmonics: [1, 0.25, 0.115],
  env: { a: 0.009, d: 0.23, s: 0.53, r: 0.06 },
  gain: 0.155,
};
export const CHIP: VoiceDef = {
  wave: 'pulse',
  duty: 0.5,
  cutoff: 1380,
  env: { a: 0.01, d: 0.18, s: 0.48, r: 0.065 },
  gain: 0.139,
};
export const KIT: VoiceDef = { wave: 'drums', env: { a: 0, d: 0, s: 1, r: 0 }, gain: 0.19 };
