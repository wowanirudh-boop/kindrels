import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  feathers,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'lashrill';
/** Vivid teal body, cream belly, coral clubs, gold fan. */
const palette = { base: '#1FA88C', second: '#F2E4BE', accent: '#E8553E', extra: '#F4C443' };
/** Lashtide: the clubs turn sea blue. */
const tidePal = { ...palette, accent: '#2F78D4' };
type XY = [number, number];
type T = [number, number, number];
const shell = { surface: 'chitin' } as const;

/** The segmented tail: a teal tube with a cream belly band and a seam across every segment. */
function abdomen(pts: T[]): Prim[] {
  const { band, scutes } = tubeBelly([...pts].reverse(), 0.38, 1);
  const out: Prim[] = [pa('base', tube(pts)), sub(pa('second', tube(band)), 0.4)];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1] as T;
    const b = pts[i + 1] as T;
    const [x, y, r] = pts[i] as T;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (-(b[1] - a[1]) / l) * r;
    const ny = ((b[0] - a[0]) / l) * r;
    const tx = ((b[0] - a[0]) / l) * r * 0.25;
    const ty = ((b[1] - a[1]) / l) * r * 0.25;
    out.push(
      lw(
        `M${Math.round(x - nx)} ${Math.round(y - ny)}Q${Math.round(x + tx)} ${Math.round(y + ty)} ${Math.round(x + nx * 0.4)} ${Math.round(y + ny * 0.4)}`,
        0.7,
      ),
    );
  }
  return out.concat(scutes.slice(0, 2).map((s) => lw(s, 0.6)));
}

/** A banded tail fan: gold blades with coral tips, and a cream telson in the middle. */
function fan(root: XY, a0: number, a1: number, len: number, w: number, n = 4): Prim[] {
  const tips: XY[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    tips.push([root[0] + Math.cos(a) * len * 0.82, root[1] + Math.sin(a) * len * 0.82]);
  }
  const mid = ((a0 + a1) / 2) * (Math.PI / 180);
  return [
    ...feathers('extra', root, a0, a1, n, len, w, { line: 0.45 }),
    ...tips.map(([x, y]) => sub(el('accent', x, y, w * 0.34, w * 0.3), 0.4)),
    sub(
      lf(
        'second',
        root[0],
        root[1],
        root[0] + Math.cos(mid) * len * 0.7,
        root[1] + Math.sin(mid) * len * 0.7,
        w * 0.8,
      ),
      0.45,
    ),
  ];
}

/** Head: a rounded carapace with a rostrum, two eye stalks, an antenna with a gold scale. */
function head(x: number, y: number, s: number, eyes: [XY, XY], ant: XY): Prim[] {
  return [
    ca('base', x - 8 * s, y - 10 * s, eyes[0][0], eyes[0][1] + 6, 8, 7),
    ca('base', x + 8 * s, y - 10 * s, eyes[1][0], eyes[1][1] + 6, 8, 7),
    ca('base', x + 14 * s, y, ant[0], ant[1], 6, 5.5),
    sub(lf('extra', x + 16 * s, y + 2 * s, ant[0] - 4, ant[1] + 14 * s, 15 * s, 3), 0.45),
    el('base', x, y, 26 * s, 19 * s, -8),
    sub(lf('base', x + 14 * s, y - 4 * s, x + 36 * s, y - 2 * s, 12 * s, 2), 0.45),
    lw(`M${x - 20 * s} ${y - 2 * s}Q${x - 6 * s} ${y - 14 * s} ${x + 12 * s} ${y - 12 * s}`, 0.6),
    ln(`M${x + 6 * s} ${y + 11 * s}Q${x + 14 * s} ${y + 8 * s} ${x + 22 * s} ${y + 9 * s}`),
  ];
}

