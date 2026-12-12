import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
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

const family = 'tektibun';
const batch = 'art2-d';
/** Warm desert-sand fur and quills, cream quill tips and belly, ember-red sheen, near-black violet tektite glass. */
const palette = {
  base: '#D2A766',
  second: '#F1E4C6',
  accent: '#E5442C',
  extra: '#2E1F3C',
};
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/**
 * The quill dome: short quills lying flat over the back, from angle a0 (front) to a1 (rear),
 * degrees counter-clockwise from facing right. The edge is a row of `n` short flat quill tips
 * `len` long, swept `sweep` degrees towards the rear; the underside follows the flank at `under`.
 */
function dome(
  c: XY,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  n: number,
  len: number,
  sweep: number,
  under: XY,
  tips = 12,
): Prim[] {
  const P = (a: number, l = 0): string => {
    const t = (a * Math.PI) / 180;
    return `${r(c[0] + Math.cos(t) * (rx + l))} ${r(c[1] - Math.sin(t) * (ry + l))}`;
  };
  const pts: string[] = [P(a0)];
  const step = (a1 - a0) / n;
  for (let i = 0; i < n; i++) {
    pts.push(P(a0 + step * (i + 0.5) + sweep, len));
    pts.push(P(a0 + step * (i + 1)));
  }
  const U = `${r(under[0])} ${r(under[1])}`;
  // Pale quill tips: a cream band along the upper rim of the dome (clipped to it).
  const band: string[] = [];
  for (let i = 0; i <= 8; i++) band.push(P(a0 + ((a1 - a0) * i) / 8, len));
  for (let i = 8; i >= 0; i--) band.push(P(a0 + ((a1 - a0) * i) / 8, -tips));
  return [pa('base', `M${pts.join('L')}Q${U} ${P(a0)}Z`), mk(pa('second', `M${band.join('L')}Z`))];
}

/** Quill grain: short swept strokes in rows across the dome (they merge away at icon size). */
const grain = (pts: XY[], l: number): Prim[] =>
  pts.map(([x, y]) => lw(`M${x} ${y}Q${r(x - l * 0.5)} ${r(y - 3)} ${r(x - l)} ${r(y + 2)}`, 0.6));

/**
 * Tektite shards set into the quill dome: glassy near-black teardrops lying with the quills
 * (root x, y, length, angle in degrees); the `hot` ones show a thin ember sheen along their
 * underside, the fire banked inside the glass.
 */
function shards(at: [number, number, number, number, boolean][]): Prim[] {
  const out: Prim[] = [];
  for (const [x, y, l, a, hot] of at) {
    const t = (a * Math.PI) / 180;
    const tip: XY = [r(x + Math.cos(t) * l), r(y - Math.sin(t) * l)];
    if (hot) out.push(sub(lf('accent', r(x - 2), r(y + 6), r(tip[0] + 4), r(tip[1] + 6), 12, 0), 0.3));
    out.push(sub(lf('extra', x, y, tip[0], tip[1], 13, 0), 0.5));
  }
  return out;
}

/**
 * A long-eared desert hedgehog head: a sand skull tapering to a pointed snout, a dark tektite
 * mask over the eyes and down the snout bridge, the sand muzzle tip and a dark nose button.
 */
function head(c: XY, s: number, tip: XY): Prim[] {
  const [x, y] = c;
  return [
    pa(
      'base',
      `M${r(x - s * 0.9)} ${r(y + s * 0.15)}C${r(x - s * 0.9)} ${r(y - s * 0.75)} ${r(x + s * 0.1)} ${r(y - s * 0.95)} ${r(x + s * 0.55)} ${r(y - s * 0.55)}Q${r(tip[0] - s * 0.35)} ${r(tip[1] - s * 0.2)} ${tip[0]} ${tip[1]}Q${r(tip[0] - s * 0.4)} ${r(tip[1] + s * 0.42)} ${r(x + s * 0.2)} ${r(y + s * 0.62)}C${r(x - s * 0.4)} ${r(y + s * 0.75)} ${r(x - s * 0.9)} ${r(y + s * 0.6)} ${r(x - s * 0.9)} ${r(y + s * 0.15)}Z`,
    ),
    // The mask: a dark band around the eyes, running down the snout bridge.
    mk(
      pa(
        'extra',
        `M${r(x - s * 0.35)} ${r(y - s * 0.62)}Q${r(x + s * 0.4)} ${r(y - s * 0.85)} ${r(x + s * 0.75)} ${r(y - s * 0.45)}Q${r(x + s * 0.8)} ${r(y - s * 0.38)} ${r(x + s * 0.8)} ${r(y - s * 0.2)}Q${r(x + s * 0.6)} ${r(y - s * 0.02)} ${r(x + s * 0.2)} ${r(y + s * 0.1)}Q${r(x - s * 0.3)} ${r(y + s * 0.02)} ${r(x - s * 0.35)} ${r(y - s * 0.62)}Z`,
      ),
    ),
    sub(ci('extra', r(tip[0] - 2), tip[1], r(Math.max(7, s * 0.17))), 0.4),
    lw(
      `M${r(tip[0] - s * 0.22)} ${r(tip[1] + s * 0.2)}Q${r(tip[0] - s * 0.6)} ${r(tip[1] + s * 0.42)} ${r(x + s * 0.35)} ${r(y + s * 0.4)}`,
      0.7,
    ),
  ];
}

