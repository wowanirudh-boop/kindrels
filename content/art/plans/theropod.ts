import { ca, el, ln, motion, pa, pc, px, tube } from './kit';
import { planFrom } from './yard';

/** Two strong hind legs under a level body, a heavy tail as counterweight, small arms, head forward. */
export const plan = planFrom({
  id: 'theropod',
  summary:
    'Two strong hind legs under a level body, a heavy tail as counterweight, small arms, head forward.',
  cls: 'm',
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  baseAnatomy: ['legs', 'tail', 'jaws', 'claws'],
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ca('second', -26, -100, -10, -60, 18, 12),
      ca('second', -10, -60, -24, -16, 11, 8),
      el('second', -12, -7, 20, 7),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-40, -112, 30],
          [-84, -104, 20],
          [-124, -86, 8],
        ]),
      ),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.34 } }, el('base', -8, -114, 58, 40, -12)),
    pc(
      'legs',
      'legBN',
      4,
      ca('base', -12, -104, 6, -60, 22, 13),
      ca('base', 6, -60, -8, -16, 12, 9),
      el('base', 6, -7, 22, 8),
    ),
    pc('arm', 'armN', 5, ca('base', 40, -100, 58, -78, 8, 6)),
    pc(
      'head',
      'head',
      6,
      ca('base', 32, -126, 70, -156, 20, 16),
      el('base', 92, -164, 34, 20, -6),
      ln('M96 -150Q110 -148 122 -156'),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [90, -172],
      [106, -174],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [92, -164],
  mouth: [122, -154],
  center: [-8, -114],
  k: 0.92,
});
