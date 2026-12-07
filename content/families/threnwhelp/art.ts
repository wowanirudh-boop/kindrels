import type { FormArtModule } from '../../../src/contracts/art';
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
        : lw(`M${P(W)}L${P(lerp(W, p, 0.92))}`, 1.1),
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

/** A pale chest plate with two teal glowing rib lines (marks), from (x, y) sloping up to the throat. */
const ribs = (x: number, y: number, rx: number, ry: number, g: number): ReturnType<typeof el>[] => [
  mk(el('second', x, y, rx, ry, -24)),
  mk(ca('accent', x - rx * 0.6, y - ry * 0.2, x + rx * 0.5, y - ry * 0.45, g, g)),
  mk(ca('accent', x - rx * 0.5, y + ry * 0.3, x + rx * 0.6, y + ry * 0.05, g, g)),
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
        [28, -150],
        [22, -186],
        [
          [-22, -222],
          [-40, -188],
          [-28, -150],
        ],
        [-4, -110],
        7,
        0,
      ),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...leg([-28, -76], [-14, -48], [-36, -20], 14, false),
      ...leg([40, -72], [34, -44], [48, -16], 13, false),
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
      ...ribs(26, -88, 22, 32, 3.6),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...leg([-44, -78], [-28, -48], [-52, -20], 16, true),
      ...leg([24, -72], [18, -44], [32, -16], 13, true),
    ),
    px(
      'wing',
      'wingN',
      6,
      { role: 'hook' },
      ...wing(
        [-4, -112],
        [4, -158],
        [-24, -196],
        [
          [-106, -222],
          [-126, -158],
          [-92, -112],
        ],
        [-46, -98],
        7.2,
        6.2,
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
  hook: 'one raised tattered veil wing with teal-glowing finger bones and a torn, notched hem',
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
        [16, -152],
        [34, -222],
        [14, -296],
        [
          [-40, -350],
          [-84, -318],
          [-70, -252],
        ],
        [-20, -150],
        10,
        0,
      ),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...leg([-46, -100], [-26, -60], [-56, -26], 21, false),
      ...leg([46, -100], [40, -56], [56, -20], 21, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      {},
      ...wisp(
        [
          [-80, -104, 24],
          [-128, -76, 19],
          [-160, -88, 15],
          [-168, -116, 12],
          [-154, -140, 10],
        ],
        -150,
        -142,
        1.3,
      ),
    ),
    pc(
      'body',
      'body',
      4,
      el('base', -20, -112, 72, 44, -12),
      pa(
        'base',
        tube([
          [26, -122, 30],
          [48, -174, 25],
          [36, -222, 22],
          [52, -258, 20],
          [88, -282, 19],
        ]),
      ),
      ...ribs(36, -126, 30, 44, 5),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...leg([-66, -100], [-44, -58], [-76, -24], 24, true),
      ...leg([28, -100], [22, -56], [40, -20], 22, true),
    ),
    px(
      'wing',
      'wingN',
      6,
      { role: 'hook' },
      ...wing(
        [-10, -150],
        [-18, -226],
        [-72, -290],
        [
          [-152, -344],
          [-178, -252],
          [-150, -172],
        ],
        [-76, -122],
        10.4,
        8.4,
      ),
    ),
    px(
      'head',
      'head',
      7,
      { role: 'feature' },
      lf('extra', 96, -304, 28, -344, 18, -8),
      sub(tuft('base', [84, -288], [50, -296], 3, 30), 0.45),
      el('base', 114, -290, 38, 27, -14),
      ...muzzle('base', 150, -276, 34, 14, { rot: -14 }),
      sub(lf('base', 92, -310, 142, -302, 17, -4), 0.5),
      sub(lf('extra', 106, -310, 50, -356, 18, -8), 0.45),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [108, -298],
      [128, -302],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [116, -290],
  mouth: [162, -268],
  center: [-20, -116],
  k: 0.65,
  dx: 0,
  motion: motion('breathe', 'swoop', 0.32, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'great raised veil wings with teal-glowing finger bones and torn hems, on a long S-necked horned drake',
});

export default {
  provenance: provenance('content/families/threnwhelp/brief.ts', batch, 1),
  arts: [threnwhelp, threndrake],
} satisfies FormArtModule;
