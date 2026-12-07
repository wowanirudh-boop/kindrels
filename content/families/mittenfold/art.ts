import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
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
/** Snow-white fur and pale frosted membranes with an ice-blue sheen, slate skin and claws, glowing gold nose-leaf and ear rims, frost white. */
const palette = { base: '#D2E6EC', second: '#5E7480', accent: '#F4C23E', extra: '#F7FBFF' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const P = (p: XY) => `${r1(p[0])} ${r1(p[1])}`;

/** A big leaf ear from `base` to `tip` with a gold rim (the inner ear is gold, edged by the white fur). */
const ear = (base: XY, tip: XY, w: number, bend: number): Prim[] => {
  const m: XY = [base[0] + (tip[0] - base[0]) * 0.1, base[1] + (tip[1] - base[1]) * 0.1];
  return [
    lf('base', base[0], base[1], tip[0], tip[1], w, bend),
    mk(lf('accent', m[0], m[1], tip[0], tip[1], w * 0.62, bend)),
    mk(
      lf(
        'second',
        m[0],
        m[1],
        r1(tip[0] - (tip[0] - base[0]) * 0.2),
        r1(tip[1] - (tip[1] - base[1]) * 0.2),
        w * 0.4,
        bend,
      ),
    ),
  ];
};

/** Icicle fringe points hanging from a point (frost on the ear tip or wing edge). */
const icicle = (x: number, y: number, len: number, lean = 0): Prim =>
  sub(po('extra', x - 6, y - 4, x + 6, y - 4, x + lean, y + len), 0.45);

/** The leaf-shaped gold nose-leaf from the nostrils at `n` up to the lancet tip `t`. */
const noseLeaf = (n: XY, t: XY, w: number): Prim[] => [
  sub(lf('accent', n[0], n[1], t[0], t[1], w, 0), 0.5),
  sub(el('accent', n[0], n[1], w * 0.62, w * 0.42), 0.5),
  lw(`M${P([n[0] - 3, n[1] + 1])}L${P([n[0] - 3, n[1] - 1])}`, 0.7),
  lw(`M${P([n[0] + 3, n[1] + 1])}L${P([n[0] + 3, n[1] - 1])}`, 0.7),
];

/* ---------------------------------------------------------------- stage 1: Mittenfold (xs) */

/**
 * Roosting upside down: the feet grip at the top, the body is wrapped in both wings like a pair of
 * mittens (forearm ridge down each side, a thumb claw at each wrist by the face), and the head hangs
 * at the bottom with its ears pointing down, icicles dripping from their tips.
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
      ca('base', -16, -196, -20, -226, 8, 7),
      ca('base', 16, -196, 20, -226, 8, 7),
      ...claws(
        'second',
        [
          [-26, -228],
          [-18, -230],
        ],
        12,
        -150,
        -0.5,
      ),
      ...claws(
        'second',
        [
          [14, -230],
          [22, -228],
        ],
        12,
        -30,
        0.5,
      ),
    ),
    px(
      'wingF',
      'wingF',
      2,
      { surface: 'matte' },
      pa('base', 'M-6 -206C-50 -204 -70 -160 -66 -122C-62 -92 -46 -76 -26 -72L-4 -110Z'),
      lw('M-14 -196Q-52 -170 -56 -110', 0.7),
      lw('M-24 -150Q-40 -122 -40 -92', 0.6),
    ),
    px(
      'wing',
      'wingN',
      3,
      { surface: 'matte', role: 'hook' },
      pa('base', 'M-12 -206C40 -208 70 -170 68 -128C66 -96 50 -78 26 -72C10 -96 -6 -140 -12 -206Z'),
      ca('base', 8, -200, 58, -130, 9, 8),
      sub(ca('base', 58, -130, 34, -84, 8, 7), 0.5),
      lw('M30 -170Q24 -130 12 -96', 0.6),
      lw('M50 -150Q44 -118 30 -88', 0.6),
      sub(ca('base', -4, -88, 4, -76, 6, 6), 0.5),
      ...claws('extra', [[38, -82]], 12, 120, 0.4),
      ...claws('extra', [[-28, -80]], 12, 60, -0.4),
      icicle(-50, -104, 14),
      icicle(64, -118, 14),
    ),
    px('earF', 'earF', 4, fur, ...ear([-18, -44], [-44, -6], 32, -6), icicle(-44, -10, 12, -2)),
    px(
      'head',
      'head',
      5,
      { ...fur, role: 'feature' },
      ci('base', 0, -60, 38),
      sub(tuft('base', [0, -92], [0, -106], 5, 56), 0.45),
      sub(tuft('extra', [0, -26], [0, -18], 3, 30), 0.45),
      ...noseLeaf([0, -82], [0, -54], 16),
      lw('M-10 -90Q0 -96 10 -90', 0.8),
    ),
    px('ear', 'earN', 6, fur, ...ear([18, -44], [44, -6], 32, 6), icicle(44, -10, 12, 2)),
  ],
  eyes: {
    style: 'round',
    at: [
      [-18, -62],
      [18, -62],
    ],
    size: 22,
  },
  head: [0, -60],
  mouth: [0, -92],
  center: [0, -130],
  dy: -3,
  motion: motion('sway', 'swoop', 0.4, 0.03),
  anatomy: ['wings', 'legs', 'jaws', 'floating'],
  hook: 'a snow-white bat roosting upside down, wrapped in its slate wings like mittens, with a gold nose-leaf and gold-rimmed ears dripping icicles',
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
  const out: Prim[] = [pa('base', d)];
  out.push(ca('base', sh[0], sh[1], wr[0], wr[1], 8, 7));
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
        [-14, -128],
        [-56, -168],
        [
          [-118, -194],
          [-116, -140],
          [-96, -104],
          [-64, -88],
        ],
        [-16, -96],
        -1,
        true,
      ),
    ),
    pc(
      'legs',
      'legBN',
      2,
      ca('base', -10, -84, -18, -50, 8, 7),
      ca('base', 12, -84, 18, -50, 8, 7),
      ...claws('second', [[-18, -48]], 11, 100, 0.3),
      ...claws('second', [[18, -48]], 11, 80, -0.3),
      sub(pa('second', 'M-14 -70Q0 -56 14 -70L10 -86L-10 -86Z'), 0.5),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.2 } },
      el('base', 0, -112, 32, 40),
      sub(tuft('extra', [0, -138], [0, -122], 5, 48), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { surface: 'gel', role: 'hook' },
      ...wing(
        [14, -128],
        [58, -170],
        [
          [120, -198],
          [118, -142],
          [98, -106],
          [66, -90],
        ],
        [18, -96],
        1,
        true,
      ),
    ),
    px('earF', 'earF', 5, fur, ...ear([-16, -176], [-46, -232], 30, 6), icicle(-34, -188, 10, -2)),
    px(
      'head',
      'head',
      6,
      { ...fur, role: 'feature' },
      ci('base', 0, -160, 34),
      sub(tuft('extra', [0, -134], [0, -122], 4, 40), 0.45),
      ...noseLeaf([0, -146], [0, -186], 18),
      lw('M-10 -136Q0 -130 10 -136', 0.8),
    ),
    px('ear', 'earN', 7, fur, ...ear([16, -176], [46, -232], 30, -6), icicle(34, -188, 10, 2)),
  ],
  eyes: {
    style: 'round',
    at: [
      [-16, -162],
      [16, -162],
    ],
    size: 20,
  },
  head: [0, -160],
  mouth: [0, -136],
  center: [0, -120],
  k: 0.95,
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['wings', 'legs', 'jaws', 'floating'],
  hook: 'wide slate wings spread in flight, frost on every finger tip, a glowing gold nose-leaf between gold-rimmed ears',
});

export default {
  provenance: provenance('content/families/mittenfold/brief.ts', 'P09', 2),
  arts: [mittenfold, mittenglow],
} satisfies FormArtModule;
