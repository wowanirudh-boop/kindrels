import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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

/**
 * A strong hind leg: a long haunch, a shin back to the ankle and a long sole with toe seams and
 * ivory claws; `sickle` adds the raised hooked claw of the second toe.
 */
const hind = (
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  t: number,
  sickle = 0,
): Prim[] => [
  ...limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'sole',
    footLen: t * 2.8,
    toes: 3,
    claws: 'extra',
  }),
  ...(sickle ? claws('extra', [[r1(ankle[0] + t * 0.9), r1(-t * 0.75)]], sickle, -40, -0.6) : []),
];

/** Belly scute seams: short arcs across the belly at the given points. */
const scutes = (pts: [number, number, number][]) =>
  pts.map(([x, y, w]) => lw(`M${x} ${y}Q${r1(x - w * 0.5)} ${r1(y + 4)} ${r1(x - w)} ${r1(y + 2)}`, 0.55));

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
    px('legF', 'legBF', 1, scales, ...hind([-22, -80], [-2, -50], [-24, -16], 15)),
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
      ...scutes([
        [36, -90, 18],
        [34, -76, 22],
        [28, -62, 24],
        [18, -50, 22],
      ]),
    ),
    px('legN', 'legBN', 4, scales, ...hind([-8, -78], [14, -48], [-6, -16], 16)),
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
    px('crest', 'crest', 0, { ...scales, role: 'hook' }, ...rings(62, -240, 48, 3)),
    px('legF', 'legBF', 1, scales, ...hind([-30, -110], [-4, -62], [-30, -16], 20, 20)),
    px(
      'plates',
      'body',
      1,
      { ...scales, role: 'feature' },
      plate(-140, -68, -112, -86, -144, -102),
      plate(-110, -90, -76, -110, -112, -136),
      plate(-78, -112, -36, -134, -74, -172),
      plate(-32, -138, 10, -158, -22, -200),
      plate(14, -158, 42, -184, 18, -214),
    ),
    px(
      'tail',
      'tail1',
      2,
      scales,
      pa(
        'base',
        tube([
          [-34, -118, 34],
          [-80, -100, 26],
          [-118, -80, 17],
          [-148, -62, 8],
        ]),
      ),
      lw('M-80 -124Q-74 -104 -80 -82', 0.6),
      lw('M-118 -100Q-114 -86 -118 -70', 0.6),
      lw('M-138 -82Q-136 -72 -138 -62', 0.6),
    ),
    px('arm', 'armF', 2, scales, ...arm([46, -144], [58, -124], [74, -116], 9)),
    px(
      'body',
      'body',
      3,
      { ...scales, belly: { fill: 'second', depth: 0.32 } },
      el('base', -2, -124, 62, 46, -16),
      ca('base', 34, -146, 78, -210, 26, 17),
      ...scutes([
        [50, -124, 18],
        [44, -108, 22],
        [32, -94, 24],
        [18, -84, 22],
      ]),
      lw('M80 -186Q70 -182 62 -184', 0.6),
    ),
    px('legN', 'legBN', 4, scales, ...hind([-14, -106], [16, -60], [-12, -16], 20, 22)),
    px(
      'head',
      'head',
      5,
      scales,
      horn(78, -246, 58, -276, 10),
      horn(96, -246, 98, -278, 10),
      el('base', 92, -224, 32, 26, -8),
      pa('base', 'M100 -246Q142 -240 156 -220Q154 -208 144 -206L100 -204Z'),
      sub(pa('second', 'M96 -210L150 -212Q146 -198 128 -196Q108 -196 92 -202Z'), 0.5),
      ln('M102 -210Q126 -210 152 -216'),
      ...claws('extra', [[136, -212]], 12, 96, 0.1),
      lw('M80 -242Q94 -246 106 -238', 0.7),
      lw('M142 -232Q146 -230 148 -226', 0.7),
    ),
    px('armN', 'armN', 6, scales, ...arm([38, -136], [58, -118], [76, -110], 10)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [92, -230],
      [110, -232],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [94, -224],
  mouth: [154, -214],
  center: [-2, -124],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a fan crest of three concentric violet rings behind the head',
  batch: 'P11',
  k: 0.77,
  dx: -2,
});

export default {
  provenance: provenance('content/families/ponderlet/brief.ts', 'P11', 1),
  arts: growingStages([ponderlet, pondrakon], ['ponderpaw', 16, 1, 10, 0, 'm']),
} satisfies FormArtModule;
