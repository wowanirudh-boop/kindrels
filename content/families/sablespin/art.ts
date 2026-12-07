import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lw, mk, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'sablespin';
/** Gunmetal iron, silver crescent and rings, crimson eyes and spinnerets, slate plate faces. */
const palette = { base: '#3C4250', second: '#C9CFD9', accent: '#A3304A', extra: '#6A7384' };
const iron = { surface: 'metal' } as const;

type XY = [number, number];

/** A rebar leg: femur and tibia through hip, knee and foot, a silver ring at the knee. */
function rebar(hip: XY, knee: XY, foot: XY, r: number, ring = true) {
  const out = [
    ca('base', hip[0], hip[1], knee[0], knee[1], r, r),
    sub(ca('base', knee[0], knee[1], foot[0], foot[1], r, r), 0.45),
  ];
  if (ring) out.push(sub(ci('accent', knee[0], knee[1], r * 1.3), 0.45));
  return out;
}

/** Hooked silver fangs with crimson tips. */
function fangs(at: XY[], len: number) {
  return [
    ...claws('second', at, len, 96, -0.7),
    ...claws(
      'accent',
      at.map(([x, y]) => [x - len * 0.1, y + len * 0.55] as XY),
      len * 0.5,
      110,
      -0.9,
    ),
  ];
}

/** Two small crimson secondary eyes (spiders have eight). */
const ocelli = (a: XY, b: XY) => [
  sub(ci('accent', a[0], a[1], 6), 0.4),
  sub(ci('accent', b[0], b[1], 6), 0.4),
];

/** Rebar ribs: short ticks across a segment from a to b, as one interior line. */
function ribs(a: XY, b: XY, r: number, n = 3) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * r * 0.8;
  const ny = (dx / len) * r * 0.8;
  let d = '';
  for (let i = 1; i <= n; i++) {
    const t = 0.2 + (0.6 * i) / (n + 1);
    const x = a[0] + dx * t;
    const y = a[1] + dy * t;
    d += `M${Math.round(x - nx + dx * 0.04)} ${Math.round(y - ny + dy * 0.04)}L${Math.round(x + nx - dx * 0.04)} ${Math.round(y + ny - dy * 0.04)}`;
  }
  return lw(d, 0.6);
}

/** A crescent: an outer arc and an inner arc between two horns. */
const crescent = (fill: 'second', d: string) => mk(pa(fill, d));

const sablespin = form({
  id: 'sablespin',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'metal',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      iron,
      ...rebar([46, -80], [86, -150], [102, -10], 6.2, false),
      ...rebar([28, -80], [20, -150], [-4, -10], 6.2, false),
      ...rebar([16, -76], [-52, -136], [-76, -10], 6.2, false),
      ...rebar([8, -72], [-96, -110], [-124, -10], 6.2, false),
    ),
    px(
      'abdomen',
      'body',
      2,
      { surface: 'chitin', role: 'hook' },
      el('base', -42, -122, 64, 56, -22),
      crescent(
        'second',
        'M-14 -164C-70 -176 -98 -116 -64 -82C-44 -64 -16 -68 -2 -84C-30 -84 -58 -98 -58 -126C-56 -148 -38 -160 -14 -164Z',
      ),
      mk(
        pa(
          'accent',
          'M-6 -84C-34 -82 -60 -98 -60 -126C-58 -146 -40 -158 -18 -163C-36 -154 -48 -142 -48 -124C-48 -104 -30 -90 -6 -84Z',
        ),
      ),
      sub(el('accent', -100, -84, 12, 9, -40), 0.45),
    ),
    px(
      'legs',
      'legBN',
      3,
      iron,
      ...rebar([54, -74], [100, -134], [126, -8], 6.4),
      ...rebar([40, -68], [64, -128], [70, -8], 6.4),
      ...rebar([24, -62], [-20, -104], [-40, -8], 6.4),
      ...rebar([12, -60], [-74, -86], [-110, -8], 6.4),
      ribs([100, -134], [126, -8], 6.4),
      ribs([64, -128], [70, -8], 6.4),
      ribs([-20, -104], [-40, -8], 6.4),
      ribs([-74, -86], [-110, -8], 6.4),
    ),
    px(
      'head',
      'head',
      5,
      iron,
      el('base', 34, -78, 42, 32, -8),
      sub(el('extra', 30, -94, 26, 12, -8), 0.45),
      lw('M8 -84Q24 -72 44 -70', 0.6),
      ca('base', 60, -70, 86, -78, 6.4, 6.4),
      sub(ca('base', 86, -78, 96, -50, 6.4, 6.4), 0.45),
      ...fangs(
        [
          [66, -54],
          [52, -52],
        ],
        30,
      ),
      ...ocelli([30, -94], [42, -98]),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [44, -82],
      [64, -78],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [36, -78],
  mouth: [64, -40],
  center: [-20, -90],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a high raised gunmetal abdomen marked with a big silver crescent',
  k: 0.9,
  dx: 0,
});

