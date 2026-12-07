import { lf, ln, lw, motion, pa, pc, px, sub, tube } from './kit';
import { planFrom } from './yard';

/** A flat diamond of wings around the body, a whip tail, cephalic lobes; glides above the ground. */
export const plan = planFrom({
  id: 'ray',
  summary: 'A flat diamond of wings around the body, a whip tail, cephalic lobes; glides above the ground.',
  cls: 'l',
  motion: motion('swim', 'swoop', 0.3, 0.035),
  baseAnatomy: ['fins', 'tail', 'floating'],
  surface: 'glossy',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('second', 'M-30 -112Q-44 -156 -104 -190Q-96 -150 -66 -110Z'),
      lw('M-40 -118Q-60 -150 -92 -176', 0.6),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-56, -104, 9],
          [-90, -96, 6],
          [-112, -74, 5],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M-70 -104Q-30 -134 30 -134Q86 -130 116 -108Q90 -82 30 -76Q-30 -76 -70 -104Z'),
      lw('M-50 -112Q10 -128 80 -118', 0.6),
      lw('M60 -88L66 -80', 0.6),
      lw('M50 -88L56 -80', 0.6),
      lw('M40 -88L46 -80', 0.6),
      ln('M98 -96Q108 -94 114 -100'),
    ),
    pc(
      'wing',
      'wingN',
      4,
      pa('base', 'M-46 -92Q10 -88 50 -84Q20 -50 -70 -22Q-50 -54 -46 -92Z'),
      lw('M30 -84Q-10 -60 -62 -30', 0.6),
      lw('M10 -88Q-24 -72 -54 -50', 0.6),
      lw('M-10 -90Q-34 -80 -48 -66', 0.6),
    ),
    pc(
      'head',
      'head',
      5,
      lf('base', 100, -116, 122, -138, 16, 3),
      sub(lf('base', 104, -104, 124, -86, 16, -3), 0.45),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [90, -110],
      [100, -100],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [94, -104],
  mouth: [120, -100],
  center: [10, -100],
  k: 0.98,
});
