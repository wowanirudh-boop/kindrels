import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, mk, motion, pa, pc, po, provenance, rr } from '../../art/plans/kit';

const family = 'nutgrub';
const palette = { base: '#3F9A5C', second: '#F3DDA8', accent: '#B4E04E', extra: '#A86A3A' };

/** Three thin jointed legs: hip and foot x pairs. */
const legs = (fill: 'base' | 'second', r: number, ...hipFoot: number[]) => {
  const out = [];
  for (let i = 0; i + 1 < hipFoot.length; i += 2) {
    const hx = hipFoot[i] as number;
    const fx = hipFoot[i + 1] as number;
    out.push(ca(fill, hx, -40, fx, -r, r + 1, r));
  }
  return out;
};

const nutgrub = form({
  id: 'nutgrub',
  family,
  plan: 'insect',
  cls: 'xs',
  palette,
  pieces: [
    pc('tail', 'tail1', 1, ci('base', -78, -36, 32), mk(rr('second', -64, -36, 14, 80, 4))),
    pc('body', 'body', 2, ci('base', -34, -54, 46), mk(rr('second', -14, -54, 16, 100, 4))),
    pc('feet', 'legFN', 3, el('second', -40, -8, 20, 9), el('second', 2, -8, 20, 9)),
    pc('head', 'head', 4, ci('base', 26, -92, 58), ln('M58 -66Q68 -60 78 -67')),
    pc(
      'seed',
      'armN',
      5,
      lf('accent', 86, -74, 108, -116, 24, 4),
      el('extra', 86, -40, 30, 36),
      ln('M74 -66Q86 -58 98 -66'),
    ),
    pc('arms', 'armF', 6, ca('second', 48, -54, 68, -46, 10, 9)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [24, -100],
      [54, -102],
    ],
    size: 32,
  },
  head: [26, -92],
  mouth: [72, -64],
  center: [-20, -60],
  motion: motion('bob', 'pounce', 0.6, 0.04),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'a banded grub hugging a sprouting seed',
});

const seedroller = form({
  id: 'seedroller',
  family,
  plan: 'insect',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...legs('base', 5, 30, 52, 0, 4, -34, -52)),
    pc(
      'sprout',
      'crest',
      1,
      lf('accent', -16, -176, -54, -212, 30, -4),
      lf('accent', -12, -176, 22, -218, 30, 4),
    ),
    pc('seed', 'crest', 2, ci('extra', -14, -138, 44), ln('M-14 -180Q-30 -138 -14 -96')),
    pc(
      'shell',
      'body',
      3,
      pa('base', 'M-86 -40C-86 -116 52 -122 68 -48L62 -34L-80 -34Z'),
      mk(rr('second', -8, -36, 160, 18, 6)),
      ln('M0 -108Q-4 -74 -6 -40'),
    ),
    pc('head', 'head', 4, ca('base', 84, -80, 104, -110, 5), ci('base', 78, -58, 30)),
    pc('legs', 'legFN', 5, ...legs('second', 6, 44, 70, 8, 16, -30, -46)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [78, -66],
      [96, -67],
    ],
    size: 22,
  },
  head: [78, -58],
  mouth: [104, -48],
  center: [-6, -70],
  motion: motion('bob', 'pounce', 0.5, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a sprouting seed balanced on a green beetle shell',
  k: 1.04,
  dx: 2,
});

const grovescarab = form({
  id: 'grovescarab',
  family,
  plan: 'insect',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...legs('base', 6, 40, 64, 0, 6, -44, -68)),
    pc(
      'tree',
      'crest',
      1,
      ca('extra', -22, -128, -18, -190, 11, 9),
      ci('accent', -18, -206, 32),
      ci('accent', -54, -188, 26),
      ci('accent', 16, -186, 26),
    ),
    pc('seed', 'crest', 2, el('extra', -22, -118, 54, 26)),
    pc(
      'shell',
      'body',
      3,
      pa('base', 'M-104 -44C-104 -134 62 -142 86 -56L80 -38L-98 -38Z'),
      mk(rr('second', -10, -40, 200, 20, 6)),
      ln('M-6 -116Q-10 -80 -12 -44'),
    ),
    pc('horn', 'crest', 4, po('base', 88, -76, 122, -118, 110, -70)),
    pc('head', 'head', 5, ca('base', 84, -84, 92, -124, 5), ci('base', 94, -62, 30)),
    pc('legs', 'legFN', 6, ...legs('second', 7, 56, 84, 12, 22, -36, -58)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [94, -70],
      [110, -71],
    ],
    size: 20,
  },
  head: [94, -62],
  mouth: [118, -50],
  center: [-6, -80],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'horns'],
  hook: 'the seed on its back has grown into a leafy sapling',
});

export default {
  provenance: provenance('content/families/nutgrub/brief.ts'),
  arts: [nutgrub, seedroller, grovescarab],
} satisfies FormArtModule;
