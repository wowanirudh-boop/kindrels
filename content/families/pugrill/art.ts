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
const palette = { base: '#C8453A', second: '#F2D0A4', accent: '#2FA39B', extra: '#6E2236' };
const shell = { surface: 'chitin' } as const;
type XY = [number, number];
type P3 = [number, number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/**
 * The stick body: one capsule per segment between the listed joints (x, y, radius), each later
 * segment a sub-part so every joint shows a seam, with a tan joint knob between segments.
 */
function stick(pts: P3[]): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay, ar] = pts[i] as P3;
    const [bx, by, br] = pts[i + 1] as P3;
    const seg = ca('base', ax, ay, bx, by, ar, br);
    out.push(i === 0 ? seg : sub(seg, 0.5));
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

/** The perch: a flat sea stone the hind hooks clamp onto. */
const stone = (cx: number, rx: number, ry: number): Prim[] => [
  po(
    'second',
    r(cx - rx),
    0,
    r(cx - rx * 0.92),
    r(-ry * 0.9),
    r(cx - rx * 0.5),
    r(-ry * 1.9),
    r(cx + rx * 0.2),
    r(-ry * 2),
    r(cx + rx * 0.8),
    r(-ry * 1.4),
    r(cx + rx),
    0,
  ),
  lw(`M${r(cx - rx * 0.3)} ${r(-ry * 1.6)}L${r(cx - rx * 0.1)} ${r(-ry * 0.7)}`, 0.7),
];

/** A hooked hind leg gripping the ground: jointed, ending in a maroon hook. */
const grip = (pts: XY[], rad: number) => jointLeg('base', pts, rad, { hook: 'extra', knees: true });

