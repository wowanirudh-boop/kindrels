import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'pugrill';
/** Brick-red chitin, sand-tan joints and fingers, sea-teal gill paddles, deep maroon spines. */
const palette = {
  base: '#C8453A',
  second: '#F2D0A4',
  accent: '#2FA39B',
  extra: '#6E2236',
};
const shell = { surface: 'chitin' } as const;
type XY = [number, number];
type P3 = [number, number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/**
 * The stick body: a bead per segment (an ellipse along the segment, `w` half-thick, tapering at
 * both ends) between the listed joints, so each joint shows as a narrow waist with a seam.
 */
function beads(pts: XY[], w: number[]): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i] as XY;
    const [bx, by] = pts[i + 1] as XY;
    const len = Math.hypot(bx - ax, by - ay);
    const ang = r((Math.atan2(by - ay, bx - ax) * 180) / Math.PI);
    const bead = el('base', r((ax + bx) / 2), r((ay + by) / 2), r(len / 2 + 3), w[i] ?? 9, ang);
    out.push(i === 0 ? bead : sub(bead, 0.5));
  }
  return out;
}

/** Dorsal spines along the back of the segments (towards -x of the body line). */
const spines = (pts: [XY, number, number][]) =>
  pts.map(([[x, y], len, ang]) => {
    const a = (ang * Math.PI) / 180;
    const tx = r(x + Math.cos(a) * len);
    const ty = r(y + Math.sin(a) * len);
    return sub(lf('extra', x, y, tx, ty, Math.max(13, len * 0.55)), 0.45);
  });

/** A gill paddle: a small teal oval hanging from a segment. */
const gill = (x: number, y: number, s: number, rot = 0) => sub(el('accent', x, y, r(s * 0.7), s, rot), 0.45);

/**
 * The great grasping claw (gnathopod): an upper arm from the shoulder to the elbow, a broad palm
 * from the elbow to the wrist, maroon spines along its grasping edge and a tan hooked finger folded
 * back along that edge from the wrist (a jack-knife claw, never a club or a pincer).
 */
function gnathopod(shoulder: XY, elbow: XY, wrist: XY, armR: number, palm: number, side: 1 | -1 = 1): Prim[] {
  const [ex, ey] = elbow;
  const [wx, wy] = wrist;
  const len = Math.hypot(wx - ex, wy - ey);
  const ux = (wx - ex) / len;
  const uy = (wy - ey) / len;
  // The grasping edge: the side of the palm the finger folds onto.
  const nx = -uy * side;
  const ny = ux * side;
  const edge = (f: number, off: number): XY => [
    r(ex + ux * len * f + nx * off),
    r(ey + uy * len * f + ny * off),
  ];
  const fingerEnd = edge(0.12, palm * 0.5);
  const spineAt = [edge(0.36, palm * 0.3), edge(0.6, palm * 0.3)];
  const spAng = (Math.atan2(ny, nx) * 180) / Math.PI;
  return [
    ca('base', shoulder[0], shoulder[1], ex, ey, armR, r(armR * 0.9)),
    sub(lf('base', ex, ey, wx, wy, palm, -side * palm * 0.12), 0.55),
    ...claws('extra', spineAt, Math.max(11, palm * 0.32), spAng, -0.2 * side),
    sub(lf('second', wx, wy, fingerEnd[0], fingerEnd[1], Math.max(12, palm * 0.3), side * palm * 0.3), 0.45),
  ];
}

/** A small first claw near the mouth: a short arm and a little palm. */
const smallClaw = (s: XY, e: XY, w: XY, k: number): Prim[] => [
  ca('second', s[0], s[1], e[0], e[1], r(7 * k), r(6.5 * k)),
  sub(lf('second', e[0], e[1], w[0], w[1], r(13 * k)), 0.45),
];

/** Antennae: a long upper pair and a shorter lower pair, each a jointed whip. */
const antennae = (base: XY, a1: XY[], a2: XY[], k: number): Prim[] => [
  ...jointLeg('base', [base, ...a1], r(7.5 * k)),
  ...jointLeg('second', [[base[0] + 4, base[1] + 6], ...a2], r(7 * k)),
];

/** A short hooked hind leg gripping the stalk: jointed, ending in a maroon hook. */
const grip = (pts: XY[], rad: number) => jointLeg('base', pts, rad, { hook: 'extra', knees: true });

/**
 * The foothold: a thin hydroid stalk running diagonally up from the ground, with two short
 * side branchlets, which the hind legs grip.
 */
