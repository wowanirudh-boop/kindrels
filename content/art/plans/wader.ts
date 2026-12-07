import { ca, ci, el, lf, motion, pa, pc, px, tube } from './kit';
import { planFrom } from './yard';

/** A wading bird: an oval body high on stilt legs, an S-curved neck and a long bill. */
export const plan = planFrom({
  id: 'wader',
  summary: 'A wading bird: an oval body high on stilt legs, an S-curved neck and a long bill.',
  cls: 'm',
  motion: motion('bob', 'strike', 0.35, 0.025),
  baseAnatomy: ['beak', 'wings', 'legs'],
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ca('second', -8, -96, -12, -50, 6, 5),
      ca('second', -12, -50, -4, -8, 5, 5),
      lf('second', -22, -5, 16, -5, 10),
    ),
    pc('tail', 'tail1', 2, lf('base', -70, -132, -112, -112, 30, -4)),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.38 } }, el('base', -14, -132, 66, 42, -12)),
    pc(
      'legs',
      'legFN',
      4,
      ca('base', 10, -100, 16, -52, 6, 5),
      ca('base', 16, -52, 8, -8, 5, 5),
      lf('accent', -6, -5, 34, -5, 10),
    ),
    pc('wing', 'wingN', 5, lf('second', 34, -146, -76, -116, 48, 8)),
    pc(
      'head',
      'head',
      6,
      pa(
        'base',
        tube([
          [30, -150, 16],
          [50, -176, 12],
          [38, -196, 12],
          [50, -212, 16],
        ]),
      ),
      ci('base', 56, -210, 22),
      lf('accent', 70, -210, 122, -196, 14),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [50, -230],
      [62, -231],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [56, -210],
  mouth: [100, -214],
  center: [-14, -132],
});
