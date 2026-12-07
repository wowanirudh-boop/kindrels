import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'nacrab';
/** River-stone blue, nacre pearl rim, tan barnacle nubs, red claw tips and bands. */
const palette = { base: '#4E79B0', second: '#EAE3F0', accent: '#C9A87E', extra: '#D4573F' };
const stone = { surface: 'stone' } as const;
type XY = [number, number];

/** A walking leg: merus up to a high knee, carpus down to the ankle, a pointed dactyl to the ground. */
const leg = (hip: XY, knee: XY, ankle: XY, tip: XY, r = 7) => [
  ca('base', hip[0], hip[1], knee[0], knee[1], r + 1, r),
  sub(ca('base', knee[0], knee[1], ankle[0], ankle[1], r, r - 0.5), 0.45),
  sub(ci('base', knee[0], knee[1], r + 2), 0.45),
  sub(lf('base', ankle[0], ankle[1], tip[0], tip[1], r * 1.8, 0), 0.45),
];

/** The carapace: a pearly rim band under a smooth river stone, barnacle nubs and a crack seam. */
function carapace(cx: number, cy: number, rx: number, ry: number, nubs: [number, number, number][]) {
  return [
    el('second', cx + 2, cy + 8, rx + 6, ry),
    sub(el('base', cx - 2, cy - 2, rx, ry), 0.5),
    ...nubs.map(([x, y, r]) => sub(ci('accent', x, y, r), 0.45)),
    lw(
      `M${cx - rx * 0.5} ${cy - ry * 0.2}Q${cx - rx * 0.1} ${cy - ry * 0.45} ${cx + rx * 0.3} ${cy - ry * 0.25}`,
      0.6,
    ),
    lw(
      `M${cx + rx * 0.7} ${cy + ry * 0.55}Q${cx + rx * 0.82} ${cy + ry * 0.75} ${cx + rx * 0.9} ${cy + ry * 0.5}`,
      0.7,
    ),
  ];
}

/** Eye stalks rising from the front of the carapace. */
const stalks = (a: XY, b: XY, h: number) => [
  ca('base', a[0], a[1], a[0] + 2, a[1] - h, 6.5, 6.2),
  ca('base', b[0], b[1], b[0] + 6, b[1] - h + 4, 6.5, 6.2),
];

/**
 * A cheliped: merus and wrist to a palm pointing at angle `a`, then a fixed finger and an open
 * dactyl with red tips; `s` scales the claw.
 */
function cheliped(sh: XY, wr: XY, s: number, a: number, palm = 1) {
  const r = (a * Math.PI) / 180;
  const u: XY = [Math.cos(r), Math.sin(r)];
  const v: XY = [-u[1], u[0]];
  const o = (palm - 1) * 25;
  const at = (f: number, g: number): XY => [
    p0[0] + u[0] * (f + o) * s + v[0] * g * s,
    p0[1] + u[1] * (f + o) * s + v[1] * g * s,
  ];
  const p0: XY = [wr[0] + u[0] * 20 * s * palm, wr[1] + u[1] * 20 * s * palm];
  const t = Math.min(1.3, s);
  const fin = (b: XY, e: XY, w: number, bend: number) =>
    sub(lf('base', b[0], b[1], e[0], e[1], Math.max(12, w * s), bend), 0.5);
  const tip = (b: XY, e: XY) => sub(lf('extra', b[0], b[1], e[0], e[1], Math.max(12, 9 * s), 0), 0.4);
  return [
    ca('base', sh[0], sh[1], wr[0], wr[1], Math.max(7, 8 * t), Math.max(6.5, 7 * t)),
    sub(ci('base', wr[0], wr[1], 10 * t), 0.45),
    el('base', p0[0], p0[1], 25 * s * palm, 18 * s * palm, a),
    fin(at(12, 8), at(46, 2), 15, -3),
    fin(at(8, -10), at(42, -18), 14, 3),
    tip(at(34, 3), at(48, 1)),
    tip(at(31, -16), at(44, -19)),
  ];
}

