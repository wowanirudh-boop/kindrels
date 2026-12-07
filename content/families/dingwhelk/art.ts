import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, ln, lw, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'dingwhelk';
/** Periwinkle body, hammered brass bowl, bronze rim rings, pale sole and feeler tips. */
const palette = { base: '#6B8CC4', second: '#D9A441', accent: '#9A6428', extra: '#D7E0F4' };
const mo = motion('breathe', 'slam', 0.35, 0.025);
type P = [number, number, number];

/** The gliding foot: a tube with a sole seam, skin tubercles and grooves on the neck. */
const foot = (pts: P[], grooves: [number, number][], sole: [number, number]) =>
  px(
    'body',
    'body',
    2,
    {},
    pa('base', tube(pts)),
    lw(`M${sole[0]} -9Q${(sole[0] + sole[1]) / 2} -6 ${sole[1]} -9`, 0.6),
    ...grooves.flatMap(([x, y]) => [
      sub(el('base', x + 14, y - 4, 10, 7, -60), 0.45),
      lw(`M${x - 6} ${y - 12}Q${x + 2} ${y} ${x - 4} ${y + 12}`, 0.6),
    ]),
  );

/** A whelk's growth spiral engraved into the brass: a polyline winding in from radius r. */
const spiral = (cx: number, cy: number, r: number, turns = 1.6) => {
  const p: string[] = [];
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const a = -Math.PI / 2 + t * turns * 2 * Math.PI;
    const q = r * (1 - 0.82 * t);
    p.push(`${Math.round(cx + Math.cos(a) * q)} ${Math.round(cy + Math.sin(a) * q * 0.9)}`);
  }
  return lw(`M${p.join('L')}`, 0.8);
};

/** A singing bowl turned over: a dome with lathe lines, and a bevelled rim ring under it. */
const bowl = (x0: number, x1: number, y: number, h: number, rim: number) => {
  const m = (x0 + x1) / 2;
  const w = x1 - x0;
  return [
    pa(
      'second',
      `M${x0} ${y}C${x0 - 4} ${y - h * 0.72} ${m - w * 0.24} ${y - h} ${m} ${y - h}C${m + w * 0.24} ${y - h} ${x1 + 4} ${y - h * 0.72} ${x1} ${y}Z`,
    ),
    lw(`M${x0 + w * 0.08} ${y - h * 0.42}Q${m} ${y - h * 0.3} ${x1 - w * 0.08} ${y - h * 0.42}`, 0.6),
    sub(ca('accent', x0 - 6, y, x1 + 6, y, rim, rim), 0.55),
  ];
};
const dimples = {
  surface: 'metal',
  role: 'hook',
  marking: { kind: 'spots', fill: 'accent', n: 9, size: 0.045, seed: 3 },
} as const;

/** Head with two ringed eye stalks (bulb tips carry the eyes), a lip, two short feelers and a mouth. */
const head = (cx: number, cy: number, r: number, tips: [number, number][], z = 5) =>
  px(
    'head',
    'head',
    z,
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
        [-124, -6, 5.5],
        [-98, -12, 11],
        [-62, -18, 18],
        [-10, -22, 22],
        [38, -24, 24],
        [68, -44, 24],
        [80, -70, 24],
      ],
      [
        [64, -30],
        [74, -52],
      ],
      [-100, 56],
    ),
    px('shell', 'body', 3, dimples, ...bowl(-86, 50, -36, 106, 8), spiral(-24, -96, 30)),
    head(90, -90, 30, [
      [80, -152],
      [114, -146],
    ]),
  ],
  eyes: {
    style: 'round',
    at: [
      [80, -152],
      [114, -146],
    ],
    size: 21,
  },
  head: [90, -90],
  mouth: [118, -76],
  center: [-18, -70],
  motion: mo,
  anatomy: ['shell', 'noLegs'],
  hook: 'a hammered brass singing-bowl shell with one bronze rim ring',
  batch: 'p03',
  k: 0.9,
  dx: 0,
  dy: -1,
});

const dinbellow = form({
  id: 'dinbellow',
  family,
  plan: 'shelled',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    foot(
      [
        [-140, -6, 5.5],
        [-114, -12, 11],
        [-80, -18, 18],
        [-24, -22, 22],
        [30, -24, 24],
        [72, -46, 22],
        [92, -96, 22],
      ],
      [
        [70, -34],
        [82, -60],
        [88, -86],
      ],
      [-116, 60],
    ),
    px(
      'shell',
      'body',
      3,
      dimples,
      ...bowl(-100, 46, -40, 110, 8),
      ...bowl(-62, 12, -146, 52, 7),
      spiral(-38, -94, 32),
    ),
    head(102, -126, 28, [
      [90, -188],
      [124, -180],
    ]),
  ],
  eyes: {
    style: 'round',
    at: [
      [90, -188],
      [124, -180],
    ],
    size: 22,
  },
  head: [102, -126],
  mouth: [128, -110],
  center: [-26, -80],
  motion: mo,
  anatomy: ['shell', 'noLegs'],
  hook: 'a brass bowl shell with a second, smaller nested bowl-rim on top',
  batch: 'p03',
  k: 0.835,
  dx: 2,
  dy: -1,
});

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
          [-90, -18, 18],
          [-124, -34, 14],
          [-140, -70, 11],
          [-132, -104, 10],
        ]),
      ),
      sub(ci('extra', -130, -118, 22), 0.5),
      lw('M-148 -124Q-130 -112 -112 -124', 0.7),
      lw('M-146 -108Q-130 -98 -114 -110', 0.7),
    ),
    foot(
      [
        [-106, -14, 14],
        [-70, -20, 20],
        [-14, -24, 24],
        [40, -26, 26],
        [80, -50, 24],
        [100, -90, 24],
      ],
      [
        [80, -40],
        [92, -66],
      ],
      [-96, 66],
    ),
    px(
      'shell',
      'body',
      3,
      dimples,
      ...bowl(-92, 58, -44, 96, 9),
      ...bowl(-66, 30, -136, 58, 8),
      ...bowl(-42, 6, -192, 40, 7),
      spiral(-20, -94, 28),
    ),
    head(112, -118, 32, [
      [100, -186],
      [136, -176],
    ]),
  ],
  eyes: {
    style: 'round',
    at: [
      [100, -186],
      [136, -176],
    ],
    size: 24,
  },
  head: [112, -118],
  mouth: [142, -100],
  center: [-20, -90],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['shell', 'noLegs', 'tail'],
  hook: 'a stacked tower of three brass bowl-rims; the foot lifts a padded striker club',
  batch: 'p03',
  k: 0.76,
  dx: -2,
  dy: -2,
});

export default {
  provenance: provenance('content/families/dingwhelk/brief.ts', 'p03', 1),
  arts: [dingwhelk, dinbellow, dingthrum],
} satisfies FormArtModule;
