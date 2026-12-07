import { ca, el, lf, motion, pa, pc, px, tube } from './kit';
import { planFrom } from './yard';

/** A long, low segmented body carried on many short legs, the head raised with antennae. */
export const plan = planFrom({
  id: 'myriapod',
  summary: 'A long, low segmented body carried on many short legs, the head raised with antennae.',
  cls: 's',
  motion: motion('slither', 'strike', 0.6, 0.025),
  baseAnatomy: ['legs', 'jaws'],
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ca('second', -84, -34, -96, -6, 6, 5),
      ca('second', -50, -40, -60, -6, 6, 5),
      ca('second', -14, -40, -24, -6, 6, 5),
      ca('second', 22, -44, 12, -6, 6, 5),
    ),
    px(
      'body',
      'body',
      3,
      { marking: { kind: 'bands', fill: 'second', n: 6, size: 0.2 } },
      pa(
        'base',
        tube([
          [-108, -34, 16],
          [-74, -46, 22],
          [-38, -42, 24],
          [0, -46, 24],
          [36, -58, 24],
          [60, -82, 22],
        ]),
      ),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ca('base', -74, -28, -82, -6, 7, 5),
      ca('base', -36, -26, -44, -6, 7, 5),
      ca('base', 2, -30, -6, -6, 7, 5),
      ca('base', 38, -42, 34, -6, 7, 5),
    ),
    pc(
      'head',
      'head',
      5,
      el('base', 78, -100, 30, 24, -30),
      lf('second', 84, -122, 100, -156, 12, -3),
      lf('second', 98, -112, 120, -138, 12, -3),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [86, -100],
      [100, -96],
    ],
    size: 18,
  },
  head: [78, -100],
  mouth: [104, -80],
  center: [-10, -40],
});
