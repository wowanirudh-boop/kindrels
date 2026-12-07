import { ca, claws, el, jointLeg, lf, lw, motion, pc, po, px, sub } from './kit';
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
      ...jointLeg(
        'second',
        [
          [-20, -84],
          [-46, -58],
          [-64, -6],
        ],
        6,
      ),
      ...jointLeg(
        'second',
        [
          [0, -86],
          [18, -56],
          [30, -6],
        ],
        6,
      ),
    ),
    pc(
      'wing',
      'wingF',
      2,
      lf('second', -6, -124, -112, -112, 34, 6),
      lw('M-10 -122L-100 -114', 0.6),
      lw('M-40 -130L-80 -104', 0.6),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 3, size: 0.16, angle: 70 } },
      el('base', -56, -90, 66, 30, 22),
      sub(el('base', -96, -76, 28, 18, 22), 0.45),
    ),
    pc(
      'body',
      'body',
      3,
      ca('base', -10, -92, 24, -168, 20, 13),
      sub(ca('base', 10, -140, 24, -168, 14, 12), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...jointLeg(
        'base',
        [
          [-8, -86],
          [-24, -50],
          [-40, -6],
        ],
        7,
      ),
      ...jointLeg(
        'base',
        [
          [8, -90],
          [34, -54],
          [52, -6],
        ],
        7,
      ),
    ),
    pc(
      'arm',
      'armN',
      5,
      ca('base', 24, -162, 60, -112, 15, 11),
      sub(ca('base', 60, -112, 46, -158, 11, 7), 0.45),
      ...claws(
        'second',
        [
          [48, -136],
          [52, -122],
        ],
        12,
        180,
        -0.3,
      ),
    ),
    pc(
      'head',
      'head',
      6,
      po('base', 8, -202, 70, -210, 44, -172),
      sub(po('second', 36, -184, 50, -184, 44, -170), 0.45),
    ),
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
