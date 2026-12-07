import { ca, el, form, motion, pc, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('slither', 'strike', 0.5, 0.04);

/** A long legless body in an S-curve; slithers, strikes with the head. */
export const plan: PlanDef = {
  id: 'serpent',
  summary: 'A long legless body in an S-curve; slithers, strikes with the head.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [-10, -30] },
    tail1: { parent: 'body', pivot: [-70, -30] },
    tail2: { parent: 'tail1', pivot: [-100, -20] },
    head: { parent: 'body', pivot: [84, -92] },
  },
  sockets: {
    ground: [0, 0],
    center: [-14, -24],
    head: [84, -92],
    mouth: [116, -84],
    cast: [116, -84],
    status: [84, -140],
  },
  motion: mo,
  baseAnatomy: ['noLegs', 'jaws', 'tail'],
  yardstick: form({
    id: 'yard-serpent',
    family: 'yard-serpent',
    plan: 'serpent',
    cls: 's',
    palette: YARD,
    pieces: [
      pc('tail', 'tail1', 1, ca('base', -100, -14, -64, -40, 10, 16)),
      pc(
        'body',
        'body',
        2,
        ca('base', -64, -40, -14, -20, 17),
        ca('base', -14, -20, 36, -44, 19),
        ca('base', 36, -44, 62, -80, 19),
      ),
      pc('head', 'head', 3, el('base', 84, -92, 36, 26, -12), el('second', 108, -86, 12, 10)),
    ],
    eyes: {
      style: 'round',
      at: [
        [88, -102],
        [106, -104],
      ],
      size: 18,
    },
    head: [84, -92],
    mouth: [116, -84],
    center: [-14, -24],
    motion: mo,
    anatomy: ['noLegs', 'jaws', 'tail'],
    hook: 'neutral serpent yardstick',
    brief: 'content/art/plans/serpent.ts',
    batch: 'yardstick',
  }),
};
