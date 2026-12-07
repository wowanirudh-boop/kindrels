import { ci, motion, pa, pc, po, rr, tube } from './kit';
import { planFrom } from './yard';

/** An object come alive: a rigid made thing (vessel, lamp, box) on stub legs with one handle. */
export const plan = planFrom({
  id: 'animate',
  summary: 'An object come alive: a rigid made thing (vessel, lamp, box) on stub legs with one handle.',
  cls: 'm',
  motion: motion('bob', 'slam', 0.45, 0.03),
  baseAnatomy: ['legs'],
  surface: 'metal',
  pieces: [
    pc('legs', 'legFN', 1, rr('second', -36, -15, 30, 30, 8), rr('second', 40, -15, 30, 30, 8)),
    pc(
      'handle',
      'armF',
      2,
      pa(
        'base',
        tube([
          [-62, -160, 9],
          [-100, -136, 9],
          [-100, -92, 9],
          [-64, -70, 9],
        ]),
      ),
    ),
    pc('body', 'body', 3, rr('base', 0, -110, 148, 166, 28)),
    pc('lid', 'crest', 4, rr('second', 0, -198, 120, 22, 10), ci('accent', 0, -218, 12)),
    pc('spout', 'armN', 5, po('base', 68, -124, 120, -160, 128, -146, 74, -92)),
  ],
  eyes: {
    style: 'round',
    at: [
      [-10, -128],
      [30, -128],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [10, -128],
  mouth: [10, -100],
  center: [0, -110],
  k: 0.97,
});
