import { ci, form, lf, motion, pa, pc, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('hover', 'swoop', 0.35, 0.04);

/** A body that hovers with no feet; bobs in the air, swoops. */
export const plan: PlanDef = {
  id: 'floater',
  summary: 'A body that hovers with no feet; bobs in the air, swoops.',
  bones: {
    root: { parent: null, pivot: [0, -40] },
    body: { parent: 'root', pivot: [0, -150] },
    head: { parent: 'body', pivot: [0, -150] },
    tail1: { parent: 'body', pivot: [-10, -80] },
    armN: { parent: 'body', pivot: [50, -120] },
  },
  sockets: {
    ground: [0, 0],
    center: [0, -150],
    head: [10, -150],
    mouth: [40, -128],
    cast: [40, -128],
    status: [10, -198],
  },
  motion: mo,
  baseAnatomy: ['floating', 'noLegs'],
  yardstick: form({
    id: 'yard-floater',
    family: 'yard-floater',
    plan: 'floater',
    cls: 'm',
    palette: YARD,
    pieces: [
      pc('wisp', 'tail1', 1, pa('base', 'M-56 -110Q-50 -50 -6 -24Q-20 -70 50 -110Z')),
      pc('body', 'body', 2, ci('base', 0, -150, 76)),
      pc('arm', 'armN', 3, lf('second', 48, -120, 96, -96, 24, -6)),
    ],
    eyes: {
      style: 'oval',
      at: [
        [18, -160],
        [50, -162],
      ],
      size: 26,
    },
    head: [10, -150],
    mouth: [40, -128],
    center: [0, -150],
    motion: mo,
    anatomy: ['floating', 'noLegs'],
    hook: 'neutral floater yardstick',
    brief: 'content/art/plans/floater.ts',
    batch: 'yardstick',
  }),
};
