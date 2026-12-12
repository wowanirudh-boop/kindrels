import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  earLeaf,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'kalfrost';
/** Frosted pale fawn coat, grey-brown legs, face and velvet, lichen green, rime ice. */
const palette = { base: '#D8D2C4', second: '#7C6A56', accent: '#8FAE48', extra: '#BCE2EE' };
type XY = [number, number];
const fur = { surface: 'fur' } as const;

/** A leg with a broad, splayed cloven hoof (two pointed toes) and a dewclaw behind the fetlock. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, t = 13, haunch = true) => {
  const x = ankle[0];
  return [
    ...limb({ hip, knee, ankle, thigh, shin, fill: 'second', foot: 'none', haunch }),
    sub(lf('second', x - 4, -t * 2, x - t * 1.2, -t * 1.1, t * 0.9, 0), 0.45),
    sub(lf('second', x - 2, -t * 1.4, x - t, -1, t, -2), 0.5),
    sub(lf('second', x + 2, -t * 1.4, x + t * 1.4, -1, t * 1.05, 2), 0.5),
  ];
};

/** A rime crystal: a small hexagon of ice. */
const rime = (x: number, y: number, s: number) =>
  sub(
    po(
      'extra',
      x - s,
      y,
      x - s / 2,
      y - s * 0.87,
      x + s / 2,
      y - s * 0.87,
      x + s,
      y,
      x + s / 2,
      y + s * 0.87,
      x - s / 2,
      y + s * 0.87,
    ),
    0.45,
  );

/** An icicle hanging from (x, y). */
const icicle = (x: number, y: number, l: number) => sub(po('extra', x - 8, y, x + 8, y, x + 1, y + l), 0.45);

/** A lichen tuft draping from a point towards `tip`. */
const lichen = (base: XY, tip: XY, n: number, spread: number) =>
  sub(tuft('accent', base, tip, n, spread), 0.45);

/** Head: a grey-brown skull, a pale furred muzzle with a dark nose, an ear. */
const head = (x: number, y: number, rx: number, ry: number, rot: number, m: number, ew = 20) => [
  ...earLeaf('second', 'base', [x - rx * 0.55, y - ry * 0.5], [x - rx * 1.45, y - ry * 1.05], ew, -3),
  el('second', x, y, rx, ry, rot),
  ...muzzle('base', x + rx * 0.78, y + ry * 0.42, m, m * 0.72, { nose: 'second', rot }),
];

const kalfrost = form({
  id: 'kalfrost',
  family,
  plan: 'ungulate',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([20, -84], [26, -52], [22, -18], 10, 7, 12),
      ...leg([-58, -84], [-66, -52], [-58, -18], 12, 7, 12),
    ),
    px('tail', 'tail1', 2, fur, sub(tuft('base', [-70, -108], [-90, -92], 3, 18), 0.45)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      el('base', -16, -100, 60, 32, -4),
      lw('M-50 -116Q-30 -126 -6 -124', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...leg([34, -80], [40, -50], [36, -18], 11, 7, 12),
      ...leg([-44, -82], [-52, -50], [-44, -18], 13, 7, 12),
    ),
    px(
      'neck',
      'body',
      5,
      fur,
      ca('base', 24, -108, 52, -142, 22, 18),
      sub(tuft('base', [36, -116], [30, -76], 4, 30), 0.45),
    ),
    px(
      'antlers',
      'crest',
      6,
      { role: 'hook' },
      ca('second', 58, -178, 50, -204, 7, 6),
      ca('second', 72, -180, 72, -208, 7, 6),
      lichen([50, -204], [44, -224], 3, 20),
      lichen([72, -208], [72, -230], 3, 20),
      rime(60, -214, 7),
    ),
    px('head', 'head', 7, fur, ...head(70, -156, 34, 28, 14, 20)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [66, -164],
      [88, -160],
    ],
    size: 24,
    iris: 'second',
  },
  head: [70, -156],
  mouth: [100, -130],
  center: [-16, -100],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'velvet nub antlers tufted with lichen and a rime crystal on a big-headed calf',
});

/** One antler beam through `pts`, with tines, lichen and icicles. */
const beam = (pts: [number, number, number][]) => pa('second', tube(pts));
const tine = (a: XY, b: XY, r = 6.5) => sub(ca('second', a[0], a[1], b[0], b[1], r, r * 0.85), 0.45);

const kalrimstag = form({
  id: 'kalrimstag',
  family,
  plan: 'ungulate',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'antlersF',
      'earF',
      0,
      {},
      beam([
        [84, -164, 6.5],
        [46, -184, 6],
        [8, -196, 6],
        [-24, -212, 6],
        [-40, -232, 6],
      ]),
      tine([34, -188], [32, -226], 6),
      tine([-2, -200], [-8, -234], 6),
      lichen([20, -192], [16, -168], 3, 20),
      icicle(-22, -210, 20),
    ),
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([40, -84], [48, -50], [40, -26], 12, 8, 13),
      ...leg([-66, -84], [-78, -50], [-66, -26], 15, 8, 13),
    ),
    px('tail', 'tail1', 2, fur, sub(tuft('base', [-84, -108], [-102, -88], 3, 20), 0.45)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.24 } },
      el('base', -14, -100, 76, 34, -4),
      lw('M-60 -118Q-30 -130 10 -128', 0.6),
      lw('M-78 -104Q-84 -90 -76 -76', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...leg([54, -82], [62, -50], [54, -26], 13, 8.5, 13),
      ...leg([-50, -84], [-62, -50], [-50, -26], 16, 8.5, 13),
    ),
    px(
      'neck',
      'body',
      5,
      fur,
      ca('base', 38, -108, 74, -146, 26, 19),
      sub(tuft('base', [56, -118], [42, -64], 5, 44), 0.45),
    ),
    px('head', 'head', 6, fur, ...head(94, -150, 30, 22, 22, 17, 22)),
    px(
      'antlers',
      'crest',
      7,
      { role: 'hook' },
      beam([
        [90, -166, 7],
        [66, -190, 6.5],
        [36, -206, 6.5],
        [8, -220, 6],
        [-6, -236, 6],
      ]),
      sub(lf('second', 90, -176, 124, -190, 18, -4), 0.45),
      tine([70, -186], [96, -222], 6),
      tine([44, -204], [56, -236], 6),
      tine([18, -216], [24, -238], 6),
      lichen([56, -198], [50, -172], 3, 22),
      lichen([24, -214], [18, -190], 3, 20),
      icicle(84, -176, 22),
      icicle(36, -206, 20),
      rime(98, -224, 8),
      rime(58, -232, 8),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [92, -156],
      [112, -152],
    ],
    size: 22,
    iris: 'second',
  },
  head: [94, -150],
  mouth: [120, -130],
  center: [-14, -100],
  k: 0.98,
  dx: -10,
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a great branching antler crown hung with lichen, rime and icicles',
});

export default {
  provenance: provenance('content/families/kalfrost/brief.ts', 'P07', 1),
  arts: growingStages([kalfrost, kalrimstag], ['kaldrift', 16, 1, -5, 0, 'm']),
} satisfies FormArtModule;
