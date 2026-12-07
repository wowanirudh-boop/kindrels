import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  ln,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'ponderlet';
/** Magenta scales, a blush belly, deep violet rings and plates, ivory horns and claws. */
const palette = { base: '#D0508F', second: '#F8DCE8', accent: '#5E3FAF', extra: '#F2E3A6' };
const scales = { surface: 'glossy' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A strong hind leg: thigh, shin, a long sole with ivory claws. */
const hind = (hip: [number, number], knee: [number, number], ankle: [number, number], t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.6,
    fill: 'base',
    foot: 'sole',
    footLen: t * 2.4,
    toes: 3,
    claws: 'extra',
  });

/** A small arm: upper arm, forearm and two ivory claws. */
const arm = (s: [number, number], e: [number, number], h: [number, number], r: number): Prim[] => [
  ca('base', s[0], s[1], e[0], e[1], r, r * 0.85),
  sub(ca('base', e[0], e[1], h[0], h[1], r * 0.85, r * 0.75), 0.5),
  ...claws(
    'extra',
    [
      [h[0] + 2, h[1] - 2],
      [h[0], h[1] + 4],
    ],
    r * 1.3,
    60,
    0.3,
  ),
];

/** An ivory horn: a curved cone from base to tip. */
const horn = (bx: number, by: number, tx: number, ty: number, w: number) =>
  sub(
    pa(
      'extra',
      `M${r1(bx - w)} ${r1(by)}Q${r1((bx + tx) / 2 - w * 0.6)} ${r1((by + ty) / 2)} ${tx} ${ty}Q${r1((bx + tx) / 2 + w * 0.9)} ${r1((by + ty) / 2 + w * 0.3)} ${r1(bx + w)} ${r1(by + 2)}Z`,
    ),
    0.5,
  );

/** Concentric crest rings: an outer violet disc, a pale ring, a violet core (psychic circles). */
const rings = (x: number, y: number, r: number, n: number): Prim[] => {
  const out: Prim[] = [ci('accent', x, y, r)];
  const fills = ['second', 'accent', 'second'] as const;
  for (let i = 1; i < n * 2 - 1; i++)
    out.push(
      sub(
        ci(fills[(i - 1) % 2] as 'second' | 'accent', r1(x + i * 1.5), y, r1(r * (1 - i / (n * 2 - 0.4)))),
        0.45,
      ),
    );
  return out;
};

/** A triangular back plate, its base on the back and its point outward. */
const plate = (x0: number, y0: number, x1: number, y1: number, tx: number, ty: number) =>
  po('accent', x0, y0, tx, ty, x1, y1);

