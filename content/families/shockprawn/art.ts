import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'shockprawn';
/** Vivid orange armour, teal legs, scales and fan, electric yellow ridges, cream undersides. */
const palette = { base: '#E07A3A', second: '#2E8C8A', accent: '#FFE14A', extra: '#FBEBD0' };
const shell = { surface: 'chitin' } as const;

const r = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** A zigzag ridge: a thin polygon band with sharp mitred turns, as a sub-part over its piece. */
function zig(pts: XY[], w: number, fill: 'accent' | 'second' = 'accent'): Prim {
  const L: number[] = [];
  const R: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const nx = (-(by - ay) / l) * (w / 2);
    const ny = ((bx - ax) / l) * (w / 2);
    L.push(r(x + nx), r(y + ny));
    R.unshift(r(y - ny));
    R.unshift(r(x - nx));
  }
  return sub(po(fill, ...L, ...R), 0.4);
}

/** A four-point spark at the striking face of a club. */
const spark = (x: number, y: number, s: number): Prim =>
  sub(
    po(
      'accent',
      x,
      y - s,
      x + s * 0.28,
      y - s * 0.28,
      x + s,
      y,
      x + s * 0.28,
      y + s * 0.28,
      x,
      y + s,
      x - s * 0.28,
      y + s * 0.28,
      x - s,
      y,
      x - s * 0.28,
      y - s * 0.28,
    ),
    0.4,
  );

/**
 * A raptorial club arm folded under the head: the upper arm from the shoulder to the elbow, the
 * heavy rounded club (the fist) at the elbow with a zigzag ridge and a spark on its striking face.
 */
function club(sh: XY, elb: XY, rad: number, armR: number, sparkS: number): Prim[] {
  const [ex, ey] = elb;
  const R = rad;
  return [
    ca('base', sh[0], sh[1], ex - R * 0.4, ey - R * 0.1, armR, armR * 0.9),
    // The club: a heavy rounded fist with its striking heel forward.
    el('base', r(ex), r(ey), r(R * 1.1), r(R * 0.92), -14),
    // The folded dactyl curls round the front and underside like the fingers of a fist.
    sub(
      pa(
        'second',
        `M${r(ex - R * 0.7)} ${r(ey + R * 0.66)}Q${r(ex + R * 0.6)} ${r(ey + R * 1.05)} ${r(ex + R * 1.0)} ${r(ey + R * 0.12)}Q${r(ex + R * 1.08)} ${r(ey - R * 0.3)} ${r(ex + R * 0.86)} ${r(ey - R * 0.56)}Q${r(ex + R * 0.5)} ${r(ey + R * 0.42)} ${r(ex - R * 0.7)} ${r(ey + R * 0.66)}Z`,
      ),
      0.45,
    ),
    lw(`M${r(ex + R * 0.5)} ${r(ey + R * 0.42)}L${r(ex + R * 0.78)} ${r(ey + R * 0.64)}`, 0.7),
    lw(`M${r(ex + R * 0.74)} ${r(ey + R * 0.02)}L${r(ex + R * 1.02)} ${r(ey + R * 0.12)}`, 0.7),
    zig(
      [
        [ex - R * 0.8, ey - R * 0.1],
        [ex - R * 0.45, ey - R * 0.52],
        [ex - R * 0.1, ey - R * 0.12],
        [ex + R * 0.25, ey - R * 0.6],
      ],
      Math.max(14, R * 0.4),
    ),
    ...(sparkS > 0 ? [spark(r(ex + R * 1.45), r(ey - R * 0.55), sparkS)] : []),
  ];
}

/** An antennal scale: a flat teal paddle with a zigzag yellow edge ridge. */
function scale(base: XY, tip: XY, w: number): Prim[] {
  const [bx, by] = base;
  const [tx, ty] = tip;
  const at = (t: number, s: number): XY => {
    const dx = tx - bx;
    const dy = ty - by;
    const l = Math.hypot(dx, dy) || 1;
    return [bx + dx * t + (-dy / l) * s, by + dy * t + (dx / l) * s];
  };
  return [
    lf('second', bx, by, tx, ty, w, 4),
    zig([at(0.25, -w * 0.12), at(0.45, w * 0.14), at(0.62, -w * 0.12), at(0.8, w * 0.1)], 12.5),
  ];
}

