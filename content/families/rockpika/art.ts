import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lw, mk, motion, muzzle, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'rockpika';
/** Granite grey fur and slabs, a cream face and paws, rust lichen, a pink nose and inner ears. */
const palette = { base: '#8E8C92', second: '#EADCC4', accent: '#C9733F', extra: '#E3A19C' };
type XY = [number, number];

/** A fractured granite slab: an angular plate with a crack seam, as a sub-part. */
const slab = (pts: number[], crack: string) => [sub(po('base', ...pts), 0.55), lw(crack, 0.7)];

/** A small paw with two toe seams. */
const paw = (x: number, y: number, rx: number, ry: number, fill: 'base' | 'second') => [
  sub(el(fill, x, y, rx, ry), 0.5),
  lw(`M${x + rx * 0.25} ${y - ry * 0.7}L${x + rx * 0.35} ${y + ry * 0.8}`, 0.6),
  lw(`M${x + rx * 0.62} ${y - ry * 0.5}L${x + rx * 0.7} ${y + ry * 0.7}`, 0.6),
];

/** A round pika ear with a pink inner ear. */
const ear = (c: XY, r: number) => [ci('base', c[0], c[1], r), mk(ci('extra', c[0] + 2, c[1] + 2, r * 0.58))];

const rockpika = form({
  id: 'rockpika',
  family,
  plan: 'round',
  batch: 'P12',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('feet', 'legBN', 1, ...paw(-62, -14, 30, 14, 'base'), ...paw(10, -14, 28, 13, 'base')),
    px(
      'body',
      'body',
      2,
      { surface: 'fur' },
      ci('base', -2, -96, 84),
      sub(el('second', 54, -80, 48, 52, -10), 0.5),
    ),
    px(
      'slabs',
      'body',
      3,
      { surface: 'stone', role: 'hook' },
      ...slab([-90, -162, -52, -200, -8, -206, -22, -160, -56, -150], 'M-60 -186L-40 -176L-28 -190'),
      ...slab([-104, -108, -90, -162, -56, -150, -54, -112, -82, -120], 'M-96 -136L-80 -132L-72 -146'),
      ...slab([-8, -208, 22, -200, 16, -150, -22, -160], 'M0 -190L8 -174'),
      ...slab([-94, -52, -104, -108, -82, -120, -64, -84, -76, -46], 'M-98 -88L-84 -82'),
      ...slab([-82, -120, -54, -112, -40, -98, -30, -62, -64, -84], 'M-62 -104L-50 -92L-54 -80'),
      ...slab([-56, -150, -22, -160, 16, -150, 0, -108, -40, -98, -54, -112], 'M-30 -140L-14 -128L-18 -114'),
      sub(
        pa(
          'accent',
          'M-84 -178Q-80 -190 -70 -186Q-60 -192 -58 -182Q-56 -172 -66 -172Q-74 -166 -80 -172Q-88 -172 -84 -178Z',
        ),
        0.4,
      ),
      sub(pa('accent', 'M-96 -82Q-94 -92 -86 -88Q-78 -92 -78 -82Q-76 -72 -86 -74Q-96 -72 -96 -82Z'), 0.4),
      sub(
        pa('accent', 'M-28 -134Q-24 -144 -16 -140Q-8 -142 -8 -132Q-10 -124 -18 -126Q-28 -124 -28 -134Z'),
        0.4,
      ),
    ),
    pc('earF', 'earF', 4, ...ear([24, -186], 20)),
    pc('ear', 'earN', 5, ...ear([80, -166], 24)),
    px(
      'face',
      'head',
      6,
      { surface: 'fur' },
      ...muzzle('second', 94, -76, 26, 18, { nose: 'extra', rot: -6 }),
      lw('M30 -112Q40 -122 52 -122', 0.6),
      ...paw(40, -30, 18, 13, 'second'),
      ...paw(82, -26, 18, 13, 'second'),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [62, -106],
      [88, -108],
    ],
    size: 27,
    iris: 'base',
  },
  head: [56, -96],
  mouth: [96, -66],
  center: [-4, -100],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'jaws'],
  hook: 'a curled pika whose back is a shell of fractured granite slabs; round ears and paws peek out',
  k: 1,
  dx: -10,
});

export default {
  provenance: provenance('content/families/rockpika/brief.ts', 'P12', 1),
  arts: growingStages([rockpika], ['screepika', 4, 0.9238, 1, 0, 's'], ['rockit', 18, 0.9766, 11, 0, 'xs']),
} satisfies FormArtModule;