/** The big upright desert ears, sand outside with a pale inner ear (near ear in front). */
function ears(a: XY, len: number, w: number, lean: number): Prim[] {
  const one = (o: XY, t: XY, ww: number): Prim[] => {
    const m: XY = [r(o[0] + (t[0] - o[0]) * 0.2), r(o[1] + (t[1] - o[1]) * 0.2)];
    const e: XY = [r(t[0] - (t[0] - o[0]) * 0.1), r(t[1] - (t[1] - o[1]) * 0.1)];
    return [
      lf('base', o[0], o[1], t[0], t[1], ww, -2),
      mk(lf('second', m[0], m[1], e[0], e[1], r(ww * 0.4), -2)),
    ];
  };
  // The far ear peeks out behind and a little lower; the near ear stands in front of it.
  const b: XY = [r(a[0] - w * 0.42), r(a[1] + 4)];
  return [
    ...one(b, [r(b[0] + lean - w * 0.3), r(b[1] - len * 0.92)], w * 0.9),
    ...one(a, [r(a[0] + lean), r(a[1] - len)], w),
  ];
}

/** A slim sand leg with a dark clawed paw. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: r(t * 0.72),
    fill: 'base',
    foot: 'paw',
    footFill: 'base',
    toes: 3,
    claws: 'second',
    footLen: r(t * 2.2),
    dir,
  });

const tektibun = form({
  id: 'tektibun',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBN', 1, ...leg([-34, -24], [-38, -16], [-40, -10], 11)),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'second', depth: 0.22 } },
      el('base', -4, -44, 52, 40),
      ca('base', -50, -22, -64, -14, 8, 6),
    ),
    px(
      'quills',
      'body',
      3,
      { role: 'feature' },
      ...dome([-8, -50], 58, 52, 12, 222, 13, 13, 9, [-2, -12]),
      ...grain(
        [
          [-34, -72],
          [-4, -84],
          [-52, -46],
        ],
        12,
      ),
    ),
    px(
      'shards',
      'body',
      4,
      { surface: 'glossy' },
      ...shards([
        [-10, -84, 24, 165, false],
        [-22, -58, 24, 172, true],
      ]),
    ),
    px('earsN', 'earN', 5, { role: 'hook' }, ...ears([44, -64], 50, 34, -4)),
    px('head', 'head', 6, {}, ...head([44, -38], 36, [84, -18])),
    pc(
      'legs',
      'legFN',
      7,
      ...leg([-16, -22], [-18, -14], [-20, -10], 12),
      ...leg([28, -20], [32, -14], [34, -10], 11),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -50],
      [59, -52],
    ],
    size: 16,
  },
  head: [44, -40],
  mouth: [78, -16],
  center: [-6, -48],
  k: 1.35,
  dx: -10,
  dy: -2,
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'big upright desert ears over a dark-masked face, on a hoglet with a flat pale-tipped quill dome set with black tektite shards',
  batch,
});

/** The scout: up on long legs mid-trot, ears tall, a wider dome set with more tektite shards. */
const tektiflare = form({
  id: 'tektiflare',
  family,
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBN',
      1,
      ...leg([-60, -62], [-80, -40], [-92, -12], 16),
      ...leg([40, -62], [58, -38], [70, -12], 15),
    ),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'second', depth: 0.26 } },
      el('base', -10, -84, 80, 38, -8),
      ca('base', -84, -84, -106, -74, 10, 7),
    ),
    px(
      'quills',
      'body',
      3,
      { role: 'feature' },
      ...dome([-16, -86], 82, 52, 20, 194, 16, 15, 9, [-10, -56]),
      ...grain(
        [
          [-60, -106],
          [-20, -120],
          [24, -112],
          [-82, -86],
          [52, -98],
        ],
        16,
      ),
    ),
    px(
      'shards',
      'body',
      4,
      { surface: 'glossy' },
      ...shards([
        [-8, -116, 28, 170, false],
        [-50, -104, 28, 172, false],
        [-34, -80, 28, 176, true],
        [18, -90, 26, 166, true],
      ]),
    ),
    px('earsN', 'earN', 5, { role: 'hook' }, ...ears([88, -156], 64, 40, -14)),
    px('head', 'head', 6, {}, ca('base', 52, -92, 84, -124, 28, 24), ...head([92, -126], 40, [148, -120])),
    pc(
      'legs',
      'legFN',
      7,
      ...leg([-40, -60], [-36, -36], [-48, -12], 17),
      ...leg([60, -62], [86, -40], [104, -14], 16),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [96, -140],
      [112, -142],
    ],
    size: 22,
  },
  head: [92, -128],
  mouth: [142, -114],
  center: [-10, -86],
  k: 0.88,
  dx: -16,
  motion: motion('bob', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'tall desert ears and a dark mask, standing tall on long legs under a wide quill dome set with black tektite shards, ember-lit underneath',
  batch,
});

