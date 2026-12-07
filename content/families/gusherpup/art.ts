import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'gusherpup';
/** Hot basalt-red hide with ember seams, a pale sea-aqua belly, ember-orange vent cones, white steam. */
const palette = { base: '#7E3A30', second: '#A9DCE0', accent: '#F28A2E', extra: '#F7FAFB' };
const hide = { surface: 'glossy', belly: { fill: 'second', depth: 0.32 } } as const;

/**
 * A glowing ember mark in the hide: a two-tongued flame `h` tall and `w` wide rising from (x, y),
 * leaning back. Clipped to the body.
 */
const seam = (x: number, y: number, h: number, w: number) => {
  const R = Math.round;
  const P = (u: number, v: number) => `${R(x + u * w - v * h * 0.18)} ${R(y - v * h)}`;
  return mk(
    pa(
      'accent',
      `M${P(-0.5, 0)}Q${P(-0.6, 0.5)} ${P(-0.15, 0.62)}Q${P(-0.35, 0.85)} ${P(-0.1, 1)}Q${P(0.05, 0.75)} ${P(0.18, 0.6)}Q${P(0.3, 0.8)} ${P(0.38, 0.78)}Q${P(0.65, 0.4)} ${P(0.5, 0)}Z`,
    ),
  );
};

type P = [number, number, number][];

/** A blowhole vent: an ember cone on the back with a mouth seam. */
const vent = (x: number, y: number, r0: number) => {
  const r = r0 * 1.4;
  return [
    po('accent', x - r, y + 6, x - r * 0.45, y - r * 0.9, x + r * 0.45, y - r * 0.9, x + r, y + 6),
    lw(`M${x - r * 0.4} ${y - r * 0.8}Q${x} ${y - r * 0.5} ${x + r * 0.4} ${y - r * 0.8}`, 0.7),
  ];
};

/** A steam plume: a billowing cloud on a narrow stem rising from a vent mouth, leaning back. */
const steam = (x: number, y: number, h: number, w: number, m = 7) => {
  const R = (v: number) => Math.round(v);
  const cx = x - h * 0.18;
  const cy = y - h + w;
  const P = (t: number, r: number) => {
    const a = (t * Math.PI) / 180;
    return `${R(cx + r * Math.cos(a))} ${R(cy + r * Math.sin(a))}`;
  };
  let d = `M${R(x - 3)} ${y}Q${R(x - w * 0.5)} ${R(y - h * 0.3)} ${P(150, w)}`;
  for (let t = 150; t < 390; t += 48) d += `Q${P(t + 24, w * 1.32)} ${P(t + 48, w)}`;
  d += `Q${R(x + w * 0.45)} ${R(y - h * 0.3)} ${R(x + 3)} ${y}Z`;
  return [
    pa('extra', d),
    sub(ci('extra', R(cx - w * 0.15), R(cy + w * 0.15), Math.max(m, R(w * 0.5))), 0.45),
    lw(`M${R(cx + w * 0.1)} ${R(cy + w * 0.7)}Q${R(x)} ${R(y - h * 0.3)} ${x} ${R(y - 4)}`, 0.6),
    // A flame licking up from the vent mouth into the plume.
    sub(lf('accent', x, y + 4, R(x - h * 0.08), R(y - h * 0.55), Math.max(17, w * 0.95), 4), 0.45),
  ];
};

/** A flipper: a leaf with two digit seams and small claws at the tip. */
const flipper = (x: number, y: number, tx: number, ty: number, w: number, nails = true) => [
  lf('base', x, y, tx, ty, w, 6),
  lw(
    `M${x + (tx - x) * 0.3} ${y + (ty - y) * 0.3}Q${x + (tx - x) * 0.6 + 4} ${y + (ty - y) * 0.6} ${tx - 6} ${ty - 3}`,
    0.6,
  ),
  ...(nails
    ? claws(
        'second',
        [
          [tx - 4, ty - 4],
          [tx - 12, ty - 2],
        ],
        9,
        10,
        0.2,
      )
    : []),
];

/** Fanned hind flippers with a seam on each. */
const hind = (x: number, y: number, s: number) => [
  lf('base', x, y - 4, x - 36 * s, y - 30 * s, 22 * s, 4),
  lf('base', x, y, x - 36 * s, y + 8 * s, 20 * s, -4),
  lw(`M${x - 8} ${y - 8}L${x - 28 * s} ${y - 24 * s}`, 0.6),
  lw(`M${x - 8} ${y + 1}L${x - 28 * s} ${y + 5 * s}`, 0.6),
];

