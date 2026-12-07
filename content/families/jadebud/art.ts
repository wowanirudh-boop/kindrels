import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, el, form, lf, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'jadebud';
/** Jade stems, dark rib grooves and roots, pale moon-gold star areoles and bloom, a gold heart. */
const palette = { base: '#6FA36A', second: '#3E6A45', accent: '#FFF0B0', extra: '#F2B23A' };
const skin = { surface: 'glossy' } as const;
/** Dark rib grooves as vertical stripes. */
const ribbed = {
  surface: 'glossy',
  marking: { kind: 'stripes', fill: 'second', n: 3, size: 0.11, angle: 0 },
} as const;
const mo = motion('sway', 'strike', 0.35, 0.03);
const r = Math.round;
type S = 'base' | 'second' | 'accent' | 'extra';
type XY = [number, number];

/** A star of `n` radial points (outer radius ro, inner ri) as a sub-part. */
function star(fill: S, x: number, y: number, ro: number, ri: number, n = 4, rot = -Math.PI / 2) {
  const p: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (Math.PI * i) / n;
    const d = i % 2 ? ri : ro;
    p.push(r(x + Math.cos(a) * d), r(y + Math.sin(a) * d));
  }
  return sub(po(fill, ...p), 0.4);
}

/** Areole spine stars at each point (alternating 4 and 6 points). */
const areoles = (ro: number, ...at: XY[]) =>
  at.map(([x, y], i) => star('accent', x, y, ro, ro * 0.34, i % 2 ? 6 : 4, i % 2 ? 0 : -Math.PI / 2));

/** Rib grooves over an upright ellipse (cx, cy, rx, ry): `n` curved lines from top to bottom. */
const ribs = (cx: number, cy: number, rx: number, ry: number, n: number, w = 0.6) =>
  Array.from({ length: n }, (_, i) => {
    const u = -0.75 + (1.5 * (i + 0.5)) / n;
    const x = cx + u * rx;
    const h = ry * Math.sqrt(1 - u * u) * 0.92;
    return lw(`M${r(x - u * 6)} ${r(cy - h)}Q${r(x + u * rx * 0.18)} ${cy} ${r(x - u * 6)} ${r(cy + h)}`, w);
  });

/** A root leg: a woody shin with a fine knee seam and three splayed rootlet toes. */
const rootLeg = (hip: XY, knee: XY, foot: number, t: number): Prim[] => [
  ca('second', hip[0], hip[1], knee[0], knee[1], t, t * 0.85),
  sub(ca('second', knee[0], knee[1], foot, -10, t * 0.85, t * 0.65), 0.45),
  sub(lf('second', foot, -11, foot + t * 2.2, -6, 13, 2), 0.45),
  sub(lf('second', foot, -11, foot - t * 1.8, -6, 13, -2), 0.45),
];

/** A cactus arm: an elbow out from the stem, then a ribbed upright segment with a star tip. */
const cArm = (a: XY, b: XY, c: XY, t: number): Prim[] => [
  ca('base', a[0], a[1], b[0], b[1], t, t * 0.95),
  sub(ca('base', b[0], b[1], c[0], c[1], t * 0.95, t * 0.85), 0.5),
  lw(`M${b[0]} ${r(b[1] - t * 0.3)}L${c[0]} ${r(c[1] + t * 0.4)}`, 0.55),
];

/** A closed bud with two dark sepals. */
const bud = (x: number, y: number, h: number): Prim[] => [
  lf('accent', x, y, x + 3, y - h, h * 0.55, 3),
  sub(lf('second', x, y + 2, x - h * 0.45, y - h * 0.5, h * 0.38, -3), 0.45),
  sub(lf('second', x, y + 2, x + h * 0.5, y - h * 0.45, h * 0.38, 3), 0.45),
];

const jadebud = form({
  id: 'jadebud',
  family,
  plan: 'plant',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    px('armF', 'armF', 1, skin, ...cArm([-24, -90], [-58, -94], [-62, -124], 13)),
    px(
      'roots',
      'body',
      1.5,
      { surface: 'matte' },
      ...rootLeg([-14, -56], [-26, -30], -24, 11),
      ...rootLeg([16, -56], [28, -30], 30, 11),
    ),
    px('body', 'body', 2, ribbed, ca('base', 2, -54, 2, -104, 30, 32), ...ribs(2, -78, 30, 34, 2)),
    px('armN', 'armN', 3, skin, ...cArm([28, -86], [62, -90], [66, -120], 13)),
    px(
      'head',
      'head',
      4,
      skin,
      ...bud(10, -212, 34),
      el('base', 12, -160, 66, 56),
      ...ribs(12, -160, 66, 56, 4),
      lw('M50 -130Q58 -124 66 -130', 0.8),
    ),
    px(
      'spines',
      'head',
      5,
      { role: 'hook' },
      ...areoles(13, [-38, -202], [-64, -164], [58, -204], [66, -130], [-62, -132], [-30, -76]),
      ...areoles(9, [-22, -168], [-4, -196], [-40, -134], [22, -64]),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [38, -160],
      [64, -158],
    ],
    size: 32,
  },
  head: [12, -160],
  mouth: [58, -130],
  center: [0, -100],
  k: 0.96,
  dx: 2,
  motion: mo,
  anatomy: ['roots', 'legs'],
  hook: 'a ribbed jade cactus creature studded with glowing star-point areoles',
});