const nacrab = form({
  id: 'nacrab',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([4, -62], [34, -96], [56, -46], [62, 0]),
      ...leg([-22, -62], [-48, -100], [-72, -48], [-80, 0]),
    ),
    pc('clawF', 'armF', 2, ...cheliped([30, -92], [56, -122], 0.8, -40)),
    pc('stalks', 'head', 2, ...stalks([30, -112], [48, -108], 28)),
    px(
      'body',
      'body',
      3,
      { ...stone, role: 'hook' },
      ...carapace(0, -86, 76, 42, [
        [-34, -122, 9],
        [-6, -128, 8],
        [-56, -106, 7],
      ]),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...leg([32, -58], [72, -80], [90, -40], [96, 0]),
      ...leg([-26, -54], [-64, -74], [-90, -38], [-96, 0]),
      ...leg([-50, -62], [-92, -96], [-112, -48], [-114, 0]),
    ),
    pc('claw', 'armN', 5, ...cheliped([52, -76], [84, -94], 0.95, -30)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [32, -142],
      [54, -138],
    ],
    size: 21,
  },
  head: [40, -120],
  mouth: [70, -78],
  center: [0, -86],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a smooth river-stone carapace with a mother-of-pearl rim',
  batch: 'P10',
  k: 0.88,
});

const nacrestone = form({
  id: 'nacrestone',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([0, -70], [28, -104], [50, -52], [58, 0], 8),
      ...leg([-26, -70], [-54, -110], [-78, -54], [-84, 0], 8),
    ),
    pc('clawF', 'armF', 2, ...cheliped([26, -104], [46, -138], 0.75, -50)),
    pc('stalks', 'head', 2, ...stalks([24, -132], [42, -128], 28)),
    px(
      'body',
      'body',
      3,
      { ...stone, role: 'hook' },
      ...carapace(-6, -100, 80, 54, [
        [-40, -146, 10],
        [-10, -154, 9],
        [-62, -126, 9],
        [18, -146, 7],
      ]),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...leg([-28, -62], [-66, -84], [-92, -42], [-98, 0], 8),
      ...leg([-48, -72], [-88, -106], [-104, -54], [-106, 0], 8),
    ),
    px(
      'boulder',
      'armN',
      5,
      { surface: 'stone', role: 'feature' },
      ca('base', 30, -84, 52, -86, 10, 9),
      sub(ci('base', 52, -86, 12), 0.45),
      po('base', 54, -108, 72, -132, 108, -134, 130, -112, 128, -72, 100, -54, 62, -60),
      sub(lf('base', 108, -70, 150, -66, 18, 3), 0.5),
      sub(lf('base', 116, -110, 150, -104, 16, -3), 0.5),
      sub(lf('extra', 134, -70, 152, -66, 12, 0), 0.4),
      sub(lf('extra', 136, -108, 152, -104, 12, 0), 0.4),
      sub(ci('accent', 76, -120, 9), 0.45),
      sub(ci('accent', 104, -124, 7), 0.45),
      sub(ci('accent', 120, -94, 6), 0.45),
      lw('M90 -132L96 -110L88 -92', 0.7),
      lw('M70 -66Q90 -78 108 -70', 0.6),
    ),
    pc('legN', 'legFN', 6, ...leg([30, -60], [56, -40], [62, -20], [70, 0], 8)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [26, -162],
      [48, -158],
    ],
    size: 21,
  },
  head: [36, -138],
  mouth: [64, -96],
  center: [-6, -100],
  motion: motion('breathe', 'slam', 0.4, 0.025),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a domed river-stone carapace with a pearly rim, beside a massive boulder claw',
  batch: 'P10',
  k: 0.88,
  dx: -10,
});

/**
 * A closed brawling chela at (x, y), fingers pointing along angle `a`: a rounded palm with a
 * mottled red band grown into the shell, tan tubercles on the knuckle ridge, and the fixed and
 * movable fingers shut together on a notched seam with pointed tips.
 */