/** A folded smasher arm: the merus down and forward, a big club fist at the fold with knuckle seams, the dactyl hooked back over it. */
function clubArm(sh: XY, elbow: XY, r: number, club: number): Prim[] {
  const [x, y] = elbow;
  return [
    ca('base', sh[0], sh[1], x, y, r, r * 0.9),
    ...claws('second', [[x - club * 0.2, y - club * 0.7]], club * 0.9, -150, -0.45),
    sub(el('accent', x + 2, y, club, club * 0.88, 20), 0.5),
    lw(
      `M${x - club * 0.1} ${y - club * 0.75}Q${x + club * 0.55} ${y - club * 0.2} ${x + club * 0.35} ${y + club * 0.7}`,
      0.7,
    ),
    lw(
      `M${x - club * 0.55} ${y - club * 0.4}Q${x - club * 0.05} ${y} ${x - club * 0.2} ${y + club * 0.7}`,
      0.6,
    ),
  ];
}

const legs = (fill: 'second', list: XY[][], r: number, hook = false) =>
  list.flatMap((p) => jointLeg(fill, p, r, hook ? { hook: 'second' } : {}));

const lashrill = form({
  id: 'lashrill',
  family,
  batch: 'P08',
  plan: 'mantid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    px('fan', 'tail2', 1, shell, ...fan([-82, -28], 160, 228, 44, 22)),
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'second',
        [
          [
            [4, -56],
            [18, -34],
            [12, -7],
          ],
          [
            [-22, -44],
            [-12, -26],
            [-20, -7],
          ],
        ],
        6,
      ),
    ),
    pc('armF', 'armF', 2, ...clubArm([30, -112], [62, -112], 10, 16)),
    px(
      'body',
      'body',
      3,
      shell,
      ...abdomen([
        [14, -72, 26],
        [-20, -52, 24],
        [-50, -38, 20],
        [-74, -30, 15],
        [-86, -28, 11],
      ]),
      ca('base', 12, -74, 24, -116, 27, 22),
      sub(el('base', 26, -108, 20, 22, -20), 0.45),
      lw('M2 -92Q16 -98 30 -92', 0.6),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...legs(
        'second',
        [
          [
            [18, -60],
            [36, -34],
            [34, -7],
          ],
          [
            [-6, -50],
            [8, -28],
            [2, -7],
          ],
        ],
        6.5,
        true,
      ),
    ),
    px(
      'head',
      'head',
      5,
      shell,
      ...head(
        40,
        -130,
        1.2,
        [
          [30, -164],
          [58, -162],
        ],
        [96, -156],
      ),
    ),
    px('club', 'armN', 6, { ...shell, role: 'hook' }, ...clubArm([36, -104], [70, -88], 11, 20)),
  ],
  eyes: {
    style: 'round',
    at: [
      [30, -166],
      [58, -164],
    ],
    size: 28,
    iris: 'extra',
  },
  head: [40, -134],
  mouth: [62, -122],
  center: [-14, -70],
  motion: motion('sway', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'coral club fists folded under the chin in a guard',
});

/** A trapezoid shoulder shield with rim seam. */
const shield = (x: number, y: number) => [
  sub(po('base', x - 28, y + 28, x - 22, y - 26, x + 22, y - 32, x + 30, y + 22), 0.5),
  lw(`M${x - 20} ${y - 14}L${x + 20} ${y - 20}`, 0.7),
  lw(`M${x - 22} ${y + 4}L${x + 24} ${y - 2}`, 0.7),
];

const lashbrawl = form({
  id: 'lashbrawl',
  family,
  batch: 'P08',
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    px('fan', 'tail2', 1, shell, ...fan([-64, -26], 172, 240, 54, 26, 5)),
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'second',
        [
          [
            [0, -66],
            [20, -40],
            [14, -7],
          ],
          [
            [-18, -58],
            [-8, -32],
            [-16, -7],
          ],
        ],
        6.5,
      ),
    ),
    pc('armF', 'armF', 2, ...clubArm([24, -150], [90, -178], 13, 21)),
    px(
      'body',
      'body',
      3,
      shell,
      ...abdomen([
        [4, -84, 30],
        [-20, -58, 27],
        [-40, -36, 22],
        [-56, -24, 17],
        [-64, -22, 12],
      ]),
      ca('base', 4, -88, 10, -158, 31, 27),
      ...shield(14, -128),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...legs(
        'second',
        [
          [
            [16, -70],
            [38, -40],
            [36, -7],
          ],
          [
            [-4, -62],
            [14, -34],
            [6, -7],
          ],
        ],
        7,
        true,
      ),
    ),
    px(
      'head',
      'head',
      5,
      shell,
      ...head(
        28,
        -176,
        1.3,
        [
          [16, -212],
          [46, -210],
        ],
        [88, -204],
      ),
    ),
    px('club', 'armN', 6, { ...shell, role: 'hook' }, ...clubArm([30, -138], [74, -146], 14, 26)),
  ],
  eyes: {
    style: 'round',
    at: [
      [16, -214],
      [46, -212],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [28, -178],
  mouth: [54, -164],
  center: [-10, -110],
  motion: motion('sway', 'slam', 0.45, 0.025),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'swollen coral club fists raised in a boxer guard',
});

