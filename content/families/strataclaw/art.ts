import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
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
  [-112, -66],
  [-90, -108],
  [-60, -140],
  [-26, -170],
  [10, -186],
  [44, -178],
  [70, -150],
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
      ...limb({ hip: [-86, -70], knee: [-92, -40], ankle: [-90, -16], thigh: 20, shin: 15, fill: 'base', claws: 'accent' }),
      ...limb({ hip: [40, -110], knee: [62, -64], ankle: [74, -18], thigh: 22, shin: 18, fill: 'base', footLen: 40, toes: 0 }),
    ),
    px('tail', 'tail1', 2, fur, sub(tuft('base', [-108, -62], [-130, -80], 3, 20), 0.5)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.16 } },
      pa('base', 'M-118 -14C-126 -50 -122 -84 -112 -66C-100 -112 -60 -146 -26 -170C10 -194 50 -184 72 -150C90 -122 92 -80 88 -30Q0 -6 -118 -14Z'),
      lw('M-90 -46Q-82 -40 -74 -46', 0.7),
    ),
    px(
      'strata',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      // Hide breaking into rock: bands follow the back, the top one rising into a cliff over the shoulders.
      po('second', -114, -62, -100, -98, -76, -128, -54, -146, -44, -168, -26, -176, -18, -200, 2, -204, 10, -224, 30, -220, 38, -198, 56, -190, 62, -168, 76, -150, 70, -132, 40, -148, 8, -152, -24, -138, -56, -112, -84, -82, -104, -46),
      sub(band('accent', 18, 32, 0, 6), 0.45),
      sub(band('base', 44, 58, 0, 5), 0.45),
      sub(po('accent', -30, -174, -20, -196, 0, -200, 8, -218, 28, -214, 34, -196, 52, -186, 32, -186, 6, -190, -14, -180), 0.45),
      sub(po('extra', -52, -154, -38, -152, -46, -134, -28, -118, -38, -98, -52, -100, -44, -116, -60, -132), 0.4),
      sub(po('extra', 20, -184, 30, -182, 24, -164, 38, -150, 32, -136, 22, -138, 26, -150, 12, -164), 0.4),
      lw('M-96 -70L-70 -106L-34 -134', 0.6),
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
      ...limb({ hip: [-64, -76], knee: [-74, -40], ankle: [-66, -16], thigh: 24, shin: 17, fill: 'base', toes: 3, claws: 'accent' }),
      ...limb({ hip: [56, -124], knee: [84, -74], ankle: [100, -22], thigh: 32, shin: 25, fill: 'base', footLen: 52, toes: 3 }),
    ),
    px(
      'claws',
      'legFN',
      7,
      { surface: 'metal', role: 'feature' },
      ...claws(
        'accent',
        [
          [116, -38],
          [122, -28],
          [122, -17],
        ],
        44,
        8,
        0.34,
      ),
      lw('M122 -42Q142 -40 156 -30M128 -31Q148 -28 160 -17', 0.6),
    ),
    px(
      'head',
      'head',
      8,
      fur,
      el('base', 96, -84, 30, 26, -14),
      ca('base', 110, -78, 146, -52, 15, 8),
      mk(lf('second', 146, -54, 76, -104, 15, -3)),
      sub(el('extra', 148, -48, 9, 8), 0.4),
      sub(el('base', 78, -104, 9, 8), 0.5),
      lw('M144 -42Q130 -40 116 -54', 0.7),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [104, -88],
      [116, -82],
    ],
    size: 23,
  },
  head: [98, -84],
  mouth: [136, -46],
  center: [-14, -90],
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'its own back hide breaking into a cliff of banded ochre and slate strata with copper ore seams, highest over the shoulder hump',
  k: 0.8,
  dx: -12,
});

export default {
  provenance: provenance('content/families/strataclaw/brief.ts', 'P13', 1),
  arts: [strataclaw],
} satisfies FormArtModule;
