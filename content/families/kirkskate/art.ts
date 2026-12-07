import type { FormArtModule } from '../../../src/contracts/art';
import { form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'kirkskate';
/** Pale lilac-grey, a moon-pale underside, stained-glass gold light, slate thorns and tendrils. */
const palette = { base: '#B9B2D0', second: '#ECE8F4', accent: '#F0C46A', extra: '#5E5682' };
type XY = [number, number];
const r = (v: number) => Math.round(v);
const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;

/**
 * A frayed trailing edge from `a` to `b`: soft wisps of uneven length (`lens`, fractions of `len`)
 * trailing back towards -x, each curling outward at its tip (`sy` -1 up, 1 down).
 */
function tatter(a: XY, b: XY, len: number, lens: number[], sy: 1 | -1) {
  const n = lens.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const e0: XY = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    const e1: XY = [a[0] + ((b[0] - a[0]) * (i + 1)) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n];
    const l = len * (lens[i] ?? 1);
    const tip: XY = [e0[0] - l, e0[1] + sy * l * 0.42];
    d += `C${P([e0[0] - l * 0.45, e0[1] - sy * l * 0.05])} ${P([tip[0] + l * 0.05, tip[1] - sy * l * 0.32])} ${P(tip)}`;
    d += `C${P([tip[0] + l * 0.3, tip[1] + sy * l * 0.02])} ${P([e1[0] - l * 0.4, e1[1] + sy * l * 0.15])} ${P(e1)}`;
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

/** A long whip tail through `pts` with a thorn row and a wispy tip. */
const tail = (pts: [number, number, number][], th: XY[], wisp: [XY, XY]) => [
  pa('base', tube(pts)),
  lf('base', wisp[0][0], wisp[0][1], wisp[1][0], wisp[1][1], 14, 6),
  sub(lf('base', wisp[0][0], wisp[0][1], r(wisp[1][0] + 6), r(wisp[1][1] + 16), 14, -5), 0.45),
  ...thorns(th, 10),
];

/** Cephalic fins: two small lobes curling down under the pointed snout. */
const lobes = (x: number, y: number, s: number) => [
  lf('base', x - s * 0.5, y + 2, x + s * 0.2, y + s * 0.9, 14, -4),
  sub(lf('base', x - s * 0.1, y, x + s * 0.75, y + s * 0.7, 14, -4), 0.45),
];

/** A curling egg-case tendril (a living hatchling still trailing the threads of its purse). */
const tendril = (pts: [number, number, number][]) => pa('extra', tube(pts));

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
    ),
    px('lobes', 'head', 3, {}, ...lobes(110, -118, 24)),
  ],
  eyes: {
    style: 'round',
    at: [
      [54, -142],
      [78, -142],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [64, -134],
  mouth: [112, -114],
  center: [10, -122],
  k: 0.8,
  dx: 16,
  motion: motion('hover', 'swoop', 0.45, 0.05),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a pale skate disc with a raised ridge, a pointed snout and soft wisping edges, a thorny whip tail and trailing egg-case tendrils',
});

const kirkwraith = form({
  id: 'kirkwraith',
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
      ...pelvic(-62, -128, 32),
      ...tail(
        [
          [-60, -128, 14],
          [-100, -136, 11],
          [-134, -152, 8.5],
          [-160, -158, 7],
        ],
        [
          [-80, -140],
          [-102, -148],
          [-124, -160],
        ],
        [
          [-158, -158],
          [-190, -168],
        ],
      ),
    ),
    px(
      'disc',
      'body',
      2,
      { role: 'hook', belly: { fill: 'second', depth: 0.16 } },
      disc(
        [132, -130],
        [-30, -244],
        [-66, -128],
        [10, -42],
        [56, -172],
        [82, -82],
        50,
        [1, 0.65, 0.85, 0.5],
        [0.55, 0.8, 0.6, 1],
      ),
      ridge(-62, 118, -130, 26),
      lancet(-6, -176, 7, 22),
      lancet(12, -182, 7, 26),
      lancet(8, -64, 8, 24),
      lancet(28, -70, 8, 30),
      lancet(48, -76, 8, 24),
      ...thorns(
        [
          [-40, -144],
          [-18, -148],
          [4, -150],
        ],
        10,
      ),
      lw('M30 -156Q2 -194 -20 -228', 0.6),
      lw('M-10 -150Q-36 -170 -54 -186', 0.6),
      lw('M60 -114Q40 -84 20 -56', 0.6),
      lw('M100 -150Q106 -158 114 -156', 0.7),
    ),
    px('lobes', 'head', 3, {}, ...lobes(118, -122, 24)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [62, -146],
      [84, -146],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [72, -138],
  mouth: [120, -118],
  center: [10, -128],
  k: 0.73,
  dx: 20,
  motion: motion('hover', 'swoop', 0.3, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a vast skate disc with soft wisping wing edges, pale pointed-arch window light lying on its wings, and a long thorny whip tail',
});

export default {
  provenance: provenance('content/families/kirkskate/brief.ts', 'P07', 1),
  arts: [kirkskate, kirkwraith],
} satisfies FormArtModule;
