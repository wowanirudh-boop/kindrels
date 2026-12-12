import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'revclick';
/** Click-beetle yellow, charcoal belly and legs, cyan spark, cream eye-spot rings. */
const palette = { base: '#E8D040', second: '#2F2C3E', accent: '#5CE1F2', extra: '#F6EFD0' };
type XY = [number, number];
const rd = (v: number) => Math.round(v * 10) / 10;
const S = ([x, y]: XY) => `${x} ${y}`;

/** A local frame at (cx, cy) turned `rot` degrees, scaled by s: u runs forward, v down. */
const frame = (cx: number, cy: number, rot: number, s = 1) => {
  const a = (rot * Math.PI) / 180;
  const c = Math.cos(a);
  const n = Math.sin(a);
  return (u: number, v: number): XY => [rd(cx + (u * c - v * n) * s), rd(cy + (u * n + v * c) * s)];
};

/** A cyan four-point spark. */
const spark = (x: number, y: number, r: number) =>
  sub(
    po(
      'accent',
      x,
      y - r,
      x + r * 0.3,
      y - r * 0.3,
      x + r,
      y,
      x + r * 0.3,
      y + r * 0.3,
      x,
      y + r,
      x - r * 0.3,
      y + r * 0.3,
      x - r,
      y,
      x - r * 0.3,
      y - r * 0.3,
    ),
    0.4,
  );

/** Ridged wing cases: a long body squared at the shoulder and pointed at the tail, with striae. */
function elytra(cx: number, cy: number, len: number, h: number, rot: number) {
  const F = frame(cx, cy, rot);
  const L = len / 2;
  return [
    pa(
      'base',
      `M${S(F(L, -h))}Q${S(F(-L * 0.2, -h * 1.2))} ${S(F(-L, -h * 0.05))}Q${S(F(-L * 1.02, h * 0.5))} ${S(F(-L * 0.7, h * 0.7))}Q${S(F(0, h * 1.1))} ${S(F(L, h * 0.8))}Z`,
    ),
    lw(`M${S(F(L * 0.94, -h * 0.45))}Q${S(F(-L * 0.1, -h * 0.62))} ${S(F(-L * 0.86, h * 0.02))}`, 0.7),
    lw(`M${S(F(L * 0.94, h * 0.05))}Q${S(F(-L * 0.1, -h * 0.05))} ${S(F(-L * 0.78, h * 0.36))}`, 0.7),
    lw(`M${S(F(L * 0.94, h * 0.5))}Q${S(F(0, h * 0.6))} ${S(F(-L * 0.62, h * 0.62))}`, 0.6),
  ];
}

/** The shield behind the head: domed, with pointed hind angles and two false eye-spots. */
function pronotum(cx: number, cy: number, s: number, rot: number) {
  const F = frame(cx, cy, rot, s);
  const spot = (u: number, v: number, r: number) => {
    const [x, y] = F(u, v);
    return [
      mk(el('extra', x, y, r * s, r * s * 1.15, rot)),
      mk(el('second', x, y, r * s * 0.6, r * s * 0.72, rot)),
    ];
  };
  return [
    pa(
      'base',
      `M${S(F(-0.74, -0.4))}L${S(F(-0.46, -0.5))}Q${S(F(0, -0.76))} ${S(F(0.46, -0.42))}Q${S(F(0.62, 0))} ${S(F(0.44, 0.42))}L${S(F(-0.5, 0.48))}Q${S(F(-0.6, 0))} ${S(F(-0.52, -0.3))}Z`,
    ),
    ...spot(-0.12, -0.04, 0.2),
    ...spot(0.26, -0.26, 0.16),
  ];
}

/** A dark head with small jaws (`dir` is the jaw angle). */
const head = (x: number, y: number, r: number, jaw: number) => [
  ci('base', x, y, r),
  lw(`M${x - r * 0.2} ${y - r * 0.9}Q${x + r * 0.3} ${y - r * 0.2} ${x - r * 0.1} ${y + r * 0.8}`, 0.6),
  ...claws(
    'second',
    [
      [x + r * 0.78, y + r * 0.42],
      [x + r * 0.62, y + r * 0.66],
    ],
    r * 0.62,
    jaw,
    0.45,
  ),
];

/** A thin saw-toothed antenna swept back: short segments with a small barb at each joint. */
function antenna(pts: XY[], r: number) {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i] as XY;
    const [bx, by] = pts[i + 1] as XY;
    const seg = ca('second', ax, ay, bx, by, r, r);
    out.push(i === 0 ? seg : sub(seg, 0.45));
    if (i > 0) {
      const l = Math.hypot(bx - ax, by - ay);
      const [ux, uy] = [(bx - ax) / l, (by - ay) / l];
      const [nx, ny] = [-uy, ux];
      out.push(
        sub(
          po(
            'second',
            rd(ax + nx * r * 0.5 - ux * 6),
            rd(ay + ny * r * 0.5 - uy * 6),
            rd(ax + nx * r * 1.45 + ux * 8),
            rd(ay + ny * r * 1.45 + uy * 8),
            rd(ax + ux * 10),
            rd(ay + uy * 10),
          ),
          0.45,
        ),
      );
    }
  }
  return out;
}

