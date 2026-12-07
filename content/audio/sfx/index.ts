/**
 * Sound effects (track A1): short layered tones and noise bursts, all synthesised. Each is data
 * (`SfxDef`): layers with a start, a length, a frequency and an optional slide. Provenance is in
 * planning/audio/register.md; none imitates a known game's effect (the level-up and evolution
 * sounds in particular are slides and chimes, not the genre's familiar arpeggios).
 */
import type { SfxDef, SfxLayer } from '../../../src/contracts/audio';

export const SFX_IDS = [
  'menuMove',
  'confirm',
  'cancel',
  'hitResisted',
  'hitNeutral',
  'hitSuper',
  'hitImmune',
  'faint',
  'captureCharge',
  'captureSuccess',
  'captureFail',
  'levelUp',
  'evolution',
  'door',
  'bump',
  'ledge',
  'lowHp',
] as const;
export type SfxId = (typeof SFX_IDS)[number];

const tone = (
  wave: SfxLayer['wave'],
  at: number,
  dur: number,
  freq: number,
  gain: number,
  more: Partial<SfxLayer> = {},
): SfxLayer => ({ wave, at, dur, freq, gain, ...more });

const DEFS: Record<SfxId, SfxLayer[] | Omit<SfxDef, 'id'>> = {
  // A light tick that rises a fifth: menu focus moved.
  menuMove: [tone('pulse', 0, 0.025, 1320, 0.18, { duty: 0.25, to: 1980, r: 0.02 })],
  // Two quick rising notes a fourth apart.
  confirm: [
    tone('pulse', 0, 0.04, 880, 0.2, { duty: 0.5 }),
    tone('pulse', 0.045, 0.07, 1175, 0.2, { duty: 0.5, r: 0.05 }),
  ],
  // A short drop.
  cancel: [tone('pulse', 0, 0.08, 700, 0.18, { duty: 0.25, to: 420, r: 0.04 })],
  // Hits: the weaker the matchup, the duller and shorter the sound.
  hitResisted: [
    tone('noise', 0, 0.05, 900, 0.35, { to: 500 }),
    tone('triangle', 0, 0.06, 160, 0.35, { to: 110 }),
  ],
  hitNeutral: [
    tone('noise', 0, 0.08, 2200, 0.5, { to: 700 }),
    tone('triangle', 0, 0.09, 220, 0.5, { to: 90 }),
    tone('pulse', 0, 0.03, 330, 0.12, { duty: 0.125, to: 150 }),
  ],
  hitSuper: [
    tone('noise', 0, 0.12, 3800, 0.6, { to: 600 }),
    tone('triangle', 0, 0.14, 260, 0.6, { to: 60 }),
    tone('pulse', 0, 0.05, 520, 0.16, { duty: 0.125, to: 180 }),
    tone('noise', 0.07, 0.1, 1500, 0.35, { to: 400 }),
  ],
  hitImmune: [tone('triangle', 0, 0.05, 300, 0.3, { to: 280 }), tone('noise', 0, 0.02, 600, 0.12)],
  // A long fall with a wobble at the end.
  faint: [
    tone('pulse', 0, 0.55, 620, 0.17, { duty: 0.5, to: 90, r: 0.1 }),
    tone('triangle', 0.1, 0.5, 310, 0.25, { to: 60, r: 0.12 }),
  ],
  // The orb gathering energy: a rising whine and a swelling hiss.
  captureCharge: [
    tone('pulse', 0, 0.7, 220, 0.12, { duty: 0.125, to: 1400, a: 0.05 }),
    tone('noise', 0, 0.7, 800, 0.16, { to: 5200, a: 0.3 }),
  ],
  // Caught: a bright two-chime "lock".
  captureSuccess: [
    tone('pulse', 0, 0.06, 1047, 0.18, { duty: 0.25 }),
    tone('triangle', 0.07, 0.22, 1568, 0.3, { r: 0.18 }),
    tone('triangle', 0.07, 0.22, 784, 0.25, { r: 0.18 }),
  ],
  // Broke free: a pop and a falling buzz.
  captureFail: [
    tone('noise', 0, 0.05, 3000, 0.45),
    tone('pulse', 0.03, 0.28, 520, 0.16, { duty: 0.125, to: 130, r: 0.06 }),
  ],
  // A quick upward slide into a shimmer chord (no arpeggio).
  levelUp: [
    tone('pulse', 0, 0.16, 392, 0.14, { duty: 0.25, to: 1175 }),
    tone('triangle', 0.16, 0.38, 1175, 0.28, { r: 0.25 }),
    tone('triangle', 0.16, 0.38, 1480, 0.22, { r: 0.25 }),
    tone('pulse', 0.16, 0.3, 1760, 0.06, { duty: 0.125, r: 0.2 }),
  ],
  // A slow rising swell with a bright bloom at its top.
  evolution: [
    tone('pulse', 0, 1.4, 110, 0.1, { duty: 0.125, to: 880, a: 0.4 }),
    tone('triangle', 0, 1.4, 220, 0.22, { to: 1760, a: 0.5 }),
    tone('noise', 0.6, 0.8, 2000, 0.12, { to: 9000, a: 0.4 }),
    tone('triangle', 1.42, 0.7, 1319, 0.3, { r: 0.5 }),
    tone('triangle', 1.42, 0.7, 988, 0.26, { r: 0.5 }),
    tone('triangle', 1.42, 0.7, 659, 0.22, { r: 0.5 }),
  ],
  // A soft whoosh and a thunk.
  door: [
    tone('noise', 0, 0.16, 700, 0.25, { to: 300, a: 0.04 }),
    tone('triangle', 0.1, 0.05, 140, 0.35, { to: 90 }),
  ],
  // Walking into a wall.
  bump: [tone('triangle', 0, 0.06, 120, 0.4, { to: 70 }), tone('noise', 0, 0.03, 400, 0.15)],
  // A hop: up, then a landing tap.
  ledge: [
    tone('pulse', 0, 0.12, 300, 0.12, { duty: 0.5, to: 700 }),
    tone('triangle', 0.2, 0.04, 160, 0.3, { to: 90 }),
  ],
  // Low HP: a two-tone beep, repeated while the player's Kindrel is in danger.
  lowHp: {
    layers: [
      tone('pulse', 0, 0.07, 1568, 0.08, { duty: 0.5 }),
      tone('pulse', 0.12, 0.07, 1319, 0.08, { duty: 0.5 }),
    ],
    repeatEvery: 0.55,
  },
};

export const SFX: Readonly<Record<SfxId, SfxDef>> = Object.freeze(
  Object.fromEntries(
    SFX_IDS.map((id) => {
      const d = DEFS[id];
      return [id, Array.isArray(d) ? { id, layers: d } : { id, ...d }];
    }),
  ) as Record<SfxId, SfxDef>,
);
