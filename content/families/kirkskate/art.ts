import type { FormArtModule } from '../../../src/contracts/art';
import {
  form,
  hemBand,
  hollowEyes,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  wispTrail,
} from '../../art/plans/kit';

const family = 'kirkskate';
/** Pale lilac-grey, a moon-pale underside and tendrils, stained-glass gold light, slate thorns. */
const palette = { base: '#B9B2D0', second: '#ECE8F4', accent: '#F0C46A', extra: '#5E5682' };
type XY = [number, number];
const r = (v: number) => Math.round(v);
const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;

/**
 * A frayed trailing edge from `a` to `b`: soft wisps of uneven length (`lens`, fractions of `len`)
 * trailing along `dir` (default back towards -x), each curling to one side at its tip (`sy`).
 */
function tatter(a: XY, b: XY, len: number, lens: number[], sy: 1 | -1, dir: XY = [-1, 0]) {
  const n = lens.length;
  const [ux, uy] = dir;
  const [vx, vy] = [uy, -ux];
  const at = (p: XY, u: number, v: number): XY => [p[0] + ux * u + vx * v, p[1] + uy * u + vy * v];
  let d = '';
  for (let i = 0; i < n; i++) {
    const e0: XY = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    const e1: XY = [a[0] + ((b[0] - a[0]) * (i + 1)) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n];
    const l = len * (lens[i] ?? 1);
    const tip = at(e0, l, sy * l * 0.42);
    d += `C${P(at(e0, l * 0.45, -sy * l * 0.05))} ${P(at(tip, -l * 0.05, -sy * l * 0.32))} ${P(tip)}`;
    d += `C${P(at(tip, -l * 0.3, sy * l * 0.02))} ${P(at(e1, l * 0.4, sy * l * 0.15))} ${P(e1)}`;
  }
  return d;
}

/**
 * The flat skate disc seen from above and in front: a pointed snout `s`, the far wing tip `f`, the
 * tail root `t` and the near wing tip `n`; leading edges bowed through `bf` and `bn`, trailing
 * edges tattered.
 */
const disc = (s: XY, f: XY, t: XY, n: XY, bf: XY, bn: XY, len: number, lf0: number[], ln0: number[]) =>
  pa(
    'base',
    `M${P(s)}Q${P(bf)} ${P(f)}${tatter(f, t, len, lf0, -1)}${tatter(t, n, len, ln0, 1)}Q${P(bn)} ${P(s)}Z`,
  );

/** Thorns along a line: small slate triangles leaning back, as sub-parts. */
const thorns = (pts: XY[], s: number) =>
  pts.map(([x, y]) =>
    sub(po('extra', x - s * 0.6, y + 2, x - s * 0.5, y - s * 1.1, x + s * 0.55, y + 2), 0.4),
  );

/**
 * A pointed-arch patch of window light lying on the wing (a pale mark): standing on (x, y), `w`
 * half-wide and `h` tall to the springing of the arch, sheared by `sh` as light falling at a slant.
 */
function lancet(x: number, y: number, w: number, h: number, sh = -0.3) {
  const q = (px: number, py: number) => `${r(px + sh * (py - y))} ${r(py)}`;
  const top = y - h - w * 2.2;
  return mk(
    pa(
      'second',
      `M${q(x - w, y)}L${q(x - w, y - h)}Q${q(x - w, y - h - w * 1.4)} ${q(x, top)}Q${q(x + w, y - h - w * 1.4)} ${q(x + w, y - h)}L${q(x + w, y)}Z`,
    ),
  );
}

/** The raised body ridge down the middle of the disc, from behind the snout to the tail root. */
const ridge = (x0: number, x1: number, y: number, h: number) =>
  sub(
    pa(
      'base',
      `M${x0} ${y}Q${r(x0 + (x1 - x0) * 0.35)} ${y - h * 1.2} ${r(x0 + (x1 - x0) * 0.75)} ${r(y - h * 0.7)}Q${r(x1 - (x1 - x0) * 0.08)} ${r(y - h * 0.3)} ${x1} ${y - 4}Q${r(x0 + (x1 - x0) * 0.7)} ${r(y + h * 0.45)} ${x0} ${y}Z`,
    ),
    0.35,
  );

/** Pelvic fin lobes at the tail root, above and below. */
const pelvic = (x: number, y: number, s: number) => [
  sub(lf('base', x, y - 6, x - s, y - s * 0.75, s * 0.62, -4), 0.45),
  sub(lf('base', x, y + 6, x - s, y + s * 0.8, s * 0.62, 4), 0.45),
];

/**
 * A long whip tail through `pts` with a thorn row, its tip fraying into a ghost wisp of three
 * curling lobes that drifts from `wisp[0]` towards `wisp[1]` and on past it.
 */
const tail = (pts: [number, number, number][], th: XY[], wisp: [XY, XY], w = 14) => {
  const [a, b] = wisp;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  const half = w * 1.1;
  const back: XY = [a[0] - ux * w, a[1] - uy * w];
  return [
    wispTrail(
      'base',
      [r(back[0] - uy * half), r(back[1] + ux * half)],
      [r(back[0] + uy * half), r(back[1] - ux * half)],
      l * 1.9,
      {
        angle: (Math.atan2(uy, ux) * 180) / Math.PI,
        lobes: 3,
        curl: 1,
      },
    ),
    pa('base', tube(pts)),
    ...thorns(th, 10),
  ];
};

