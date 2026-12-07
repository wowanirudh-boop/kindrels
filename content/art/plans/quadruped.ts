import { ca, ci, el, form, lf, motion, pc, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('breathe', 'lunge');

/** Four legs, level body, head forward; legs and tail sway, the body breathes. */
export const plan: PlanDef = {
  id: 'quadruped',
  summary: 'Four legs, level body, head forward; legs and tail sway, the body breathes.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [-10, -100] },
    head: { parent: 'body', pivot: [70, -140] },
    earN: { parent: 'head', pivot: [60, -170] },
    tail1: { parent: 'body', pivot: [-90, -110] },
    legFN: { parent: 'body', pivot: [42, -70] },
    legFF: { parent: 'body', pivot: [28, -70] },
    legBN: { parent: 'body', pivot: [-48, -70] },
    legBF: { parent: 'body', pivot: [-62, -70] },
  },
  sockets: {
    ground: [0, 0],
    center: [-10, -100],
    head: [74, -146],
    mouth: [118, -134],
    cast: [118, -134],
    status: [74, -194],
  },
  motion: mo,
  baseAnatomy: ['legs', 'tail', 'jaws'],
  yardstick: form({
    id: 'yard-quadruped',
    family: 'yard-quadruped',
    plan: 'quadruped',
    cls: 'm',
    palette: YARD,
    pieces: [
      pc('legFF', 'legFF', 1, ca('second', 28, -70, 28, -12, 12), ca('second', -62, -70, -62, -12, 12)),
      pc('tail', 'tail1', 2, ca('base', -88, -112, -108, -146, 9, 6)),
      pc('body', 'body', 3, el('base', -10, -100, 86, 44)),
      pc('legs', 'legFN', 4, ca('base', 42, -76, 42, -13, 13), ca('base', -48, -76, -48, -13, 13)),
      pc('ear', 'earN', 5, lf('accent', 58, -168, 46, -206, 20)),
      pc('head', 'head', 6, ci('base', 74, -146, 36), el('second', 104, -136, 18, 14)),
    ],
    eyes: {
      style: 'round',
      at: [
        [80, -154],
        [102, -156],
      ],
      size: 18,
    },
    head: [74, -146],
    mouth: [118, -134],
    center: [-10, -100],
    motion: mo,
    anatomy: ['legs', 'tail', 'jaws'],
    hook: 'neutral quadruped yardstick',
    brief: 'content/art/plans/quadruped.ts',
    batch: 'yardstick',
  }),
};