/** A slim barbed spear arm: merus forward, the blue dactyl lance pointing ahead with barbs. */
function spearArm(sh: XY, elbow: XY, tip: XY, r: number): Prim[] {
  const dx = tip[0] - elbow[0];
  const dy = tip[1] - elbow[1];
  const barbs: XY[] = [0.35, 0.6, 0.85].map((t) => [elbow[0] + dx * t, elbow[1] + dy * t - 4]);
  return [
    ca('base', sh[0], sh[1], elbow[0], elbow[1], r, r * 0.9),
    ...claws('accent', barbs, 11, -150, -0.3),
    sub(lf('accent', elbow[0] - 4, elbow[1] + 2, tip[0], tip[1], 16, -3), 0.5),
    sub(el('accent', elbow[0], elbow[1], r * 1.1, r), 0.45),
  ];
}

const lashtide = form({
  id: 'lashtide',
  family,
  batch: 'P08',
  plan: 'mantid',
  cls: 'm',
  palette: tidePal,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'second',
        [
          [
            [32, -66],
            [46, -38],
            [40, -7],
          ],
          [
            [4, -62],
            [14, -36],
            [6, -7],
          ],
        ],
        7,
      ),
    ),
    px(
      'fan',
      'tail2',
      1,
      { ...shell, role: 'feature' },
      ...fan([-70, -128], 200, 310, 54, 22, 5),
      lw('M-76 -138L-104 -152', 0.6),
      lw('M-68 -142L-62 -172', 0.6),
    ),
    pc('armF', 'armF', 2, ...spearArm([66, -104], [92, -92], [130, -92], 9)),
    px(
      'body',
      'body',
      3,
      shell,
      ...feathers('second', [-20, -52], 100, 140, 3, 26, 13, { line: 0.45 }),
      ...feathers('second', [-50, -60], 110, 150, 2, 22, 12, { line: 0.45 }),
      ...abdomen([
        [30, -78, 25],
        [-6, -68, 23],
        [-40, -68, 20],
        [-62, -88, 16],
        [-70, -124, 12],
      ]),
      ca('base', 28, -80, 60, -100, 25, 21),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...legs(
        'second',
        [
          [
            [46, -72],
            [62, -40],
            [60, -7],
          ],
          [
            [18, -64],
            [30, -36],
            [24, -7],
          ],
        ],
        7,
        true,
      ),
    ),
    px(
      'head',
      'head',
      5,
      shell,
      ...head(
        74,
        -116,
        1.1,
        [
          [64, -148],
          [90, -144],
        ],
        [114, -150],
      ),
    ),
    px('spear', 'armN', 6, { ...shell, role: 'hook' }, ...spearArm([70, -98], [94, -76], [132, -58], 10)),
  ],
  eyes: {
    style: 'round',
    at: [
      [64, -150],
      [90, -146],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [74, -118],
  mouth: [94, -106],
  center: [-6, -80],
  motion: motion('swim', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'claws', 'tail', 'fins'],
  hook: 'slim blue barbed spears held forward and a broad fin-rayed fan tail arched high',
  k: 0.94,
  dx: -2,
});

export default {
  provenance: provenance('content/families/lashrill/brief.ts', 'P08', 1),
  arts: [lashrill, lashbrawl, lashtide],
} satisfies FormArtModule;
