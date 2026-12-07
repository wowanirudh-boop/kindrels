import { el, motion, pa, pc, px, rr } from './kit';
import { planFrom } from './yard';

/** A broad cap over a thick stem on stubby feet; the face is on the stem, under the cap. */
export const plan = planFrom({
  id: 'fungus',
  summary: 'A broad cap over a thick stem on stubby feet; the face is on the stem, under the cap.',
  cls: 's',
  motion: motion('sway', 'slam', 0.35, 0.03),
  baseAnatomy: ['legs'],
  pieces: [
    pc('feet', 'legFN', 1, el('second', -34, -9, 26, 10), el('second', 34, -9, 26, 10)),
    pc('stem', 'body', 2, rr('second', 0, -66, 92, 118, 38)),
    px(
      'cap',
      'crest',
      3,
      { marking: { kind: 'spots', fill: 'second', n: 5, size: 0.16 } },
      pa('base', 'M-106 -118Q-104 -224 0 -228Q104 -224 106 -118Q0 -96 -106 -118Z'),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [-14, -76],
      [16, -76],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [0, -76],
  mouth: [0, -56],
  center: [0, -80],
});
