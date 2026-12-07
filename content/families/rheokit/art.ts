import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'rheokit';
/** Indigo hide, pale lavender belly and wings, yellow spark, copper rods and rings. */
const palette = { base: '#4B3C8C', second: '#DCD2F2', accent: '#FFD23F', extra: '#C8743E' };
/** Branch: garnet hide, forge-red belly and wings, ember glow, hot copper. */
const blaze = { base: '#7C2A64', second: '#E0482E', accent: '#FFB23A', extra: '#E87A2A' };
type XY = [number, number];
type T = [number, number, number];
const rd = (v: number) => Math.round(v * 10) / 10;
const hide = { surface: 'glossy' } as const;
const belly = { ...hide, belly: { fill: 'second', depth: 0.3 } } as const;
const kitBelly = { ...hide, belly: { fill: 'second', depth: 0.45 } } as const;

/** A four-point spark. */
const spark = (x: number, y: number, r: number) =>
  sub(
    po(
      'accent',
      x,
      y - r,
      x + r * 0.3,
      y - r * 0.3,
      x + r,
      y,
      x + r * 0.3,
      y + r * 0.3,
      x,
      y + r,
      x - r * 0.3,
      y + r * 0.3,
      x - r,
      y,
      x - r * 0.3,
      y - r * 0.3,
    ),
    0.4,
  );

/** A lightning-rod horn: a copper rod from (x, y) at `ang` degrees, a collar and a ball tip. */
function rod(x: number, y: number, len: number, ang: number, r = 7.5, tip: 'extra' | 'accent' = 'extra') {
  const a = (ang * Math.PI) / 180;
  const [tx, ty] = [rd(x + Math.cos(a) * len), rd(y + Math.sin(a) * len)];
  const [cx, cy] = [rd(x + Math.cos(a) * len * 0.35), rd(y + Math.sin(a) * len * 0.35)];
  return [
    ca('extra', x, y, tx, ty, r + 1.5, r),
    sub(el('extra', cx, cy, r + 2.5, 7.5, ang + 90), 0.45),
    sub(ci(tip, tx, ty, rd(r * 1.55)), 0.45),
  ];
}

/** A tail along the points, with copper capacitor rings at the given point indices. */
function tail(pts: T[], rings: number[]) {
  const out = [pa('base', tube(pts))];
  for (const i of rings) {
    const [x, y, r] = pts[i] as T;
    const [ax, ay] = pts[Math.max(0, i - 1)] as T;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as T;
    const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    out.push(sub(el('extra', x, y, 8, r + 3, ang), 0.45));
  }
  return out;
}

/** A membrane wing: an arm to the wrist, finger lines to the tips, a scalloped trailing edge. */
function wing(sh: XY, wr: XY, tips: XY[], back: XY, w = 9) {
  const P = (p: XY) => `${p[0]} ${p[1]}`;
  let d = `M${P(sh)}L${P(wr)}L${P(tips[0] as XY)}`;
  const all = [...tips, back];
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1] as XY;
    const b = all[i] as XY;
    const m: XY = [
      rd((a[0] + b[0]) / 2 + (wr[0] - (a[0] + b[0]) / 2) * 0.22),
      rd((a[1] + b[1]) / 2 + (wr[1] - (a[1] + b[1]) / 2) * 0.22),
    ];
    d += `Q${P(m)} ${P(b)}`;
  }
  return [
    pa('second', `${d}Z`),
    ...tips.slice(1).map((t) => lw(`M${P(wr)}L${P(t)}`, 0.7)),
    ca('base', sh[0], sh[1], wr[0], wr[1], w, w * 0.8),
    sub(ca('base', wr[0], wr[1], (tips[0] as XY)[0], (tips[0] as XY)[1], w * 0.75, 7.5), 0.45),
  ];
}

/** A drake head at (x, y): skull, a long snout with a mouth seam, and a brow ridge. */
const dhead = (x: number, y: number, s: number, rot: number) => [
  el('base', x, y, 30 * s, 24 * s, rot),
  ...muzzle('base', rd(x + 30 * s), rd(y + 7 * s), rd(26 * s), rd(15 * s), { rot }),
  lw(
    `M${rd(x - 2 * s)} ${rd(y - 16 * s)}Q${rd(x + 12 * s)} ${rd(y - 22 * s)} ${rd(x + 26 * s)} ${rd(y - 14 * s)}`,
    0.7,
  ),
];