const pugrill = form({
  id: 'pugrill',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    px('stone', 'root', 0, { surface: 'stone' }, ...stone(-14, 56, 18)),
    pc(
      'legsF',
      'legBF',
      1,
      ...grip(
        [
          [-12, -58],
          [-50, -58],
          [-62, -30],
        ],
        8,
      ),
    ),
    pc('clawF', 'armF', 2, ...gnathopod([0, -132], [20, -126], [30, -176], 9, 32)),
    px(
      'body',
      'body',
      3,
      shell,
      ...stick([
        [-14, -50, 16],
        [-10, -78, 14],
        [-6, -104, 13],
        [0, -128, 14],
        [8, -150, 13],
      ]),
      gill(6, -90, 14, -20),
      gill(10, -116, 14, -20),
      el('base', 24, -166, 28, 20, -24),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...grip(
        [
          [-10, -54],
          [18, -50],
          [34, -32],
        ],
        8.5,
      ),
      ...grip(
        [
          [-16, -66],
          [-40, -76],
          [-36, -34],
        ],
        8,
      ),
    ),
    px(
      'head',
      'head',
      5,
      shell,
      ...antennae(
        [40, -178],
        [
          [52, -204],
          [68, -222],
        ],
        [
          [64, -188],
          [86, -186],
        ],
        1,
      ),
      ...smallClaw([38, -156], [50, -146], [60, -160], 1),
    ),
    px('claw', 'armN', 6, { role: 'hook' }, ...gnathopod([10, -134], [56, -120], [76, -186], 10, 42)),
  ],
  eyes: {
    style: 'round',
    at: [
      [26, -172],
      [42, -174],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [24, -166],
  mouth: [44, -152],
  center: [0, -104],
  k: 1.0,
  dx: 2,
  motion: motion('sway', 'strike', 0.5, 0.04),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a gaunt stick-segmented shrimp standing upright on a stone, a big hinged jack-knife claw raised in guard',
  batch: 'P11',
});

const pugstrike = form({
  id: 'pugstrike',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    px('stone', 'root', 0, { surface: 'stone' }, ...stone(-6, 96, 18)),
    pc(
      'legsF',
      'legBF',
      1,
      ...grip(
        [
          [-14, -60],
          [-70, -68],
          [-100, -32],
        ],
        9,
      ),
    ),
    pc('clawF', 'armF', 2, ...gnathopod([4, -178], [-30, -192], [-30, -254], 11, 42, -1)),
    px(
      'body',
      'body',
      3,
      shell,
      ...stick([
        [-14, -52, 17],
        [-12, -80, 15],
        [-8, -106, 14],
        [-4, -130, 14],
        [0, -154, 15],
        [6, -178, 14],
        [14, -198, 13],
      ]),
      gill(0, -94, 13, -16),
      gill(4, -118, 15, -16),
      gill(8, -142, 15, -16),
      el('base', 30, -212, 28, 20, -24),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...grip(
        [
          [-12, -56],
          [40, -60],
          [82, -32],
        ],
        9.5,
      ),
      ...grip(
        [
          [-18, -70],
          [-48, -90],
          [-58, -34],
        ],
        9,
      ),
    ),
    px(
      'head',
      'head',
      5,
      shell,
      ...antennae(
        [46, -224],
        [
          [60, -248],
          [80, -262],
        ],
        [
          [72, -232],
          [96, -226],
        ],
        1.1,
      ),
      ...smallClaw([46, -202], [62, -196], [72, -214], 1.1),
    ),
    px('claw', 'armN', 6, { role: 'hook' }, ...gnathopod([16, -178], [72, -168], [96, -238], 11, 48)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [30, -218],
      [48, -220],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [30, -212],
  mouth: [52, -198],
  center: [0, -124],
  k: 0.82,
  dx: 4,
  motion: motion('sway', 'strike', 0.45, 0.04),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a tall stick-segmented shrimp braced wide on its stone, two big jack-knife claws raised high',
  batch: 'P11',
});

const pugmauler = form({
  id: 'pugmauler',
  family,
  plan: 'crustacean',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    px('stone', 'root', 0, { surface: 'stone' }, ...stone(-80, 60, 19)),
    pc(
      'legsF',
      'legBF',
      1,
      ...grip(
        [
          [-80, -70],
          [-122, -70],
          [-132, -36],
        ],
        10,
      ),
    ),
    pc('clawF', 'armF', 2, ...gnathopod([20, -144], [58, -152], [96, -204], 13, 50)),
    px(
      'body',
      'body',
      3,
      shell,
      ...stick([
        [-80, -66, 19],
        [-64, -90, 18],
        [-44, -110, 17],
        [-20, -126, 18],
        [6, -138, 18],
        [30, -148, 17],
      ]),
      ...spines([
        [[-72, -92], 24, -150],
        [[-52, -114], 26, -130],
        [[-28, -132], 26, -115],
        [[-2, -146], 24, -100],
      ]),
      gill(-40, -92, 14, 30),
      gill(-14, -108, 14, 30),
      el('base', 54, -160, 30, 22, -6),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...grip(
        [
          [-76, -64],
          [-36, -56],
          [-24, -34],
        ],
        10.5,
      ),
      ...grip(
        [
          [-84, -80],
          [-108, -96],
          [-104, -36],
        ],
        10,
      ),
    ),
    px(
      'head',
      'head',
      5,
      shell,
      ...antennae(
        [76, -172],
        [
          [96, -194],
          [120, -204],
        ],
        [
          [100, -180],
          [124, -172],
        ],
        1.2,
      ),
      ...smallClaw([76, -148], [92, -140], [104, -154], 1.2),
    ),
    px('claw', 'armN', 6, { role: 'hook' }, ...gnathopod([34, -140], [80, -110], [128, -172], 16, 64)),
    pc(
      'plates',
      'body',
      7,
      sub(po('extra', 22, -130, 40, -158, 54, -134), 0.45),
      lw('M-66 -74Q-56 -64 -46 -70', 0.7),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [46, -168],
      [66, -170],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [54, -160],
  mouth: [80, -146],
  center: [-20, -110],
  k: 0.8,
  dx: 0,
  motion: motion('sway', 'slam', 0.4, 0.04),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'massive hinged jack-knife forearms on a spiked, armoured stick body crouched in a lunge off its stone',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/pugrill/brief.ts', 'P11', 2),
  arts: [pugrill, pugstrike, pugmauler],
} satisfies FormArtModule;
