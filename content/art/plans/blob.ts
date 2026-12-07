import { el, form, motion, pa, pc, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('pulse', 'slam', 0.5, 0.04);

/** A soft mound with no limbs; pulses, slams by flattening. */
export const plan: PlanDef = {
  id: 'blob',
  summary: 'A soft mound with no limbs; pulses, slams by flattening.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [0, -70] },
    head: { parent: 'body', pivot: [20, -100] },
  },
  sockets: {
    ground: [0, 0],
    center: [0, -70],
    head: [20, -96],
    mouth: [50, -70],
    cast: [50, -70],
    status: [20, -144],
  },
  motion: mo,
  baseAnatomy: ['noLegs'],
  yardstick: form({
    id: 'yard-blob',
    family: 'yard-blob',
    plan: 'blob',
    cls: 's',
    palette: YARD,
    pieces: [
      pc(
        'body',
        'body',
        1,
        pa('base', 'M-104 0C-108 -70 -40 -100 -6 -176C26 -104 108 -74 104 0Z'),
        el('second', 10, -14, 70, 12),
      ),
    ],
    eyes: {
      style: 'oval',
      at: [
        [28, -96],
        [62, -98],
      ],
      size: 26,
    },
    head: [20, -96],
    mouth: [50, -70],
    center: [0, -70],
    motion: mo,
    anatomy: ['noLegs'],
    hook: 'neutral blob yardstick',
    brief: 'content/art/plans/blob.ts',
    batch: 'yardstick',
  }),
};
