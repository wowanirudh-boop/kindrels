import { ci, el, form, lf, motion, pc, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('bob', 'pounce', 0.5, 0.04);

/** A ball body with stub feet; bobs, pounces. */
export const plan: PlanDef = {
  id: 'round',
  summary: 'A ball body with stub feet; bobs, pounces.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [0, -104] },
    head: { parent: 'body', pivot: [0, -104] },
    earN: { parent: 'head', pivot: [-40, -170] },
    earF: { parent: 'head', pivot: [40, -170] },
    legFN: { parent: 'body', pivot: [30, -10] },
    legBN: { parent: 'body', pivot: [-30, -10] },
  },
  sockets: {
    ground: [0, 0],
    center: [0, -112],
    head: [0, -112],
    mouth: [60, -80],
    cast: [60, -80],
    status: [0, -160],
  },
  motion: mo,
  baseAnatomy: ['legs'],
  yardstick: form({
    id: 'yard-round',
    family: 'yard-round',
    plan: 'round',
    cls: 'xs',
    palette: YARD,
    pieces: [
      pc('feet', 'legFN', 1, el('second', -40, -12, 30, 12), el('second', 46, -12, 30, 12)),
      pc('ears', 'earN', 2, lf('base', -44, -170, -74, -232, 30), lf('base', 44, -170, 74, -232, 30)),
      pc('body', 'body', 3, ci('base', 0, -106, 96)),
    ],
    eyes: {
      style: 'round',
      at: [
        [30, -126],
        [74, -128],
      ],
      size: 40,
    },
    head: [0, -112],
    mouth: [60, -80],
    center: [0, -112],
    motion: mo,
    anatomy: ['legs'],
    hook: 'neutral round yardstick',
    brief: 'content/art/plans/round.ts',
    batch: 'yardstick',
  }),
};
