import { ca, ci, el, lf, ln, motion, pc, px } from './kit';
import { planFrom } from './yard';

/** Crouched on folded hind legs with long feet, short straight arms, a wide head with high eyes. */
export const plan = planFrom({
  id: 'hopper',
  summary: 'Crouched on folded hind legs with long feet, short straight arms, a wide head with high eyes.',
  cls: 's',
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  baseAnatomy: ['legs', 'jaws'],
  surface: 'glossy',
  pieces: [
    pc('legsF', 'legBF', 1, el('second', -38, -36, 38, 22, -20), lf('second', -34, -7, 26, -7, 14)),
    pc('armF', 'legFF', 2, ca('second', 40, -52, 50, -10, 8, 7), el('second', 56, -6, 12, 6)),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.4 } }, el('base', -6, -70, 72, 50, -18)),
    pc('legs', 'legBN', 4, el('base', -40, -40, 44, 28, -15), lf('base', -40, -8, 36, -8, 16)),
    pc('arm', 'legFN', 5, ca('base', 50, -58, 62, -12, 10, 8), el('base', 70, -7, 15, 7)),
    pc(
      'head',
      'head',
      6,
      el('base', 58, -104, 52, 32, -8),
      ci('base', 50, -130, 18),
      ci('base', 82, -132, 18),
      ln('M66 -90Q90 -86 108 -98'),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -133],
      [84, -135],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [58, -106],
  mouth: [104, -96],
  center: [-6, -70],
  k: 1.12,
});