function stalk(a: XY, b: XY): Prim[] {
  const at = (t: number): XY => [r(a[0] + (b[0] - a[0]) * t), r(a[1] + (b[1] - a[1]) * t)];
  const [p, q] = [at(0.22), at(0.8)];
  return [
    ca('second', a[0], a[1], b[0], b[1], 6.5, 5),
    sub(lf('second', p[0], p[1], p[0] - 6, p[1] - 22, 11, 3), 0.45),
    sub(lf('second', q[0], q[1], q[0] + 10, q[1] + 16, 10, -3), 0.45),
  ];
}

interface Shrimp {
  id: 'pugrill' | 'pugstrike' | 'pugmauler';
  cls: 's' | 'm' | 'l';
  stalk: [XY, XY];
  /** Body joints from the bottom segment up to the neck, and each bead's half-thickness. */
  body: XY[];
  w: number[];
  head: XY;
  hs: number;
  /** Antennae: upper pair (red, long) and lower pair (tan) points after the base. */
  ant: [XY[], XY[]];
  /** Gnathopods: near and far (shoulder, elbow, wrist, arm radius, palm, side). */
  near: [XY, XY, XY, number, number];
  far: [XY, XY, XY, number, number, 1 | -1];
  legsF: XY[];
  legsN: XY[][];
  gills: [number, number, number, number][];
  armour?: boolean;
  k?: number;
  dx?: number;
  eyes: 'round' | 'keen' | 'stern';
  motion: ReturnType<typeof motion>;
  hook: string;
}

function shrimp(o: Shrimp) {
  // Each hind leg's hook lands on top of the stalk.
  const [[sx0, sy0], [sx1, sy1]] = o.stalk;
  const onStalk = (l: XY[]): XY[] => {
    const f = l[l.length - 1] as XY;
    return [...l.slice(0, -1), [f[0], r(sy0 + ((f[0] - sx0) / (sx1 - sx0)) * (sy1 - sy0) - 8)]];
  };
  const [hx, hy] = o.head;
  const ab: XY = [r(hx + o.hs * 0.4), r(hy - o.hs * 0.6)];
  const back = o.body.slice(1, -1);
  return form({
    id: o.id,
    family,
    plan: 'crustacean',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces: [
      px('stalk', 'root', 0, { surface: 'matte' }, ...stalk(...o.stalk)),
      pc('legsF', 'legBF', 1, ...grip(onStalk(o.legsF), 7)),
      pc('clawF', 'armF', 2, ...gnathopod(...o.far)),
      px(
        'body',
        'body',
        3,
        shell,
        ...beads(o.body, o.w),
        ...o.gills.map(([x, y, sz, rot]) => gill(x, y, sz, rot)),
        ...(o.armour
          ? spines(back.map(([x, y], i) => [[r(x - 8), r(y - 6)], 22, -150 + i * 18] as [XY, number, number]))
          : []),
        el('base', hx, hy, o.hs, r(o.hs * 0.78), -10),
      ),
      pc('legs', 'legBN', 4, ...o.legsN.flatMap((l) => grip(onStalk(l), 7.5))),
      px(
        'head',
        'head',
        5,
        shell,
        ...jointLeg('base', [ab, ...o.ant[0]], 6),
        ...jointLeg('second', [[ab[0] + 6, ab[1] + 6], ...o.ant[1]], 5.5),
      ),
      px('claw', 'armN', 6, { role: 'hook' }, ...gnathopod(...o.near)),
      ...(o.armour
        ? [
            pc(
              'plates',
              'body',
              7,
              sub(
                po(
                  'extra',
                  o.near[0][0] - 16,
                  o.near[0][1] + 6,
                  o.near[0][0] - 2,
                  o.near[0][1] - 18,
                  o.near[0][0] + 10,
                  o.near[0][1] + 4,
                ),
                0.45,
              ),
            ),
          ]
        : []),
    ],
    eyes: {
      style: o.eyes,
      at: [
        [r(hx - o.hs * 0.1), r(hy - o.hs * 0.15)],
        [r(hx + o.hs * 0.45), r(hy - o.hs * 0.2)],
      ],
      size: 18,
      iris: 'extra',
    },
    head: o.head,
    mouth: [r(hx + o.hs), r(hy + o.hs * 0.4)],
    center: o.body[Math.floor(o.body.length / 2)] as XY,
    k: o.k ?? 1,
    dx: o.dx ?? 0,
    motion: o.motion,
    anatomy: ['claws', 'legs', 'shell'],
    hook: o.hook,
    batch: 'T23d',
  });
}

/**
 * Pugrill: a squat young skeleton shrimp perched hunched on a hydroid stalk, its short beaded
 * body curled forward, both claws tucked up before its face, two long antennae sweeping up.
 */
