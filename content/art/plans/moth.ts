import { ca, ci, lf, ln, motion, pa, pc, px } from './kit';
import { planFrom } from './yard';

/** Two pairs of broad wings held up over a small furred body, feathery antennae; hovers. */
export const plan = planFrom({
  id: 'moth',
  summary: 'Two pairs of broad wings held up over a small furred body, feathery antennae; hovers.',
  cls: 's',
  motion: motion('hover', 'swoop', 0.7, 0.04),
  baseAnatomy: ['wings', 'floating'],
  pieces: [
    pc('wingF', 'wingF', 1, pa('second', 'M0 -110Q-6 -204 50 -224Q78 -160 10 -104Z')),
    px('body', 'body', 3, { surface: 'fur' }, ca('base', -4, -62, 10, -124, 15, 19)),
    pc(
      'wing',
      'wingN',
      4,
      pa('base', 'M0 -114Q-70 -232 -118 -198Q-130 -140 -4 -106Z'),
      pa('base', 'M0 -100Q-92 -104 -104 -50Q-64 -26 0 -92Z'),
      ln('M-4 -112L-96 -170'),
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
