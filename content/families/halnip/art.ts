import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, form, hemBand, lf, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'halnip';
/** Coral-rose carapace, dark rose legs, white salt cubes, teal brine. */
const palette = { base: '#E3A6A0', second: '#9A5560', accent: '#E8F4F6', extra: '#3E97A6' };
const shell = { surface: 'chitin' } as const;
type XY = [number, number];
type F = 'base' | 'second';
const r = Math.round;

/**
 * A salt crystal grown out of the carapace: a thick angular column from its root at (x, y) along
 * `ang` (degrees; -90 is straight up), `len` long and `w` wide, with a faceted point and a seam
 * down the lit face. The root sits under the carapace rim, so the crystal grows out of the shell.
 */
const crystal = (x: number, y: number, len: number, w: number, ang: number) => {
  const t = (ang * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const v: XY = [-u[1], u[0]];
  const P = (f: number, g: number): number[] => [r(x + u[0] * f + v[0] * g), r(y + u[1] * f + v[1] * g)];
  return [
    po(
      'accent',
      ...P(0, -w / 2),
      ...P(len * 0.68, -w / 2),
      ...P(len, -w * 0.08),
      ...P(len * 0.74, w / 2),
      ...P(0, w / 2),
    ),
    lw(
      `M${P(len * 0.96, -w * 0.06).join(' ')}L${P(len * 0.66, w * 0.06).join(' ')}L${P(len * 0.12, w * 0.06).join(' ')}`,
      0.6,
    ),
  ];
};

/** A small crystal stud on a claw: a stubby faceted point. */
const stud = (x: number, y: number, s: number, ang: number) => crystal(x, y, s * 1.6, s, ang);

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
    const c1 = Q(-0.3, -0.45);
    out.push(...stud(c1[0], c1[1], s * 0.34, rot - 100));
    if (studs > 1) {
      const c2 = Q(0.2, -0.5);
      out.push(...stud(c2[0], c2[1], s * 0.3, rot - 70));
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
      // Water: the wet brine tide line along the lower carapace.
      hemBand('extra', -w * 1.05, w * 1.12, y(0.3), h, { n: 5, h: 9 }),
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
            [-20, -50],
            [-62, -82],
            [-84, -46],
            [-94, -6],
          ],
          [
            [-36, -56],
            [-84, -80],
            [-104, -40],
            [-110, -8],
          ],
        ],
        11,
      ),
    ),
    px('clawF', 'armF', 2, shell, ...chela('second', [44, -58], [64, -50], [82, -58], 22, -22)),
    ...carapace(
      74,
      50,
      px(
        'salt',
        'body',
        3.5,
        { surface: 'stone', role: 'hook' },
        ...crystal(-48, -94, 44, 22, -124),
        ...crystal(-24, -100, 62, 26, -96),
        ...crystal(4, -102, 42, 20, -68),
      ),
      [],
      32,
    ),
    pc('head', 'head', 5, ...stalks(36, -92, 1), ...mouth(58, -60, 1)),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        'base',
        [
          [
            [-36, -44],
            [-78, -70],
            [-98, -30],
            [-104, 0],
          ],
          [
            [-4, -40],
            [-36, -72],
            [-52, -30],
            [-58, 0],
          ],
        ],
        12.5,
      ),
    ),
    px('claw', 'armN', 7, shell, ...chela('base', [52, -50], [76, -36], [92, -46], 26, -16)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [30, -122],
      [64, -120],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [46, -100],
  mouth: [70, -54],
  center: [0, -70],
  k: 0.92,
  dx: -10,
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'three thick white salt crystals growing out of a low, wide coral-rose crab carapace',
});

/** A crown of tall salt crystals grown out of the carapace, highest at the centre-rear; `b` lifts it. */
const spire = (b: number) => [
  ...crystal(-70, -130 - b, 52, 24, -140),
  ...crystal(-50, -138 - b, 78, 30, -112),
  ...crystal(-20, -142 - b, 96, 34, -92),
  ...crystal(10, -140 - b, 62, 26, -68),
  ...crystal(30, -132 - b, 40, 20, -46),
];

/**
 * Halkeep: the fort stands up. Long arched legs lift the carapace high off the sand, a crown of
 * tall crystals grows from it, the far claw guards forward and the huge near claw is raised
 * overhead in a threat display.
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
            [-40, -122],
            [-92, -186],
            [-120, -96],
            [-130, -6],
          ],
          [
            [-60, -134],
            [-130, -172],
            [-166, -92],
            [-174, -14],
          ],
        ],
        14,
      ),
    ),
    px('clawF', 'armF', 2, shell, ...chela('second', [50, -140], [84, -126], [114, -132], 36, -12, 1)),
    ...carapace(78, 62, px('salt', 'body', 3.5, { surface: 'stone', role: 'hook' }, ...spire(44)), [], 98),
    pc('head', 'head', 5, ...stalks(36, -178, 1.2), ...mouth(66, -134, 1.05)),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        'base',
        [
          [
            [-34, -112],
            [-84, -170],
            [-108, -80],
            [-118, 0],
          ],
          [
            [8, -106],
            [-10, -170],
            [-26, -80],
            [-30, 0],
          ],
        ],
        15,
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
  dx: 8,
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a crown of tall salt crystals grown out of a high-standing carapace like a small fort, with a crystal-studded claw raised overhead',
});

export default {
  provenance: provenance('content/families/halnip/brief.ts', 'P06', 1),
  arts: growingStages([halnip, halkeep], ['halclaw', 14, 1, 0, 0, 'm']),
} satisfies FormArtModule;
