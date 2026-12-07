import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  hemBand,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'strataclaw';
/** Rust-red fur, ochre strata, steel claws and slate bands, copper ore. */
const palette = { base: '#8E3B34', second: '#D6A24A', accent: '#AEB9C4', extra: '#D9773A' };
const fur = { surface: 'fur' } as const;

type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';

/** The back line from rump to shoulder hump to neck; the strata follow it. */
const BACK: XY[] = [
  [-114, -62],
  [-102, -112],
  [-74, -150],
  [-36, -176],
  [6, -186],
  [44, -176],
  [70, -148],
];

const r1 = (v: number) => Math.round(v * 10) / 10;

/** A point `d` units inside the back line at point i (the inward normal points into the body). */
function inset(pts: XY[], i: number, d: number): XY {
  const a = pts[Math.max(0, i - 1)] as XY;
  const b = pts[Math.min(pts.length - 1, i + 1)] as XY;
  const [x, y] = pts[i] as XY;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  // Back runs left to right, so the right-hand normal (into the body) is (-dy, dx) / len.
  return [r1(x - ((b[1] - a[1]) / len) * d), r1(y + ((b[0] - a[0]) / len) * d)];
}

/** A band of hide between two depths below the back line, from point i0 to i1. */
function band(fill: S, d0: number, d1: number, i0 = 0, i1 = BACK.length - 1): Prim {
  const top: number[] = [];
  const bot: number[] = [];
  for (let i = i0; i <= i1; i++) {
    top.push(...inset(BACK, i, d0));
    const [x, y] = inset(BACK, i, d1);
    bot.unshift(x, y);
  }
  return po(fill, ...top, ...bot);
}

const strataclaw = form({
  id: 'strataclaw',
  family,
  plan: 'heavy',
  cls: 'colossal',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...limb({
        hip: [-86, -70],
        knee: [-92, -40],
        ankle: [-90, -16],
        thigh: 20,
        shin: 15,
        fill: 'base',
        claws: 'accent',
      }),
      ...limb({
        hip: [40, -110],
        knee: [62, -64],
        ankle: [74, -18],
        thigh: 22,
        shin: 18,
        fill: 'base',
        footLen: 40,
        toes: 0,
      }),
    ),
    px('tail', 'tail1', 2, fur, sub(tuft('base', [-108, -62], [-130, -80], 3, 20), 0.5)),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-120 -14C-128 -40 -120 -60 -114 -62C-112 -116 -80 -156 -36 -178C6 -196 50 -186 72 -148C90 -122 92 -80 88 -30Q0 -6 -120 -14Z',
      ),
      // Terra cue: the belly is caked in ochre soil, a jagged crust in place of a soft belly line.
      hemBand('second', -130, 96, -46, 40, { n: 8, h: 14, jag: true }),
      lw('M-90 -46Q-82 -40 -74 -46', 0.7),
    ),
    px(
      'strata',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      // Hide breaking into rock: bands follow the back, the top one rising into a cliff over the shoulders.
      band('second', -3, 58, 0, 6),
      po('second', -36, -178, -24, -198, -6, -200, 2, -222, 22, -220, 30, -200, 48, -192, 50, -176, 6, -184),
      sub(band('accent', 18, 32, 0, 6), 0.45),
      sub(band('base', 44, 58, 0, 5), 0.45),
      sub(
        po(
          'accent',
          -28,
          -184,
          -20,
          -196,
          -2,
          -198,
          6,
          -216,
          20,
          -214,
          26,
          -198,
          44,
          -190,
          30,
          -186,
          6,
          -192,
          -12,
          -186,
        ),
        0.45,
      ),
      sub(
        po('extra', -60, -158, -46, -156, -54, -138, -36, -122, -46, -102, -60, -104, -52, -120, -68, -136),
        0.4,
      ),
      sub(po('extra', 20, -180, 30, -178, 24, -160, 38, -146, 32, -132, 22, -134, 26, -146, 12, -160), 0.4),
      lw('M-98 -72L-74 -112L-36 -140', 0.6),
    ),
    px(
      'ore',
      'body',
      5,
      { surface: 'metal', role: 'feature' },
      po('extra', 6, -220, -6, -246, 4, -254, 18, -222),
      po('extra', 16, -222, 24, -252, 36, -246, 28, -218),
      po('extra', -2, -214, -20, -232, -10, -238, 8, -216),
      lw('M10 -248L12 -224', 0.6),
    ),
    px(
      'legs',
      'legFN',
      6,
      fur,
      ...limb({
        hip: [-64, -76],
        knee: [-74, -40],
        ankle: [-66, -16],
        thigh: 24,
        shin: 17,
        fill: 'base',
        toes: 3,
        claws: 'accent',
      }),
      ...limb({
        hip: [56, -124],
        knee: [84, -74],
        ankle: [100, -22],
        thigh: 32,
        shin: 25,
        fill: 'base',
        footLen: 52,
        toes: 3,
      }),
    ),
    px(
      'claws',
      'legFN',
      9,
      { surface: 'metal', role: 'feature' },
      ...claws(
        'accent',
        [
          [112, -48],
          [120, -35],
          [122, -22],
        ],
        48,
        6,
        0.3,
      ),
      lw('M118 -48Q140 -46 156 -36M126 -35Q148 -32 164 -22', 0.6),
    ),
    px(
      'head',
      'head',
      8,
      fur,
      el('base', 94, -100, 30, 26, -14),
      ca('base', 108, -94, 146, -72, 15, 8),
      mk(lf('second', 146, -74, 74, -120, 15, -3)),
      sub(el('extra', 148, -68, 9, 8), 0.4),
      sub(el('base', 76, -120, 9, 8), 0.5),
      lw('M144 -62Q130 -60 114 -70', 0.7),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [102, -104],
      [114, -98],
    ],
    size: 23,
  },
  head: [96, -100],
  mouth: [136, -64],
  center: [-14, -90],
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'its own back hide breaking into a cliff of banded ochre and slate strata with copper ore seams, highest over the shoulder hump',
  k: 0.79,
  dx: -14,
});

export default {
  provenance: provenance('content/families/strataclaw/brief.ts', 'P13', 1),
  arts: [strataclaw],
} satisfies FormArtModule;