const leg = (pts: XY[], r: number) => jointLeg('second', pts, r, { hook: 'second' });
const glossy = { surface: 'glossy' } as const;
const shell = { ...glossy, belly: { fill: 'second', depth: 0.16 } } as const;

const revclick = form({
  id: 'revclick',
  family,
  plan: 'insect',
  surface: 'chitin',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [70, -76],
          [98, -72],
          [108, -9],
        ],
        7.5,
      ),
      ...leg(
        [
          [4, -52],
          [32, -62],
          [40, -9],
        ],
        7.5,
      ),
      ...leg(
        [
          [-40, -52],
          [-62, -62],
          [-74, -9],
        ],
        7.5,
      ),
    ),
    px('wings', 'body', 2, shell, ...elytra(-36, -72, 148, 40, -8)),
    pc(
      'antenna',
      'earN',
      5,
      ...antenna(
        [
          [112, -114],
          [110, -136],
          [96, -154],
          [74, -164],
          [50, -166],
          [28, -160],
        ],
        6,
      ),
    ),
    px('head', 'head', 4, glossy, ...head(100, -92, 27, 40)),
    px('shield', 'head', 3, { ...glossy, role: 'hook' }, ...pronotum(58, -106, 68, -34), spark(24, -110, 16)),
    pc(
      'legs',
      'legFN',
      6,
      ...leg(
        [
          [58, -70],
          [86, -62],
          [92, -9],
        ],
        8.5,
      ),
      ...leg(
        [
          [-8, -48],
          [16, -56],
          [22, -9],
        ],
        8.5,
      ),
      ...leg(
        [
          [-52, -48],
          [-80, -56],
          [-96, -9],
        ],
        8.5,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [98, -98],
      [117, -97],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [100, -92],
  mouth: [120, -74],
  center: [-24, -72],
  k: 0.84,
  dx: -2,
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a shield with two false eye-spots cocked up on a sparking hinge',
});

/** The coiled-spring hinge: metal rings stacked along the neck. */
function coil(a: XY, b: XY, n: number, r: number) {
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const p = el('accent', rd(a[0] + (b[0] - a[0]) * t), rd(a[1] + (b[1] - a[1]) * t), 7, r, ang + 20);
    out.push(i === 0 ? p : sub(p, 0.5));
  }
  return out;
}

const revspool = form({
  id: 'revspool',
  family,
  plan: 'insect',
  surface: 'chitin',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [76, -132],
          [108, -128],
          [128, -146],
        ],
        8.5,
      ),
      ...leg(
        [
          [-4, -90],
          [26, -86],
          [36, -9],
        ],
        8.5,
      ),
      ...leg(
        [
          [-46, -74],
          [-66, -88],
          [-74, -9],
        ],
        8.5,
      ),
    ),
    pc(
      'antennaF',
      'earN',
      2,
      ...antenna(
        [
          [134, -194],
          [126, -216],
          [106, -228],
          [82, -228],
          [62, -220],
        ],
        6.8,
      ),
      spark(42, -226, 15),
    ),
    px('wings', 'body', 3, shell, ...elytra(-26, -92, 168, 50, -20)),
    px('hinge', 'body', 4, { surface: 'metal', role: 'feature' }, ...coil([44, -136], [68, -154], 4, 24)),
    px('head', 'head', 7, glossy, ...head(142, -168, 28, 60)),
    pc(
      'antenna',
      'earN',
      8,
      ...antenna(
        [
          [150, -190],
          [148, -214],
          [132, -232],
          [106, -240],
          [80, -236],
          [58, -226],
        ],
        6.8,
      ),
    ),
    px('shield', 'head', 6, { ...glossy, role: 'hook' }, ...pronotum(102, -176, 70, -42)),
    pc(
      'legs',
      'legFN',
      9,
      ...leg(
        [
          [66, -128],
          [100, -108],
          [128, -120],
        ],
        9.5,
      ),
      ...leg(
        [
          [-18, -82],
          [8, -74],
          [14, -9],
        ],
        9.5,
      ),
      ...leg(
        [
          [-60, -66],
          [-86, -78],
          [-96, -9],
        ],
        9.5,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [138, -176],
      [158, -174],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [142, -168],
  mouth: [162, -146],
  center: [-20, -100],
  k: 0.76,
  dx: -28,
  motion: motion('bob', 'pounce', 0.5, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'reared on a coiled-spring hinge, eye-spot shield high, a spark arcing between long antennae',
});

export default {
  provenance: provenance('content/families/revclick/brief.ts', 'P12', 1),
  arts: growingStages([revclick, revspool], ['revsnap', 1, 1.0117, -7, 1, 'm']),
} satisfies FormArtModule;
