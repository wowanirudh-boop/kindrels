import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'threnwhelp';
const batch = 'P14';
/** Mourning lavender hide, pale veil membranes and ribs, lantern teal glow, dusk-violet shadow. */
const palette = { base: '#6E64B0', second: '#E6E2F5', accent: '#6FE0C8', extra: '#2C2850' };
type XY = [number, number];
type Pts = [number, number, number][];
const r = Math.round;
const lerp = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;

/**
 * A tattered veil wing: humerus from the shoulder S to the elbow, forearm to the wrist W with a
 * thumb claw, three finger bones to the tips; between the tips the trailing hem scallops in towards
 * the wrist with two torn notches per scallop, ending on the body at E. `glow` draws the finger
 * bones as teal glow lines (marks) instead of plain seams.
 */
function wing(S: XY, elbow: XY, W: XY, tips: [XY, XY, XY], E: XY, t: number, glow: number) {
  let d = `M${P(S)}L${P(elbow)}L${P(W)}L${P(tips[0])}`;
  const pts = [tips[0], tips[1], tips[2], E];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as XY;
    const b = pts[i] as XY;
    const at = (u: number, k: number) => P(lerp(lerp(a, b, u), W, k));
    d += `Q${at(0.15, 0.2)} ${at(0.32, 0.24)}L${at(0.38, 0.12)}Q${at(0.5, 0.3)} ${at(0.64, 0.24)}L${at(0.7, 0.1)}Q${at(0.86, 0.14)} ${P(b)}`;
  }
  const out = [pa('second', `${d}Z`)];
  for (const p of tips)
    out.push(
      glow
        ? mk(ca('accent', W[0], W[1], ...lerp(W, p, 0.9), glow, glow))
        : lw(`M${P(W)}L${P(lerp(W, p, 0.82))}`, 1.1),
    );
  out.push(ca('base', S[0], S[1], elbow[0], elbow[1], t, t * 0.85));
  out.push(sub(ca('base', elbow[0], elbow[1], W[0], W[1], t * 0.85, t * 0.8), 0.5));
  if (glow) out.push(...claws('second', [[W[0] + 2, W[1] - t * 0.6]], t * 1.8, -80, 0.3));
  return out;
}

/** A clawed drake leg with a bent knee or hock and a tapering shin (claws on the near side). */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, near: boolean) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.6,
    fill: 'base',
    foot: 'paw',
    footFill: near ? 'base' : 'extra',
    toes: near ? 2 : 0,
    ...(near ? { claws: 'second' as const } : {}),
    footLen: t * 2.2,
    haunch: near,
  });

/**
 * A smoky wisp tail: a tapering tube whose tip breaks into pale S-curled smoke tongues
 * (drawn relative to the tip at (x, y), scaled by s).
 */
const wisp = (pts: Pts, x: number, y: number, s: number) => {
  const Q = (u: number, v: number) => `${r(x + u * s)} ${r(y + v * s)}`;
  return [
    pa('base', tube(pts)),
    sub(
      pa(
        'second',
        `M${Q(4, 10)}C${Q(-22, -4)} ${Q(10, -26)} ${Q(-6, -48)}C${Q(20, -36)} ${Q(18, -18)} ${Q(24, -12)}C${Q(24, -30)} ${Q(40, -38)} ${Q(44, -56)}C${Q(52, -30)} ${Q(40, -2)} ${Q(22, 14)}Z`,
      ),
      0.45,
    ),
  ];
};

/** Ribbed chest seams over a pale chest plate. */
const ribs = (x: number, y: number, rx: number, ry: number, _g: number) => [
  sub(el('second', x, y, rx, ry, -24), 0.5),
  ...[0, 1, 2].map((i) => {
    const yy = y - ry * 0.55 + ry * 0.55 * i;
    return lw(`M${r(x - rx * 0.6)} ${r(yy - 4)}Q${r(x)} ${r(yy + 6)} ${r(x + rx * 0.65)} ${r(yy - 6)}`, 0.7);
  }),
];

/** A raised foreleg clawing the air: upper arm, forearm and a hooked paw (for the rearing adult). */
const raisedArm = (sh: XY, el2: XY, paw: XY, t: number, near: boolean) => [
  ca('base', sh[0], sh[1], el2[0], el2[1], t, t * 0.8),
  sub(ca(near ? 'base' : 'extra', el2[0], el2[1], paw[0], paw[1], t * 0.8, t * 0.7), 0.5),
  ...(near
    ? claws(
        'second',
        [
          [paw[0] + t * 0.4, paw[1] - t * 0.3],
          [paw[0] + t * 0.6, paw[1] + t * 0.3],
        ],
        t * 1.1,
        60,
        0.4,
      )
    : []),
];

