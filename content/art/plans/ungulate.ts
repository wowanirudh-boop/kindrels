import { ca, el, lf, ln, motion, pc, px, rr } from './kit';
import { planFrom } from './yard';

/** Hoofed: a deep body high on long jointed legs, the neck raised at a slant, ears up. */
export const plan = planFrom({
  id: 'ungulate',
  summary: 'Hoofed: a deep body high on long jointed legs, the neck raised at a slant, ears up.',
  cls: 'm',
  motion: motion('breathe', 'lunge', 0.4, 0.025),
  baseAnatomy: ['legs', 'tail', 'jaws'],
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ca('second', 40, -110, 44, -58, 11, 7),
      ca('second', 44, -58, 40, -14, 7, 6),
      rr('second', 42, -7, 18, 14, 4),
      ca('second', -62, -112, -72, -62, 15, 9),
      ca('second', -72, -62, -62, -14, 7, 6),
      rr('second', -60, -7, 18, 14, 4),
    ),
    pc('tail', 'tail1', 2, lf('base', -88, -142, -104, -102, 16, 4)),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.32 } }, el('base', -10, -128, 84, 40)),
    pc(
      'legs',
      'legFN',
      4,
      ca('base', 54, -112, 58, -58, 12, 7),
      ca('base', 58, -58, 56, -14, 7, 6),
      rr('accent', 57, -7, 18, 14, 4),
      ca('base', -46, -116, -58, -62, 16, 9),
      ca('base', -58, -62, -46, -14, 7, 6),
      rr('accent', -45, -7, 18, 14, 4),
    ),
    pc(
      'head',
      'head',
      5,
      ca('base', 50, -140, 82, -184, 22, 14),
      el('base', 98, -194, 30, 16, 24),
      ln('M110 -176Q118 -176 122 -182'),
    ),
    pc('ear', 'earN', 6, lf('second', 80, -202, 62, -230, 14, 3)),
  ],
  eyes: {
    style: 'bar',
    at: [
      [94, -202],
      [108, -198],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [96, -194],
  mouth: [122, -182],
  center: [-10, -128],
});