/** A clawed leg. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.7,
    fill: 'base',
    foot: 'paw',
    toes: 3,
    claws: 'extra',
    footLen: t * 2.2,
    dir,
  });

const rheokit = form({
  id: 'rheokit',
  family,
  plan: 'drake',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      hide,
      ...wing(
        [-6, -118],
        [-34, -156],
        [
          [-74, -160],
          [-66, -132],
        ],
        [-30, -112],
        7.5,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...hide, role: 'hook' },
      ...tail(
        [
          [-50, -30, 15],
          [-88, -18, 12],
          [-118, -32, 9],
          [-124, -64, 7],
        ],
        [2],
      ),
      spark(-124, -80, 14),
    ),
    px('legsF', 'legFF', 2, hide, ...leg([10, -80], [14, -48], [12, -16], 11)),
    px(
      'body',
      'body',
      3,
      kitBelly,
      pa('base', 'M-64 -18Q-84 -70 -44 -112Q-12 -134 22 -120Q54 -100 48 -60Q42 -18 0 -12Z'),
      lw('M-6 -116Q8 -100 6 -84', 0.6),
    ),
    px(
      'legBN',
      'legBN',
      4,
      hide,
      el('base', -34, -46, 34, 28, -20),
      ...leg([-34, -40], [-20, -26], [-6, -16], 12),
    ),
    px('legs', 'legFN', 5, hide, ...leg([30, -80], [38, -48], [36, -16], 12)),
    px(
      'head',
      'head',
      6,
      hide,
      ...rod(26, -178, 26, -112),
      ...rod(50, -182, 24, -80),
      ...dhead(40, -146, 1.35, -6),
    ),
    px(
      'wing',
      'wingN',
      7,
      hide,
      ...wing(
        [-18, -106],
        [-50, -140],
        [
          [-92, -136],
          [-84, -104],
        ],
        [-44, -92],
        8,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [48, -154],
      [72, -154],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [44, -148],
  mouth: [96, -132],
  center: [-16, -66],
  k: 0.92,
  dx: 6,
  dy: -1.5,
  motion: motion('breathe', 'swoop', 0.45, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a sitting hatchling with copper horn nubs and one copper ring on its curled tail',
});

const rheodrake = form({
  id: 'rheodrake',
  family,
  plan: 'drake',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      hide,
      ...wing(
        [-4, -126],
        [-26, -196],
        [
          [-92, -214],
          [-104, -170],
          [-90, -132],
        ],
        [-50, -118],
      ),
    ),
    px(
      'legsF',
      'legFF',
      1,
      hide,
      ...leg([22, -84], [34, -50], [30, -16], 16),
      ...leg([-62, -84], [-48, -50], [-66, -16], 16),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...hide, role: 'hook' },
      ...tail(
        [
          [-84, -86, 17],
          [-118, -72, 13],
          [-140, -90, 10],
          [-142, -122, 7],
        ],
        [1, 2],
      ),
      spark(-142, -138, 15),
    ),
    px(
      'body',
      'body',
      3,
      belly,
      pa(
        'base',
        'M-96 -84Q-76 -128 -14 -126Q30 -126 50 -144Q62 -162 74 -182L104 -170Q96 -142 80 -114Q70 -80 32 -64Q-30 -52 -84 -62Z',
      ),
      lw('M54 -150Q64 -140 76 -138', 0.6),
      lw('M60 -132Q70 -122 82 -122', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      hide,
      ...leg([40, -80], [52, -46], [50, -16], 16),
      ...leg([-54, -80], [-36, -46], [-54, -16], 16),
    ),
    px(
      'head',
      'head',
      5,
      hide,
      ...rod(84, -196, 38, -118),
      ...rod(104, -198, 32, -88),
      ...dhead(98, -176, 1, -12),
    ),
    px(
      'wing',
      'wingN',
      6,
      hide,
      ...wing(
        [-2, -116],
        [-44, -170],
        [
          [-110, -168],
          [-112, -124],
          [-88, -96],
        ],
        [-46, -100],
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [98, -184],
      [116, -186],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [100, -178],
  mouth: [130, -164],
  center: [-20, -96],
  k: 0.76,
  dx: 2,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'copper rod horns with ball tips, two copper rings on the tail',
});

const rheostorm = form({
  id: 'rheostorm',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      hide,
      ...wing(
        [-6, -150],
        [-10, -236],
        [
          [-62, -268],
          [-104, -236],
          [-112, -192],
        ],
        [-50, -150],
        10,
      ),
    ),
    px(
      'legsF',
      'legFF',
      1,
      hide,
      ...leg([-50, -80], [-24, -50], [-48, -16], 16),
      ca('base', 30, -154, 56, -132, 10, 9),
      ca('base', 56, -132, 70, -150, 9, 8),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...hide, role: 'hook' },
      ...tail(
        [
          [-60, -66, 20],
          [-98, -30, 15],
          [-136, -18, 12],
          [-160, -34, 9],
          [-164, -60, 7],
        ],
        [1, 2, 3],
      ),
      spark(-164, -78, 16),
    ),
    px(
      'body',
      'body',
      3,
      belly,
      pa(
        'base',
        'M-80 -52Q-90 -112 -38 -150Q-6 -172 24 -190Q38 -212 48 -232L80 -226Q72 -196 60 -170Q48 -130 20 -96Q-10 -56 -50 -40Z',
      ),
      lw('M30 -186Q42 -178 56 -180', 0.6),
      lw('M18 -160Q32 -150 46 -152', 0.6),
      lw('M2 -132Q16 -122 30 -124', 0.6),
    ),
    px('legs', 'legFN', 4, hide, ...leg([-30, -74], [2, -44], [-20, -16], 18)),
    px(
      'arm',
      'legFN',
      4,
      hide,
      ca('base', 36, -138, 66, -112, 12, 10),
      sub(ca('base', 66, -112, 84, -134, 10, 9), 0.45),
      sub(el('extra', 90, -140, 10, 8, -50), 0.45),
    ),
    px(
      'head',
      'head',
      5,
      hide,
      ...rod(58, -250, 46, -112),
      ...rod(78, -252, 40, -82),
      spark(40, -298, 15),
      ...dhead(74, -228, 1, -16),
    ),
    px(
      'wing',
      'wingN',
      6,
      hide,
      ...wing(
        [-4, -140],
        [-60, -222],
        [
          [-132, -232],
          [-150, -180],
          [-138, -128],
        ],
        [-70, -122],
        11,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [74, -236],
      [92, -238],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [76, -230],
  mouth: [104, -212],
  center: [-30, -120],
  k: 0.76,
  dx: 12,
  motion: motion('breathe', 'swoop', 0.3, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'rearing with wings spread; tall copper rod horns spark at the tips and three rings charge the tail',
});

const rheoblaze = form({
  id: 'rheoblaze',
  family,
  plan: 'drake',
  cls: 'l',
  palette: blaze,
  surface: 'glossy',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      hide,
      ...wing(
        [-10, -118],
        [-2, -196],
        [
          [-36, -228],
          [-70, -206],
          [-74, -150],
        ],
        [-44, -118],
        10,
      ),
    ),
    px(
      'legsF',
      'legFF',
      1,
      hide,
      ...leg([40, -70], [64, -44], [58, -16], 16),
      ...leg([-62, -76], [-46, -46], [-66, -16], 16),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...hide, role: 'hook' },
      ...tail(
        [
          [-86, -86, 18],
          [-118, -112, 14],
          [-130, -150, 11],
          [-118, -182, 8],
        ],
        [1, 2],
      ),
      spark(-110, -196, 16),
    ),
    px(
      'body',
      'body',
      3,
      belly,
      pa(
        'base',
        'M-100 -84Q-80 -122 -16 -118Q40 -114 72 -104Q100 -98 118 -96L122 -66Q96 -66 74 -64Q40 -48 -20 -46Q-74 -48 -100 -84Z',
      ),
      lw('M84 -98Q90 -86 86 -70', 0.6),
      lw('M66 -102Q72 -88 68 -68', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      hide,
      ...leg([56, -66], [84, -40], [80, -16], 16),
      ...leg([-52, -70], [-30, -42], [-50, -16], 17),
    ),
    px(
      'head',
      'head',
      5,
      hide,
      lf('accent', 110, -100, 76, -140, 20, -10),
      lf('accent', 126, -104, 106, -156, 20, -10),
      sub(el('extra', 116, -104, 11, 8, -60), 0.45),
      ...dhead(130, -86, 1, 6),
    ),
    px(
      'wing',
      'wingN',
      6,
      hide,
      ...wing(
        [-6, -106],
        [-24, -186],
        [
          [-66, -216],
          [-104, -190],
          [-108, -130],
        ],
        [-60, -104],
        11,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [130, -94],
      [148, -94],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [132, -88],
  mouth: [162, -70],
  center: [-10, -84],
  k: 0.72,
  dx: -12,
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'prowling low under folded forge-red wings, with hooked ember horns and glowing tail rings',
});

export default {
  provenance: provenance('content/families/rheokit/brief.ts', 'P12', 1),
  arts: [rheokit, rheodrake, rheostorm, rheoblaze],
} satisfies FormArtModule;
