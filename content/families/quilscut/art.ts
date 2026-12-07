import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, el, form, jointLeg, lf, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

type XY = [number, number];
const family = 'quilscut';
/** Blue-green shell, a cream underside, orange-red spines and claw fingers, navy in the shadows. */
const palette = { base: '#2E9E8C', second: '#F2D7B0', accent: '#EE5A36', extra: '#2B4A73' };
const r = (v: number) => Math.round(v);

/**
 * The spiny king-crab carapace: a broad shield (centre c, size w x h, tilted `rot` degrees, upper
 * edge towards -y) whose upper rim bristles with `n` spines of length `sp`.
 */
function carapace(c: XY, w: number, h: number, rot: number, sp: number): Prim[] {
  const base: XY[] = [
    [0, 1],
    [-0.6, 0.85],
    [-1, 0.15],
    [-0.9, -0.5],
    [-0.45, -0.95],
    [0, -0.85],
    [0.45, -0.95],
    [0.9, -0.5],
    [1, 0.15],
    [0.6, 0.85],
  ];
  const a = (rot * Math.PI) / 180;
  const T = ([u, v]: XY): XY => {
    const [x, y] = [(u * w) / 2, (v * h) / 2];
    return [r(c[0] + x * Math.cos(a) - y * Math.sin(a)), r(c[1] + x * Math.sin(a) + y * Math.cos(a))];
  };
  const out: number[] = [];
  const spikes: Prim[] = [];
  base.forEach((p, i) => {
    const q = base[(i + 1) % base.length] as XY;
    out.push(...T(p));
    // Spines on the upper rim (from the left flank over the top to the right flank).
    if (i >= 1 && i <= 8) {
      const m: XY = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const l = Math.hypot(m[0], m[1] * (h / w)) || 1;
      const s = (sp / w) * 2;
      const [b0, b1, tip] = [
        T([m[0] + (p[0] - m[0]) * 0.35, m[1] + (p[1] - m[1]) * 0.35]),
        T([m[0] + (q[0] - m[0]) * 0.35, m[1] + (q[1] - m[1]) * 0.35]),
        T([m[0] + (m[0] / l) * s, m[1] + ((m[1] / l) * s * w) / h]),
      ];
      spikes.push(sub(po('accent', ...b0, ...tip, ...b1), 0.4));
    }
  });
  return [po('base', ...out), ...spikes];
}

/**
 * A claw from the shoulder through the elbow to a heavy palm of size `s`: the fixed finger and the
 * hinged dactyl point on along the forearm, orange-tipped, with knuckle spines on the palm.
 */
function claw(f: 'base' | 'extra', sh: XY, elb: XY, palm: XY, s: number): Prim[] {
  const [dx, dy] = [palm[0] - elb[0], palm[1] - elb[1]];
  const l = Math.hypot(dx, dy) || 1;
  const [ux, uy, vx, vy] = [dx / l, dy / l, -dy / l, dx / l];
  const at = (u: number, v: number): XY => [
    r(palm[0] + ux * u * s + vx * v * s),
    r(palm[1] + uy * u * s + vy * v * s),
  ];
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const [t1, t2, k1, k2, k3] = [
    at(1.7, 0.12),
    at(1.55, -0.42),
    at(-0.2, -0.8),
    at(0.3, -0.8),
    at(0.15, -0.95),
  ];
  return [
    ca(f, sh[0], sh[1], elb[0], elb[1], s * 0.42, s * 0.38),
    sub(ca(f, elb[0], elb[1], palm[0], palm[1], s * 0.4, s * 0.5), 0.45),
    sub(lf('accent', ...at(0.6, 0.3), ...t1, Math.max(17, s * 0.55), 3), 0.45),
    sub(lf('accent', ...at(0.5, -0.4), ...t2, Math.max(17, s * 0.58), -4), 0.45),
    sub(el(f, palm[0], palm[1], s, s * 0.72, ang), 0.45),
    sub(po('accent', ...k1, ...k3, ...k2), 0.4),
  ];
}

/** A long spiny walking leg (hip, knee, foot) with a spine on the knee. */
const leg = (f: 'base' | 'extra', pts: XY[], w: number): Prim[] => {
  const k = pts[1] as XY;
  const foot = pts[pts.length - 1] as XY;
  const p2 = [...pts.slice(0, -1), [foot[0], -Math.round(w * 0.8)] as XY];
  return [
    ...jointLeg(f, p2, w, { knees: true }),
    sub(po('accent', k[0] - 6, k[1] - 4, k[0], k[1] - 18, k[0] + 6, k[1] - 4), 0.4),
  ];
};

/** Eyes on short stalks above the front rim, with a pair of small antennae. */
const stalks = (a: XY, b: XY, h: number): Prim[] => [
  ca('base', a[0], a[1], a[0] - 2, a[1] - h, 9, 8.5),
  ca('base', b[0], b[1], b[0] + 2, b[1] - h, 9, 8.5),
  lw(`M${b[0] + 6} ${b[1] - 4}Q${b[0] + 24} ${b[1] - 20} ${b[0] + 34} ${b[1] - 10}`, 0.8),
];