/** A segmented abdomen: a tube along `pts` with a seam across each segment joint. */
function abdomen(pts: [number, number, number][], seams: number[]): Prim[] {
  const out: Prim[] = [pa('base', tube(pts))];
  for (const i of seams) {
    const a = pts[i - 1] as [number, number, number];
    const b = pts[i] as [number, number, number];
    const c = pts[i + 1] as [number, number, number];
    const dx = c[0] - a[0];
    const dy = c[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    out.push(
      lw(
        `M${r(b[0] + nx * b[2] * 0.95)} ${r(b[1] + ny * b[2] * 0.95)}Q${r(b[0] - dx * 0.08)} ${r(b[1] - dy * 0.08)} ${r(b[0] - nx * b[2] * 0.95)} ${r(b[1] - ny * b[2] * 0.95)}`,
        0.8,
      ),
    );
  }
  return out;
}

/** A tail fan: a central telson and two uropods on each side, with a spine line on each. */
function fan(x: number, y: number, s: number, ang: number): Prim[] {
  const out: Prim[] = [];
  for (const [da, len, f] of [
    [-38, 1, 'second'],
    [38, 1, 'second'],
    [-14, 1.1, 'second'],
    [14, 1.05, 'second'],
    [0, 0.9, 'base'],
  ] as [number, number, 'second' | 'base'][]) {
    const a = ((ang + da) * Math.PI) / 180;
    out.push(
      sub(lf(f, x, y, r(x + Math.cos(a) * s * len), r(y + Math.sin(a) * s * len), r(s * 0.42), 0), 0.45),
    );
  }
  return out;
}

const shockprawn = form({
  id: 'shockprawn',
  family,
  plan: 'crustacean',
  surface: 'chitin',
  cls: 's',
  palette,
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      shell,
      ...jointLeg(
        'second',
        [
          [-6, -66],
          [10, -42],
          [-4, -14],
        ],
        7.5,
        { hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [20, -82],
          [38, -52],
          [26, -14],
        ],
        7.5,
        { hook: 'second' },
      ),
    ),
    px('clawF', 'armF', 2, shell, ...club([50, -116], [66, -86], 22, 8, 0)),
    px('tail', 'tail1', 2, shell, ...fan(-94, -24, 46, 196)),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'extra', depth: 0.16 } },
      ...abdomen(
        [
          [-94, -22, 12],
          [-72, -28, 18],
          [-48, -40, 23],
          [-24, -58, 27],
          [-2, -78, 29],
          [18, -96, 28],
        ],
        [1, 2, 3, 4],
      ),
      sub(pa('base', 'M-4 -104C6 -136 40 -156 68 -152L80 -128C64 -108 34 -92 8 -84Z'), 0.6),
      lw('M8 -116Q34 -144 66 -146', 0.6),
      sub(lf('second', -44, -24, -54, -4, 12, 0), 0.4),
      sub(lf('second', -20, -38, -28, -14, 12, 0), 0.4),
    ),
    px(
      'legs',
      'legBN',
      4,
      shell,
      ...jointLeg(
        'second',
        [
          [6, -72],
          [24, -46],
          [10, -14],
        ],
        7.5,
        { hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [32, -86],
          [52, -56],
          [42, -14],
        ],
        7.5,
        { hook: 'second' },
      ),
    ),
    px(
      'head',
      'head',
      5,
      { ...shell, role: 'feature' },
      ca('base', 66, -146, 62, -164, 7, 6),
      ca('base', 80, -144, 86, -162, 7, 6),
      ca('second', 96, -146, 116, -194, 7, 6.5),
      ...scale([82, -134], [128, -164], 18),
      el('base', 76, -134, 18, 14, -10),
    ),
    px('claw', 'armN', 6, { ...shell, role: 'hook' }, ...club([62, -118], [84, -82], 30, 11, 16)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [60, -172],
      [90, -168],
    ],
    size: 30,
    iris: 'second',
  },
  head: [74, -136],
  mouth: [94, -120],
  center: [0, -80],
  k: 0.83,
  dx: -4,
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'folded raptorial club fists with yellow zigzag ridges that spark on impact',
  batch: 'P13',
});

