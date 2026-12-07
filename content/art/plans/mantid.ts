import { ca, el, lf, motion, pc, po, px } from './kit';
import { planFrom } from './yard';

/** Upright: a raised thorax with folded grasping forelegs, a long abdomen behind, thin walking legs. */
export const plan = planFrom({
  id: 'mantid',
  summary:
    'Upright: a raised thorax with folded grasping forelegs, a long abdomen behind, thin walking legs.',
  cls: 'm',
  motion: motion('sway', 'strike', 0.4, 0.025),
  baseAnatomy: ['legs', 'claws', 'jaws'],
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ca('second', -20, -84, -46, -58, 6, 5),
      ca('second', -46, -58, -64, -6, 5, 5),
      ca('second', 0, -86, 18, -56, 6, 5),
      ca('second', 18, -56, 30, -6, 5, 5),
    ),
    pc('wing', 'wingF', 2, lf('second', -6, -124, -112, -112, 34, 6)),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 3, size: 0.16, angle: 70 } },
      el('base', -56, -90, 66, 30, 22),
    ),
    pc('body', 'body', 3, ca('base', -10, -92, 24, -168, 20, 13)),
    pc(
      'legs',
      'legFN',
      4,
      ca('base', -8, -86, -24, -50, 7, 5),
      ca('base', -24, -50, -40, -6, 5, 5),
      ca('base', 8, -90, 34, -54, 7, 5),
      ca('base', 34, -54, 52, -6, 5, 5),
    ),
    pc('arm', 'armN', 5, ca('base', 24, -162, 60, -112, 15, 11), ca('base', 60, -112, 46, -158, 11, 7)),
    pc('head', 'head', 6, po('base', 8, -202, 70, -210, 44, -172)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [24, -198],
      [54, -202],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [40, -192],
  mouth: [46, -176],
  center: [-10, -110],
});
