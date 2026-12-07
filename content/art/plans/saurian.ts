import { ca, el, ln, motion, pa, pc, px, tube } from './kit';
import { planFrom } from './yard';

/** Sprawling: a low body slung between bent, splayed legs, a long tail, the head raised. */
export const plan = planFrom({
  id: 'saurian',
  summary: 'Sprawling: a low body slung between bent, splayed legs, a long tail, the head raised.',
  cls: 's',
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  baseAnatomy: ['legs', 'tail', 'jaws'],
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ca('second', 30, -40, 50, -30, 9, 8),
      ca('second', 50, -30, 58, -8, 8, 7),
      el('second', 64, -6, 13, 6),
      ca('second', -46, -40, -64, -30, 10, 8),
      ca('second', -64, -30, -60, -8, 8, 7),
      el('second', -54, -6, 13, 6),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-50, -44, 20],
          [-84, -36, 14],
          [-106, -48, 9],
          [-110, -76, 6],
        ]),
      ),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.35 } }, el('base', -8, -46, 62, 26, -6)),
    pc(
      'legs',
      'legFN',
      4,
      ca('base', 22, -38, 44, -24, 10, 9),
      ca('base', 44, -24, 52, -7, 9, 8),
      el('base', 58, -6, 14, 6),
      ca('base', -38, -38, -58, -24, 11, 9),
      ca('base', -58, -24, -52, -7, 9, 8),
      el('base', -46, -6, 14, 6),
    ),
    pc(
      'head',
      'head',
      5,
      ca('base', 34, -58, 70, -84, 17, 14),
      el('base', 86, -92, 30, 17, -14),
      ln('M92 -82Q104 -84 112 -92'),
    ),
  ],
  eyes: {
    style: 'slit',
    at: [
      [84, -101],
      [100, -105],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [84, -92],
  mouth: [112, -90],
  center: [-8, -46],
});
