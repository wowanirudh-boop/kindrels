import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, mk, motion, pa, pc, po, provenance, rr } from '../../art/plans/kit';

const family = 'puffwick';
const palette = { base: '#2D4C74', second: '#F7F3EA', accent: '#F6B92B', extra: '#E2482F' };

const puffwick = form({
  id: 'puffwick',
  family,
  plan: 'avian',
  cls: 'xs',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, el('accent', -30, -10, 26, 10), el('accent', 22, -10, 26, 10)),
    pc('tail', 'tail1', 1, po('base', -80, -110, -118, -84, -84, -70)),
    pc(
      'body',
      'body',
      2,
      pa(
        'base',
        'M-6 -214C50 -214 92 -170 92 -110C92 -50 50 -16 -6 -16C-66 -16 -102 -58 -100 -112C-98 -168 -60 -214 -6 -214Z',
      ),
      mk(el('second', 44, -104, 52, 74)),
    ),
    pc('wing', 'wingN', 3, lf('base', -10, -136, -66, -60, 38, -4)),
    pc(
      'beak',
      'jaw',
      4,
      pa('accent', 'M70 -168C104 -170 124 -140 120 -108C108 -100 88 -98 70 -104Z'),
      mk(rr('extra', 100, -136, 18, 90, 2, 8)),
      ln('M74 -128Q96 -122 118 -118'),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [30, -146],
      [54, -150],
    ],
    size: 34,
  },
  head: [20, -140],
  mouth: [118, -110],
  center: [-6, -112],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'an oversized beak striped like a lighthouse',
});

const beaconbill = form({
  id: 'beaconbill',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'feet',
      'legFN',
      1,
      ca('accent', -26, -50, -30, -12, 8),
      ca('accent', 14, -50, 18, -12, 8),
      el('accent', -22, -8, 22, 8),
      el('accent', 26, -8, 22, 8),
    ),
    pc('tail', 'tail1', 1, po('base', -60, -70, -98, -30, -54, -40)),
    pc('body', 'body', 3, el('base', -6, -116, 58, 86, -8), mk(el('second', 26, -100, 36, 72, -8))),
    pc('wing', 'wingN', 4, lf('base', -14, -140, -92, -214, 40, 10)),
    pc('head', 'head', 5, ci('base', 10, -190, 46), mk(el('second', 38, -186, 30, 32))),
    pc(
      'beak',
      'jaw',
      6,
      po('accent', 112, -214, 120, -192, 142, -184, 120, -176, 112, -154, 104, -176, 82, -184, 104, -192),
      pa('second', 'M46 -222C84 -226 112 -204 112 -168C98 -158 72 -156 50 -160Z'),
      mk(rr('extra', 72, -190, 14, 100, 2, 8)),
      mk(rr('extra', 96, -186, 14, 100, 2, 8)),
      ln('M54 -184Q80 -180 104 -176'),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [22, -200],
      [42, -203],
    ],
    size: 24,
  },
  head: [10, -190],
  mouth: [118, -166],
  center: [-6, -112],
  motion: motion('bob', 'swoop', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a lighthouse-striped beak whose tip glows like a lamp',
  k: 0.95,
  dx: -8,
});

export default {
  provenance: provenance('content/families/puffwick/brief.ts'),
  arts: [puffwick, beaconbill],
} satisfies FormArtModule;
