import { ca, el, form, lf, motion, pc, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('sway', 'strike', 0.35, 0.03);

/** A rooted stem with a leafy head; sways from the root, strikes with leaves. */
export const plan: PlanDef = {
  id: 'plant',
  summary: 'A rooted stem with a leafy head; sways from the root, strikes with leaves.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [0, -60] },
    head: { parent: 'body', pivot: [0, -160] },
    armN: { parent: 'body', pivot: [20, -110] },
    armF: { parent: 'body', pivot: [-20, -110] },
  },
  sockets: {
    ground: [0, 0],
    center: [0, -110],
    head: [0, -168],
    mouth: [40, -150],
    cast: [40, -150],
    status: [0, -216],
  },
  motion: mo,
  baseAnatomy: ['roots'],
  yardstick: form({
    id: 'yard-plant',
    family: 'yard-plant',
    plan: 'plant',
    cls: 'm',
    palette: YARD,
    pieces: [
      pc('leafF', 'armF', 1, lf('second', -6, -110, -92, -144, 34, -8)),
      pc('stem', 'body', 2, el('second', 0, -14, 58, 14), ca('base', 0, -22, 0, -118, 16)),
      pc('leafN', 'armN', 3, lf('second', 6, -104, 96, -134, 34, 8)),
      pc('head', 'head', 4, el('base', 0, -168, 62, 52)),
    ],
    eyes: {
      style: 'round',
      at: [
        [12, -172],
        [36, -174],
      ],
      size: 20,
    },
    head: [0, -168],
    mouth: [40, -150],
    center: [0, -110],
    motion: mo,
    anatomy: ['roots'],
    hook: 'neutral plant yardstick',
    brief: 'content/art/plans/plant.ts',
    batch: 'yardstick',
  }),
};
