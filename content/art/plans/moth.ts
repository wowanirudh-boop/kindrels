import { ca, ci, jointLeg, lf, ln, lw, mk, motion, pa, pc, px, sub, tuft } from './kit';
import { planFrom } from './yard';

/** Two pairs of broad wings held up over a small furred body, feathery antennae; hovers. */
export const plan = planFrom({
  id: 'moth',
  summary: 'Two pairs of broad wings held up over a small furred body, feathery antennae; hovers.',
  cls: 's',
  motion: motion('hover', 'swoop', 0.7, 0.04),
  baseAnatomy: ['wings', 'floating'],
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('second', 'M0 -110Q-6 -204 50 -224Q78 -160 10 -104Z'),
      lw('M4 -114Q16 -170 46 -210', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...jointLeg(
        'base',
        [
          [8, -80],
          [26, -62],
          [30, -40],
        ],
        5,
      ),
      ...jointLeg(
        'base',
        [
          [0, -74],
          [8, -52],
          [4, -30],
        ],
        5,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur' },
      ca('base', -4, -62, 10, -124, 15, 19),
      lw('M-12 -84Q2 -80 16 -88', 0.6),
      lw('M-14 -70Q-2 -66 10 -72', 0.6),
      sub(tuft('base', [10, -118], [24, -100], 4, 30), 0.45),
    ),
    pc(
      'wing',
      'wingN',
      4,
      pa('base', 'M0 -114Q-70 -232 -118 -198Q-130 -140 -4 -106Z'),
      pa('base', 'M0 -100Q-92 -104 -104 -50Q-64 -26 0 -92Z'),
      mk(ci('second', -70, -170, 14)),
      ln('M-4 -112L-96 -170'),
      lw('M-4 -110L-110 -150', 0.6),
      lw('M-2 -98L-90 -70', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'fur' },
      ci('base', 20, -138, 21),
      lf('second', 28, -154, 62, -204, 18, 4),
      lf('second', 14, -156, 20, -208, 16, 3),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [20, -138],
      [32, -134],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [18, -134],
  mouth: [36, -126],
  center: [0, -96],
  k: 1.15,
  dy: 22,
  dx: 28,
});
