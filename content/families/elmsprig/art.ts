import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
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
  tuft,
} from '../../art/plans/kit';

const family = 'elmsprig';
/** Moss-green fur, bark-brown rump shield, paws and trunk, fresh leaf green, cream muzzle and claws. */
const palette = { base: '#6E9A3E', second: '#5C3F2A', accent: '#B5D85A', extra: '#EADCB4' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** A digging leg: haunch, shin, a bark-brown paw with cream claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, haunch = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.74,
    fill: 'base',
    foot: 'paw',
    footFill: 'second',
    claws: 'extra',
    toes: 3,
    footLen: t * 2.3,
    haunch,
  });

/** An elm leaf with a midrib. */
const leaf = (x1: number, y1: number, x2: number, y2: number, w: number, bend = 0) => [
  sub(lf('accent', x1, y1, x2, y2, w, bend), 0.45),
  lw(
    `M${x1} ${y1}Q${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2} ${x1 + (x2 - x1) * 0.8} ${y1 + (y2 - y1) * 0.8}`,
    0.6,
  ),
];

/** The turf saddle: a scalloped sod mound over the back with grass tufts. */
const turf = (x0: number, x1: number, y: number, top: number, n: number) => {
  const step = (x1 - x0) / n;
  let d = `M${x0} ${y}Q${x0 + 6} ${top} ${(x0 + x1) / 2} ${top}Q${x1 - 6} ${top} ${x1} ${y}`;
  for (let i = n - 1; i >= 0; i--) d += `Q${x0 + (i + 0.5) * step} ${y + 14} ${x0 + i * step} ${y}`;
  return sub(pa('accent', `${d}Z`), 0.5);
};

/** A fern frond sweeping back from the brow: a leaf with a rib and two leaflet notches. */
const frond = (x1: number, y1: number, x2: number, y2: number, w: number) => [
  sub(lf('accent', x1, y1, x2, y2, w, -4), 0.45),
  lw(
    `M${x1} ${y1}Q${(x1 + x2) / 2 - 3} ${(y1 + y2) / 2} ${x1 + (x2 - x1) * 0.85} ${y1 + (y2 - y1) * 0.85}`,
    0.6,
  ),
];

/** A leaf clump of the crown: a lobed mass with a leaf seam. */
const clump = (cx: number, cy: number, r: number, fill: 'base' | 'accent' = 'base') => [
  sub(ci(fill, cx, cy, r), 0.45),
  lw(`M${cx - r * 0.5} ${cy + r * 0.2}Q${cx} ${cy - r * 0.35} ${cx + r * 0.5} ${cy + r * 0.15}`, 0.6),
];

/** The wombat head: round, a broad cream muzzle with a big bark nose, small round ears, cheek fluff. */
const head = (x: number, y: number, r: number) => [
  el('base', x, y, r * 1.12, r * 0.92, -4),
  sub(tuft('base', [x - r * 0.55, y + r * 0.55], [x - r * 0.9, y + r * 0.95], 3, r * 0.7), 0.45),
  ...muzzle('extra', x + r * 0.68, y + r * 0.36, r * 0.56, r * 0.44, { nose: 'second', rot: -6 }),
];

const elmsprig = form({
  id: 'elmsprig',
  family,
  batch: 'p16',
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([36, -50], [40, -30], [38, -14], 14),
      ...leg([-56, -50], [-62, -30], [-58, -14], 14),
    ),
    px(
      'sapling',
      'body',
      2,
      { surface: 'matte', role: 'hook' },
      ca('second', -16, -116, -12, -178, 7, 5.5),
      ...leaf(-13, -160, 26, -186, 22, 4),
      ...leaf(-15, -150, -54, -170, 22, -4),
      ...leaf(-12, -176, -8, -214, 18, 3),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -12, -72, 88, 56),
      mk(el('second', -100, -70, 26, 46)),
      lw('M-86 -98Q-78 -72 -86 -46', 0.6),
      turf(-66, 44, -112, -142, 5),
      sub(tuft('accent', [-18, -134], [-22, -152], 4, 30), 0.4),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([54, -58], [58, -34], [56, -14], 16),
      ...leg([-44, -60], [-52, -34], [-46, -14], 17),
    ),
    pc('ear', 'earN', 5, ...earLeaf('base', 'second', [60, -112], [52, -140], 24, -3)),
    px('head', 'head', 6, fur, ...head(80, -80, 42), lw('M58 -112Q66 -118 76 -116', 0.6)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [76, -94],
      [100, -96],
    ],
    size: 20,
  },
  head: [80, -80],
  mouth: [116, -60],
  center: [-12, -72],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a sapling sprouting from the turf saddle on its back',
  k: 0.98,
  dx: -4,
});

