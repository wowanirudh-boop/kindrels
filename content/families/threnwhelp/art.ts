import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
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
/** Mourning lavender hide, pale veil membranes and ribs, lantern teal eyes, dusk-violet shadow. */
const palette = { base: '#6E64B0', second: '#E6E2F5', accent: '#6FE0C8', extra: '#2C2850' };
type XY = [number, number];
const r = Math.round;
const lerp = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pull = (p: XY, to: XY, t: number): XY => lerp(p, to, t);
const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;

/**
 * A tattered membrane wing: the arm runs from the shoulder S to the wrist W, three finger bones
 * reach the tips, and between the tips the trailing edge scallops in towards the wrist with a torn
 * notch in each scallop, ending on the body at E.
 */
function wing(S: XY, W: XY, tips: [XY, XY, XY], E: XY, t: number, claw = true) {
  let d = `M${P(S)}L${P(W)}L${P(tips[0])}`;
  const pts = [tips[0], tips[1], tips[2], E];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as XY;
    const b = pts[i] as XY;
    const x1 = pull(lerp(a, b, 0.5), W, 0.26);
    const x2 = pull(lerp(a, b, 0.6), W, 0.1);
    d += `Q${P(pull(lerp(a, b, 0.2), W, 0.28))} ${P(x1)}L${P(x2)}Q${P(pull(lerp(a, b, 0.85), W, 0.16))} ${P(b)}`;
  }
  const out = [
    pa('second', `${d}Z`),
    ...tips.map((p) => lw(`M${P(W)}L${P(lerp(W, p, 0.94))}`, 1.2)),
    ca('base', S[0], S[1], W[0], W[1], t, t * 0.75),
  ];
  if (claw) out.push(...claws('second', [[W[0] + 2, W[1] - t * 0.5]], t * 1.4, -70, 0.3));
  return out;
}

/** A clawed drake leg (claws only on the near side). */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, near: boolean) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.66,
    fill: 'base',
    foot: 'paw',
    footFill: near ? 'base' : 'extra',
    toes: near ? 2 : 0,
    ...(near ? { claws: 'second' as const } : {}),
    footLen: t * 2.1,
    haunch: near,
  });

/**
 * A smoky wisp tail: a tapering tube whose tip breaks into two pale S-curled smoke tongues
 * (drawn relative to the tip at (x, y), scaled by s).
 */
const wisp = (pts: [number, number, number][], x: number, y: number, s: number) => {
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
const ribs = (x: number, y: number, rx: number, ry: number, n: number) => [
  sub(el('second', x, y, rx, ry, -24), 0.5),
  ...Array.from({ length: n }, (_, i) => {
    const yy = y - ry * 0.55 + ((ry * 1.1) / (n - 1)) * i;
    return lw(`M${r(x - rx * 0.6)} ${r(yy - 4)}Q${r(x)} ${r(yy + 6)} ${r(x + rx * 0.65)} ${r(yy - 6)}`, 0.6);
  }),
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
        [12, -112],
        [22, -184],
        [
          [-22, -222],
          [-40, -188],
          [-28, -150],
        ],
        [-4, -110],
        11,
        false,
      ),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...leg([-28, -74], [-44, -46], [-34, -14], 14, false),
      ...leg([40, -70], [50, -46], [48, -14], 12, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      {},
      ...wisp(
        [
          [-56, -84, 17],
          [-90, -70, 13],
          [-110, -82, 10],
          [-116, -100, 8],
        ],
        -116,
        -104,
        0.9,
      ),
    ),
    pc(
      'body',
      'body',
      4,
      el('base', -14, -82, 54, 36, -4),
      ca('base', 26, -94, 50, -128, 24, 20),
      ...ribs(26, -88, 20, 30, 3),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...leg([-42, -74], [-58, -46], [-48, -14], 16, true),
      ...leg([24, -70], [34, -46], [30, -14], 13, true),
    ),
    px(
      'wing',
      'wingN',
      6,
      { role: 'hook' },
      ...wing(
        [-4, -110],
        [-20, -188],
        [
          [-92, -206],
          [-112, -158],
          [-84, -118],
        ],
        [-44, -100],
        12,
      ),
    ),
    pc(
      'head',
      'head',
      7,
      sub(tuft('base', [42, -152], [8, -168], 3, 30), 0.45),
      el('base', 66, -142, 34, 28, -10),
      ...muzzle('base', 100, -128, 28, 13, { rot: -10 }),
      sub(lf('base', 44, -160, 94, -156, 14, -4), 0.5),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [62, -148],
      [84, -150],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [70, -140],
  mouth: [108, -124],
  center: [-14, -86],
  k: 0.92,
  dx: 6,
  motion: motion('breathe', 'swoop', 0.45, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  hook: 'one raised tattered veil wing with finger bones and torn scalloped edges, over a smoky wisp tail',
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
        [14, -136],
        [22, -236],
        [
          [-46, -282],
          [-78, -236],
          [-64, -184],
        ],
        [-20, -128],
        10,
        false,
      ),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...leg([-38, -88], [-58, -52], [-46, -16], 20, false),
      ...leg([48, -84], [62, -50], [58, -16], 19, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      {},
      ...wisp(
        [
          [-74, -98, 22],
          [-120, -70, 17],
          [-154, -84, 13],
          [-164, -114, 10],
        ],
        -160,
        -116,
        1.25,
      ),
    ),
    pc(
      'body',
      'body',
      4,
      el('base', -20, -100, 74, 46, -4),
      pa(
        'base',
        tube([
          [26, -104, 30],
          [50, -146, 25],
          [62, -180, 22],
          [86, -206, 20],
        ]),
      ),
      ...ribs(40, -116, 24, 42, 4),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...leg([-58, -88], [-80, -52], [-66, -16], 23, true),
      ...leg([28, -84], [42, -50], [38, -16], 19, true),
    ),
    px(
      'wing',
      'wingN',
      6,
      { role: 'hook' },
      ...wing(
        [-8, -136],
        [-42, -234],
        [
          [-134, -272],
          [-160, -190],
          [-124, -124],
        ],
        [-70, -106],
        16,
      ),
    ),
    px(
      'head',
      'head',
      7,
      { role: 'feature' },
      lf('extra', 96, -224, 26, -262, 18, -8),
      sub(tuft('base', [84, -206], [52, -214], 3, 30), 0.45),
      el('base', 112, -212, 38, 27, -14),
      ...muzzle('base', 148, -196, 34, 14, { rot: -14 }),
      sub(lf('base', 90, -230, 140, -222, 17, -4), 0.5),
      sub(lf('extra', 106, -230, 46, -276, 18, -8), 0.45),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [106, -218],
      [126, -222],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [114, -212],
  mouth: [160, -190],
  center: [-20, -104],
  k: 0.66,
  dx: 2,
  motion: motion('breathe', 'swoop', 0.32, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'great spread tattered veil wings with finger bones and torn scalloped edges, a smoke tail and swept pale horns',
});

export default {
  provenance: provenance('content/families/threnwhelp/brief.ts', batch, 1),
  arts: [threnwhelp, threndrake],
} satisfies FormArtModule;
