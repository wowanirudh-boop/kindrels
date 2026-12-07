import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'lurewisp';
/** Moss-green leaves, lime bellies, mint ghost-light dew, sundew-red hairs and rootlets. */
const palette = { base: '#5E9A3E', second: '#E2EDB6', accent: '#A6F2E2', extra: '#C4473F' };
const leafy = { surface: 'glossy' } as const;
const r = (v: number) => Math.round(v);
type XY = [number, number];

/** Red sundew hairs radiating from `c` at the given angles (degrees, -90 = up), each with a dew bead. */
function hairs(c: XY, angles: number[], len: number, bead: number) {
  const out = [];
  for (const a of angles) {
    const t = (a * Math.PI) / 180;
    const x = r(c[0] + Math.cos(t) * len);
    const y = r(c[1] + Math.sin(t) * len);
    out.push(ca('extra', c[0], c[1], x, y, 8, 7));
    out.push(sub(ci('accent', x, y, bead), 0.45));
  }
  return out;
}

/** A spoon leaf with a midrib seam. */
const spoon = (x1: number, y1: number, x2: number, y2: number, w: number, bend = 0) => [
  lf('base', x1, y1, x2, y2, w, bend),
  lw(
    `M${x1} ${y1}Q${r((x1 + x2) / 2)} ${r((y1 + y2) / 2 + bend * 0.5)} ${r(x1 + (x2 - x1) * 0.8)} ${r(y1 + (y2 - y1) * 0.8)}`,
    0.6,
  ),
];

/** Red rootlets splayed on the ground around x. */
const rootlets = (x: number, s: number) => [
  sub(lf('extra', x, -14, x + s, -7, 15, 2), 0.45),
  sub(lf('extra', x, -14, x - s, -7, 15, -2), 0.45),
];

/** A lure leaf: a curling green stalk ending in a hanging dew lantern. */
const lure = (pts: [number, number, number][], bead: number) => {
  const end = pts[pts.length - 1] as [number, number, number];
  return [
    pa('base', tube(pts)),
    sub(el('extra', end[0], end[1] + 4, 12, 9), 0.45),
    sub(ci('accent', end[0], end[1] + bead + 6, bead), 0.45),
  ];
};

