import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'mittenfold';
/** Pale frost-grey fur, ice-blue ears and wing membranes, a glowing gold nose-leaf (the only gold), frost white. */
const palette = { base: '#D3DAE0', second: '#7FB6D6', accent: '#F4C23E', extra: '#F7FBFF' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const P = (p: XY) => `${r1(p[0])} ${r1(p[1])}`;

/** A point `u` along a→b and `o` across it. */
const at = (a: XY, b: XY, u: number, o: number): XY => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = -(b[1] - a[1]) / l;
  const ny = (b[0] - a[0]) / l;
  return [r1(a[0] + (b[0] - a[0]) * u + nx * o), r1(a[1] + (b[1] - a[1]) * u + ny * o)];
};

/** A tall, narrow ice-blue ear from `base` to `tip` with a frost-white inner fold. */
const ear = (base: XY, tip: XY, w: number, bend: number): Prim[] => [
  lf('second', base[0], base[1], tip[0], tip[1], w, bend),
  mk(lf('extra', ...at(base, tip, 0.14, 0), ...at(base, tip, 0.78, 0), w * 0.46, bend)),
];

/** Icicle hanging from a point (frost on the ear tip or wing edge). */
const icicle = (x: number, y: number, len: number, lean = 0): Prim =>
  sub(po('extra', x - 6, y - 4, x + 6, y - 4, x + lean, y + len), 0.45);

/**
 * The gold nose-leaf: a small horseshoe round the nostrils at `n`, a narrow shaft and a tall
 * spearhead with a diamond point at `t`, like a lance.
 */
const lance = (n: XY, t: XY, w: number): Prim[] => {
  const sh = 6;
  const pts = [
    at(n, t, 0.12, -sh),
    at(n, t, 0.5, -sh),
    at(n, t, 0.62, -w),
    t,
    at(n, t, 0.62, w),
    at(n, t, 0.5, sh),
    at(n, t, 0.12, sh),
  ];
  return [
    sub(po('accent', ...pts.flat()), 0.5),
    sub(el('accent', n[0], n[1], w * 0.75, w * 0.5), 0.5),
    lw(`M${P(at(n, t, 0.5, 0))}L${P(at(n, t, 0.9, 0))}`, 0.6),
  ];
};

/* ---------------------------------------------------------------- stage 1: Mittenfold (xs) */

/**
 * Roosting upside down: the feet grip at the top, the slim body is wrapped in both ice-blue wings
 * like a pair of mittens (a forearm ridge down each side, a thumb claw at each wrist by the face),
 * and the head hangs at the bottom: ears pointing down with icicles, the gold lance between them.
 */
const mittenfold = form({
  id: 'mittenfold',
  family,
  batch: 'P09',
  plan: 'chiropter',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'feet',
      'legBN',
      1,
      ca('base', -10, -200, -14, -228, 7, 6),
      ca('base', 10, -200, 14, -228, 7, 6),
      ...claws('second', [[-18, -230]], 12, -150, -0.5),
      ...claws('second', [[16, -232]], 12, -30, 0.5),
    ),
    px(
      'wingF',
      'wingF',
      2,
      { surface: 'matte' },
      pa('second', 'M-4 -212C-34 -206 -46 -170 -44 -132C-42 -110 -34 -96 -22 -90L-4 -120Z'),
      lw('M-12 -200Q-36 -168 -36 -120', 0.7),
    ),
    px(
      'wing',
      'wingN',
      3,
      { surface: 'matte', role: 'hook' },
      pa('second', 'M-10 -212C26 -212 46 -180 44 -140C42 -114 34 -98 20 -90C6 -110 -6 -150 -10 -212Z'),
      ca('second', 6, -206, 38, -138, 8, 7),
      sub(ca('second', 38, -138, 24, -98, 7, 6), 0.5),
      lw('M22 -180Q18 -140 8 -110', 0.6),
      ...claws('extra', [[26, -94]], 12, 120, 0.4),
      ...claws('extra', [[-24, -92]], 12, 60, -0.4),
      icicle(-38, -116, 14),
      icicle(40, -126, 14),
    ),
    px('earF', 'earF', 4, fur, ...ear([-14, -60], [-40, -8], 24, -4), icicle(-40, -10, 12, -2)),
    px(
      'head',
      'head',
      5,
      { ...fur, role: 'feature' },
      el('base', 0, -72, 27, 32),
      sub(tuft('base', [0, -100], [0, -112], 4, 40), 0.45),
      ...lance([0, -86], [0, -22], 12),
      lw('M-9 -96Q0 -101 9 -96', 0.8),
    ),
    px('ear', 'earN', 6, fur, ...ear([14, -60], [40, -8], 24, 4), icicle(40, -10, 12, 2)),
  ],
  eyes: {
    style: 'round',
    at: [
      [-14, -72],
      [14, -72],
    ],
    size: 19,
  },
  head: [0, -72],
  mouth: [0, -98],
  center: [0, -150],
  k: 0.97,
  dy: -2,
  motion: motion('sway', 'swoop', 0.4, 0.03),
  anatomy: ['wings', 'legs', 'jaws', 'floating'],
  hook: 'a slim frost-grey bat roosting upside down, wrapped in ice-blue wings like mittens, a tall gold lance of a nose-leaf pointing down between icicle-tipped ears',
});

