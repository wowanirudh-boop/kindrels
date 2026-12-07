import { ca, ci, el, form, motion, pc, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('bob', 'pounce', 0.6, 0.02);

/** Segmented body on six thin legs with antennae; skitters, pounces. */
export const plan: PlanDef = {
  id: 'insect',
  summary: 'Segmented body on six thin legs with antennae; skitters, pounces.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [-40, -70] },
    head: { parent: 'body', pivot: [56, -84] },
    earN: { parent: 'head', pivot: [66, -110] },
    legFN: { parent: 'body', pivot: [30, -50] },
    legFF: { parent: 'body', pivot: [0, -50] },
    legBN: { parent: 'body', pivot: [-40, -50] },
  },
  sockets: {
    ground: [0, 0],
    center: [-30, -76],
    head: [60, -88],
    mouth: [90, -80],
    cast: [90, -80],
    status: [60, -136],
  },
  motion: mo,
  baseAnatomy: ['legs', 'jaws'],
  yardstick: form({
    id: 'yard-insect',
    family: 'yard-insect',
    plan: 'insect',
    cls: 's',
    palette: YARD,
    pieces: [
      pc(
        'legsF',
        'legFF',
        1,
        ca('second', 30, -56, 46, -5, 6),
        ca('second', 0, -56, 0, -5, 6),
        ca('second', -36, -56, -54, -5, 6),
      ),
      pc('abdomen', 'body', 2, el('base', -54, -76, 62, 48), el('base', 10, -78, 34, 34)),
      pc(
        'legsN',
        'legFN',
        3,
        ca('second', 24, -50, 52, -5, 6),
        ca('second', -6, -50, -10, -5, 6),
        ca('second', -40, -50, -70, -5, 6),
      ),
      pc('antenna', 'earN', 4, ca('second', 64, -110, 96, -154, 5)),
      pc('head', 'head', 5, ci('base', 60, -88, 32)),
    ],
    eyes: {
      style: 'round',
      at: [
        [66, -96],
        [82, -96],
      ],
      size: 18,
    },
    head: [60, -88],
    mouth: [90, -80],
    center: [-30, -76],
    motion: mo,
    anatomy: ['legs', 'jaws'],
    hook: 'neutral insect yardstick',
    brief: 'content/art/plans/insect.ts',
    batch: 'yardstick',
  }),
};