const sabletrap = form({
  id: 'sabletrap',
  family,
  plan: 'arachnid',
  cls: 'l',
  palette,
  surface: 'metal',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      iron,
      ...rebar([50, -100], [64, -190], [104, -226], 6.6, false),
      ...rebar([40, -86], [76, -156], [96, -7], 6.6, false),
      ...rebar([24, -84], [14, -150], [-6, -7], 6.6, false),
      ...rebar([12, -80], [-96, -126], [-124, -7], 6.6, false),
    ),
    px(
      'dome',
      'body',
      2,
      { surface: 'metal', role: 'hook' },
      po('base', -120, -70, -118, -122, -94, -162, -50, -182, -4, -172, 22, -140, 24, -100, 2, -68, -60, -56),
      sub(
        po('base', -100, -116, -80, -148, -46, -162, -14, -154, 2, -128, -8, -100, -50, -86, -88, -92),
        0.45,
      ),
      sub(
        pa(
          'second',
          'M-4 -164C-66 -184 -112 -126 -84 -82C-64 -56 -26 -56 -6 -76C-44 -78 -70 -100 -66 -128C-62 -148 -36 -160 -4 -164Z',
        ),
        0.45,
      ),
      sub(
        pa(
          'accent',
          'M-8 -77C-44 -80 -68 -100 -66 -128C-62 -146 -42 -158 -12 -163C-32 -150 -48 -138 -48 -120C-48 -100 -32 -88 -8 -77Z',
        ),
        0.4,
      ),
      lw(
        'M-118 -122L-100 -116M-94 -162L-80 -148M-50 -182L-46 -162M-4 -172L-14 -154M22 -140L2 -128M24 -100L-8 -100',
        0.7,
      ),
      sub(po('accent', -122, -84, -112, -96, -104, -80, -114, -70), 0.45),
    ),
    px(
      'legs',
      'legBN',
      3,
      iron,
      ...rebar([60, -96], [86, -180], [124, -198], 7),
      ...rebar([48, -80], [100, -140], [126, -7], 7),
      ...rebar([28, -72], [-16, -120], [-40, -7], 7),
      ...rebar([14, -68], [-78, -100], [-114, -7], 7),
      ribs([60, -96], [86, -180], 7),
      ribs([100, -140], [126, -7], 7),
      ribs([-16, -120], [-40, -7], 7),
      ribs([-78, -100], [-114, -7], 7),
    ),
    px(
      'head',
      'head',
      5,
      iron,
      el('base', 44, -88, 44, 34, -10),
      sub(el('extra', 38, -106, 28, 12, -10), 0.45),
      lw('M16 -92Q32 -80 54 -78', 0.6),
      ca('base', 72, -82, 98, -94, 7, 7),
      sub(ca('base', 98, -94, 108, -66, 7, 7), 0.45),
      ...fangs(
        [
          [78, -64],
          [62, -60],
        ],
        40,
      ),
      ...ocelli([40, -106], [54, -110]),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [56, -94],
      [76, -90],
    ],
    size: 24,
    iris: 'accent',
    lid: 0.2,
  },
  head: [46, -88],
  mouth: [76, -44],
  center: [-30, -110],
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a bevelled plated dome abdomen with a big silver crescent; reared up with the front legs raised over long hooked fangs',
  k: 0.88,
  dx: -2,
});

export default {
  provenance: provenance('content/families/sablespin/brief.ts', 'P13', 1),
  arts: [sablespin, sabletrap],
} satisfies FormArtModule;