const pugrill = shrimp({
  id: 'pugrill',
  cls: 's',
  stalk: [
    [-80, -46],
    [70, -7],
  ],
  body: [
    [-36, -50],
    [-30, -80],
    [-14, -104],
    [8, -118],
    [26, -124],
  ],
  w: [13, 12, 11, 9],
  head: [42, -128],
  hs: 17,
  ant: [
    [
      [66, -156],
      [102, -164],
    ],
    [
      [78, -142],
      [110, -136],
    ],
  ],
  near: [[22, -120], [50, -88], [84, -134], 8, 54],
  far: [[16, -122], [34, -98], [58, -150], 7, 42, 1],
  legsF: [
    [-40, -50],
    [-60, -48],
    [-58, -22],
  ],
  legsN: [
    [
      [-34, -48],
      [-46, -36],
      [-44, -28],
    ],
    [
      [-30, -52],
      [-10, -56],
      [-6, -38],
    ],
  ],
  gills: [
    [-18, -80, 12, -20],
    [-2, -100, 11, -40],
  ],
  eyes: 'round',
  k: 1.1,
  dx: -4,
  motion: motion('sway', 'strike', 0.5, 0.04),
  hook: 'a squat beaded skeleton shrimp perched on a stalk, a big jack-knife claw tucked up before its face',
});

/**
 * Pugstrike: tall and upright on its stalk, six beaded segments and three gill paddles, one claw
 * raised high behind the head and the other forward in a full guard.
 */
const pugstrike = shrimp({
  id: 'pugstrike',
  cls: 'm',
  stalk: [
    [-70, -40],
    [70, -7],
  ],
  body: [
    [-20, -44],
    [-18, -80],
    [-14, -114],
    [-8, -146],
    [0, -174],
    [10, -192],
  ],
  w: [13, 12, 12, 11, 9],
  head: [24, -200],
  hs: 17,
  ant: [
    [
      [44, -218],
      [82, -226],
    ],
    [
      [56, -212],
      [96, -214],
    ],
  ],
  near: [[8, -186], [52, -164], [88, -222], 9, 60],
  far: [[2, -190], [-34, -190], [-50, -230], 8, 52, -1],
  legsF: [
    [-24, -44],
    [-46, -44],
    [-50, -19],
  ],
  legsN: [
    [
      [-18, -42],
      [-30, -28],
      [-34, -24],
    ],
    [
      [-16, -46],
      [4, -50],
      [12, -34],
    ],
  ],
  gills: [
    [-6, -96, 12, -16],
    [-2, -128, 13, -16],
    [4, -160, 12, -16],
  ],
  eyes: 'keen',
  motion: motion('sway', 'strike', 0.45, 0.04),
  hook: 'a tall upright beaded skeleton shrimp on its stalk, two big jack-knife claws raised in a full guard',
});

/**
 * Pugmauler: lunges forward off its stalk, the beaded body slanting low towards the foe, maroon
 * dorsal spines and a trapezoid shoulder plate, the claws grown into massive forearms.
 */
const pugmauler = shrimp({
  id: 'pugmauler',
  cls: 'l',
  stalk: [
    [-108, -40],
    [10, -7],
  ],
  body: [
    [-84, -42],
    [-64, -68],
    [-38, -88],
    [-10, -104],
    [18, -116],
    [38, -124],
  ],
  w: [14, 13, 13, 12, 10],
  head: [54, -130],
  hs: 19,
  ant: [
    [
      [74, -168],
      [100, -198],
    ],
    [
      [86, -150],
      [118, -158],
    ],
  ],
  near: [[34, -120], [68, -84], [104, -146], 10, 64],
  far: [[28, -124], [60, -130], [94, -178], 8, 48, 1],
  legsF: [
    [-88, -42],
    [-108, -40],
    [-100, -15],
  ],
  legsN: [
    [
      [-82, -40],
      [-90, -24],
      [-90, -18],
    ],
    [
      [-78, -44],
      [-58, -46],
      [-52, -28],
    ],
  ],
  gills: [
    [-42, -80, 13, 30],
    [-14, -96, 13, 30],
  ],
  armour: true,
  eyes: 'stern',
  dx: -4,
  motion: motion('sway', 'slam', 0.4, 0.04),
  hook: 'massive hinged jack-knife forearms on a spiked, beaded stick body lunging low off its stalk',
});

export default {
  provenance: provenance('content/families/pugrill/brief.ts', 'T23d', 3),
  arts: [pugrill, pugstrike, pugmauler],
} satisfies FormArtModule;