const elmbarrow = form({
  id: 'elmbarrow',
  family,
  batch: 'p16',
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([40, -62], [46, -36], [44, -14], 17),
      ...leg([-62, -62], [-70, -36], [-64, -14], 18),
    ),
    px(
      'tree',
      'body',
      2,
      { surface: 'matte', role: 'hook' },
      pa('second', 'M-34 -118L-30 -170L-52 -196L-44 -200L-24 -180L-14 -206L-6 -202L-16 -166L-14 -118Z'),
      lw('M-26 -150L-24 -130', 0.6),
      ...clump(-58, -204, 22),
      ...clump(-8, -214, 22),
      ...clump(-34, -222, 24),
      ...leaf(-20, -232, 6, -250, 16, 3),
      ...leaf(-62, -222, -86, -234, 16, -3),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.15 } },
      el('base', -14, -86, 100, 60, -4),
      mk(el('second', -112, -84, 30, 52)),
      lw('M-96 -116Q-86 -84 -96 -52', 0.6),
      turf(-80, 50, -130, -162, 6),
      sub(tuft('accent', [8, -150], [12, -168], 3, 24), 0.4),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([60, -70], [66, -40], [64, -14], 19),
      ...leg([-50, -72], [-60, -40], [-52, -14], 20),
    ),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [72, -136], [62, -162], 24, -3)),
    px('head', 'head', 7, fur, ...head(94, -106, 40)),
    px(
      'fern',
      'head',
      5,
      { role: 'feature' },
      ...frond(80, -128, 24, -156, 22),
      ...frond(88, -136, 40, -184, 20),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [92, -118],
      [114, -120],
    ],
    size: 20,
  },
  head: [94, -106],
  mouth: [128, -88],
  center: [-14, -86],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a young forked elm growing from its turf saddle',
  k: 0.9,
  dx: -4,
});

const elmbastion = form({
  id: 'elmbastion',
  family,
  batch: 'p16',
  plan: 'quadruped',
  cls: 'xl',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([44, -60], [50, -34], [48, -14], 21),
      ...leg([-72, -60], [-80, -34], [-74, -14], 22),
    ),
    px(
      'elm',
      'body',
      2,
      { surface: 'matte', role: 'hook' },
      pa(
        'second',
        'M-46 -116L-40 -168L-86 -204L-76 -210L-34 -184L-28 -222L-18 -222L-20 -180L20 -208L28 -200L-14 -164L-8 -116Z',
      ),
      lw('M-30 -150L-28 -128', 0.6),
      lw('M-20 -160L-16 -138', 0.6),
      ...clump(-96, -206, 26),
      ...clump(30, -210, 26),
      ...clump(-64, -228, 30),
      ...clump(-4, -232, 30),
      ...clump(-34, -244, 28),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.14 } },
      el('base', -16, -88, 108, 60, -2),
      turf(-92, 62, -122, -156, 7),
      sub(tuft('accent', [24, -142], [30, -160], 3, 24), 0.4),
    ),
    px(
      'bastion',
      'body',
      5,
      { surface: 'stone', role: 'feature' },
      pa('second', 'M-100 -142Q-134 -136 -138 -86Q-136 -38 -102 -30Q-112 -86 -100 -142Z'),
      lw('M-112 -130Q-124 -96 -118 -48', 0.7),
      lw('M-126 -112Q-130 -88 -126 -62', 0.7),
      lw('M-108 -100L-114 -90', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([66, -66], [72, -38], [70, -14], 23),
      ...leg([-54, -66], [-64, -38], [-56, -14], 24),
    ),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [84, -122], [76, -146], 22, -3)),
    px('head', 'head', 8, fur, ...head(104, -88, 36), lw('M84 -116Q92 -122 102 -120', 0.6)),
    px(
      'fern',
      'head',
      6,
      { role: 'feature' },
      ...frond(94, -106, 40, -130, 20),
      ...frond(100, -114, 56, -160, 18),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [102, -100],
      [122, -102],
    ],
    size: 22,
  },
  head: [104, -88],
  mouth: [134, -72],
  center: [-16, -78],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a whole vase-crowned elm over the mossy back, its rump a bark bastion',
  k: 0.83,
  dx: -2,
});

export default {
  provenance: provenance('content/families/elmsprig/brief.ts', 'p16', 1),
  arts: [elmsprig, elmbarrow, elmbastion],
} satisfies FormArtModule;
