import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'dingwhelk';
/** Periwinkle body, hammered brass shell, bronze bowl rims, pale striker pad. */
const palette = { base: '#6B8CC4', second: '#D9A441', accent: '#9A6428', extra: '#D7E0F4' };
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
const spiral = (c: XY, r: number, a0: number, turns = 1.5) => {
  const p: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const [x, y] = at(c, r * (1 - 0.8 * t), a0 + t * turns * 360);
    p.push(`${Math.round(x)} ${Math.round(y)}`);
  }
  return lw(`M${p.join('L')}`, 0.9);
};

/** A raised bowl-rim ridge running along the whorl (an arc band in bronze). */
const ridge = (c: XY, r: number, a0: number, a1: number, w: number): Prim => {
  const pts: P[] = [];
  for (let i = 0; i <= 5; i++) {
    const [x, y] = at(c, r, a0 + ((a1 - a0) * i) / 5);
    pts.push([x, y, w]);
  }
  return sub(pa('accent', tube(pts)), 0.5);
};

/**
 * A coiled brass shell tilted back over the body: spire whorls, the body whorl with its seam and
 * growth lines, and the aperture lip flaring into a bronze singing-bowl rim at the front.
 */
function shell(c: XY, r: number, spire: [number, number], ridges: [number, number, number][], lip: XY) {
  const [len, seams] = spire;
  const b = at(c, r * 0.42, 238);
  const t = at(b, len, 236);
  return px(
    'shell',
    'body',
    3,
    { surface: 'metal', role: 'hook' },
    pa(
      'second',
      (() => {
        const w = r * 0.74;
        const p1 = at(b, w, 152);
        const p2 = at(b, w, 332);
        const m1 = at(at(b, len * 0.45, 236), w * 0.8, 152);
        const m2 = at(at(b, len * 0.45, 236), w * 0.8, 332);
        return `M${p1[0]} ${p1[1]}Q${m1[0]} ${m1[1]} ${t[0]} ${t[1]}Q${m2[0]} ${m2[1]} ${p2[0]} ${p2[1]}Z`;
      })(),
    ),
    ...Array.from({ length: seams }, (_, i) => {
      const q = 0.5 + (0.4 * (i + 1)) / (seams + 1);
      const m = at(b, len * q, 236);
      const w = r * 0.74 * (1 - q) * 1.5;
      const a = at(m, w, 152);
      const z = at(m, w, 332);
      return lw(`M${a[0]} ${a[1]}Q${r1(m[0] + 5)} ${r1(m[1] + 4)} ${z[0]} ${z[1]}`, 0.7);
    }),
    el('second', c[0], c[1], r * 1.04, r, -15),
    spiral([c[0] - r * 0.18, c[1] - r * 0.16], r * 0.8, -30),
    ...[200, 240, 290].map((a) => {
      const [x0, y0] = at(c, r * 0.97, a);
      const [x1, y1] = at(c, r * 0.72, a + 8);
      return lw(`M${x0} ${y0}L${x1} ${y1}`, 0.6);
    }),
    ...ridges.map(([rr, a0, a1]) => ridge([c[0] - r * 0.1, c[1] - r * 0.1], r * rr, a0, a1, 6)),
    sub(el('accent', lip[0], lip[1], r * 0.24, r * 0.56, 22), 0.55),
    sub(el('second', lip[0] - r * 0.04, lip[1] + 1, r * 0.12, r * 0.42, 22), 0.4),
  );
}

/** The mantle edge under the shell: a soft rim of body with a scalloped skirt seam. */
const mantle = (x0: number, x1: number, y: number) => {
  const n = 6;
  const step = (x1 - x0) / n;
  let d = `M${x0} ${y}`;
  for (let i = 0; i < n; i++) d += `Q${r1(x0 + step * (i + 0.5))} ${y + 6} ${r1(x0 + step * (i + 1))} ${y}`;
  return px(
    'mantle',
    'body',
    4,
    { surface: 'glossy' },
    lw(d, 0.6),
  );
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
    ln(`M${cx + r * 0.35} ${cy + r * 0.58}Q${cx + r * 0.6} ${cy + r * 0.82} ${cx + r * 0.86} ${cy + r * 0.62}`),
  );

const eyes = (a: XY, b: XY, size: number) => ({ style: 'round' as const, at: [a, b], size });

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
    shell([-22, -92], 54, [66, 1], [], [28, -64]),
    mantle(-90, 10, -30),
    head(90, -90, 30, [
      [80, -152],
      [114, -146],
    ]),
  ],
  eyes: eyes([80, -152], [114, -146], 21),
  head: [90, -90],
  mouth: [118, -76],
  center: [-18, -70],
  motion: mo,
  anatomy: ['shell', 'noLegs'],
  hook: 'a coiled hammered-brass shell whose lip flares into a singing-bowl rim',
  batch: 'p03',
  k: 0.9,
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
    shell([-30, -100], 62, [88, 2], [[1.0, 190, 300]], [26, -66]),
    mantle(-106, 4, -32),
    head(102, -126, 28, [
      [90, -188],
      [124, -180],
    ]),
  ],
  eyes: eyes([90, -188], [124, -180], 22),
  head: [102, -126],
  mouth: [128, -110],
  center: [-26, -80],
  motion: mo,
  anatomy: ['shell', 'noLegs'],
  hook: 'a coiled brass shell with a second flared bowl-rim ridge along the whorl',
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
    shell(
      [-20, -104],
      64,
      [124, 3],
      [
        [1.0, 185, 300],
        [0.62, 200, 320],
      ],
      [38, -72],
    ),
    mantle(-90, 16, -38),
    head(112, -118, 32, [
      [100, -186],
      [136, -176],
    ]),
  ],
  eyes: eyes([100, -186], [136, -176], 24),
  head: [112, -118],
  mouth: [142, -100],
  center: [-20, -100],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['shell', 'noLegs', 'tail'],
  hook: 'a tall coiled brass spire with flared bowl-rim ridges; the foot lifts a padded striker club',
  batch: 'p03',
  k: 0.76,
  dx: -2,
  dy: -2,
});

export default {
  provenance: provenance('content/families/dingwhelk/brief.ts', 'p03', 1),
  arts: [dingwhelk, dinbellow, dingthrum],
} satisfies FormArtModule;