function chela(x: number, y: number, r: number, a: number) {
  const t = (a * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const at = (f: number, g: number): XY => [x + (u[0] * f - u[1] * g) * r, y + (u[1] * f + u[0] * g) * r];
  const S = (q: XY) => `${Math.round(q[0])} ${Math.round(q[1])}`;
  const band = [
    [-0.5, -0.62],
    [-0.36, -0.42],
    [-0.5, -0.2],
    [-0.38, 0.05],
    [-0.52, 0.3],
    [-0.4, 0.62],
    [0.02, 0.66],
    [-0.08, 0.38],
    [0.06, 0.12],
    [-0.06, -0.14],
    [0.06, -0.4],
    [-0.04, -0.66],
  ] as const;
  const L = (b: XY, e: XY, w: number, f: 'base' | 'accent' = 'base') =>
    sub(lf(f, b[0], b[1], e[0], e[1], Math.max(12, w * r), 0), 0.5);
  return [
    el('base', x, y, r * 1.05, r * 0.8, a),
    mk(pa('extra', `M${band.map(([f, g]) => S(at(f, g))).join('L')}Z`)),
    L(at(0.5, 0.34), at(1.9, 0.06), 0.56),
    L(at(0.42, -0.4), at(1.84, -0.08), 0.52),
    L(at(1.45, 0.14), at(1.92, 0.05), 0.3, 'accent'),
    L(at(1.4, -0.16), at(1.86, -0.07), 0.3, 'accent'),
    ...[-0.3, 0.06, 0.42].map((f) => {
      const [cx, cy] = at(f, -0.62);
      return sub(ci('accent', cx, cy, Math.max(6, r * 0.17)), 0.45);
    }),
    lw(
      `M${S(at(0.7, -0.02))}L${S(at(1.05, -0.02))}L${S(at(1.15, 0.08))}L${S(at(1.25, -0.04))}L${S(at(1.7, -0.02))}`,
      0.7,
    ),
  ];
}

const nacrebrawl = form({
  id: 'nacrebrawl',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([0, -80], [30, -112], [54, -56], [66, 0], 8),
      ...leg([-24, -80], [-54, -116], [-82, -56], [-94, 0], 8),
    ),
    px(
      'fistF',
      'armF',
      2,
      { surface: 'chitin' },
      ca('base', 40, -118, 66, -158, 9, 8),
      ...chela(66, -186, 31, -66),
    ),
    pc('stalks', 'head', 2, ...stalks([8, -150], [26, -148], 30)),
    px(
      'body',
      'body',
      3,
      { ...stone, role: 'hook' },
      ...carapace(-6, -112, 76, 48, [
        [-40, -152, 10],
        [-12, -158, 8],
        [-62, -134, 8],
      ]),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...leg([30, -84], [76, -104], [98, -50], [110, 0], 8),
      ...leg([-26, -78], [-68, -100], [-98, -52], [-112, 0], 8),
      ...leg([4, -70], [24, -60], [30, -24], [34, 0], 8),
    ),
    px(
      'fist',
      'armN',
      5,
      { surface: 'chitin' },
      ca('base', 48, -96, 70, -130, 10, 9),
      sub(ci('base', 70, -130, 12), 0.45),
      ...chela(110, -134, 35, -54),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [10, -180],
      [32, -176],
    ],
    size: 21,
  },
  head: [32, -152],
  mouth: [66, -108],
  center: [-6, -112],
  motion: motion('bob', 'lunge', 0.6, 0.035),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'the river-stone carapace, now high on braced legs behind two equal closed red-banded chelae',
  batch: 'P10',
  k: 0.88,
  dx: -10,
});

export default {
  provenance: provenance('content/families/nacrab/brief.ts', 'P10', 1),
  arts: [nacrab, nacrestone, nacrebrawl],
} satisfies FormArtModule;
