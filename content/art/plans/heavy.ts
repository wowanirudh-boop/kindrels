import { ca, ci, el, ln, motion, pc, px } from './kit';
import { planFrom } from './yard';

/** Heavy and plantigrade: a massive body with a shoulder hump on short thick legs, the head low. */
export const plan = planFrom({
  id: 'heavy',
  summary: 'Heavy and plantigrade: a massive body with a shoulder hump on short thick legs, the head low.',
  cls: 'm',
  motion: motion('breathe', 'slam', 0.3, 0.025),
  baseAnatomy: ['legs', 'jaws', 'claws'],
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ca('second', 40, -70, 42, -20, 20, 17),
      el('second', 48, -10, 26, 10),
      ca('second', -66, -70, -68, -20, 22, 18),
      el('second', -60, -10, 28, 10),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.28 } },
      el('base', -16, -90, 94, 58),
      ci('base', 24, -116, 46),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ca('base', 54, -72, 56, -20, 22, 18),
      el('base', 62, -10, 28, 10),
      ca('base', -54, -72, -56, -20, 24, 19),
      el('base', -48, -10, 30, 10),
    ),
    pc(
      'head',
      'head',
      5,
      ci('base', 86, -96, 34),
      el('second', 112, -84, 20, 15),
      ci('base', 70, -124, 12),
      ln('M108 -70Q116 -66 124 -72'),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [88, -104],
      [104, -106],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [88, -96],
  mouth: [124, -74],
  center: [-16, -90],
  dx: -12,
  k: 0.97,
});