/** A moon-white star bloom: two layers of pointed petals, a gold heart and petal seams. */
const bloom = (x: number, y: number, ro: number): Prim[] => [
  star('accent', x, y, ro, ro * 0.45, 6, -Math.PI / 2 + 0.52),
  star('accent', x + 2, y + 2, ro * 0.78, ro * 0.34, 6, -Math.PI / 2 + 0.05),
  sub(el('extra', x + 2, y + 2, ro * 0.26, ro * 0.22), 0.45),
  ...[0.05, 1.1, 2.15].map((a) =>
    lw(
      `M${r(x + Math.cos(a - Math.PI / 2) * ro * 0.3)} ${r(y + Math.sin(a - Math.PI / 2) * ro * 0.3)}L${r(x + Math.cos(a - Math.PI / 2) * ro * 0.66)} ${r(y + Math.sin(a - Math.PI / 2) * ro * 0.66)}`,
      0.55,
    ),
  ),
];

/** The columnar Jadespine / Jadebloom body: root legs, a ribbed column, raised arms and a head. */
function column(t: number, top: Prim[], stars: XY[], crown: Prim[] = []) {
  return [
    px('armF', 'armF', 1, skin, ...cArm([-24, -104], [-66 - t, -108], [-72 - t, -170], 17 + t / 2)),
    px(
      'roots',
      'body',
      1.5,
      { surface: 'matte' },
      ...rootLeg([-16, -40], [-28, -20], -26, 12),
      ...rootLeg([18, -40], [30, -20], 34, 12),
    ),
    px(
      'body',
      'body',
      2,
      ribbed,
      ca('base', 2, -40, 2, -170, 34 + t, 36 + t),
      ...ribs(2, -105, 34 + t, 70, 3),
    ),
    px('armN', 'armN', 3, skin, ...cArm([28, -118], [72 + t, -120], [80 + t, -186], 18 + t / 2)),
    px(
      'head',
      'head',
      4,
      skin,
      ...top,
      el('base', 6, -196, 48 + t, 44),
      ...ribs(6, -196, 48 + t, 44, 3),
      lw('M38 -172Q46 -166 54 -172', 0.8),
    ),
    px('spines', 'head', 5, { role: 'hook' }, ...areoles(14, ...stars), ...crown),
  ];
}

const jadespine = form({
  id: 'jadespine',
  family,
  plan: 'plant',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: column(0, bud(4, -238, 34), [
    [-34, -232],
    [-46, -190],
    [80, -196],
    [-72, -178],
    [-34, -130],
    [-36, -66],
    [36, -88],
    [-90, -110],
    [96, -126],
  ]),
  eyes: {
    style: 'round',
    at: [
      [30, -200],
      [52, -198],
    ],
    size: 26,
  },
  head: [6, -196],
  mouth: [46, -170],
  center: [0, -120],
  k: 0.88,
  dx: 4,
  dy: 0,
  motion: mo,
  anatomy: ['roots', 'legs'],
  hook: 'a tall ribbed jade column with saguaro arms raised, studded with glowing star areoles',
});

const jadebloom = form({
  id: 'jadebloom',
  family,
  plan: 'plant',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: column(
    10,
    [],
    [
      [-52, -200],
      [84, -204],
      [-76, -186],
      [-38, -130],
      [-40, -66],
      [40, -88],
      [-96, -112],
      [102, -128],
    ],
    bloom(0, -242, 50),
  ),
  eyes: {
    style: 'round',
    at: [
      [32, -198],
      [54, -196],
    ],
    size: 26,
  },
  head: [6, -196],
  mouth: [48, -170],
  center: [0, -120],
  k: 0.83,
  dx: 8,
  dy: -4,
  motion: mo,
  anatomy: ['roots', 'legs'],
  hook: 'a great saguaro-armed jade cactus crowned with a moon-white star bloom',
});

