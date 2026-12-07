import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, mk, motion, pc, po, provenance, px } from '../../art/plans/kit';

const family = 'nutgrub';
const grub = { surface: 'glossy' } as const;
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
    px(
      'tail',
      'tail1',
      1,
      { ...grub, marking: { kind: 'bands', fill: 'second', n: 2, size: 0.2 } },
      ci('base', -78, -36, 32),
    ),
    px(
      'body',
      'body',
      2,
      { ...grub, marking: { kind: 'bands', fill: 'second', n: 2, size: 0.16, area: [0.3, 0, 1, 1] } },
      ci('base', -34, -54, 46),
    ),
    pc('feet', 'legFN', 3, el('second', -40, -8, 20, 9), el('second', 2, -8, 20, 9)),
    px('head', 'head', 4, grub, ci('base', 26, -92, 58), ln('M58 -66Q68 -60 78 -67')),
    px(
      'seed',
      'armN',
      5,
      { surface: 'glossy', role: 'hook' },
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
  surface: 'chitin',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...legs('base', 5, 30, 50, -6, 0, -44, -60)),
    px(
      'seed',
      'crest',
      2,
      { surface: 'glossy', role: 'hook' },
      lf('accent', -18, -150, -46, -176, 22, -4),
      lf('accent', -14, -150, 12, -180, 22, 4),
      el('extra', -16, -126, 36, 28),
      ln('M-16 -152Q-24 -126 -16 -100'),
    ),
    px(
      'shell',
      'body',
      3,
      { surface: 'chitin', belly: { fill: 'second', depth: 0.3 } },
      el('base', -12, -84, 80, 38),
      ln('M62 -98Q-10 -110 -88 -86'),
    ),
    pc(
      'head',
      'head',
      4,
      ca('base', 86, -100, 104, -132, 6, 5),
      ci('base', 78, -80, 30),
      lf('second', 100, -66, 116, -56, 12, 4),
    ),
    pc('legs', 'legFN', 5, ...legs('second', 6, 40, 64, 4, 12, -30, -46)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [78, -88],
      [96, -89],
    ],
    size: 22,
  },
  head: [78, -80],
  mouth: [108, -62],
  center: [-10, -84],
  motion: motion('bob', 'pounce', 0.5, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a sprouting seed carried high on a long green beetle',
});

const grovescarab = form({
  id: 'grovescarab',
  family,
  plan: 'insect',
  surface: 'chitin',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...legs('base', 7, 40, 62, -4, 4, -50, -70)),
    px('wingF', 'wingF', 1, { role: 'hook' }, lf('accent', -6, -112, -84, -206, 58, 10)),
    px(
      'shell',
      'body',
      2,
      { surface: 'chitin', belly: { fill: 'second', depth: 0.3 } },
      el('base', -10, -88, 92, 42),
    ),
    px(
      'wing',
      'wingN',
      3,
      { role: 'hook' },
      lf('accent', 44, -112, -128, -168, 66, -12),
      ln('M34 -114Q-40 -140 -116 -166'),
      ln('M-10 -128L-30 -160'),
      ln('M-50 -142L-82 -176'),
    ),
    pc(
      'head',
      'head',
      4,
      ca('extra', 100, -100, 128, -150, 13, 8),
      ci('base', 92, -82, 34),
      lf('second', 116, -66, 132, -54, 13, 4),
    ),
    px(
      'flower',
      'earN',
      5,
      { role: 'feature' },
      po(
        'second',
        132,
        -194,
        140,
        -178,
        158,
        -179,
        148,
        -164,
        158,
        -149,
        140,
        -150,
        132,
        -134,
        124,
        -150,
        106,
        -149,
        116,
        -164,
        106,
        -179,
        124,
        -178,
      ),
      mk(ci('extra', 132, -164, 9)),
    ),
    pc('legs', 'legFN', 6, ...legs('second', 7, 54, 80, 10, 20, -36, -56)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [92, -90],
      [112, -92],
    ],
    size: 22,
  },
  head: [92, -82],
  mouth: [126, -60],
  center: [-10, -90],
  k: 0.82,
  dx: -4,
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'horns', 'wings'],
  hook: 'the seed has opened into leaf wing cases, and a woody horn ends in a flower',
});

export default {
  provenance: provenance('content/families/nutgrub/brief.ts'),
  arts: [nutgrub, seedroller, grovescarab],
} satisfies FormArtModule;
