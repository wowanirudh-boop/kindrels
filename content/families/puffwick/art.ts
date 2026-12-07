import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, mk, motion, pa, pc, po, provenance, px } from '../../art/plans/kit';

const family = 'puffwick';
/** Navy back, white face and chest, a gold bill with red lighthouse bands. */
const palette = { base: '#2D4C74', second: '#F7F3EA', accent: '#F6B92B', extra: '#E2482F' };
const down = { surface: 'fur' } as const;

/** A webbed foot: a fan of three toes from the ankle. */
const foot = (x: number, y: number, w: number) =>
  po('accent', x - 4, y - 8, x + w, y - 4, x + w - 4, y + 4, x - w * 0.35, y + 4);

const puffwick = form({
  id: 'puffwick',
  family,
  plan: 'avian',
  cls: 'xs',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, foot(-34, -6, 40), foot(16, -6, 40)),
    pc('tail', 'tail1', 1, po('base', -80, -110, -118, -84, -84, -70)),
    px(
      'body',
      'body',
      2,
      down,
      pa(
        'base',
        'M-6 -214C50 -214 92 -170 92 -110C92 -50 50 -16 -6 -16C-66 -16 -102 -58 -100 -112C-98 -168 -60 -214 -6 -214Z',
      ),
      mk(el('second', 40, -96, 50, 72, -8)),
      mk(el('second', 40, -152, 40, 34)),
    ),
    px('wing', 'wingN', 3, down, lf('base', -14, -136, -66, -56, 40, -4), ln('M-26 -118Q-46 -96 -54 -70')),
    px(
      'beak',
      'jaw',
      4,
      {
        surface: 'glossy',
        role: 'hook',
        marking: { kind: 'bands', fill: 'extra', n: 2, size: 0.2, angle: 8, area: [0.25, 0, 1, 1] },
      },
      pa('accent', 'M70 -170C106 -172 126 -140 122 -106C108 -98 88 -98 70 -104Z'),
      ln('M74 -128Q98 -122 120 -118'),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [30, -150],
      [54, -153],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [20, -140],
  mouth: [118, -110],
  center: [-6, -112],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'an oversized beak banded like a lighthouse',
  k: 0.98,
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
      ca('accent', -26, -54, -30, -12, 8, 7),
      ca('accent', 14, -54, 18, -12, 8, 7),
      foot(-40, -6, 42),
      foot(6, -6, 42),
    ),
    pc('tail', 'tail1', 1, po('base', -60, -70, -102, -30, -54, -40)),
    px('body', 'body', 3, down, el('base', -6, -118, 60, 84, -8), mk(el('second', 28, -100, 36, 70, -8))),
    px('wing', 'wingN', 4, down, lf('base', -16, -150, -86, -40, 40, -6), ln('M-30 -128Q-56 -92 -70 -60')),
    px('head', 'head', 5, down, ci('base', 10, -192, 46), mk(el('second', 34, -186, 30, 32))),
    px(
      'beak',
      'jaw',
      6,
      {
        surface: 'glossy',
        role: 'hook',
        marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.15, angle: 4, area: [0.25, 0, 0.95, 1] },
      },
      pa('accent', 'M46 -222C86 -228 114 -204 114 -168C98 -158 72 -156 50 -160Z'),
      ln('M54 -184Q80 -180 106 -176'),
    ),
    px(
      'lamp',
      'crest',
      7,
      { surface: 'gel', role: 'feature' },
      po('accent', 118, -216, 124, -194, 146, -186, 124, -178, 118, -156, 112, -178, 90, -186, 112, -194),
      ci('second', 118, -186, 9),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [22, -200],
      [42, -203],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [10, -190],
  mouth: [118, -166],
  center: [-6, -112],
  motion: motion('bob', 'swoop', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a lighthouse-banded beak whose tip glows like a lamp',
  k: 0.95,
  dx: -12,
});

export default {
  provenance: provenance('content/families/puffwick/brief.ts', 'pilot-a-v2', 2),
  arts: [puffwick, beaconbill],
} satisfies FormArtModule;