const lurewisp = form({
  id: 'lurewisp',
  family,
  plan: 'plant',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    px('rosette', 'crest', 1, leafy, ...feathers('base', [4, -124], -205, 25, 6, 72, 34, { line: 0.45 })),
    px(
      'hairs',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...hairs([4, -124], [-160, -125, -90, -55, -20], 92, 11),
    ),
    px('armF', 'armF', 2, leafy, ...spoon(-14, -70, -56, -54, 22, -4)),
    px(
      'stem',
      'body',
      3,
      leafy,
      ...rootlets(0, 26),
      ca('base', 0, -16, 2, -54, 12, 14),
      lw('M-4 -16L-2 -46', 0.6),
    ),
    px('body', 'body', 4, { ...leafy, belly: { fill: 'second', depth: 0.4 } }, el('base', 2, -70, 34, 28)),
    px('arm', 'armN', 5, leafy, ...spoon(22, -72, 62, -54, 22, 4)),
    px(
      'head',
      'head',
      6,
      leafy,
      ci('base', 4, -124, 46),
      mk(el('second', 12, -114, 34, 28)),
      ln('M6 -98Q14 -92 22 -98'),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [-4, -124],
      [24, -126],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [6, -124],
  mouth: [14, -96],
  center: [0, -80],
  motion: motion('sway', 'strike', 0.5, 0.04),
  anatomy: ['roots', 'tentacles', 'hands'],
  hook: 'a crown of five red sundew hairs, each tipped with a glowing mint dew bead',
});

const luremire = form({
  id: 'luremire',
  family,
  plan: 'plant',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px('rosette', 'crest', 1, leafy, ...feathers('base', [-6, -196], -215, 35, 7, 70, 32, { line: 0.45 })),
    px(
      'hairs',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...hairs([-6, -196], [-175, -148, -121, -94, -67, -40, -13], 90, 10),
    ),
    px('armF', 'armF', 2, leafy, ...spoon(-20, -128, -70, -112, 24, -4)),
    px(
      'stem',
      'body',
      3,
      leafy,
      ...spoon(-12, -22, -70, -20, 26, -6),
      ...spoon(12, -22, 66, -22, 26, 6),
      ...rootlets(-26, 26),
      ...rootlets(20, 26),
      pa('base', 'M-34 -8Q-8 -20 -10 -60L-8 -110L10 -110L12 -60Q12 -20 30 -8Z'),
      lw('M0 -20L0 -100', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      { ...leafy, belly: { fill: 'second', depth: 0.4 } },
      el('base', 0, -130, 36, 30),
      lw('M-22 -148Q-30 -130 -22 -110', 0.6),
    ),
    px(
      'lure',
      'armN',
      5,
      { ...leafy, role: 'feature' },
      ...lure(
        [
          [22, -138, 9],
          [62, -170, 8],
          [100, -172, 7],
          [116, -150, 6],
          [116, -124, 6],
        ],
        15,
      ),
      lw('M30 -140Q60 -164 96 -166', 0.6),
    ),
    px(
      'head',
      'head',
      6,
      leafy,
      ci('base', -6, -196, 40),
      mk(el('second', 2, -186, 30, 25)),
      ln('M-2 -172Q6 -166 14 -172'),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [-12, -196],
      [12, -198],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [-4, -196],
  mouth: [6, -170],
  center: [0, -130],
  k: 0.8,
  motion: motion('sway', 'strike', 0.45, 0.035),
  anatomy: ['roots', 'tentacles', 'hands'],
  hook: 'a fan of seven dew-tipped red hairs, and one long lure leaf dangling a big glowing bead',
});

const lurewraith = form({
  id: 'lurewraith',
  family,
  plan: 'plant',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'hairs',
      'crest',
      1,
      { surface: 'gel', role: 'hook' },
      ...hairs([-4, -220], [-200, -170, -140, -110, -80, -50], 104, 11),
    ),
    px(
      'wisp',
      'tail1',
      1,
      { surface: 'gel' },
      pa(
        'second',
        'M-30 -120Q-46 -70 -28 -40Q-52 -30 -60 -12Q-30 -22 -14 -30Q-10 -14 -20 0Q4 -16 6 -36Q22 -20 44 -14Q30 -40 26 -70Q28 -100 24 -124Z',
      ),
      lw('M-6 -100Q-14 -70 -4 -44', 0.6),
      ...rootlets(-30, 28),
      ...rootlets(30, 28),
    ),
    px(
      'lureF',
      'armF',
      2,
      leafy,
      ...lure(
        [
          [-36, -176, 9],
          [-78, -168, 8],
          [-96, -136, 7],
          [-96, -100, 6],
        ],
        14,
      ),
    ),
    px(
      'robe',
      'body',
      3,
      leafy,
      ...feathers('base', [0, -190], 105, 70, 4, 88, 40, { line: 0.45 }),
      sub(el('second', 6, -150, 26, 34), 0.45),
      lw('M6 -180L8 -122', 0.6),
    ),
    px(
      'hood',
      'head',
      4,
      leafy,
      pa(
        'base',
        'M-60 -196C-66 -250 -20 -284 30 -268C64 -258 80 -228 74 -200C60 -214 40 -220 24 -216C2 -212 -18 -196 -26 -174C-44 -176 -56 -184 -60 -196Z',
      ),
      sub(ci('second', 22, -196, 34), 0.5),
      lw('M-40 -228Q-10 -262 40 -258', 0.7),
      lw('M-50 -210Q-36 -240 -6 -246', 0.6),
      ln('M18 -174Q26 -168 34 -174'),
    ),
    px(
      'lure',
      'armN',
      5,
      { ...leafy, role: 'feature' },
      ...lure(
        [
          [28, -170, 10],
          [72, -160, 9],
          [96, -126, 8],
          [96, -88, 7],
        ],
        16,
      ),
      lw('M34 -168Q70 -156 88 -126', 0.6),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [12, -200],
      [36, -202],
    ],
    size: 27,
    iris: 'accent',
    lid: 0.2,
  },
  head: [20, -200],
  mouth: [26, -172],
  center: [0, -140],
  k: 0.72,
  motion: motion('hover', 'strike', 0.35, 0.03),
  anatomy: ['roots', 'tentacles', 'hands'],
  hook: 'six dew-tipped red hairs fanning from a leaf hood, two lantern lure leaves and a ghostly wisp stem',
});

export default {
  provenance: provenance('content/families/lurewisp/brief.ts', 'P08', 1),
  arts: [lurewisp, luremire, lurewraith],
} satisfies FormArtModule;