const threnwhelp = form({
  id: 'threnwhelp',
  family,
  batch,
  plan: 'drake',
  cls: 's',
  palette,
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [4, -122],
        [14, -156],
        [2, -184],
        [
          [-30, -212],
          [-50, -186],
          [-40, -150],
        ],
        [-14, -118],
        8,
        0,
      ),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...leg([-46, -60], [-14, -34], [-22, -18], 17, false),
      ...leg([14, -96], [20, -56], [18, -18], 16, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      {},
      ...wisp(
        [
          [-50, -52, 18],
          [-84, -24, 14],
          [-118, -16, 11],
          [-136, -34, 9],
        ],
        -138,
        -40,
        0.9,
      ),
    ),
    pc(
      'body',
      'body',
      4,
      el('base', -8, -80, 44, 58, 22),
      ca('base', 18, -118, 32, -140, 24, 22),
      ...ribs(18, -92, 20, 30, 3.6),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...leg([-32, -58], [4, -32], [-4, -16], 18, true),
      ...leg([30, -94], [36, -54], [36, -16], 16, true),
    ),
    px(
      'wing',
      'wingN',
      6,
      { role: 'hook' },
      ...wing(
        [-14, -116],
        [-24, -154],
        [-48, -176],
        [
          [-102, -196],
          [-114, -146],
          [-86, -110],
        ],
        [-44, -92],
        7.2,
        6.2,
      ),
    ),
    pc(
      'head',
      'head',
      7,
      sub(tuft('base', [30, -170], [-2, -184], 3, 30), 0.45),
      el('base', 56, -160, 38, 32, -14),
      ...muzzle('base', 94, -146, 27, 13, { rot: -14 }),
      sub(lf('base', 32, -178, 84, -178, 14, -4), 0.5),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [52, -166],
      [76, -170],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [60, -158],
  mouth: [102, -140],
  center: [-8, -82],
  k: 0.88,
  dx: 10,
  motion: motion('breathe', 'swoop', 0.45, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  hook: 'small half-raised tattered veil wings with teal-glowing finger bones and torn, notched hems',
});

const threndrake = form({
  id: 'threndrake',
  family,
  batch,
  plan: 'drake',
  cls: 'xl',
  palette,
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [6, -214],
        [8, -290],
        [-24, -350],
        [
          [-40, -440],
          [-104, -420],
          [-110, -340],
        ],
        [-30, -226],
        13,
        0,
      ),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...leg([-60, -112], [-26, -66], [-52, -24], 25, false),
      ...raisedArm([16, -206], [62, -202], [84, -240], 18, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      {},
      ...wisp(
        [
          [-56, -112, 28],
          [-106, -66, 22],
          [-162, -36, 16],
          [-206, -44, 12],
          [-222, -74, 10],
        ],
        -220,
        -80,
        1.4,
      ),
    ),
    pc(
      'body',
      'body',
      4,
      el('base', -12, -156, 50, 82, 24),
      pa(
        'base',
        tube([
          [18, -206, 30],
          [42, -262, 25],
          [26, -306, 22],
          [44, -342, 20],
          [84, -362, 19],
        ]),
      ),
      ...ribs(22, -168, 28, 46, 5),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...leg([-44, -116], [-6, -66], [-28, -22], 27, true),
      ...raisedArm([30, -200], [80, -180], [104, -214], 20, true),
    ),
    px(
      'wing',
      'wingN',
      6,
      { role: 'hook' },
      ...wing(
        [-20, -206],
        [-74, -262],
        [-134, -284],
        [
          [-240, -350],
          [-262, -250],
          [-206, -168],
        ],
        [-66, -168],
        13,
        10,
      ),
    ),
    px(
      'head',
      'head',
      7,
      { role: 'feature' },
      lf('extra', 92, -384, 24, -424, 22, -8),
      sub(tuft('base', [80, -368], [46, -376], 3, 30), 0.45),
      el('base', 110, -370, 40, 28, -14),
      ...muzzle('base', 148, -356, 36, 15, { rot: -14 }),
      sub(lf('base', 88, -390, 140, -382, 21, -4), 0.5),
      sub(lf('extra', 102, -390, 46, -436, 22, -8), 0.45),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [104, -378],
      [126, -382],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [112, -370],
  mouth: [162, -348],
  center: [-12, -160],
  k: 0.53,
  dx: 16,
  motion: motion('breathe', 'swoop', 0.32, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'great veil wings spread wide with teal-glowing finger bones and torn hems, on a horned drake rearing on its hind legs with an S-curved neck',
});

export default {
  provenance: provenance('content/families/threnwhelp/brief.ts', batch, 1),
  arts: growingStages([threnwhelp, threndrake], ['threnhowl', 4, 1, 0, 0, 'm']),
} satisfies FormArtModule;
