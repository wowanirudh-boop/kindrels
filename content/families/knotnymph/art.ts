import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  feathers,
  form,
  jointLeg,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  shingles,
  sub,
  tuft,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'knotnymph';
/** Pine-green chitin, bark-brown cone scales and spines, fresh needle green, pale lichen. */
const palette = { base: '#4F7A3A', second: '#80522F', accent: '#A9C94E', extra: '#DCE2B4' };
const cone = { surface: 'glossy' } as const;

/** A pine-cone abdomen: a brown body under rows of scales whose free edges point back. */
const abdomen = (x: number, y: number, rx: number, ry: number, n: number) => [
  el('second', x, y, rx, ry),
  ...shingles('second', x - rx * 0.06, y, rx * 0.92, ry * 0.86, 3, n, ry * 0.8, { tilt: 18 }),
  sub(el('base', x + rx * 0.86, y - 2, ry * 0.42, ry * 0.7), 0.5),
];

/** Walking legs: two pairs, `f` far-side, `n` near-side; each a hip, a knee and a foot. */
const legs = (pts: XY[][], r: number, hook: boolean) =>
  pts.flatMap((p) => jointLeg('base', p, r, hook ? { hook: 'second' } : {}));

/** A triangular mantis head with mouthparts and two jointed antennae. */
function head(x: number, y: number, s: number, ar = 6.5) {
  const P = (u: number, v: number) => `${Math.round(x + u * s)} ${Math.round(y + v * s)}`;
  return [
    ...jointLeg(
      'base',
      [
        [x - 4 * s, y - 30 * s],
        [x - 2 * s, y - 56 * s],
        [x + 18 * s, y - 70 * s],
      ],
      ar,
    ),
    ...jointLeg(
      'base',
      [
        [x + 8 * s, y - 30 * s],
        [x + 20 * s, y - 52 * s],
        [x + 42 * s, y - 60 * s],
      ],
      ar,
    ),
    pa(
      'base',
      `M${P(-36, -14)}Q${P(-30, -36)} ${P(0, -34)}Q${P(34, -36)} ${P(38, -16)}Q${P(34, 6)} ${P(14, 28)}Q${P(6, 36)} ${P(-2, 28)}Q${P(-30, 6)} ${P(-36, -14)}Z`,
    ),
    sub(el('second', x + 6 * s, y + 24 * s, 9 * s, 7 * s), 0.45),
    lw(`M${P(-14, 10)}Q${P(-2, 18)} ${P(4, 12)}`, 0.6),
    ...claws(
      'second',
      [
        [x + 2 * s, y + 26 * s],
        [x + 12 * s, y + 24 * s],
      ],
      Math.max(10, 12 * s),
      100,
      0.4,
    ),
  ];
}

/** A raptorial foreleg in a zigzag: a long coxa, a needle-green femur with bark spines, a tibia folded back to a hook. */
function raptor(sh: XY, kn: XY, ft: XY, tip: XY, w: number) {
  const deg = (p: XY, q: XY) => (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
  const at = (t: number): XY => [kn[0] + (ft[0] - kn[0]) * t, kn[1] + (ft[1] - kn[1]) * t];
  const back = deg(ft, kn);
  const g = (o: number) => {
    const [x0, y0] = at(0.2);
    const [x1, y1] = at(0.8);
    const l = Math.hypot(x1 - x0, y1 - y0);
    const nx = (-(y1 - y0) / l) * o;
    const ny = ((x1 - x0) / l) * o;
    return lw(
      `M${Math.round(x0 + nx)} ${Math.round(y0 + ny)}L${Math.round(x1 + nx)} ${Math.round(y1 + ny)}`,
      0.55,
    );
  };
  return [
    ca('base', sh[0], sh[1], kn[0], kn[1], w * 0.9, w * 0.75),
    sub(ca('accent', kn[0], kn[1], ft[0], ft[1], w, w * 0.8), 0.5),
    ...claws('second', [at(0.35), at(0.6), at(0.85)], w * 0.9, back - 60, -0.3),
    g(0),
    sub(ca('accent', ft[0], ft[1], tip[0], tip[1], w * 0.72, w * 0.55), 0.5),
    ...claws('second', [tip], w * 1.3, deg(ft, tip) + 120, 0.4),
  ];
}

/** A bark-brown pronotum over the thorax, with a serrated ridge along its back. */
function pronotum(a: XY, b: XY, r: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = (b[1] - a[1]) / l;
  const ny = -(b[0] - a[0]) / l;
  const P = (t: number, o: number) =>
    [Math.round(a[0] + (b[0] - a[0]) * t - nx * o), Math.round(a[1] + (b[1] - a[1]) * t - ny * o)] as const;
  const teeth: number[] = [];
  for (let i = 0; i <= 4; i++) teeth.push(...P(0.1 + i * 0.2, i % 2 ? r * 1.3 : r * 0.95));
  return [
    po('second', ...P(0.05, -r * 0.2), ...teeth, ...P(0.95, -r * 0.2)),
    sub(ca('second', a[0], a[1], b[0], b[1], r, r * 0.85), 0.5),
    lw(`M${P(0.1, r * 0.45).join(' ')}L${P(0.9, r * 0.45).join(' ')}`, 0.7),
  ];
}

const lichen = (b: XY, t: XY, s: number) => sub(tuft('extra', b, t, 3, s), 0.45);

const knotnymph = form({
  id: 'knotnymph',
  family,
  plan: 'mantid',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [-16, -60],
            [-40, -44],
            [-52, -6],
          ],
          [
            [4, -62],
            [20, -42],
            [26, -6],
          ],
        ],
        6,
        false,
      ),
    ),
    px('tail', 'tail1', 2, { ...cone, role: 'hook' }, ...abdomen(-58, -80, 50, 34, 3)),
    pc(
      'body',
      'body',
      3,
      ca('base', -6, -68, 10, -110, 18, 14),
      ...pronotum([2, -96], [12, -120], 13),
      lichen([-14, -86], [-30, -98], 18),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(
        [
          [
            [-4, -64],
            [-26, -40],
            [-36, -6],
          ],
          [
            [12, -68],
            [38, -44],
            [48, -6],
          ],
        ],
        7,
        true,
      ),
    ),
    pc(
      'arm',
      'armN',
      5,
      ca('base', 14, -104, 34, -84, 11, 9),
      sub(ca('base', 36, -84, 40, -116, 10, 8), 0.5),
      ...claws(
        'second',
        [
          [36, -96],
          [37, -108],
        ],
        11,
        200,
        -0.3,
      ),
    ),
    pc('head', 'head', 6, ...head(22, -148, 1.05)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [0, -160],
      [44, -162],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [22, -148],
  mouth: [30, -122],
  center: [-20, -80],
  motion: motion('sway', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'a pine-cone abdomen of shingled bark scales, curled up behind',
  k: 1.05,
});

