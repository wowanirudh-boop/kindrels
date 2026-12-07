import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import { ca, ci, form, lf, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'halnip';
/** Coral-rose carapace, dark rose legs, white salt cubes, teal brine. */
const palette = { base: '#E3A6A0', second: '#9A5560', accent: '#E8F4F6', extra: '#3E97A6' };
const shell = { surface: 'chitin' } as const;
type XY = [number, number];
type F = 'base' | 'second';
const r = Math.round;

/** A salt cube seen corner-on: a hexagon with the three cube-face seams. */
const cube = (x: number, y: number, s: number) => {
  const h = s * 0.87;
  return [
    sub(
      po(
        'accent',
        x,
        y - s,
        r(x + h),
        r(y - s / 2),
        r(x + h),
        r(y + s / 2),
        x,
        y + s,
        r(x - h),
        r(y + s / 2),
        r(x - h),
        r(y - s / 2),
      ),
      0.5,
    ),
    lw(`M${r(x - h)} ${r(y - s / 2)}L${x} ${y}L${r(x + h)} ${r(y - s / 2)}M${x} ${y}L${x} ${r(y + s)}`, 0.6),
  ];
};

/** Walking legs: a thick merus out to a raised knee, the carpus down to the ankle, a pointed dactyl. */
const legs = (fill: F, l: [XY, XY, XY, XY][], rad: number) =>
  l.flatMap(([h, k, a, t]) => [
    ca(fill, h[0], h[1], k[0], k[1], rad, rad * 0.95),
    sub(ca(fill, k[0], k[1], a[0], a[1], rad * 0.9, rad * 0.8), 0.45),
    sub(lf(fill, a[0], a[1] - rad * 0.4, t[0], t[1], rad * 1.7, 0), 0.45),
    sub(ci(fill, k[0], k[1], rad * 1.05), 0.45),
  ]);

/**
 * A chela in a local frame (u forward along `rot`, v down): merus and carpus from the shoulder,
 * a swollen palm running into the fixed finger, and the curved dactyl closing over it with a gap.
 */
function chela(fill: F, sh: XY, elb: XY, palm: XY, s: number, rot: number, studs = 0) {
  const a = (rot * Math.PI) / 180;
  const P = (u: number, v: number): string =>
    `${r(palm[0] + (Math.cos(a) * u - Math.sin(a) * v) * s)} ${r(palm[1] + (Math.sin(a) * u + Math.cos(a) * v) * s)}`;
  const Q = (u: number, v: number): XY => {
    const [x, y] = P(u, v).split(' ').map(Number) as XY;
    return [x, y];
  };
  const d1 = Q(0.35, -0.42);
  const d2 = Q(1.75, -0.12);
  const out = [
    ca(fill, sh[0], sh[1], elb[0], elb[1], s * 0.3, s * 0.27),
    sub(ca(fill, elb[0], elb[1], ...Q(-0.55, 0), s * 0.32, s * 0.34), 0.5),
    sub(lf(fill, d1[0], d1[1], d2[0], d2[1], Math.max(s * 0.44, 15), -s * 0.22), 0.5),
    sub(
      pa(
        fill,
        `M${P(-0.75, -0.2)}Q${P(-0.6, -0.72)} ${P(0.2, -0.62)}Q${P(0.62, -0.5)} ${P(0.72, -0.12)}Q${P(1.3, -0.12)} ${P(1.85, 0.1)}Q${P(1.3, 0.42)} ${P(0.8, 0.5)}Q${P(0.1, 0.8)} ${P(-0.5, 0.5)}Q${P(-0.9, 0.3)} ${P(-0.75, -0.2)}Z`,
      ),
      0.5,
    ),
    lw(`M${P(0.95, 0.12)}L${P(1.2, 0.08)}M${P(1.3, 0.12)}L${P(1.5, 0.12)}`, 0.6),
  ];
  if (studs) {
    const c1 = Q(-0.2, -0.2);
    out.push(...cube(c1[0], c1[1], s * 0.3));
    if (studs > 1) {
      const c2 = Q(0.3, 0.25);
      out.push(...cube(c2[0], c2[1], s * 0.24));
    }
  } else out.push(lw(`M${P(-0.1, -0.5)}Q${P(0.05, 0)} ${P(-0.1, 0.55)}`, 0.6));
  return out;
}

/** Eye stalks with teal brine tips. */
const stalks = (x: number, y: number, s: number) => [
  ca('base', x, y, x - 6 * s, y - 30 * s, 7.5 * s, 6.5 * s),
  ca('base', x + 26 * s, y + 2 * s, x + 28 * s, y - 28 * s, 7.5 * s, 6.5 * s),
  sub(ci('extra', x - 6 * s, y - 30 * s, 10 * s), 0.45),
  sub(ci('extra', x + 28 * s, y - 28 * s, 10 * s), 0.45),
];

/** Mouthparts under the front rim: two plates with a seam. */
const mouth = (x: number, y: number, s: number) => [
  sub(po('second', x, y, x + 24 * s, y - 6 * s, x + 26 * s, y + 14 * s, x + 4 * s, y + 18 * s), 0.5),
  lw(`M${r(x + 12 * s)} ${r(y - 2 * s)}L${r(x + 14 * s)} ${r(y + 16 * s)}`, 0.6),
];

/** The carapace with a brow rim, gastric grooves and a seam above the belly; `b` is its underside height. */
const carapace = (w: number, h: number, salt: ArtPiece, crust: ArtPiece[] = [], b = 44) => {
  const y = (f: number) => -r(b + h * f);
  return [
    salt,
    px(
      'body',
      'body',
      4,
      { ...shell, belly: { fill: 'second', depth: 0.28 } },
      pa(
        'base',
        `M${-w} ${y(0.4)}C${-w} ${y(1.1)} ${-w * 0.5} ${y(1.4)} 0 ${y(1.4)}C${w * 0.6} ${y(1.4)} ${w * 1.04} ${y(1.1)} ${w * 1.08} ${y(0.6)}C${w * 1.1} ${y(0.1)} ${w * 0.8} ${-b} 0 ${-b}C${-w * 0.7} ${-b} ${-w} ${y(0.1)} ${-w} ${y(0.4)}Z`,
      ),
      lw(`M${r(-w * 0.36)} ${y(1.3)}Q${r(-w * 0.12)} ${y(0.8)} ${r(-w * 0.34)} ${y(0.3)}`, 0.8),
      lw(`M${r(w * 0.38)} ${y(1.32)}Q${r(w * 0.18)} ${y(0.8)} ${r(w * 0.4)} ${y(0.3)}`, 0.8),
      lw(`M${r(w * 0.6)} ${y(1.2)}Q${r(w * 0.95)} ${y(0.95)} ${r(w * 1.04)} ${y(0.62)}`, 0.7),
    ),
    ...crust,
  ];
};

const halnip = form({
  id: 'halnip',
  family,
  plan: 'crustacean',
  surface: 'chitin',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'second',
        [
          [
            [-20, -66],
            [-52, -104],
            [-64, -54],
            [-68, -6],
          ],
          [
            [-30, -72],
            [-76, -106],
            [-90, -58],
            [-96, -12],
          ],
          [
            [-38, -82],
            [-96, -98],
            [-110, -56],
            [-108, -26],
          ],
        ],
        8,
      ),
    ),
    px('clawF', 'armF', 2, shell, ...chela('second', [46, -80], [66, -62], [84, -64], 24, -14)),
    ...carapace(
      70,
      56,
      px(
        'salt',
        'body',
        4.5,
        { surface: 'stone', role: 'hook' },
        ...cube(-22, -128, 22),
        ...cube(12, -136, 17),
        ...cube(-50, -116, 16),
      ),
    ),
    pc('head', 'head', 5, ...stalks(36, -112, 1), ...mouth(58, -76, 1)),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        'base',
        [
          [
            [-30, -58],
            [-60, -84],
            [-74, -40],
            [-82, 0],
          ],
          [
            [-2, -54],
            [-20, -88],
            [-30, -42],
            [-34, 0],
          ],
          [
            [26, -56],
            [32, -90],
            [44, -44],
            [54, 0],
          ],
        ],
        8,
      ),
    ),
    px('claw', 'armN', 7, shell, ...chela('base', [56, -80], [88, -78], [100, -110], 30, -60)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [30, -142],
      [64, -140],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [46, -120],
  mouth: [70, -70],
  center: [0, -88],
  k: 0.82,
  dx: -2,
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a cluster of white salt cubes growing on a coral-rose crab carapace',
});