/** A pale lavender ghost wisp from (x, y) along angle `a` that swings by `turn` and back. */
function wisp(x: number, y: number, a: number, len: number, turn: number, w = 7, fill: S = 'accent') {
  const at = (d: number, ang: number, o: XY): XY => [o[0] + Math.cos(ang) * d, o[1] + Math.sin(ang) * d];
  const n = a + Math.PI / 2;
  const c1 = at(len * 0.45, a, [x, y]);
  const c2 = at(len * 0.4, a + turn, c1);
  const tip = at(len * 0.35, a + turn * 0.2, c2);
  const off = (p: XY, k: number) => `${r(p[0] + Math.cos(n) * k)} ${r(p[1] + Math.sin(n) * k)}`;
  return sub(
    pa(
      fill,
      `M${off([x, y], w)}C${off(c1, w * 0.9)} ${off(c2, w * 0.55)} ${off(tip, 0)}C${off(c2, -w * 0.45)} ${off(c1, -w * 0.9)} ${off([x, y], -w)}Z`,
    ),
    0.45,
  );
}

/** Lattice holes: rows of diamond windows along a segment from a to b (half-width w), staggered. */
const holes = (a: XY, b: XY, w: number, rows: number, cols = 2): Prim[] => {
  const out: Prim[] = [];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / L;
  const uy = (b[1] - a[1]) / L;
  const dl = L / rows;
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const t = (i + 0.5) * dl;
      const s =
        cols === 1
          ? 0
          : (-0.45 + (0.9 * j) / (cols - 1)) * w + (i % 2 ? w * 0.22 : -w * 0.22) * (cols > 1 ? 1 : 0);
      const cx = a[0] + ux * t - uy * s;
      const cy = a[1] + uy * t + ux * s;
      const h = dl * 0.36;
      const hw = Math.max(6, w * (cols === 1 ? 0.32 : 0.2));
      out.push(
        sub(
          po(
            'second',
            r(cx + ux * h),
            r(cy + uy * h),
            r(cx - uy * hw),
            r(cy + ux * hw),
            r(cx - ux * h),
            r(cy - uy * h),
            r(cx + uy * hw),
            r(cy - ux * hw),
          ),
          0.4,
        ),
      );
    }
  return out;
};

const jadewraith = form({
  id: 'jadewraith',
  family,
  plan: 'plant',
  cls: 'l',
  palette: { base: '#B3C4A4', second: '#46523F', accent: '#D8CCF4', extra: '#8EF2C4' },
  surface: 'matte',
  pieces: [
    px(
      'armF',
      'armF',
      1,
      {},
      ca('base', -20, -118, -60, -132, 17, 15),
      sub(ca('base', -60, -132, -74, -184, 15, 13), 0.5),
      ...holes([-62, -140], [-73, -180], 14, 2, 1),
      wisp(-74, -188, -1.8, 36, -0.8, 6),
    ),
    px(
      'trunk',
      'body',
      2,
      {},
      wisp(-14, -52, 2.0, 50, 0.9, 10),
      wisp(12, -50, 1.3, 54, -0.9, 10),
      wisp(-2, -50, 1.65, 44, 0.6, 8),
      ca('base', 0, -60, 2, -138, 30, 32),
      ...holes([0, -64], [2, -136], 30, 3),
    ),
    px(
      'armN',
      'armN',
      3,
      {},
      ca('base', 24, -128, 66, -140, 18, 16),
      sub(ca('base', 66, -140, 84, -196, 16, 14), 0.5),
      ...holes([30, -130], [62, -139], 16, 1, 1),
      ...holes([68, -148], [82, -192], 15, 2, 1),
      wisp(85, -202, -1.5, 36, 0.9, 6),
    ),
    px(
      'head',
      'head',
      4,
      {},
      el('base', 4, -186, 46, 50),
      ...holes([-24, -218], [-22, -156], 22, 2),
      lw('M34 -160Q42 -156 50 -162', 0.8),
    ),
    px(
      'spines',
      'head',
      5,
      { role: 'hook' },
      wisp(-24, -226, -2.8, 48, 0.9, 7),
      wisp(0, -234, -2.4, 48, -0.9, 7),
      wisp(-44, -194, 3.4, 42, 1.0, 6.5),
      wisp(-30, -108, 3.0, 40, -1.0, 6.5),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [28, -192],
      [50, -190],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [4, -186],
  mouth: [42, -160],
  center: [0, -130],
  k: 0.86,
  dx: 4,
  dy: -2,
  motion: motion('hover', 'strike', 0.3, 0.05),
  anatomy: ['floating'],
  hook: 'a hollow cholla-lattice skeleton whose pale spines and base fray into lavender wisps',
});

export default {
  provenance: provenance('content/families/jadebud/brief.ts', 'P06', 1),
  arts: [jadebud, jadespine, jadebloom, jadewraith],
} satisfies FormArtModule;