const smashprawn = form({
  id: 'smashprawn',
  family,
  plan: 'crustacean',
  surface: 'chitin',
  cls: 'm',
  palette,
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      shell,
      ...jointLeg(
        'second',
        [
          [-14, -70],
          [4, -44],
          [-10, -14],
        ],
        8.5,
        { hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [10, -90],
          [32, -60],
          [20, -14],
        ],
        8.5,
        { hook: 'second' },
      ),
    ),
    px('clawF', 'armF', 2, shell, ...club([26, -138], [48, -98], 30, 11, 0)),
    px('tail', 'tail1', 2, shell, ...fan(-84, -24, 54, 194)),
    px(
      'spines',
      'crest',
      3.2,
      { ...shell, role: 'feature' },
      po(
        'base',
        -72,
        -37,
        -87,
        -59,
        -55,
        -55,
        -70,
        -80,
        -38,
        -80,
        -55,
        -107,
        -26,
        -109,
        -44,
        -135,
        -16,
        -136,
        -10,
        -131,
        -20,
        -104,
        -32,
        -75,
        -49,
        -50,
        -66,
        -32,
      ),
      zig(
        [
          [-77, -41],
          [-73, -54],
          [-46, -68],
          [-41, -102],
          [-21, -122],
          [-20, -140],
        ],
        13.5,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...shell, belly: { fill: 'extra', depth: 0.16 } },
      ...abdomen(
        [
          [-84, -22, 14],
          [-62, -28, 22],
          [-40, -42, 28],
          [-20, -64, 32],
          [-6, -92, 34],
          [2, -120, 32],
        ],
        [1, 2, 3, 4],
      ),
      sub(pa('base', 'M-26 -126C-16 -164 18 -186 46 -180L60 -152C46 -130 14 -110 -12 -98Z'), 0.6),
      lw('M-14 -134Q14 -170 44 -174', 0.6),
      sub(lf('second', -36, -26, -46, -6, 13, 0), 0.4),
      sub(lf('second', -14, -40, -22, -16, 13, 0), 0.4),
    ),
    px(
      'legs',
      'legBN',
      4,
      shell,
      ...jointLeg(
        'second',
        [
          [0, -80],
          [24, -50],
          [8, -14],
        ],
        8.5,
        { hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [22, -96],
          [48, -64],
          [36, -14],
        ],
        8.5,
        { hook: 'second' },
      ),
    ),
    px(
      'head',
      'head',
      5,
      { ...shell, role: 'feature' },
      ca('base', 48, -176, 44, -196, 8, 7.5),
      ca('base', 62, -174, 68, -194, 8, 7.5),
      ca('second', 80, -172, 102, -228, 7.5, 7),
      ...scale([64, -164], [118, -198], 22),
      el('base', 58, -164, 22, 17, -12),
    ),
    px('claw', 'armN', 6, { ...shell, role: 'hook' }, ...club([42, -142], [80, -104], 40, 14, 20)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [42, -204],
      [70, -200],
    ],
    size: 32,
    iris: 'second',
  },
  head: [58, -166],
  mouth: [78, -150],
  center: [-10, -90],
  k: 0.79,
  dx: -2,
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'huge raised club fists with yellow zigzag ridges that spark on impact',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/shockprawn/brief.ts', 'P13', 1),
  arts: [shockprawn, smashprawn],
} satisfies FormArtModule;