// Ponderlet: a big-headed little biped dragon with a round crest disc and two stubby horns.
const ponderlet = form({
  id: 'ponderlet',
  family,
  plan: 'theropod',
  cls: 's',
  palette,
  pieces: [
    px('legF', 'legBF', 1, scales, ...hind([-20, -74], [-8, -46], [-22, -16], 20)),
    px(
      'tail',
      'tail1',
      2,
      scales,
      pa(
        'base',
        tube([
          [-26, -80, 26],
          [-64, -58, 19],
          [-98, -36, 12],
          [-122, -22, 6],
        ]),
      ),
      lw('M-60 -76Q-54 -60 -60 -42', 0.6),
      lw('M-88 -58Q-84 -46 -88 -32', 0.6),
    ),
    px('arm', 'armF', 2, scales, ...arm([30, -106], [38, -90], [50, -84], 8)),
    px(
      'body',
      'body',
      3,
      { ...scales, belly: { fill: 'second', depth: 0.36 } },
      el('base', -2, -88, 46, 44, -14),
      lw('M30 -78Q20 -72 10 -70', 0.6),
      lw('M30 -62Q18 -56 6 -56', 0.6),
    ),
    px('legN', 'legBN', 4, scales, ...hind([-6, -70], [10, -44], [-4, -16], 22)),
    px('crest', 'crest', 4, { ...scales, role: 'hook' }, ...rings(32, -192, 28, 2)),
    px(
      'head',
      'head',
      5,
      scales,
      horn(16, -176, -2, -198, 8),
      horn(58, -182, 70, -206, 8),
      el('base', 44, -150, 40, 36, -6),
      pa('base', 'M58 -176Q92 -170 104 -150Q106 -136 96 -132L58 -128Z'),
      sub(pa('second', 'M56 -136L100 -138Q96 -124 80 -120Q62 -120 50 -128Z'), 0.5),
      ln('M60 -136Q80 -136 102 -142'),
      lw('M92 -158Q96 -156 98 -152', 0.7),
      lw('M28 -124Q38 -118 50 -120', 0.6),
    ),
    px('armN', 'armN', 6, scales, ...arm([22, -98], [38, -84], [52, -80], 9)),
  ],
  eyes: {
    style: 'round',
    at: [
      [44, -160],
      [66, -162],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [46, -152],
  mouth: [104, -138],
  dy: -2,
  center: [-2, -88],
  motion: motion('breathe', 'lunge', 0.45, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a round violet crest disc with a pale inner ring behind the forehead',
  batch: 'P11',
});

// Pondrakon: a tall raptor-dragon, triangular back plates, the crest a fan of three rings.
const pondrakon = form({
  id: 'pondrakon',
  family,
  plan: 'theropod',
  cls: 'm',
  palette,
  pieces: [
    px('crest', 'crest', 0, { ...scales, role: 'hook' }, ...rings(36, -230, 46, 3)),
    px('legF', 'legBF', 1, scales, ...hind([-26, -100], [0, -60], [-22, -16], 22)),
    px(
      'plates',
      'body',
      1,
      { ...scales, role: 'feature' },
      plate(-122, -56, -94, -76, -126, -92),
      plate(-92, -82, -58, -106, -94, -130),
      plate(-58, -112, -20, -136, -54, -170),
      plate(-18, -144, 14, -166, -6, -196),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      pa(
        'base',
        tube([
          [-36, -112, 32],
          [-76, -86, 24],
          [-108, -62, 15],
          [-134, -44, 7],
        ]),
      ),
      lw('M-70 -106Q-64 -90 -70 -72', 0.6),
      lw('M-100 -80Q-96 -68 -100 -54', 0.6),
    ),
    px('arm', 'armF', 2, scales, ...arm([34, -146], [44, -126], [58, -118], 8)),
    px(
      'body',
      'body',
      3,
      { ...scales, belly: { fill: 'second', depth: 0.3 } },
      el('base', -6, -120, 54, 44, -28),
      ca('base', 18, -140, 50, -202, 24, 16),
      lw('M30 -120Q18 -112 8 -110', 0.6),
      lw('M34 -102Q22 -94 10 -94', 0.6),
      lw('M50 -168Q42 -164 34 -164', 0.6),
    ),
    px('legN', 'legBN', 4, scales, ...hind([-10, -96], [16, -58], [-4, -16], 24)),
    px(
      'head',
      'head',
      5,
      scales,
      horn(52, -238, 34, -266, 9),
      horn(72, -238, 72, -268, 9),
      el('base', 64, -216, 32, 26, -8),
      pa('base', 'M74 -238Q114 -232 128 -212Q126 -200 116 -198L74 -196Z'),
      sub(pa('second', 'M70 -202L122 -204Q118 -190 100 -188Q80 -188 66 -194Z'), 0.5),
      ln('M76 -202Q98 -202 124 -208'),
      ...claws('extra', [[108, -204]], 11, 96, 0.1),
      lw('M54 -234Q68 -238 80 -230', 0.7),
      lw('M114 -224Q118 -222 120 -218', 0.7),
    ),
    px('armN', 'armN', 6, scales, ...arm([26, -138], [44, -120], [60, -114], 9)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [64, -222],
      [82, -224],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [66, -216],
  mouth: [126, -206],
  center: [-6, -120],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a fan crest of three concentric violet rings behind the head',
  batch: 'P11',
  k: 0.86,
  dx: 2,
});

export default {
  provenance: provenance('content/families/ponderlet/brief.ts', 'P11', 1),
  arts: [ponderlet, pondrakon],
} satisfies FormArtModule;
