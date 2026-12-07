import { ca, el, lf, motion, pc, px } from './kit';
import { planFrom } from './yard';

/** Eight legs: a small front body, a large raised abdomen and legs arching high above both. */
export const plan = planFrom({
  id: 'arachnid',
  summary: 'Eight legs: a small front body, a large raised abdomen and legs arching high above both.',
  cls: 's',
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  baseAnatomy: ['legs', 'jaws', 'stinger'],
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ca('second', 6, -72, -30, -150, 6, 5),
      ca('second', -30, -150, -74, -8, 5, 5),
      ca('second', 24, -72, 56, -146, 6, 5),
      ca('second', 56, -146, 92, -8, 5, 5),
    ),
    px(
      'body',
      'body',
      3,
      { marking: { kind: 'bands', fill: 'second', n: 2, size: 0.12, angle: -20 } },
      el('base', -52, -84, 56, 48, -16),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ca('base', 0, -66, -40, -132, 7, 5),
      ca('base', -40, -132, -96, -8, 5, 5),
      ca('base', 30, -66, 74, -128, 7, 5),
      ca('base', 74, -128, 108, -8, 5, 5),
    ),
    pc('head', 'head', 5, el('base', 22, -66, 36, 26), lf('second', 52, -54, 60, -32, 12)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [34, -74],
      [48, -70],
    ],
    size: 18,
  },
  head: [22, -64],
  mouth: [56, -42],
  center: [-30, -74],
});
