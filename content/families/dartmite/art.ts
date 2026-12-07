import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { ca, ci, claws, el, form, lw, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'dartmite';
/** Iridescent green fur, dark teal bands and fangs, burnished steel plates and knee rings, cream palps. */
const palette = { base: '#2FA37A', second: '#1E3B3A', accent: '#B9C6CF', extra: '#F1E7CC' };
const fur = { surface: 'fur' } as const;
const steel = { surface: 'metal' } as const;
const rd = Math.round;

/** A local frame centred on (cx, cy), turned by `rot` degrees: P(u, v) gives the world point. */
const frame = (cx: number, cy: number, rot: number) => {
  const t = (rot * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  return (u: number, v: number): XY => [rd(cx + u * c - v * s), rd(cy + u * s + v * c)];
};

/** Near leg: thick, fuzzy, a cream ring below the knee and a tarsal pad. */
function nearLeg(pts: XY[], r: number): Prim[] {
  const out = aLeg('base', pts, r, { claw: 'base' });
  const [k, j] = [pts[1], pts[2]] as [XY, XY];
  const at = (u: number): [number, number] => [rd(k[0] + (j[0] - k[0]) * u), rd(k[1] + (j[1] - k[1]) * u)];
  const rr = Math.max(5.6, r * 0.88 + 0.8);
  out.splice(2, 0, sub(ca('extra', ...at(0.14), ...at(0.3), rr, rr * 0.95), 0.45));
  return out;
}
/** Far leg: shorter, behind, in the dark band colour so it reads as the shadow side. */
const farLeg = (pts: XY[], r: number) => aLeg('second', pts, r);

/**
 * The boxy head-thorax of a jumping spider: high and square, the back rounded, the front cut flat
 * as a face. Small dark side eyes along the upper flank. `a`, `b` are half width and half height.
 */
function headBox(cx: number, cy: number, a: number, b: number, rot: number): Prim[] {
  const P = frame(cx, cy, rot);
  const f = (u: number, v: number) => P(u, v).join(' ');
  return [
    pa(
      'base',
      `M${f(-a, 0)}C${f(-a, -b * 0.85)} ${f(-a * 0.55, -b)} ${f(0, -b)}C${f(a * 0.6, -b)} ${f(a, -b * 0.8)} ${f(a, -b * 0.3)}L${f(a, b * 0.45)}C${f(a, b)} ${f(a * 0.7, b)} ${f(a * 0.4, b)}L${f(-a * 0.55, b)}C${f(-a, b)} ${f(-a, b * 0.5)} ${f(-a, 0)}Z`,
    ),
    sub(ci('second', ...P(a * 0.18, -b * 0.42), 6), 0.4),
    sub(ci('second', ...P(-a * 0.2, -b * 0.36), 5.5), 0.4),
    lw(`M${f(-a * 0.8, b * 0.25)}Q${f(-a * 0.1, b * 0.55)} ${f(a * 0.45, b * 0.3)}`, 0.55),
  ];
}

/**
 * The riveted steel cap: a curved plate over the top of the head box, from the back to just above
 * the eyes, with a seam and rivets. `t` is the plate's thickness.
 */
function capPlate(cx: number, cy: number, a: number, b: number, rot: number, t: number, n: number): Prim[] {
  const P = frame(cx, cy, rot);
  const f = (u: number, v: number) => P(u, v).join(' ');
  const out: Prim[] = [
    pa(
      'accent',
      `M${f(-a - 10, -b * 0.1)}C${f(-a - 10, -b - 18)} ${f(a * 0.5, -b - 20)} ${f(a + 4, -b * 0.66)}L${f(a - 6, -b * 0.42)}C${f(a * 0.45, -b + t)} ${f(-a + t, -b + t)} ${f(-a + t * 0.5, -b * 0.05)}Z`,
    ),
    lw(`M${f(-a * 0.1, -b)}L${f(-a * 0.14, -b + t - 2)}`, 0.6),
  ];
  const rv: [number, number][] = [
    [-a * 0.8, -b * 0.7],
    [a * 0.36, -b - 6],
    [-a * 0.46, -b - 8],
  ];
  for (const [u, v] of rv.slice(0, n)) out.push(sub(ci('second', ...P(u, v + t * 0.35), 5.5), 0.4));
  return out;
}

/**
 * Fur brow tufts: two dark crests of hair standing up over the front eyes, on the corner of the
 * head box (frame as `headBox`). `len` sets how tall they stand: the crest grows each stage.
 */
function brows(cx: number, cy: number, a: number, b: number, rot: number, len: number): Prim[] {
  const P = frame(cx, cy, rot);
  return [
    sub(tuft('second', P(a * 0.34, -b * 0.96), P(a * 0.4, -b - len * 0.9), 3, Math.max(16, len * 0.7)), 0.45),
    tuft('second', P(a * 0.7, -b * 0.86), P(a * 0.9, -b - len), 3, Math.max(18, len * 0.8)),
  ];
}

/** The face: dark chelicerae with fangs, and a cream fuzzy pedipalp held up in front. */
function face(chel: XY, palp: [XY, XY, XY], r: number): Prim[] {
  const [a, b, c] = palp;
  return [
    ca('second', chel[0], chel[1], chel[0] + 4, chel[1] + 20, r + 2, r),
    ...claws('second', [[chel[0] + 4, chel[1] + 20]], 10, 120, 0.3),
    ca('extra', a[0], a[1], b[0], b[1], r, r),
    sub(ca('extra', b[0], b[1], c[0], c[1], r, r * 0.9), 0.45),
    sub(tuft('extra', [c[0] - 2, c[1] - 6], [c[0] + 10, c[1] + 6], 3, r * 2.2), 0.45),
  ];
}

/** A steel plate on the abdomen with one rivet. */
const aPlate = (x: number, y: number, rx: number, ry: number, rot: number, rivet = true): Prim[] => [
  sub(el('accent', x, y, rx, ry, rot), 0.5),
  ...(rivet ? [sub(ci('second', x + 3, y - 1, 5.5), 0.4)] : []),
];

// Stage 1: a round fuzzy spiderling crouched low; the head box is most of it, eyes huge.
const dartmite = form({
  id: 'dartmite',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'fur',
  batch: 'T23c',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      // Far legs, all from under the head box: the big first leg peeks ahead.
      ...farLeg(
        [
          [56, -64],
          [88, -96],
          [106, -70],
          [106, -30],
        ],
        9,
      ),
      ...farLeg(
        [
          [44, -62],
          [58, -90],
          [68, -58],
          [66, -28],
        ],
        6.5,
      ),
      ...farLeg(
        [
          [30, -62],
          [10, -90],
          [-8, -60],
          [-14, -28],
        ],
        6.5,
      ),
      ...farLeg(
        [
          [20, -64],
          [-22, -94],
          [-50, -62],
          [-48, -28],
        ],
        6.5,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 3, size: 0.16, angle: 70 } },
      el('base', -50, -68, 44, 38, -10),
      sub(tuft('base', [-86, -64], [-98, -60], 3, 20), 0.45),
    ),
    px('body', 'body', 3, { ...fur, belly: { fill: 'second', depth: 0.2 } }, ...headBox(42, -92, 52, 46, 0)),
    px('plate', 'crest', 4, { ...steel, role: 'hook' }, ...capPlate(42, -92, 52, 46, 0, 14, 3)),
    pc(
      'legs',
      'legBN',
      5,
      // Near legs fan out from under the head box; the hind leg runs back under the abdomen.
      ...nearLeg(
        [
          [22, -56],
          [-28, -80],
          [-62, -46],
          [-74, -6],
        ],
        8.5,
      ),
      ...nearLeg(
        [
          [34, -52],
          [18, -84],
          [0, -46],
          [-6, -6],
        ],
        7.5,
      ),
      ...nearLeg(
        [
          [48, -52],
          [62, -80],
          [76, -46],
          [80, -6],
        ],
        7.5,
      ),
      // The big first leg: thick, bent forward ahead of the face.
      ...nearLeg(
        [
          [66, -56],
          [108, -72],
          [120, -44],
          [116, -7],
        ],
        12,
      ),
    ),
    px(
      'face',
      'head',
      6,
      fur,
      ...face(
        [84, -60],
        [
          [90, -66],
          [98, -58],
          [100, -44],
        ],
        6.5,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -98],
      [92, -94],
    ],
    size: 40,
    iris: 'second',
  },
  head: [50, -92],
  mouth: [90, -42],
  center: [-10, -70],
  motion: motion('breathe', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a riveted steel cap over the top of the boxy head, above two huge front eyes',
  dx: -6,
});

