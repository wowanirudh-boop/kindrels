import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  earLeaf,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  rr,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'raggard';
const palette = { base: '#C7BCEA', second: '#F5F2FF', accent: '#5B5FC7', extra: '#5EB6EC' };
const wisp = { surface: 'fur' } as const;

/** A wispy ghost paw reaching forward: a tapered leaf with a pale tip. */
const paw = (x1: number, y1: number, x2: number, y2: number, w: number) => [
  lf('base', x1, y1, x2, y2, w, 4),
  sub(lf('second', x1 + (x2 - x1) * 0.55, y1 + (y2 - y1) * 0.55, x2, y2, w * 0.6, 2), 0.4),
];

/** A ghost-stoat head: skull, pale muzzle with an indigo nose, a white cheek ruff. */
const head = (x: number, y: number, r: number) => [
  ci('base', x, y, r),
  sub(tuft('second', [x - r * 0.1, y + r * 0.55], [x - r * 0.45, y + r * 1.05], 4, r * 0.95), 0.4),
  ...muzzle('second', x + r * 0.78, y + r * 0.3, r * 0.5, r * 0.36, { nose: 'accent', rot: -6 }),
];

const raggard = form({
  id: 'raggard',
  family,
  plan: 'floater',
  cls: 's',
  palette,
  pieces: [
    px(
      'streamer',
      'tail1',
      1,
      { role: 'feature' },
      pa('base', 'M-76 -112C-110 -100 -104 -58 -128 -34C-92 -46 -82 -82 -58 -96Z'),
      lw('M-80 -100Q-100 -76 -116 -46', 0.6),
    ),
    pc('earF', 'earF', 1, lf('base', 46, -178, 28, -216, 24, -4)),
    px(
      'cloth',
      'body',
      2,
      { role: 'hook' },
      pa(
        'base',
        'M18 -198C0 -214 -24 -186 -50 -200C-72 -214 -88 -192 -108 -210C-104 -176 -112 -140 -106 -100L-92 -84L-80 -104L-64 -78L-50 -100L-32 -74L-16 -96L4 -86C10 -120 10 -160 18 -198Z',
      ),
      mk(rr('accent', -40, -146, 170, 24, 4, -4)),
      mk(rr('second', 6, -150, 26, 140, 4)),
      lw('M-30 -200Q-38 -166 -28 -128', 0.7),
      lw('M-66 -194Q-74 -160 -66 -118', 0.7),
    ),
    px(
      'body',
      'body',
      3,
      wisp,
      pa('base', 'M14 -196C50 -200 74 -168 70 -132C66 -104 46 -84 28 -48C24 -76 10 -92 2 -110Z'),
      lw('M40 -112Q36 -92 30 -70', 0.6),
    ),
    px('paws', 'armN', 4, wisp, ...paw(46, -112, 92, -92, 18), ...paw(38, -98, 74, -70, 18)),
    px('head', 'head', 5, wisp, ...head(62, -158, 38)),
    px('ear', 'earN', 6, { role: 'feature' }, ...earLeaf('base', 'second', [70, -186], [80, -226], 26, 4)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [56, -166],
      [82, -168],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [62, -158],
  mouth: [94, -138],
  center: [-10, -150],
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['floating', 'noLegs'],
  hook: 'a ghost stoat whose back half is a tattered pennant with an indigo stripe',
  k: 0.96,
  dx: 2,
});

const pennantom = form({
  id: 'pennantom',
  family,
  plan: 'floater',
  cls: 'm',
  palette,
  pieces: [
    px(
      'streamers',
      'tail1',
      1,
      { role: 'feature' },
      lf('extra', -104, -196, -150, -154, 24, -12),
      lw('M-110 -190L-140 -162', 0.6),
      lf('extra', -100, -130, -146, -70, 24, 12),
      lw('M-104 -124L-136 -82', 0.6),
    ),
    pc('earF', 'earF', 1, lf('base', 34, -206, -4, -230, 22, -4)),
    px(
      'cloth',
      'body',
      2,
      { role: 'hook' },
      pa(
        'base',
        'M30 -230C6 -246 -20 -220 -48 -236C-74 -250 -96 -224 -128 -210L-86 -172L-126 -124C-96 -110 -70 -136 -44 -118C-20 -104 6 -128 20 -118C14 -160 20 -200 30 -230Z',
      ),
      mk(rr('accent', -40, -170, 200, 24, 4, -4)),
      mk(rr('second', 12, -174, 24, 150, 4)),
      lw('M-30 -228Q-38 -190 -30 -150', 0.7),
      lw('M-64 -230Q-72 -192 -64 -146', 0.7),
      lw('M-96 -214Q-90 -196 -98 -178', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      wisp,
      pa('base', 'M24 -226C62 -232 92 -204 92 -170C92 -138 66 -116 44 -76C38 -104 22 -118 14 -136Z'),
      sub(tuft('second', [30, -196], [6, -168], 5, 60), 0.4),
      lw('M58 -142Q52 -118 46 -96', 0.6),
    ),
    px('paws', 'armN', 4, wisp, ...paw(62, -142, 102, -128, 22), ...paw(52, -128, 96, -104, 22)),
    px('head', 'head', 5, wisp, ...head(78, -196, 36)),
    px('ear', 'earN', 6, wisp, ...earLeaf('base', 'second', [70, -222], [36, -246], 24, -6)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [72, -204],
      [96, -206],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [78, -196],
  mouth: [108, -178],
  center: [-10, -170],
  motion: motion('hover', 'swoop', 0.35, 0.05),
  anatomy: ['floating', 'noLegs'],
  hook: 'a ghost marten streaming into a swallow-tailed banner, with sky-blue swept streamers',
  dx: 10,
  k: 0.8,
});

export default {
  provenance: provenance('content/families/raggard/brief.ts', 'pilot-a-v3', 4),
  arts: [raggard, pennantom],
} satisfies FormArtModule;
