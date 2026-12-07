import { el, form, lf, motion, pc, po, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('swim', 'lunge', 0.35, 0.03);

/** A streamlined body with fins and a tail fluke; swims in place, lunges. */
export const plan: PlanDef = {
  id: 'swimmer',
  summary: 'A streamlined body with fins and a tail fluke; swims in place, lunges.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [0, -62] },
    head: { parent: 'body', pivot: [70, -62] },
    tail1: { parent: 'body', pivot: [-90, -62] },
    tail2: { parent: 'tail1', pivot: [-118, -62] },
    wingN: { parent: 'body', pivot: [10, -40] },
    crest: { parent: 'body', pivot: [-10, -110] },
  },
  sockets: {
    ground: [0, 0],
    center: [0, -62],
    head: [70, -70],
    mouth: [100, -56],
    cast: [100, -56],
    status: [70, -118],
  },
  motion: mo,
  baseAnatomy: ['fins', 'tail', 'noLegs'],
  yardstick: form({
    id: 'yard-swimmer',
    family: 'yard-swimmer',
    plan: 'swimmer',
    cls: 'xl',
    palette: YARD,
    pieces: [
      pc('fluke', 'tail2', 1, po('second', -96, -62, -126, -112, -112, -62, -126, -12)),
      pc('crest', 'crest', 2, po('second', -40, -104, -6, -142, 20, -106)),
      pc('body', 'body', 3, el('base', 2, -62, 104, 52)),
      pc('fin', 'wingN', 4, lf('second', 20, -44, -16, -12, 26, 4)),
    ],
    eyes: {
      style: 'round',
      at: [
        [66, -74],
        [84, -76],
      ],
      size: 18,
    },
    head: [70, -70],
    mouth: [100, -56],
    center: [0, -62],
    motion: mo,
    anatomy: ['fins', 'tail', 'noLegs'],
    hook: 'neutral swimmer yardstick',
    brief: 'content/art/plans/swimmer.ts',
    batch: 'yardstick',
  }),
};