// Stage 2: spring-loaded crouch, tilted forward; hind legs folded high, plates on the abdomen, a fur crest.
const dartlunge = form({
  id: 'dartlunge',
  family,
  plan: 'arachnid',
  cls: 'm',
  palette,
  surface: 'fur',
  batch: 'T23c',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      // Far legs: the big first leg lunges ahead with the near one.
      ...farLeg(
        [
          [58, -50],
          [98, -70],
          [118, -46],
          [120, -22],
        ],
        9,
      ),
      ...farLeg(
        [
          [44, -50],
          [62, -80],
          [76, -48],
          [76, -22],
        ],
        7,
      ),
      ...farLeg(
        [
          [30, -52],
          [8, -92],
          [-10, -54],
          [-8, -22],
        ],
        7,
      ),
      ...farLeg(
        [
          [18, -56],
          [-24, -140],
          [-50, -92],
          [-36, -22],
        ],
        7,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 3, size: 0.15, angle: 50 } },
      el('base', -54, -106, 48, 34, -24),
      sub(tuft('base', [-92, -118], [-108, -128], 3, 20), 0.45),
    ),
    px(
      'aplates',
      'tail1',
      3,
      { ...steel, role: 'feature' },
      ...aPlate(-82, -126, 20, 10, -40, false),
      ...aPlate(-52, -138, 20, 10, -18),
      ...aPlate(-22, -132, 18, 10, 8, false),
    ),
    px('body', 'body', 4, { ...fur, belly: { fill: 'second', depth: 0.2 } }, ...headBox(42, -78, 54, 42, 14)),
    px('plate', 'crest', 5, { ...steel, role: 'hook' }, ...capPlate(42, -78, 54, 42, 14, 14, 3)),
    px('brows', 'crest', 5, { ...fur, role: 'feature' }, ...brows(42, -78, 54, 42, 14, 26)),
    pc(
      'legs',
      'legBN',
      6,
      // The hind leg folded high, ready to spring: the knee far above the back, the foot tucked under.
      ...nearLeg(
        [
          [20, -48],
          [-34, -158],
          [-62, -92],
          [-52, -6],
        ],
        9.5,
      ),
      ...nearLeg(
        [
          [32, -44],
          [10, -96],
          [-12, -46],
          [-14, -6],
        ],
        8,
      ),
      ...nearLeg(
        [
          [46, -40],
          [66, -80],
          [84, -42],
          [86, -6],
        ],
        8,
      ),
      // The big first leg thrust forward in the lunge, under and ahead of the face.
      ...nearLeg(
        [
          [62, -36],
          [98, -50],
          [118, -32],
          [116, -9],
        ],
        12.5,
      ),
    ),
    px(
      'face',
      'head',
      7,
      fur,
      ...face(
        [88, -40],
        [
          [94, -50],
          [112, -40],
          [114, -22],
        ],
        7.5,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [76, -86],
      [96, -78],
    ],
    size: 42,
    iris: 'second',
  },
  head: [50, -78],
  mouth: [94, -24],
  center: [-20, -90],
  motion: motion('breathe', 'pounce', 0.65, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a riveted steel cap and a dark fur crest over the forward-tilted head; steel plates over the raised abdomen',
  dx: -2,
});

