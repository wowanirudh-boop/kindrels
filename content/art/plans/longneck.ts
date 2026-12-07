import { ca, el, lf, motion, pc, px, rr } from './kit';
import { planFrom } from './yard';

/** Long-necked: a short body on four straight legs and a near-vertical neck with a small head. */
export const plan = planFrom({
  id: 'longneck',
  summary: 'Long-necked: a short body on four straight legs and a near-vertical neck with a small head.',
  cls: 'l',
  motion: motion('sway', 'strike', 0.3, 0.025),
  baseAnatomy: ['legs', 'tail', 'jaws'],
  pieces: [
    pc('legsF', 'legFF', 1, ca('second', 30, -100, 32, -10, 12, 9), ca('second', -52, -100, -54, -10, 13, 9)),
    pc('tail', 'tail1', 2, lf('base', -76, -114, -96, -72, 14, 4)),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.3 } }, el('base', -12, -116, 72, 38, -6)),
    pc(
      'legs',
      'legFN',
      4,
      ca('base', 42, -104, 44, -12, 13, 9),
      rr('accent', 44, -7, 22, 14, 5),
      ca('base', -40, -106, -40, -12, 14, 9),
      rr('accent', -40, -7, 22, 14, 5),
    ),
    pc(
      'head',
      'head',
      5,
      ca('base', 34, -128, 62, -208, 18, 12),
      el('base', 78, -216, 26, 14, 12),
      ca('second', 62, -226, 60, -244, 6, 6),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [74, -222],
      [88, -220],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [76, -216],
  mouth: [100, -208],
  center: [-12, -116],
  k: 0.94,
});