/* ---------------------------------------------------------------- stage 2: Mittenglow (m) */

/**
 * A wide scalloped wing from the wrist to four finger tips; the trailing edge scallops back to the
 * flank. `dir` 1 spreads right, -1 left. Finger bones as fine lines, a thumb claw at the wrist and
 * frost icicles on the finger tips.
 */
function wing(sh: XY, wr: XY, tips: XY[], flank: XY, dir: 1 | -1, near: boolean): Prim[] {
  let d = `M${P(sh)}L${P(wr)}`;
  const t0 = tips[0] as XY;
  d += `L${P(t0)}`;
  for (let i = 1; i < tips.length; i++) {
    const a = tips[i - 1] as XY;
    const b = tips[i] as XY;
    const mx = (a[0] + b[0]) / 2 - dir * 10;
    const my = (a[1] + b[1]) / 2 - 2;
    d += `Q${P([mx, my])} ${P(b)}`;
  }
  const last = tips[tips.length - 1] as XY;
  d += `Q${P([(last[0] + flank[0]) / 2 + dir * 4, (last[1] + flank[1]) / 2 - 18])} ${P(flank)}Z`;
  const out: Prim[] = [pa('second', d)];
  out.push(ca('base', sh[0], sh[1], wr[0], wr[1], 7, 6));
  for (const t of tips) out.push(lw(`M${P(wr)}L${P(t)}`, 0.75));
  if (near) {
    out.push(...claws('extra', [[wr[0] + dir * 2, wr[1] - 4]], 12, dir === 1 ? -70 : -110, dir * 0.4));
    for (const t of tips.slice(1)) out.push(icicle(t[0], t[1] + 2, 12, dir * 2));
  }
  return out;
}

const mittenglow = form({
  id: 'mittenglow',
  family,
  batch: 'P09',
  plan: 'chiropter',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { surface: 'gel', role: 'feature' },
      ...wing(
        [-12, -130],
        [-52, -172],
        [
          [-120, -200],
          [-118, -146],
          [-98, -108],
          [-62, -90],
        ],
        [-14, -92],
        -1,
        true,
      ),
    ),
    pc(
      'legs',
      'legBN',
      2,
      ca('base', -8, -84, -16, -46, 7, 6),
      ca('base', 8, -84, 16, -46, 7, 6),
      ...claws('second', [[-16, -44]], 11, 100, 0.3),
      ...claws('second', [[16, -44]], 11, 80, -0.3),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.2 } },
      el('base', 0, -116, 22, 42),
      sub(tuft('extra', [0, -140], [0, -126], 4, 34), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'gel', role: 'hook' },
      ...wing(
        [12, -130],
        [54, -174],
        [
          [122, -202],
          [120, -148],
          [100, -110],
          [64, -92],
        ],
        [16, -92],
        1,
        true,
      ),
    ),
    px('earF', 'earF', 5, fur, ...ear([-12, -176], [-38, -234], 24, 4), icicle(-36, -234, 10, -2)),
    px(
      'head',
      'head',
      6,
      { ...fur, role: 'feature' },
      el('base', 0, -160, 26, 30),
      sub(tuft('extra', [0, -136], [0, -126], 4, 32), 0.45),
      ...lance([0, -150], [0, -236], 12),
      lw('M-9 -138Q0 -133 9 -138', 0.8),
    ),
    px('ear', 'earN', 7, fur, ...ear([12, -176], [38, -234], 24, -4), icicle(36, -234, 10, 2)),
  ],
  eyes: {
    style: 'round',
    at: [
      [-14, -164],
      [14, -164],
    ],
    size: 19,
  },
  head: [0, -160],
  mouth: [0, -136],
  center: [0, -120],
  k: 0.95,
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['wings', 'legs', 'jaws', 'floating'],
  hook: 'wide ice-blue wings spread in flight, frost on every finger tip, a tall gold lance of a nose-leaf rising between narrow ice-blue ears',
});

export default {
  provenance: provenance('content/families/mittenfold/brief.ts', 'P09', 3),
  arts: growingStages([mittenfold, mittenglow], ['mittencurl', 0, 0.9118, 14, 0, 'm']),
} satisfies FormArtModule;
