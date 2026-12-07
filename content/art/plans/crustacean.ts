import { ca, el, lf, motion, pc, px } from './kit';
import { planFrom } from './yard';

/** A wide carapace on bent walking legs, two raised claws, eyes on stalks. */
export const plan = planFrom({
  id: 'crustacean',
  summary: 'A wide carapace on bent walking legs, two raised claws, eyes on stalks.',
  cls: 's',
  motion: motion('breathe', 'strike', 0.5, 0.03),
  baseAnatomy: ['claws', 'legs', 'shell'],
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ca('second', -40, -64, -78, -80, 7, 6),
      ca('second', -78, -80, -96, -12, 6, 6),
      ca('second', -20, -60, -52, -70, 7, 6),
      ca('second', -52, -70, -64, -8, 6, 6),
    ),
    pc('clawF', 'armF', 2, ca('second', -50, -84, -84, -110, 9, 8), el('second', -94, -132, 22, 28, 20)),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.3 } }, el('base', 0, -76, 72, 38)),
    pc(
      'legs',
      'legBN',
      4,
      ca('base', 40, -64, 78, -80, 7, 6),
      ca('base', 78, -80, 96, -12, 6, 6),
      ca('base', 20, -58, 52, -70, 7, 6),
      ca('base', 52, -70, 64, -8, 6, 6),
    ),
    pc(
      'claw',
      'armN',
      5,
      ca('base', 52, -86, 84, -112, 10, 9),
      el('base', 96, -136, 26, 32, -20),
      lf('base', 104, -164, 122, -132, 14, -4),
    ),
    pc('head', 'head', 6, ca('base', 10, -106, 6, -128, 6, 6), ca('base', 30, -104, 34, -126, 6, 6)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [6, -134],
      [34, -132],
    ],
    size: 19,
  },
  head: [20, -110],
  mouth: [24, -64],
  center: [0, -76],
  k: 0.97,
});