const knotprowl = form({
  id: 'knotprowl',
  family,
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [-30, -74],
            [-62, -54],
            [-82, -6],
          ],
          [
            [-6, -78],
            [18, -52],
            [30, -6],
          ],
        ],
        8,
        false,
      ),
    ),
    pc('armF', 'armF', 1, ...raptor([22, -140], [58, -108], [92, -156], [102, -116], 12)),
    px('tail', 'tail1', 2, { ...cone, role: 'hook' }, ...abdomen(-76, -88, 72, 34, 4)),
    pc(
      'body',
      'body',
      3,
      ca('base', -16, -84, 30, -156, 19, 13),
      ...pronotum([8, -122], [34, -164], 15),
      lichen([-8, -104], [-26, -118], 20),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(
        [
          [
            [-16, -78],
            [-44, -48],
            [-58, -6],
          ],
          [
            [8, -86],
            [40, -54],
            [56, -6],
          ],
        ],
        7.5,
        true,
      ),
    ),
    px('arm', 'armN', 5, { role: 'feature' }, ...raptor([30, -132], [70, -98], [108, -152], [124, -106], 13)),
    pc('head', 'head', 6, ...head(56, -192, 0.95, 7.5)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [36, -203],
      [76, -205],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [56, -192],
  mouth: [64, -168],
  center: [-20, -100],
  motion: motion('sway', 'strike', 0.4, 0.025),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'a pine-cone abdomen and zigzag needle-green raptor arms with bark spines',
  k: 0.84,
  dx: 8,
});

const knotscythe = form({
  id: 'knotscythe',
  family,
  plan: 'mantid',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [-26, -84],
            [-60, -60],
            [-80, -6],
          ],
          [
            [-4, -88],
            [22, -60],
            [34, -6],
          ],
        ],
        8.5,
        false,
      ),
    ),
    pc('armF', 'armF', 1, ...raptor([6, -176], [50, -152], [92, -216], [112, -174], 13)),
    px('tail', 'tail1', 2, { ...cone, role: 'hook' }, ...abdomen(-74, -100, 68, 38, 4)),
    pc(
      'body',
      'body',
      3,
      ca('base', -14, -90, 18, -196, 21, 14),
      ...pronotum([-2, -150], [22, -206], 16),
      lichen([-14, -118], [-32, -130], 22),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(
        [
          [
            [-12, -86],
            [-44, -54],
            [-58, -6],
          ],
          [
            [8, -94],
            [42, -60],
            [60, -6],
          ],
        ],
        8,
        true,
      ),
    ),
    px(
      'crest',
      'crest',
      5,
      { role: 'feature' },
      ...feathers('accent', [24, -238], 190, 295, 5, 74, 16, { shrink: 0.2 }),
      sub(tuft('extra', [8, -232], [-24, -270], 4, 34), 0.45),
    ),
    px(
      'arm',
      'armN',
      6,
      { role: 'feature' },
      ...raptor([16, -168], [62, -146], [110, -210], [134, -164], 14),
    ),
    pc('head', 'head', 7, ...head(34, -222, 0.95, 8)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [14, -233],
      [54, -235],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [34, -222],
  mouth: [42, -196],
  center: [-20, -110],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'a pine-cone abdomen, spined raptor arms raised high and a hood of needles and lichen',
  k: 0.79,
});

export default {
  provenance: provenance('content/families/knotnymph/brief.ts', 'P07', 1),
  arts: [knotnymph, knotprowl, knotscythe],
} satisfies FormArtModule;
