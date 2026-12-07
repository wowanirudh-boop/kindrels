import { ca, el, form, motion, pc, po, YARD } from './kit';
import type { PlanDef } from './types';

const mo = motion('breathe', 'swoop', 0.35, 0.03);

/** A dragon body: four legs, wings and a long neck; breathes, swoops. */
export const plan: PlanDef = {
  id: 'drake',
  summary: 'A dragon body: four legs, wings and a long neck; breathes, swoops.',
  bones: {
    root: { parent: null, pivot: [0, 0] },
    body: { parent: 'root', pivot: [-20, -96] },
    head: { parent: 'body', pivot: [84, -176] },
    wingN: { parent: 'body', pivot: [-10, -130] },
    wingF: { parent: 'body', pivot: [-20, -136] },
    tail1: { parent: 'body', pivot: [-86, -90] },
    legFN: { parent: 'body', pivot: [30, -70] },
    legFF: { parent: 'body', pivot: [16, -70] },
    legBN: { parent: 'body', pivot: [-60, -70] },
    legBF: { parent: 'body', pivot: [-72, -70] },
  },
  sockets: {
    ground: [0, 0],
    center: [-20, -98],
    head: [90, -178],
    mouth: [122, -172],
    cast: [122, -172],
    status: [90, -226],
  },
  motion: mo,
  baseAnatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  yardstick: form({
    id: 'yard-drake',
    family: 'yard-drake',
    plan: 'drake',
    cls: 'l',
    palette: YARD,
    pieces: [
      pc('wingF', 'wingF', 1, po('second', -30, -132, -70, -226, 10, -170)),
      pc('legsF', 'legFF', 2, ca('second', 16, -76, 16, -14, 12), ca('second', -72, -76, -72, -14, 12)),
      pc('tail', 'tail1', 3, ca('base', -80, -96, -108, -44, 18, 8)),
      pc('body', 'body', 4, el('base', -20, -98, 74, 42), ca('base', 36, -112, 70, -164, 22, 17)),
      pc('legs', 'legFN', 5, ca('base', 30, -76, 30, -13, 13), ca('base', -58, -76, -58, -13, 13)),
      pc('head', 'head', 6, el('base', 86, -178, 34, 24, -8)),
      pc('wing', 'wingN', 7, po('second', -6, -128, -46, -232, 46, -168)),
    ],
    eyes: {
      style: 'keen',
      at: [
        [90, -186],
        [106, -188],
      ],
      size: 18,
    },
    head: [90, -178],
    mouth: [122, -172],
    center: [-20, -98],
    motion: mo,
    anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    hook: 'neutral drake yardstick',
    brief: 'content/art/plans/drake.ts',
    batch: 'yardstick',
  }),
};
