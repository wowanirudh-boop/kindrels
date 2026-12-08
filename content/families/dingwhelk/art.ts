import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, ln, lw, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'dingwhelk';
/** Verdigris-green body, hammered bronze bell shell, dark bronze bowl rims, pale striker pad. */
const palette = { base: '#78C2A4', second: '#D48C45', accent: '#7A4520', extra: '#E6F0D6' };
const mo = motion('breathe', 'slam', 0.35, 0.025);
type P = [number, number, number];
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const at = (c: XY, r: number, deg: number): XY => [
  r1(c[0] + Math.cos((deg * Math.PI) / 180) * r),
  r1(c[1] + Math.sin((deg * Math.PI) / 180) * r),
];

/** The gliding foot: sole seams, tubercles and grooves on the neck. */
const foot = (pts: P[], neck: XY[], sole: [number, number]) =>
  px(
    'body',
    'body',
    2,
    {},
    pa('base', tube(pts)),
    lw(`M${sole[0]} -8Q${(sole[0] + sole[1]) / 2} -5 ${sole[1]} -8`, 0.6),
    lw(`M${sole[0] + 30} -16L${sole[0] + 40} -4M${sole[0] + 70} -18L${sole[0] + 80} -4`, 0.5),
    ...neck.flatMap(([x, y]) => [
      sub(el('base', x + 14, y - 4, 10, 7, -60), 0.45),
      lw(`M${x - 6} ${y - 12}Q${x + 2} ${y} ${x - 4} ${y + 12}`, 0.6),
    ]),
  );

/** The whorl seam: a spiral winding in from radius r around c. */
const spiral = (c: XY, r: number, a0: number, turns = 1.6) => {
  const p: string[] = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const [x, y] = at(c, r * (1 - 0.82 * t), a0 + t * turns * 360);
    p.push(`${Math.round(x)} ${Math.round(y)}`);
  }
  return lw(`M${p.join('L')}`, 1);
};

/**
 * The bell shell: a whelk shell grown into a hand-bell. The crown is the coiled whorl (a raised
 * spiral boss), the sides drop to a waist and flare out into a bronze singing-bowl rim at the
 * mouth. Ridges are rim bands up the bell, one more per stage. `rot` tilts the bell about its rim.
 */
function shell(base: XY, w: number, h: number, ridges: number[], rot = 0) {
  const ca0 = Math.cos((rot * Math.PI) / 180);
  const sa0 = Math.sin((rot * Math.PI) / 180);
  const T = (u: number, v: number): XY => [r1(base[0] + u * ca0 - v * sa0), r1(base[1] + u * sa0 + v * ca0)];
  const P = (u: number, v: number) => T(u, v).join(' ');
  const hw = w / 2;
  const body = [
    `M${P(-hw, 0)}`,
    `C${P(-hw * 0.72, -h * 0.06)} ${P(-hw * 0.54, -h * 0.16)} ${P(-hw * 0.52, -h * 0.42)}`,
    `C${P(-hw * 0.5, -h * 0.8)} ${P(-hw * 0.4, -h * 1.0)} ${P(0, -h)}`,
    `C${P(hw * 0.4, -h * 1.0)} ${P(hw * 0.5, -h * 0.8)} ${P(hw * 0.52, -h * 0.42)}`,
    `C${P(hw * 0.54, -h * 0.16)} ${P(hw * 0.72, -h * 0.06)} ${P(hw, 0)}`,
    `Q${P(0, h * 0.1)} ${P(-hw, 0)}Z`,
  ].join('');
  const boss = T(hw * 0.04, -h * 0.66);
  const bossR = r1(Math.min(hw * 0.5, h * 0.3));
  const band = (v: number, k: number) => {
    const half = hw * k;
    const pts: P3[] = [];
    for (let i = 0; i <= 6; i++) {
      const u = -half + (2 * half * i) / 6;
      const sag = h * 0.05 * (1 - (u / half) * (u / half));
      pts.push([...T(u, v + sag), 7] as P3);
    }
    return sub(pa('accent', tube(pts)), 0.5);
  };
  const widthAt = (v: number) => 0.52 + 0.48 * Math.max(0, 1 + v / (h * 0.2)) ** 2;
  return px(
    'shell',
    'body',
    3,
    { surface: 'metal', role: 'hook' },
    pa('second', body),
    sub(ci('second', boss[0], boss[1], bossR), 0.5),
    spiral(boss, bossR * 0.86, -40 + rot),
    ...ridges.map((v) => band(-h * v, v > 0.3 ? 0.5 : widthAt(-h * v) * 0.95)),
    ...[
      [-0.32, -0.28],
      [0.34, -0.22],
      [-0.22, -0.9],
      [0.3, -0.86],
    ].map(([u = 0, v = 0]) => {
      const q = T(hw * u, h * v * 0.5);
      return sub(ci('second', q[0], q[1], 7), 0.35);
    }),
    pa(
      'accent',
      `M${P(-hw - 4, 2)}Q${P(0, h * 0.16)} ${P(hw + 4, 2)}Q${P(hw * 0.9, -h * 0.07)} ${P(hw * 0.72, -h * 0.1)}Q${P(0, -h * 0.02)} ${P(-hw * 0.72, -h * 0.1)}Q${P(-hw * 0.9, -h * 0.07)} ${P(-hw - 4, 2)}Z`,
    ),
    lw(`M${P(-hw * 0.9, -2)}Q${P(0, h * 0.09)} ${P(hw * 0.9, -2)}`, 0.6),
  );
}
type P3 = [number, number, number];

