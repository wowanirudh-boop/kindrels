import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lf, lw, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'kystglim';
/** Deep teal-navy hide, a pale grooved throat, gold light organs, pale teal fin seams. */
const palette = { base: '#1F5E7A', second: '#CFE3E0', accent: '#FFE27A', extra: '#7FC9D6' };

/** A row of light organs along the flank. */
const lights = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => ({ ...ci('accent', x, y, r), noOutline: true }));

const kystglim = form({
  id: 'kystglim',
  family,
  plan: 'swimmer',
  cls: 'colossal',
  palette,
  pieces: [
    pc(
      'fluke',
      'tail2',
      1,
      lf('base', -96, -136, -146, -142, 30, 10),
      lf('base', -96, -136, -92, -196, 30, -10),
      lw('M-102 -138L-130 -142', 0.6),
      lw('M-96 -142L-94 -180', 0.6),
    ),
    pc('finF', 'wingN', 2, lf('base', 50, -48, 20, 6, 30, -6)),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.27 } },
      pa(
        'base',
        tube([
          [-96, -136, 10],
          [-84, -106, 18],
          [-56, -82, 31],
          [-10, -70, 41],
          [44, -72, 45],
          [86, -80, 39],
          [112, -84, 29],
          [126, -84, 19],
        ]),
      ),
      el('base', 118, -86, 22, 20, 8),
      po('base', -30, -106, -4, -130, 6, -108),
      lw('M124 -84Q90 -68 54 -74', 0.9),
      lw('M110 -66Q80 -50 44 -48', 0.6),
      lw('M100 -54Q70 -38 34 -36', 0.6),
      lw('M88 -44Q60 -28 24 -28', 0.6),
      ...lights([
        [-70, -92, 6.5],
        [-48, -88, 6.5],
        [-24, -86, 7],
        [2, -86, 7.5],
        [28, -88, 7.5],
        [54, -92, 7],
        [-36, -70, 6.5],
        [-12, -68, 6.5],
        [14, -68, 6.5],
      ]),
    ),
    px(
      'fin',
      'wingN',
      4,
      { surface: 'glossy', role: 'feature' },
      lf('base', 40, -54, -40, 4, 34, 8),
      sub(lf('extra', 34, -56, -34, -4, 13, 6), 0.45),
      lw('M30 -46L-14 -12', 0.6),
      lw('M22 -38L-24 -4', 0.6),
    ),
    px(
      'lure',
      'crest',
      5,
      { surface: 'gel', role: 'hook' },
      lf('base', 62, -112, 92, -176, 28, 12),
      pa(
        'base',
        tube([
          [64, -112, 7],
          [70, -156, 6.5],
          [92, -190, 6.5],
          [120, -194, 6.5],
          [136, -176, 6.5],
        ]),
      ),
      lw('M68 -124L84 -150', 0.6),
      lw('M70 -112L92 -136', 0.6),
      sub(el('accent', 138, -162, 14, 17, -10), 0.45),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [86, -98],
      [100, -100],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [92, -90],
  mouth: [124, -84],
  center: [0, -70],
  motion: motion('swim', 'slam', 0.25, 0.03),
  anatomy: ['fins', 'tail', 'noLegs'],
  hook: 'a glowing lure-fin arching forward from the brow, a living light organ',
  k: 0.8,
  dx: -2,
  dy: -5,
});

export default {
  provenance: provenance('content/families/kystglim/brief.ts', 'P07', 1),
  arts: growingStages([kystglim], ['shoreglow', 0, 0.998, 0, 0, 'm'], ['kystlet', 0, 1, 4, 0, 'xs']),
} satisfies FormArtModule;