/** Cephalic fins: two small lobes curling down under the pointed snout. */
const lobes = (x: number, y: number, s: number) => [
  lf('base', x - s * 0.5, y + 2, x + s * 0.2, y + s * 0.9, 14, -4),
  sub(lf('base', x - s * 0.1, y, x + s * 0.75, y + s * 0.7, 14, -4), 0.45),
];

/** A curling egg-case tendril (a living hatchling still trailing the threads of its purse). */
const tendril = (pts: [number, number, number][]) => pa('second', tube(pts));

const kirkskate = form({
  id: 'kirkskate',
  family,
  plan: 'ray',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'tendrils',
      'tail2',
      0,
      tendril([
        [-20, -192, 5.8],
        [-48, -200, 5.8],
        [-74, -190, 5.8],
        [-98, -198, 5.8],
        [-110, -188, 5.8],
      ]),
      tendril([
        [4, -56, 5.8],
        [-24, -46, 5.8],
        [-50, -58, 5.8],
        [-76, -50, 5.8],
        [-88, -60, 5.8],
      ]),
    ),
    px(
      'tail',
      'tail1',
      1,
      {},
      ...pelvic(-50, -124, 26),
      ...tail(
        [
          [-48, -124, 12],
          [-82, -132, 9],
          [-112, -146, 7.5],
          [-134, -150, 6.5],
        ],
        [
          [-66, -134],
          [-88, -142],
          [-108, -150],
        ],
        [
          [-132, -150],
          [-160, -160],
        ],
      ),
    ),
    px(
      'disc',
      'body',
      2,
      { role: 'hook', belly: { fill: 'second', depth: 0.18 } },
      disc([124, -126], [-22, -196], [-54, -124], [4, -58], [52, -150], [72, -92], 30, [1, 0.6], [0.65, 1]),
      ridge(-50, 110, -126, 22),
      ...thorns(
        [
          [-30, -138],
          [-10, -142],
          [10, -144],
        ],
        10,
      ),
      lw('M20 -150Q0 -170 -12 -186', 0.6),
      lw('M20 -112Q14 -90 8 -70', 0.6),
      lw('M90 -146Q96 -154 104 -152', 0.7),
      hemBand('second', -80, 60, -84, 60, { n: 3, h: 8 }),
    ),
    px('lobes', 'head', 3, {}, ...lobes(110, -118, 24)),
  ],
  eyes: hollowEyes({
    style: 'round',
    at: [
      [54, -142],
      [78, -142],
    ],
    size: 30,
    iris: 'extra',
  }),
  head: [64, -134],
  mouth: [112, -114],
  center: [10, -122],
  k: 0.8,
  dx: 16,
  motion: motion('hover', 'swoop', 0.45, 0.05),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a pale skate disc with a raised ridge, a pointed snout and soft wisping edges, a thorny whip tail and trailing egg-case tendrils',
});

/**
 * Kirkhaunt rears upright like a spire: snout up, wing tips raised high on both sides, its pale
 * underside (nostrils, mouth, gill slits) turned to the viewer; the wisps hang down like a shroud.
 */
const kirkhaunt = form({
  id: 'kirkhaunt',
  family,
  plan: 'ray',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      {},
      sub(lf('base', -6, -104, -46, -76, 22, -5), 0.45),
      sub(lf('base', 6, -104, 46, -76, 22, 5), 0.45),
      ...tail(
        [
          [0, -100, 14],
          [8, -70, 11],
          [-6, -42, 9],
          [-36, -30, 7.5],
          [-58, -40, 6.5],
        ],
        [
          [4, -78],
          [-2, -52],
          [-30, -34],
        ],
        [
          [-56, -40],
          [-86, -56],
        ],
        16,
      ),
    ),
    px(
      'disc',
      'body',
      2,
      { role: 'hook' },
      pa(
        'base',
        `M0 -268Q46 -206 132 -244${tatter([132, -244], [0, -100], 44, [0.8, 1, 0.7, 0.9], 1, [0.28, 0.96])}${tatter([0, -100], [-132, -244], 44, [0.9, 0.7, 1, 0.8], 1, [-0.28, 0.96])}Q-46 -206 0 -268Z`,
      ),
      sub(pa('second', 'M0 -250Q30 -220 34 -170Q30 -122 0 -108Q-30 -122 -34 -170Q-30 -220 0 -250Z'), 0.35),
      lancet(-96, -214, 6, 14, 0),
      lancet(-76, -204, 7, 20, 0),
      lancet(76, -204, 7, 20, 0),
      lancet(96, -214, 6, 14, 0),
      ln('M-14 -190Q0 -182 14 -190'),
      ...[-162, -150, -138, -126].flatMap((y) => [
        lw(`M-22 ${y}Q-14 ${y - 3} -8 ${y}`, 0.6),
        lw(`M22 ${y}Q14 ${y - 3} 8 ${y}`, 0.6),
      ]),
      ...thorns(
        [
          [-20, -244],
          [20, -244],
        ],
        9,
      ),
      hemBand('second', -150, 150, -150, 120, { n: 5, h: 10 }),
    ),
  ],
  eyes: hollowEyes({
    style: 'oval',
    at: [
      [-15, -216],
      [15, -216],
    ],
    size: 27,
    iris: 'accent',
  }),
  head: [0, -214],
  mouth: [0, -188],
  center: [0, -172],
  k: 0.7,
  motion: motion('hover', 'swoop', 0.3, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a skate reared upright like a spire, wing tips raised high and wisps hanging like a shroud, its pale underside face and arched window light turned to the viewer',
});

export default {
  provenance: provenance('content/families/kirkskate/brief.ts', 'P07', 1),
  arts: [kirkskate, kirkhaunt],
} satisfies FormArtModule;
