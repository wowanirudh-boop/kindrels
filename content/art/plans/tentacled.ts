import { ca, form, motion, pa, pc, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('sway', 'strike', 0.3, 0.03);

/** A mantle over many flexible arms; sways, strikes with the arms. */
export const plan: PlanDef = {
  id: 'tentacled',
  summary: 'A mantle over many flexible arms; sways, strikes with the arms.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [0, -150] },
    head: { parent: 'body', pivot: [0, -150] },
    armN: { parent: 'body', pivot: [30, -90] },
    armF: { parent: 'body', pivot: [-30, -90] },
    tail1: { parent: 'body', pivot: [-60, -90] },
    tail2: { parent: 'body', pivot: [60, -90] },
  },
  sockets: {
    ground: [0, 0],
    center: [0, -150],
    head: [20, -150],
    mouth: [30, -110],
    cast: [30, -110],
    status: [20, -198],
  },
  motion: mo,
  baseAnatomy: ['tentacles', 'noLegs'],
  yardstick: form({
    id: 'yard-tentacled',
    family: 'yard-tentacled',
    plan: 'tentacled',
    cls: 'colossal',
    palette: YARD,
    pieces: [
      pc('armsF', 'armF', 1, ca('second', -40, -96, -96, -10, 16, 9), ca('second', 40, -96, 98, -10, 16, 9)),
      pc(
        'armsN',
        'armN',
        2,
        ca('second', -18, -96, -44, -10, 17, 10),
        ca('second', 18, -96, 40, -10, 17, 10),
        ca('second', 0, -96, -2, -10, 17, 10),
      ),
      pc('mantle', 'body', 3, pa('base', 'M-80 -96C-96 -190 -50 -236 0 -236C50 -236 96 -190 80 -96Z')),
    ],
    eyes: {
      style: 'oval',
      at: [
        [8, -140],
        [44, -142],
      ],
      size: 26,
    },
    head: [20, -150],
    mouth: [30, -110],
    center: [0, -150],
    motion: mo,
    anatomy: ['tentacles', 'noLegs'],
    hook: 'neutral tentacled yardstick',
    brief: 'content/art/plans/tentacled.ts',
    batch: 'yardstick',
  }),
};
