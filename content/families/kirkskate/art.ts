import type { FormArtModule } from '../../../src/contracts/art';
import { form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'kirkskate';
/** Pale lilac-grey, a moon-pale underside, stained-glass gold light, slate thorns and tendrils. */
const palette = { base: '#B9B2D0', second: '#ECE8F4', accent: '#F0C46A', extra: '#5E5682' };
type XY = [number, number];
const r = (v: number) => Math.round(v);
const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;

/**
 * A tattered edge from `a` to `b`: strands of uneven length (`lens`, fractions of `len`) streaming
 * back towards -x and drifting outward (`sy` -1 up, 1 down), as a ghost's frayed hem.
 */
function tatter(a: XY, b: XY, len: number, lens: number[], sy: 1 | -1) {
  const n = lens.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const e0: XY = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    const e1: XY = [a[0] + ((b[0] - a[0]) * (i + 1)) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n];
    const l = len * (lens[i] ?? 1);
    const t: XY = [e0[0] - l, e0[1] + sy * l * 0.22];
    d += `Q${P([e0[0] - l * 0.5, e0[1] + sy * l * 0.28 + 4])} ${P(t)}Q${P([e1[0] - l * 0.35, e1[1] + sy * 4])} ${P(e1)}`;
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

/** A pointed lancet window of light (a mark): a tall pointed arch standing on (x, y). */
const lancet = (x: number, y: number, w: number, h: number) =>
  mk(
    pa(
      'accent',
      `M${x - w} ${y}L${x - w} ${y - h}Q${x - w} ${r(y - h - w * 1.4)} ${x} ${r(y - h - w * 2.2)}Q${x + w} ${r(y - h - w * 1.4)} ${x + w} ${y - h}L${x + w} ${y}Z`,
    ),
  );

/** Cephalic fins: two small lobes curling down under the pointed snout. */
const lobes = (x: number, y: number, s: number) => [
  lf('base', x - s * 0.5, y + 2, x + s * 0.2, y + s * 0.9, 12, -4),
  sub(lf('base', x - s * 0.1, y, x + s * 0.75, y + s * 0.7, 12, -4), 0.45),
];

/** A curling egg-case tendril (a living hatchling still trailing the threads of its purse). */
const tendril = (pts: [number, number, number][]) => pa('extra', tube(pts));

const kirkskate = form({
  id: 'kirkskate',
  family,
  plan: 'ray',
  cls: 'xs',
  palette,
  pieces: [
    pc(
      'tendrils',
      'tail1',
      0,
      tendril([
        [-20, -196, 5.8],
        [-48, -204, 5.8],
        [-74, -194, 5.8],
        [-98, -202, 5.8],
        [-110, -192, 5.8],
      ]),
      tendril([
        [0, -38, 5.8],
        [-28, -30, 5.8],
        [-54, -42, 5.8],
        [-80, -34, 5.8],
        [-92, -44, 5.8],
      ]),
    ),
    px(
      'tail',
      'tail1',
      1,
      {},
      pa(
        'base',
        tube([
          [-46, -120, 13],
          [-80, -120, 10],
          [-106, -130, 7],
          [-122, -148, 5.6],
        ]),
      ),
      sub(lf('base', -96, -126, -114, -146, 12, -2), 0.45),
      ...thorns(
        [
          [-64, -130],
          [-82, -130],
        ],
        10,
      ),
    ),
    px(
      'disc',
      'body',
      2,
      { role: 'hook', belly: { fill: 'second', depth: 0.16 } },
      disc([124, -124], [-24, -198], [-56, -122], [0, -36], [50, -150], [66, -86], 36, [1, 0.55], [0.6, 1]),
      ...thorns(
        [
          [-30, -132],
          [-12, -136],
          [6, -138],
        ],
        10,
      ),
      lw('M20 -144Q0 -168 -14 -186', 0.6),
      lw('M20 -112Q14 -80 6 -48', 0.6),
      lw('M-6 -110Q-20 -92 -34 -80', 0.6),
      lw('M88 -142Q94 -150 102 -148', 0.7),
    ),
    px('lobes', 'head', 3, {}, ...lobes(110, -116, 24)),
  ],
  eyes: {
    style: 'round',
    at: [
      [54, -138],
      [78, -138],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [64, -130],
  mouth: [112, -112],
  center: [10, -120],
  k: 0.9,
  dx: 8,
  motion: motion('hover', 'swoop', 0.45, 0.05),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a pale flat skate disc with a pointed snout and a frayed hem, a thorny whip tail and trailing egg-case tendrils',
});

const kirkwraith = form({
  id: 'kirkwraith',
  family,
  plan: 'ray',
  cls: 'l',
  palette,
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      {},
      pa(
        'base',
        tube([
          [-62, -124, 15],
          [-96, -120, 11],
          [-122, -102, 7],
          [-130, -74, 5.5],
        ]),
      ),
      sub(lf('base', -118, -106, -132, -82, 12, 3), 0.45),
      ...thorns(
        [
          [-80, -136],
          [-98, -132],
          [-114, -122],
        ],
        10,
      ),
    ),
    px(
      'disc',
      'body',
      2,
      { role: 'hook', belly: { fill: 'second', depth: 0.14 } },
      disc(
        [132, -128],
        [-34, -242],
        [-70, -124],
        [6, -16],
        [56, -170],
        [74, -76],
        56,
        [1, 0.6, 0.85, 0.45],
        [0.5, 0.8, 0.55, 1],
      ),
      lancet(-16, -172, 7, 26),
      lancet(2, -176, 7, 30),
      lancet(4, -58, 7, 26),
      lancet(22, -62, 7, 34),
      lancet(40, -66, 7, 26),
      ...thorns(
        [
          [-44, -136],
          [-24, -140],
          [-4, -142],
        ],
        10,
      ),
      lw('M30 -150Q0 -190 -22 -226', 0.6),
      lw('M-10 -146Q-36 -168 -56 -184', 0.6),
      lw('M60 -112Q40 -70 14 -28', 0.6),
      lw('M-10 -112Q-26 -94 -48 -82', 0.6),
      lw('M96 -144Q102 -152 110 -150', 0.7),
    ),
    px('lobes', 'head', 3, {}, ...lobes(118, -120, 24)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [62, -140],
      [84, -140],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [72, -134],
  mouth: [120, -116],
  center: [10, -126],
  k: 0.88,
  dx: 6,
  motion: motion('hover', 'swoop', 0.3, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a vast flat skate disc with tattered wing edges, lit by pointed lancet windows of stained-glass light, and a thorny whip tail',
});

export default {
  provenance: provenance('content/families/kirkskate/brief.ts', 'P07', 1),
  arts: [kirkskate, kirkwraith],
} satisfies FormArtModule;
