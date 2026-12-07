import { ca, el, form, motion, pa, pc, rr, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('breathe', 'slam', 0.3, 0.02);

/** A dome shell over a low body; head and legs tuck in; breathes, slams. */
export const plan: PlanDef = {
  id: 'shelled',
  summary: 'A dome shell over a low body; head and legs tuck in; breathes, slams.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [-10, -80] },
    head: { parent: 'body', pivot: [90, -80] },
    legFN: { parent: 'body', pivot: [40, -30] },
    legFF: { parent: 'body', pivot: [24, -30] },
    legBN: { parent: 'body', pivot: [-60, -30] },
    tail1: { parent: 'body', pivot: [-110, -40] },
  },
  sockets: {
    ground: [0, 0],
    center: [-20, -80],
    head: [100, -100],
    mouth: [124, -90],
    cast: [124, -90],
    status: [100, -148],
  },
  motion: mo,
  baseAnatomy: ['shell', 'legs'],
  yardstick: form({
    id: 'yard-shelled',
    family: 'yard-shelled',
    plan: 'shelled',
    cls: 'm',
    palette: YARD,
    pieces: [
      pc('legsF', 'legFF', 1, el('second', 24, -16, 20, 16), el('second', -76, -16, 20, 16)),
      pc('head', 'head', 2, ca('second', 60, -70, 92, -100, 24, 28)),
      pc('legs', 'legFN', 3, el('second', 48, -16, 22, 16), el('second', -54, -16, 22, 16)),
      pc(
        'shell',
        'body',
        4,
        pa('base', 'M-104 -30C-104 -196 84 -196 74 -30Z'),
        rr('second', -15, -32, 190, 22, 11),
      ),
    ],
    eyes: {
      style: 'round',
      at: [
        [96, -106],
        [114, -108],
      ],
      size: 18,
    },
    head: [100, -100],
    mouth: [124, -90],
    center: [-20, -80],
    motion: mo,
    anatomy: ['shell', 'legs'],
    hook: 'neutral shelled yardstick',
    brief: 'content/art/plans/shelled.ts',
    batch: 'yardstick',
  }),
};