/** A chrome foreleg raised in display: a furred femur, then plated segments with seam rings and a hooked claw. */
function chromeLeg(pts: XY[], r: number): Prim[] {
  // The femur stays furred; the plating starts at the knee.
  const out = [
    ...aLeg('base', pts.slice(0, 2), r),
    ...aLeg('accent', pts.slice(1), r * 0.82).map((p) => sub(p, 0.45)),
  ];
  for (let i = 1; i + 1 < pts.length; i++) {
    const p = pts[i] as XY;
    const q = pts[i + 1] as XY;
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const rr = r * (1 - (0.36 * (i + 0.5)) / (pts.length - 1));
    const nx = (-(q[1] - p[1]) / l) * rr;
    const ny = ((q[0] - p[0]) / l) * rr;
    out.push(lw(`M${rd(mx + nx)} ${rd(my + ny)}L${rd(mx - nx)} ${rd(my - ny)}`, 0.6));
  }
  const tip = pts[pts.length - 1] as XY;
  out.push(...claws('second', [tip], r * 1.4, -30, 0.4));
  return out;
}

// Stage 3: a big armoured jumper rearing up, first legs raised as chrome forelimbs, a tall crest, bigger eyes.
const dartchrome = form({
  id: 'dartchrome',
  family,
  plan: 'arachnid',
  cls: 'l',
  palette,
  surface: 'fur',
  batch: 'T23c',
  pieces: [
    px(
      'armF',
      'armF',
      1,
      steel,
      ...chromeLeg(
        [
          [56, -116],
          [72, -170],
          [52, -214],
        ],
        9,
      ),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...farLeg(
        [
          [40, -90],
          [70, -116],
          [92, -70],
          [98, -26],
        ],
        8,
      ),
      ...farLeg(
        [
          [16, -86],
          [10, -130],
          [-10, -80],
          [-14, -30],
        ],
        8,
      ),
      ...farLeg(
        [
          [-6, -82],
          [-40, -122],
          [-70, -76],
          [-80, -26],
        ],
        8,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 3, size: 0.14, angle: 80 } },
      el('base', -56, -60, 54, 44, 12),
      sub(tuft('base', [-96, -50], [-112, -46], 3, 22), 0.45),
    ),
    px('aplates', 'tail1', 3, { ...steel, role: 'feature' }, ...aPlate(-62, -100, 20, 10, -6)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.2 } },
      ...headBox(34, -128, 56, 50, -24),
    ),
    px('plate', 'crest', 5, steel, ...capPlate(34, -128, 56, 50, -24, 14, 2)),
    px('brows', 'crest', 5, { ...fur, role: 'feature' }, ...brows(34, -128, 56, 50, -24, 40)),
    pc(
      'legs',
      'legBN',
      6,
      ...nearLeg(
        [
          [-14, -80],
          [-58, -128],
          [-92, -64],
          [-102, -6],
        ],
        10,
      ),
      ...nearLeg(
        [
          [8, -88],
          [-10, -136],
          [-36, -60],
          [-44, -6],
        ],
        9.5,
      ),
      ...nearLeg(
        [
          [34, -92],
          [64, -110],
          [70, -50],
          [70, -6],
        ],
        9.5,
      ),
    ),
    px(
      'face',
      'head',
      7,
      fur,
      ...face(
        [80, -118],
        [
          [86, -124],
          [104, -112],
          [104, -92],
        ],
        8,
      ),
    ),
    px(
      'arm',
      'armN',
      8,
      { ...steel, role: 'hook' },
      ...chromeLeg(
        [
          [72, -96],
          [114, -136],
          [108, -206],
        ],
        11,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [58, -152],
      [80, -139],
    ],
    size: 50,
    iris: 'second',
  },
  head: [40, -134],
  mouth: [88, -100],
  center: [-20, -90],
  motion: motion('breathe', 'pounce', 0.5, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'rears up under a tall fur crest with its first legs raised as thick chrome forelimbs, ringed and clawed',
  dx: 0,
});

export default {
  provenance: provenance('content/families/dartmite/brief.ts', 'T23c', 2),
  arts: [dartmite, dartlunge, dartchrome],
} satisfies FormArtModule;
