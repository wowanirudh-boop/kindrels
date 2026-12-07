import { ca, ci, el, form, lf, motion, pc, po, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('bob', 'swoop');

/** A round bird body, wings and a beak; bobs, swoops to attack. */
export const plan: PlanDef = {
  id: 'avian',
  summary: 'A round bird body, wings and a beak; bobs, swoops to attack.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [-10, -96] },
    head: { parent: 'body', pivot: [60, -150] },
    wingN: { parent: 'body', pivot: [10, -110] },
    tail1: { parent: 'body', pivot: [-70, -84] },
    legFN: { parent: 'body', pivot: [10, -44] },
  },
  sockets: {
    ground: [0, 0],
    center: [-8, -96],
    head: [58, -150],
    mouth: [130, -147],
    cast: [130, -147],
    status: [58, -198],
  },
  motion: mo,
  baseAnatomy: ['beak', 'wings', 'legs'],
  yardstick: form({
    id: 'yard-avian',
    family: 'yard-avian',
    plan: 'avian',
    cls: 's',
    palette: YARD,
    pieces: [
      pc('legs', 'legFN', 1, ca('accent', 0, -50, 0, -5, 5), ca('accent', 24, -50, 26, -5, 5)),
      pc('tail', 'tail1', 2, po('second', -64, -98, -108, -70, -70, -64)),
      pc('body', 'body', 3, el('base', -8, -96, 72, 56)),
      pc('head', 'head', 4, ci('base', 58, -150, 42), po('accent', 94, -160, 124, -148, 94, -136)),
      pc('wing', 'wingN', 5, lf('second', 30, -116, -86, -74, 52, -6)),
    ],
    eyes: {
      style: 'round',
      at: [
        [66, -160],
        [86, -162],
      ],
      size: 18,
    },
    head: [58, -150],
    mouth: [130, -147],
    center: [-8, -96],
    motion: mo,
    anatomy: ['beak', 'wings', 'legs'],
    hook: 'neutral avian yardstick',
    brief: 'content/art/plans/avian.ts',
    batch: 'yardstick',
  }),
};