const folds = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y}Q${x} ${y + r * 0.6} ${x + r} ${y - 2}`, 0.7));

const mo = motion('breathe', 'slam', 0.35, 0.03);

const pupBody: P = [
  [-104, -14, 10],
  [-74, -24, 24],
  [-34, -36, 36],
  [6, -40, 36],
  [40, -40, 30],
];
const gusherpup = form({
  id: 'gusherpup',
  family,
  plan: 'pinniped',
  cls: 's',
  palette,
  batch: 'P05',
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(14, -30, 40, -4, 16, false)),
    pc('tail', 'tail1', 2, ...hind(-98, -16, 0.8)),
    px(
      'body',
      'body',
      3,
      hide,
      pa('base', tube(pupBody)),
      seam(-60, -30, 36, 20),
      seam(-22, -34, 44, 22),
      seam(16, -36, 40, 20),
    ),
    px(
      'vents',
      'crest',
      4,
      { surface: 'matte', role: 'hook' },
      ...vent(-40, -70, 9),
      ...vent(-6, -74, 10),
      ...steam(-40, -79, 28, 14),
      ...steam(-6, -84, 32, 15),
    ),
    pc('flipper', 'legFN', 5, ...flipper(24, -30, 70, -4, 20)),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      ci('base', 70, -54, 36),
      ...muzzle('second', 100, -40, 20, 14, { nose: 'base', rot: 6 }),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [70, -66],
      [92, -66],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [70, -54],
  mouth: [114, -36],
  center: [-20, -34],
  motion: mo,
  anatomy: ['fins', 'jaws', 'tail'],
  k: 0.93,
  hook: 'two ember-rimmed blowhole vents on the back, each puffing a little steam',
});

const spoutBody: P = [
  [-34, -26, 40],
  [-24, -76, 46],
  [-6, -130, 38],
  [12, -176, 30],
];
const gushspout = form({
  id: 'gushspout',
  family,
  plan: 'pinniped',
  cls: 'm',
  palette,
  batch: 'P05',
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(2, -120, 30, -4, 20, false)),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -54, -18, -112, -40, 22, 4),
      lf('base', -50, -12, -108, -12, 18, -4),
      lw('M-66 -22L-100 -36', 0.6),
      lw('M-66 -12L-100 -12', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      hide,
      pa('base', tube(spoutBody)),
      ...folds([[26, -150, 12]]),
      seam(-12, -96, 46, 24),
      seam(4, -146, 40, 22),
    ),
    px(
      'vents',
      'crest',
      4,
      { surface: 'matte', role: 'hook' },
      ...vent(-66, -70, 9),
      ...vent(-50, -122, 10),
      ...vent(-24, -168, 11),
      ...steam(-66, -79, 26, 12),
      ...steam(-50, -131, 30, 13),
      ...steam(-24, -178, 36, 15),
    ),
    pc('flipper', 'legFN', 5, ...flipper(14, -118, 52, -4, 24)),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      ci('base', 30, -204, 30),
      ...muzzle('second', 56, -218, 20, 13, { nose: 'base', rot: -34 }),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [30, -216],
      [48, -222],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [30, -204],
  mouth: [70, -222],
  center: [-20, -80],
  motion: mo,
  anatomy: ['fins', 'jaws', 'tail'],
  k: 0.92,
  hook: 'sits up tall on straight fore flippers; three vents climb its back, each with a taller plume',
});

const bullBody: P = [
  [-190, -16, 12],
  [-150, -36, 34],
  [-90, -60, 58],
  [-28, -90, 70],
  [16, -140, 60],
  [36, -180, 48],
];
const geyserbull = form({
  id: 'geyserbull',
  family,
  plan: 'pinniped',
  cls: 'l',
  palette,
  batch: 'P05',
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(0, -90, 40, -10, 26, false)),
    pc('tail', 'tail1', 2, ...hind(-184, -24, 1.1)),
    px(
      'body',
      'body',
      3,
      hide,
      pa('base', tube(bullBody)),
      seam(-124, -62, 46, 28),
      seam(-72, -92, 56, 32),
      seam(-16, -130, 56, 32),
      ...folds([
        [62, -150, 16],
        [58, -128, 18],
        [48, -106, 18],
      ]),
    ),
    px(
      'vents',
      'crest',
      4,
      { surface: 'matte', role: 'hook' },
      ...vent(-150, -66, 10),
      ...vent(-100, -110, 12),
      ...vent(-46, -152, 13),
      ...steam(-150, -76, 30, 14, 12),
      ...steam(-100, -122, 36, 15, 12),
      ...steam(-46, -165, 42, 16, 12),
    ),
    pc('flipper', 'legFN', 5, ...flipper(26, -100, 96, -10, 34)),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      ci('base', 56, -206, 42),
      sub(el('second', 92, -176, 26, 16, 20), 0.5),
      sub(el('second', 90, -172, 15, 8, 20), 0.4),
      ln('M70 -186Q92 -160 116 -170'),
    ),
    px(
      'nose',
      'jaw',
      7,
      { surface: 'glossy', role: 'feature' },
      pa(
        'base',
        'M66 -236C92 -262 138 -252 140 -214C142 -188 136 -170 122 -172C110 -174 114 -192 112 -206C110 -220 92 -224 76 -214Z',
      ),
      lw('M100 -250Q108 -238 102 -228', 0.7),
      lw('M124 -244Q132 -230 126 -218', 0.7),
      sub(el('base', 126, -180, 14, 11), 0.5),
      ...vent(108, -250, 11),
      ...steam(108, -261, 76, 24, 12),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [26, -222],
      [48, -228],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [56, -206],
  mouth: [100, -172],
  center: [-40, -80],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  k: 0.63,
  dx: 26,
  dy: 2,
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'four vents; the reared bull’s inflated proboscis vents a tall geyser plume',
});

export default {
  provenance: provenance('content/families/gusherpup/brief.ts', 'P05', 1),
  arts: [gusherpup, gushspout, geyserbull],
} satisfies FormArtModule;
