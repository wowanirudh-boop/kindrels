import { ci, el, lf, ln, motion, pa, pc, px, tube } from './kit';
import { planFrom } from './yard';

/** Flippered: a tapering body lying low, the chest raised on fore flippers, hind flippers fanned. */
export const plan = planFrom({
  id: 'pinniped',
  summary: 'Flippered: a tapering body lying low, the chest raised on fore flippers, hind flippers fanned.',
  cls: 'm',
  motion: motion('breathe', 'slam', 0.35, 0.03),
  baseAnatomy: ['fins', 'jaws', 'tail'],
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, lf('second', 30, -36, 64, -6, 20, 4)),
    pc(
      'tail',
      'tail1',
      2,
      lf('second', -96, -22, -126, -40, 22, 4),
      lf('second', -96, -18, -124, -4, 20, -4),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-104, -20, 12],
          [-66, -34, 30],
          [-12, -50, 42],
          [36, -80, 38],
          [56, -112, 30],
        ]),
      ),
    ),
    pc('flipper', 'legFN', 4, lf('base', 42, -58, 90, -8, 26, 6)),
    pc(
      'head',
      'head',
      5,
      ci('base', 72, -126, 32),
      el('base', 100, -116, 20, 15),
      ln('M96 -104Q106 -100 114 -106'),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [74, -134],
      [92, -136],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [72, -126],
  mouth: [114, -108],
  center: [-12, -50],
  k: 0.95,
});