/** The mantle edge under the shell: a soft rim of body with a scalloped skirt seam. */
const mantle = (x0: number, x1: number, y: number) => {
  const n = 6;
  const step = (x1 - x0) / n;
  let d = `M${x0} ${y}`;
  for (let i = 0; i < n; i++) d += `Q${r1(x0 + step * (i + 0.5))} ${y + 6} ${r1(x0 + step * (i + 1))} ${y}`;
  return px('mantle', 'body', 4, { surface: 'glossy' }, lw(d, 0.6));
};

/** Head with two ringed eye stalks (bulb tips carry the eyes), a feeler and a mouth. */
const head = (cx: number, cy: number, r: number, tips: XY[]) =>
  px(
    'head',
    'head',
    5,
    { surface: 'glossy' },
    ...tips.flatMap(([x, y], i) => {
      const bx = cx - r * 0.25 + i * r * 0.5;
      const by = cy - r * 0.6;
      const mx = (bx + x) / 2;
      const my = (by + y + 8) / 2;
      return [
        ca('base', bx, by, x, y + 8, 8, 7),
        lw(`M${mx - 8} ${my + 2}Q${mx} ${my + 6} ${mx + 8} ${my}`, 0.6),
        sub(ci('base', x, y, 14), 0.5),
      ];
    }),
    ci('base', cx, cy, r),
    sub(ca('base', cx + r * 0.72, cy + r * 0.3, cx + r * 1.28, cy + r * 0.62, 8.5, 7), 0.45),
    ln(
      `M${cx + r * 0.35} ${cy + r * 0.58}Q${cx + r * 0.6} ${cy + r * 0.82} ${cx + r * 0.86} ${cy + r * 0.62}`,
    ),
  );

const eyes = (a: XY, b: XY, size: number) => ({ style: 'round' as const, at: [a, b], size });

/** Stage 1: a hatchling hunched under a big upright shell, its large head resting low at the front. */
const dingwhelk = form({
  id: 'dingwhelk',
  family,
  plan: 'shelled',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    foot(
      [
        [-82, -6, 6],
        [-62, -12, 12],
        [-26, -18, 18],
        [20, -22, 22],
        [50, -28, 22],
        [64, -42, 22],
      ],
      [[60, -36]],
      [-64, 40],
    ),
    shell([-12, -22], 124, 124, [], -8),
    mantle(-70, 18, -28),
    head(82, -58, 32, [
      [74, -112],
      [106, -106],
    ]),
  ],
  eyes: eyes([74, -112], [106, -106], 22),
  head: [82, -58],
  mouth: [112, -44],
  center: [-14, -76],
  motion: mo,
  anatomy: ['shell', 'noLegs'],
  hook: 'a hammered bronze bell for a shell, its crown a coiled whorl and its mouth a flared singing-bowl rim',
  batch: 'p03',
  k: 1.04,
  dx: -10,
  dy: -1,
});

/** Stage 2: stretched out in a long glide, shell laid back, neck lifted high and reaching forward. */
const dingchime = form({
  id: 'dingchime',
  family,
  plan: 'shelled',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    foot(
      [
        [-138, -6, 6],
        [-110, -12, 12],
        [-70, -18, 18],
        [-14, -22, 22],
        [40, -24, 22],
        [78, -40, 21],
        [96, -74, 20],
        [106, -106, 19],
      ],
      [
        [82, -46],
        [96, -72],
        [102, -96],
      ],
      [-112, 56],
    ),
    shell([-42, -46], 124, 128, [0.42], -38),
    mantle(-100, 0, -30),
    head(120, -130, 29, [
      [110, -190],
      [142, -180],
    ]),
  ],
  eyes: eyes([110, -190], [142, -180], 24.5),
  head: [120, -130],
  mouth: [148, -112],
  center: [-40, -70],
  motion: mo,
  anatomy: ['shell', 'noLegs'],
  hook: 'the bell shell laid back like a horn, with a second bowl-rim ridge around its waist',
  batch: 'p03',
  k: 0.76,
  dx: -2,
  dy: -1,
});

/** Stage 3: reared tall up a column of foot, spire pointing skyward, striker club cocked behind. */
const dingthrum = form({
  id: 'dingthrum',
  family,
  plan: 'shelled',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { role: 'feature' },
      pa(
        'base',
        tube([
          [-30, -16, 18],
          [-80, -20, 15],
          [-120, -40, 13],
          [-138, -80, 12],
          [-132, -118, 11],
        ]),
      ),
      sub(ci('extra', -130, -134, 26), 0.5),
      lw('M-150 -142Q-130 -128 -110 -142', 0.7),
      lw('M-148 -124Q-130 -112 -112 -126', 0.7),
    ),
    foot(
      [
        [-40, -14, 14],
        [0, -22, 24],
        [44, -32, 27],
        [68, -76, 27],
        [74, -128, 25],
        [78, -180, 23],
        [88, -214, 21],
      ],
      [
        [70, -110],
        [74, -150],
        [80, -186],
      ],
      [-30, 70],
    ),
    shell([0, -40], 136, 178, [0.36, 0.62], 6),
    mantle(-48, 40, -46),
    head(106, -238, 33, [
      [96, -306],
      [134, -296],
    ]),
  ],
  eyes: eyes([96, -306], [134, -296], 25),
  head: [106, -238],
  mouth: [138, -220],
  center: [10, -140],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['shell', 'noLegs', 'tail'],
  hook: 'reared tall beside a taller bell shell with two rim ridges; the foot cocks a padded striker club',
  batch: 'p03',
  k: 0.72,
  dx: -2,
  dy: -2,
});

export default {
  provenance: provenance('content/families/dingwhelk/brief.ts', 'p03', 1),
  arts: [dingwhelk, dingchime, dingthrum],
} satisfies FormArtModule;
