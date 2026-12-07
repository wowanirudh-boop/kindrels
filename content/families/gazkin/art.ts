import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  earLeaf,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'gazkin';
/** Cream-gold coat, chestnut flank stripe and horns, grass-green fan, white belly and face. */
const palette = { base: '#F6D98A', second: '#9C4A2C', accent: '#69B33E', extra: '#FBF7EE' };
type XY = [number, number];
const fur = { surface: 'fur' } as const;

/** A slender leg on a chestnut hoof. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, s: number, haunch = true) =>
  limb({ hip, knee, ankle, thigh: t, shin: s, fill: 'base', foot: 'hoof', footFill: 'second', haunch });

/** The grass fan: spiky blade tufts standing along the back, each with a seed-head seam. */
const grass = (tufts: [XY, XY, number, number][]) =>
  tufts.map(([b, t, n, w]) => tuft('accent', b, t, n, w, false));

/** Body with a white belly and a chestnut flank stripe. */
const body = (cx: number, cy: number, rx: number, ry: number, rot: number, dp = 0.3) =>
  px(
    'body',
    'body',
    3,
    { ...fur, belly: { fill: 'extra', depth: dp } },
    el('base', cx, cy, rx, ry, rot),
    mk(lf('second', cx - rx * 0.85, cy + ry * 0.28, cx + rx * 0.85, cy + ry * 0.2 - rx * 0.06, ry * 0.36, 3)),
  );

/** Head on a neck: a white muzzle with a chestnut eye-stripe and a dark nose. */
function head(
  neck: [number, number, number, number],
  c: XY,
  r: number,
  rot: number,
  mz: [number, number, number],
) {
  const [x, y] = c;
  return [
    ca('base', neck[0], neck[1], x - r * 0.4, y + r * 0.2, neck[2], neck[3]),
    el('base', x, y, r, r * 0.82, rot),
    ...muzzle('extra', mz[0], mz[1], mz[2], mz[2] * 0.66, { nose: 'second', rot: rot * 0.8 }),
  ];
}

const gazkin = form({
  id: 'gazkin',
  family,
  batch: 'P05',
  plan: 'ungulate',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([18, -104], [22, -62], [20, -18], 8, 7),
      ...leg([-50, -104], [-58, -62], [-50, -18], 10, 7),
    ),
    px('fan', 'crest', 2, { role: 'hook' }, ...grass([[[-32, -128], [-38, -176], 4, 42]])),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -60, -120, -78, -98, 14, -3),
      sub(lf('second', -70, -108, -80, -94, 11, -2), 0.45),
    ),
    body(-12, -112, 54, 30, -4, 0.14),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([34, -100], [38, -60], [36, -18], 9, 7.5),
      ...leg([-34, -100], [-42, -60], [-34, -18], 11, 7.5),
    ),
    px('earF', 'earF', 5, fur, ...earLeaf('base', 'extra', [44, -192], [2, -222], 22, -4)),
    px('head', 'head', 6, fur, ...head([24, -122, 15, 13], [58, -176], 30, 8, [84, -164, 18])),
    px('ear', 'earN', 7, fur, ...earLeaf('base', 'extra', [52, -196], [26, -240], 24, -6)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [56, -182],
      [74, -184],
    ],
    size: 24,
    iris: 'second',
  },
  head: [58, -176],
  mouth: [96, -158],
  center: [-12, -112],
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a small fan of grass blades standing up along the back of a leggy fawn',
});

const gazfescue = form({
  id: 'gazfescue',
  family,
  batch: 'P05',
  plan: 'ungulate',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -126], [34, -74], [30, -18], 9, 7.5),
      ...leg([-62, -126], [-74, -76], [-62, -18], 11, 8),
    ),
    px(
      'fan',
      'crest',
      2,
      { role: 'hook' },
      ...grass([
        [[-62, -150], [-80, -196], 4, 44],
        [[-20, -158], [-24, -212], 5, 50],
      ]),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -74, -144, -94, -118, 14, -3),
      sub(lf('second', -86, -130, -96, -114, 11, -2), 0.45),
    ),
    body(-16, -136, 64, 32, -6),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([46, -124], [70, -100], [64, -64], 9, 8, false),
      ...leg([-46, -124], [-56, -74], [-46, -18], 12, 8.5),
    ),
    px(
      'horns',
      'earF',
      5,
      { surface: 'glossy', role: 'feature' },
      ca('second', 70, -226, 62, -256, 7, 6),
      lw('M62 -236L72 -238', 0.7),
      lw('M60 -246L68 -248', 0.7),
    ),
    px('head', 'head', 6, fur, ...head([36, -150, 18, 12], [80, -210], 26, 16, [102, -196, 15])),
    px('ear', 'earN', 7, fur, ...earLeaf('base', 'extra', [72, -224], [40, -246], 20, -5)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [78, -216],
      [94, -218],
    ],
    size: 20,
    iris: 'second',
  },
  head: [80, -210],
  mouth: [112, -190],
  center: [-16, -136],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a raised fan of grass blades along the back; one foreleg lifted, alert',
  k: 0.91,
  dx: -2,
});

/** A lyre horn: an S-curved ringed tube rising from the poll. */
const lyre = (x: number, y: number, s: number) => [
  pa(
    'second',
    tube([
      [x, y, 7],
      [x - 10 * s, y - 24, 6.5],
      [x - 6 * s, y - 44, 6],
      [x + 9 * s, y - 58, 5.5],
    ]),
  ),
  lw(`M${x - 13 * s} ${y - 18}L${x - 1 * s} ${y - 20}`, 0.7),
  lw(`M${x - 16 * s} ${y - 34}L${x - 4 * s} ${y - 34}`, 0.7),
];

const gazveldra = form({
  id: 'gazveldra',
  family,
  batch: 'P05',
  plan: 'ungulate',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -122], [66, -100], [68, -58], 10, 8.5, false),
      ...leg([-70, -122], [-80, -74], [-70, -18], 12, 9),
    ),
    px('hornF', 'earF', 1, { surface: 'glossy' }, ...lyre(86, -214, 0.8)),
    px(
      'mane',
      'crest',
      2,
      { role: 'hook' },
      ...grass([
        [[-74, -148], [-98, -190], 4, 46],
        [[-30, -156], [-40, -208], 5, 52],
        [[16, -162], [16, -214], 5, 48],
        [[46, -190], [34, -236], 4, 38],
      ]),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -82, -140, -104, -112, 15, -3),
      sub(lf('second', -96, -126, -106, -108, 12, -2), 0.45),
    ),
    body(-18, -134, 76, 37, -8),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([50, -124], [58, -72], [54, -18], 11, 9),
      ...leg([-50, -122], [-62, -80], [-100, -44], 13, 9.5),
    ),
    px('head', 'head', 6, fur, ...head([44, -150, 22, 14], [92, -206], 26, 20, [114, -192, 15])),
    px('horns', 'earF', 7, { surface: 'glossy', role: 'feature' }, ...lyre(96, -222, 1)),
    px('ear', 'earN', 7, fur, ...earLeaf('base', 'extra', [84, -218], [52, -240], 22, -5)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [90, -212],
      [106, -214],
    ],
    size: 22,
    iris: 'second',
  },
  head: [92, -206],
  mouth: [124, -186],
  center: [-18, -134],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a full grass-plume mane from the poll along the whole back; lyre horns; mid-bound',
  k: 0.83,
  dx: 0,
});

export default {
  provenance: provenance('content/families/gazkin/brief.ts', 'P05', 1),
  arts: [gazkin, gazfescue, gazveldra],
} satisfies FormArtModule;