const quilscut = form({
  id: 'quilscut',
  family,
  plan: 'crustacean',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        'base',
        [
          [-40, -60],
          [-78, -84],
          [-92, -4],
        ],
        8.5,
      ),
      ...leg(
        'base',
        [
          [-58, -54],
          [-96, -66],
          [-112, -4],
        ],
        8,
      ),
      ...leg(
        'base',
        [
          [40, -64],
          [80, -86],
          [100, -4],
        ],
        8.5,
      ),
    ),
    pc('clawF', 'armF', 2, ...claw('base', [30, -82], [56, -116], [70, -146], 18)),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.28 } }, ...carapace([0, -86], 136, 84, 0, 13)),
    pc(
      'legs',
      'legBN',
      4,
      ...leg(
        'base',
        [
          [-16, -58],
          [-46, -80],
          [-62, -4],
        ],
        9,
      ),
      ...leg(
        'base',
        [
          [12, -56],
          [44, -76],
          [58, -4],
        ],
        9,
      ),
      ...leg(
        'base',
        [
          [-40, -58],
          [-76, -70],
          [-90, -4],
        ],
        9,
      ),
    ),
    pc('claw', 'armN', 5, ...claw('base', [52, -72], [88, -86], [98, -128], 22)),
    pc('head', 'head', 6, ...stalks([30, -118], [52, -114], 16)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [28, -136],
      [54, -132],
    ],
    size: 22,
  },
  head: [42, -118],
  mouth: [64, -80],
  center: [0, -86],
  k: 0.9,
  motion: motion('bob', 'strike', 0.55, 0.035),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a spiny blue-green king-crab shield bristling with orange spines, held low on short legs with two small fists up',
});

const quilgrip = form({
  id: 'quilgrip',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        'base',
        [
          [-36, -132],
          [-86, -186],
          [-116, -4],
        ],
        9.5,
      ),
      ...leg(
        'base',
        [
          [-54, -124],
          [-108, -164],
          [-140, -4],
        ],
        9.5,
      ),
      ...leg(
        'base',
        [
          [30, -134],
          [80, -184],
          [108, -4],
        ],
        9.5,
      ),
    ),
    pc('clawF', 'armF', 2, ...claw('base', [40, -150], [80, -172], [106, -206], 22)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.26 } },
      ...carapace([-4, -158], 140, 92, -6, 16),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...leg(
        'base',
        [
          [-12, -122],
          [-56, -168],
          [-82, -4],
        ],
        10,
      ),
      ...leg(
        'base',
        [
          [16, -122],
          [62, -164],
          [78, -4],
        ],
        10,
      ),
      ...leg(
        'base',
        [
          [-44, -126],
          [-96, -148],
          [-122, -4],
        ],
        10,
      ),
    ),
    pc('claw', 'armN', 5, ...claw('base', [50, -132], [96, -130], [120, -160], 28)),
    pc('head', 'head', 6, ...stalks([30, -196], [54, -194], 18)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [26, -216],
      [56, -214],
    ],
    size: 26,
    lidFill: 'base',
  },
  head: [42, -196],
  mouth: [66, -150],
  center: [-4, -158],
  k: 0.72,
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a spiny king crab stalking high on long kneed legs, a heavy orange-tipped crusher claw thrust forward in a grappler guard',
});

const quilclinch = form({
  id: 'quilclinch',
  family,
  plan: 'crustacean',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        'base',
        [
          [-30, -96],
          [-96, -120],
          [-126, -4],
        ],
        12.5,
      ),
      ...leg(
        'base',
        [
          [-40, -120],
          [-108, -164],
          [-150, -4],
        ],
        12,
      ),
    ),
    pc('clawF', 'armF', 2, ...claw('base', [-24, -226], [-74, -262], [-60, -318], 30)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      ...carapace([0, -180], 132, 170, 12, 20),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...leg(
        'base',
        [
          [16, -96],
          [80, -116],
          [112, -4],
        ],
        12,
      ),
      ...leg(
        'base',
        [
          [-6, -90],
          [26, -60],
          [34, -4],
        ],
        12,
      ),
      ...leg(
        'base',
        [
          [-26, -88],
          [-60, -60],
          [-76, -4],
        ],
        11.5,
      ),
    ),
    pc('claw', 'armN', 5, ...claw('base', [40, -214], [104, -236], [118, -300], 38)),
    pc('head', 'head', 6, ...stalks([2, -262], [30, -258], 18)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [-2, -284],
      [32, -280],
    ],
    size: 31,
    lidFill: 'base',
  },
  head: [16, -262],
  mouth: [34, -226],
  center: [0, -180],
  k: 0.6,
  motion: motion('bob', 'slam', 0.35, 0.025),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a king crab reared upright on planted legs, its spiny shield tall as a tower and both claws raised overhead to slam, the crusher huge',
});

export default {
  provenance: provenance('content/families/quilscut/brief.ts', 'P07', 1),
  arts: [quilscut, quilgrip, quilclinch],
} satisfies FormArtModule;