/** A spire of stacked salt cubes grown out of the crust, highest at the centre-rear; `b` lifts it. */
const spire = (b: number) => [
  ...cube(-24, -202 - b, 22),
  ...cube(-40, -168 - b, 26),
  ...cube(4, -166 - b, 21),
  ...cube(-56, -134 - b, 19),
  ...cube(-16, -138 - b, 24),
];

/**
 * Halkeep: the fort stands up. Long arched legs lift the carapace high off the sand, the far claw
 * guards forward and the huge near claw is raised overhead in a threat display.
 */
const halkeep = form({
  id: 'halkeep',
  family,
  plan: 'crustacean',
  surface: 'chitin',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'second',
        [
          [
            [-44, -122],
            [-84, -176],
            [-104, -96],
            [-112, -6],
          ],
          [
            [-54, -130],
            [-110, -170],
            [-136, -96],
            [-146, -14],
          ],
          [
            [-62, -140],
            [-128, -158],
            [-158, -96],
            [-166, -30],
          ],
        ],
        10,
      ),
    ),
    px('clawF', 'armF', 2, shell, ...chela('second', [50, -140], [84, -126], [114, -132], 36, -12, 1)),
    ...carapace(78, 62, px('salt', 'body', 4.5, { surface: 'stone', role: 'hook' }, ...spire(54)), [], 98),
    pc('head', 'head', 5, ...stalks(36, -178, 1.2), ...mouth(66, -134, 1.05)),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        'base',
        [
          [
            [-30, -112],
            [-72, -158],
            [-92, -80],
            [-100, 0],
          ],
          [
            [-2, -106],
            [-24, -162],
            [-40, -80],
            [-46, 0],
          ],
          [
            [28, -108],
            [40, -164],
            [64, -84],
            [76, 0],
          ],
        ],
        11,
      ),
    ),
    px(
      'claw',
      'armN',
      7,
      { ...shell, role: 'feature' },
      ...chela('base', [70, -150], [120, -178], [128, -236], 46, -78, 2),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [29, -214],
      [69, -211],
    ],
    size: 29,
    iris: 'extra',
  },
  head: [52, -182],
  mouth: [78, -128],
  center: [0, -148],
  k: 0.64,
  dx: 2,
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a tall spire of stacked salt cubes grown on a high-standing carapace like a small fort, with a salt-studded claw raised overhead',
});

export default {
  provenance: provenance('content/families/halnip/brief.ts', 'P06', 1),
  arts: [halnip, halkeep],
} satisfies FormArtModule;
