import { ca, ci, el, form, motion, pc, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('sway', 'strike');

/** Upright on two legs with free arms; sways side to side, strikes with the arms. */
export const plan: PlanDef = {
  id: 'biped',
  summary: 'Upright on two legs with free arms; sways side to side, strikes with the arms.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [0, -110] },
    head: { parent: 'body', pivot: [6, -178] },
    armN: { parent: 'body', pivot: [28, -140] },
    armF: { parent: 'body', pivot: [-24, -140] },
    legFN: { parent: 'body', pivot: [16, -62] },
    legBN: { parent: 'body', pivot: [-16, -62] },
  },
  sockets: {
    ground: [0, 0],
    center: [0, -112],
    head: [6, -182],
    mouth: [52, -172],
    cast: [52, -172],
    status: [6, -230],
  },
  motion: mo,
  baseAnatomy: ['legs', 'hands'],
  yardstick: form({
    id: 'yard-biped',
    family: 'yard-biped',
    plan: 'biped',
    cls: 'm',
    palette: YARD,
    pieces: [
      pc('armF', 'armF', 1, ca('second', -24, -140, -50, -92, 12)),
      pc('legs', 'legBN', 2, ca('second', -18, -66, -20, -14, 15), ca('second', 18, -66, 22, -14, 15)),
      pc('body', 'body', 3, el('base', 0, -112, 46, 58)),
      pc('head', 'head', 4, ci('base', 6, -182, 40), el('second', 40, -172, 14, 12)),
      pc('armN', 'armN', 5, ca('base', 26, -140, 54, -96, 12)),
    ],
    eyes: {
      style: 'round',
      at: [
        [18, -190],
        [38, -192],
      ],
      size: 18,
    },
    head: [6, -182],
    mouth: [52, -172],
    center: [0, -112],
    motion: mo,
    anatomy: ['legs', 'hands'],
    hook: 'neutral biped yardstick',
    brief: 'content/art/plans/biped.ts',
    batch: 'yardstick',
  }),
};