/** Forged studs: diamond plates of tektite iron set in a lattice over the dome (the iron armour). */
const studs = (at: XY[], s: number): Prim[] =>
  at.map(([x, y]) =>
    sub(po('extra', x, r(y - s), r(x + s * 0.8), y, x, r(y + s * 0.9), r(x - s * 0.8), y), 0.5),
  );

/**
 * The iron branch: braced low and wide on stout legs, head lowered, the quills forged into a
 * smooth ridged dome of sheened meteoric metal with forged seams and a few diamond tektite studs.
 */
const tektiforge = form({
  id: 'tektiforge',
  family,
  plan: 'round',
  cls: 'm',
  palette: { ...palette, second: '#E3DCCF' },
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBN',
      1,
      ...leg([-66, -96], [-80, -56], [-92, -12], 19),
      ...leg([40, -62], [54, -36], [60, -12], 18),
    ),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'second', depth: 0.26 } },
      el('base', -14, -92, 82, 42, 18),
      ca('base', -84, -122, -104, -122, 11, 8),
    ),
    px(
      'quills',
      'body',
      3,
      { surface: 'metal', role: 'hook' },
      ...dome([-24, -108], 84, 70, -4, 200, 18, 10, 4, [-10, -66], 14),
      // Forged plate seams: three ridges arching over the dome.
      lw('M-96 -96Q-40 -170 52 -116', 0.8),
      lw('M-90 -78Q-34 -140 58 -96', 0.8),
    ),
    px(
      'studs',
      'body',
      4,
      { surface: 'metal' },
      ...studs(
        [
          [-50, -150],
          [-6, -152],
          [-62, -110],
          [-14, -116],
        ],
        11,
      ),
    ),
    px('earsN', 'earN', 5, { role: 'feature' }, ...ears([82, -86], 54, 40, -42)),
    px('head', 'head', 6, {}, ...head([92, -52], 44, [146, -16])),
    pc(
      'legs',
      'legFN',
      7,
      ...leg([-42, -92], [-58, -52], [-66, -12], 21),
      ...leg([60, -60], [78, -36], [88, -12], 20),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [96, -66],
      [113, -64],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [92, -54],
  mouth: [138, -14],
  center: [-10, -92],
  k: 0.8,
  dx: -10,
  motion: motion('bob', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'long desert ears swept back over a dark mask, braced low under a smooth ridged quill dome of sheened meteoric metal set with diamond tektite studs',
  batch,
});

export default {
  provenance: provenance('content/families/tektibun/brief.ts', batch, 3),
  arts: growingStages([tektibun, tektiflare, tektiforge], ['tektihop', 4, 1, 3, 0, 'm']),
} satisfies FormArtModule;
