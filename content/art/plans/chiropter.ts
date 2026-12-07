import { ca, ci, el, lf, ln, motion, pa, pc, px } from './kit';
import { planFrom } from './yard';

/** Membrane-winged: a small furred body between two wide finger-strutted wings, big ears. */
export const plan = planFrom({
  id: 'chiropter',
  summary: 'Membrane-winged: a small furred body between two wide finger-strutted wings, big ears.',
  cls: 's',
  motion: motion('hover', 'swoop', 0.6, 0.04),
  baseAnatomy: ['wings', 'jaws', 'floating'],
  surface: 'fur',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('second', 'M-6 -112L-114 -172Q-98 -136 -112 -108Q-86 -110 -84 -84Q-60 -98 -32 -76Z'),
    ),
    pc('legs', 'legBN', 2, ca('base', -14, -62, -24, -36, 7, 6)),
    pc('body', 'body', 3, el('base', 0, -100, 34, 44, 12)),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'matte' },
      pa('base', 'M10 -112L118 -180Q102 -140 116 -112Q88 -112 84 -86Q60 -98 30 -74Z'),
      ln('M14 -110L100 -130'),
      ln('M14 -106L84 -92'),
    ),
    pc(
      'head',
      'head',
      5,
      ci('base', 26, -140, 26),
      lf('base', 16, -156, 4, -198, 18, 3),
      lf('base', 36, -158, 48, -198, 18, -3),
      el('second', 48, -134, 12, 9),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [28, -146],
      [42, -146],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [26, -140],
  mouth: [54, -130],
  center: [0, -100],
});
