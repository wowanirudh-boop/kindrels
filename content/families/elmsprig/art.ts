import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  rr,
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

/**
 * The wombat head: a blocky rounded-square head, a cream muzzle block with a broad flat bark nose
 * pad on its front, a mouth seam, cheek fluff and two small rounded ears. `s` scales it.
 */
const head = (x: number, y: number, s: number, low = 0) => [
  el('base', x - 30 * s, y - 26 * s, 10 * s, 12 * s, -30),
  mk(el('second', x - 30 * s, y - 27 * s, 6.5 * s, 7 * s, -30)),
  el('base', x - 12 * s, y - 32 * s, 10 * s, 12 * s, -10),
  mk(el('second', x - 12 * s, y - 33 * s, 6.5 * s, 7 * s, -10)),
  rr('base', x, y, 76 * s, 62 * s, 24 * s, low),
  sub(tuft('base', [x - 26 * s, y + 18 * s], [x - 38 * s, y + 34 * s], 3, 28 * s), 0.45),
  sub(rr('extra', x + 28 * s, y + 14 * s, 30 * s, 26 * s, 10 * s, low), 0.5),
  sub(rr('second', x + 40 * s, y + 4 * s, 18 * s, 26 * s, 7 * s, low), 0.45),
  lw(`M${x + 38 * s} ${y + 22 * s}Q${x + 30 * s} ${y + 27 * s} ${x + 18 * s} ${y + 23 * s}`, 0.8),
];

/** A broad digging forepaw: a wide bark paw with three big cream claws reaching forward. */
const digPaw = (x: number, w: number) => [
  sub(el('second', x, -10, w, 11), 0.5),
  ...claws(
    'extra',
    [
      [x + w * 0.8, -12],
      [x + w * 0.5, -8],
      [x + w * 0.15, -6],
    ],
    w * 0.75,
    8,
    0.35,
  ),
];

/* Elmsprig: a round cub, a big blocky head on short legs, a tiny sapling on its turf saddle. */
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
      ...leg([16, -36], [18, -22], [18, -12], 15),
      ...leg([-52, -36], [-56, -22], [-52, -12], 15),
    ),
    px(
      'sapling',
      'body',
      2,
      { surface: 'matte', role: 'hook' },
      ca('second', -20, -96, -18, -140, 6.5, 5.5),
      ...leaf(-19, -128, 10, -150, 20, 4),
      ...leaf(-19, -120, -48, -138, 20, -4),
      ...leaf(-18, -138, -16, -170, 16, 3),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -18, -58, 64, 50),
      mk(el('second', -88, -58, 20, 34)),
      turf(-62, 22, -92, -116, 4),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([30, -40], [32, -24], [32, -12], 17),
      ...leg([-40, -40], [-42, -24], [-38, -12], 17),
    ),
    px('head', 'head', 6, fur, ...head(56, -86, 1.32)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [54, -98],
      [80, -100],
    ],
    size: 22,
  },
  head: [56, -86],
  mouth: [108, -60],
  center: [-18, -58],
  motion: motion('breathe', 'lunge', 0.5, 0.035),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a tiny sapling sprouting from the turf saddle on its back',
  k: 1.12,
  dx: -24,
});

/* Elmbarrow: a long, low digger with broad clawed forepaws, a forked young elm on its back. */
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
      ...leg([40, -40], [50, -26], [52, -14], 15),
      ...leg([-86, -40], [-90, -26], [-86, -14], 15),
    ),
    px(
      'tree',
      'body',
      2,
      { surface: 'matte', role: 'hook' },
      pa('second', 'M-44 -84L-40 -122L-62 -144L-54 -148L-34 -130L-24 -152L-16 -148L-26 -118L-24 -84Z'),
      ...clump(-66, -150, 18),
      ...clump(-18, -158, 18),
      ...clump(-42, -166, 20),
      ...leaf(-30, -178, -10, -196, 14, 3),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -26, -54, 104, 40, -2),
      mk(el('second', -128, -54, 22, 30)),
      turf(-100, 30, -84, -104, 6),
      sub(tuft('accent', [-8, -98], [-4, -114], 3, 20), 0.4),
    ),
    px(
      'fern',
      'head',
      4,
      { role: 'feature' },
      ...frond(64, -74, 20, -96, 18),
      ...frond(72, -80, 34, -116, 16),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-64, -42], [-70, -26], [-64, -14], 17),
      ca('base', 46, -50, 72, -22, 15, 12),
      ...digPaw(82, 22),
    ),
    px('head', 'head', 6, fur, ...head(96, -58, 1.06, 6)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [94, -68],
      [114, -70],
    ],
    size: 22,
  },
  head: [96, -58],
  mouth: [138, -40],
  center: [-26, -54],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a forked young elm growing from the turf saddle of a long, low digger',
  k: 0.84,
  dx: -8,
  dy: -1,
});

/* Elmbastion: a massive hulk, deep shoulders on columnar legs, head held low, carrying the whole elm. */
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
      ...leg([30, -70], [32, -40], [32, -14], 26, false),
      ...leg([-70, -70], [-72, -40], [-70, -14], 24, false),
    ),
    px(
      'elm',
      'body',
      2,
      { surface: 'matte', role: 'hook' },
      pa(
        'second',
        'M-40 -150L-36 -196L-80 -228L-70 -236L-30 -212L-24 -250L-12 -250L-14 -208L24 -234L32 -226L-8 -194L-4 -150Z',
      ),
      lw('M-26 -186L-24 -164', 0.6),
      ...clump(-92, -232, 26),
      ...clump(34, -236, 26),
      ...clump(-60, -254, 30),
      ...clump(0, -258, 30),
      ...clump(-30, -272, 28),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-108 -60Q-120 -120 -70 -146Q-10 -170 50 -164Q96 -156 102 -110Q104 -66 80 -46L-90 -40Q-104 -44 -108 -60Z',
      ),
      turf(-88, 66, -150, -182, 7),
      sub(tuft('accent', [28, -172], [34, -190], 3, 22), 0.4),
      lw('M40 -128Q58 -100 50 -70', 0.7),
    ),
    px(
      'bastion',
      'body',
      4,
      { surface: 'stone', role: 'feature' },
      pa('second', 'M-96 -148Q-136 -138 -138 -92Q-136 -46 -100 -38Q-112 -92 -96 -148Z'),
      lw('M-112 -134Q-124 -96 -118 -54', 0.7),
      lw('M-126 -116Q-130 -92 -126 -66', 0.7),
    ),
    px(
      'fern',
      'head',
      5,
      { role: 'feature' },
      ...frond(96, -104, 44, -132, 20),
      ...frond(104, -112, 62, -150, 18),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([56, -78], [58, -44], [58, -14], 30),
      ...leg([-50, -76], [-54, -44], [-50, -14], 28),
    ),
    px('head', 'head', 7, fur, ...head(116, -66, 1.3, 14)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [110, -80],
      [134, -78],
    ],
    size: 25,
  },
  head: [116, -66],
  mouth: [160, -40],
  center: [-10, -100],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a whole vase-crowned elm over the back of a hulking digger, its rump a bark bastion',
  k: 0.75,
  dx: -15,
  dy: -2,
});

export default {
  provenance: provenance('content/families/elmsprig/brief.ts', 'p16', 1),
  arts: [elmsprig, elmbarrow, elmbastion],
} satisfies FormArtModule;
