import { form, motion, pc, po, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('pulse', 'slam', 0.3, 0.02);

/** A rigid cluster of crystal or stone; pulses in place, slams. */
export const plan: PlanDef = {
  id: 'mineral',
  summary: 'A rigid cluster of crystal or stone; pulses in place, slams.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [0, -100] },
    head: { parent: 'body', pivot: [10, -130] },
    crest: { parent: 'body', pivot: [-50, -130] },
  },
  sockets: {
    ground: [0, 0],
    center: [0, -100],
    head: [2, -130],
    mouth: [20, -100],
    cast: [20, -100],
    status: [2, -178],
  },
  motion: mo,
  baseAnatomy: ['noLegs'],
  yardstick: form({
    id: 'yard-mineral',
    family: 'yard-mineral',
    plan: 'mineral',
    cls: 'm',
    palette: YARD,
    pieces: [
      pc('back', 'crest', 1, po('second', -96, 0, -104, -120, -64, -170, -34, -110, -30, 0)),
      pc('body', 'body', 2, po('base', -50, 0, -56, -150, 4, -226, 60, -150, 56, 0)),
      pc('front', 'body', 3, po('second', 40, 0, 46, -86, 82, -120, 110, -80, 104, 0)),
    ],
    eyes: {
      style: 'round',
      at: [
        [-10, -130],
        [16, -132],
      ],
      size: 20,
    },
    head: [2, -130],
    mouth: [20, -100],
    center: [0, -100],
    motion: mo,
    anatomy: ['noLegs'],
    hook: 'neutral mineral yardstick',
    brief: 'content/art/plans/mineral.ts',
    batch: 'yardstick',
  }),
};
