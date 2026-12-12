import type { FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lf, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'pebclaw';
/** Granite grey shell, sand underside and palm, black crusher tips, pale barnacle cones. */
const palette = {
  base: '#8C8F96',
  second: '#D8C6A2',
  accent: '#24252B',
  extra: '#EEE7D4',
};
const stone = { surface: 'stone' } as const;
type XY = [number, number];
const r = Math.round;

/**
 * Walking legs seen from the front: a thick upper segment out and up to a high knee, a lower
 * segment slanting down and out, and a dark pointed dactyl hooked back in to the ground.
 */
const legs = (list: XY[][], rad: number) =>
  (list as [XY, XY, XY, XY][]).flatMap(([h, k, m, f]) => [
    ca('base', h[0], h[1], k[0], k[1], rad * 1.2, rad),
    sub(ca('base', k[0], k[1], m[0], m[1], rad * 0.95, rad * 0.78), 0.45),
    sub(lf('accent', m[0], m[1], f[0], f[1], Math.max(12, rad * 0.8), 0), 0.45),
  ]);

/**
 * A stone-crab chela, palm centred at `p` (size `z`), fingers pointing along `a` degrees: a round
 * sand palm, a heavy black fixed finger and a hinged black finger opened by `gape`, a molar knob.
 */
function chela(s: XY, p: XY, z: number, a: number, gape = 1, armR = 0.34): Prim[] {
  const t = (a * Math.PI) / 180;
  const c = Math.cos(t);
  const n = Math.sin(t);
  const L = (u: number, v: number): XY => [r(p[0] + c * u * z - n * v * z), r(p[1] + n * u * z + c * v * z)];
  return [
    ca('base', s[0], s[1], ...L(-0.7, 0), Math.max(10, r(z * armR)), Math.max(10, r(z * (armR - 0.04)))),
    el('second', ...L(0, 0), r(z * 1.0), r(z * 0.66), a),
    // hinged finger (dactyl), opened away from the fixed one
    sub(
      lf('accent', ...L(0.45, -0.3), ...L(2.1, -0.4 - 0.5 * gape), Math.max(12, r(z * 0.3)), r(-z * 0.16)),
      0.6,
    ),
    // fixed finger (pollex): sand root, black tip
    sub(lf('second', ...L(0.5, 0.26), ...L(2.05, 0.3), Math.max(12, r(z * 0.32)), r(z * 0.1)), 0.6),
    sub(lf('accent', ...L(1.25, 0.3), ...L(2.08, 0.3), Math.max(12, r(z * 0.24)), r(z * 0.05)), 0.45),
    sub(ci('extra', ...L(0.62, -0.02), Math.max(6, r(z * 0.14))), 0.45),
    lw(`M${L(-0.5, -0.5).join(' ')}Q${L(-0.1, 0).join(' ')} ${L(-0.5, 0.5).join(' ')}`, 0.7),
  ];
}

/** Barnacle cones: pale volcano cones with a dark pore. */
const barnacles = (pts: [number, number, number][]) =>
  pts.map(([x, y, q]) =>
    sub(
      po(
        'extra',
        x - q,
        y + q * 0.6,
        x - q * 0.45,
        y - q * 0.9,
        x + q * 0.45,
        y - q * 0.9,
        x + q,
        y + q * 0.6,
      ),
      0.5,
    ),
  );

/** Eye stalks: a granite stalk from `a` up to `b`, with a sand ring under the eye. */
const stalks = (pairs: [XY, XY][], rad: number) =>
  pairs.flatMap(([a, b]) => [
    ca('base', a[0], a[1], b[0], b[1], rad * 1.15, rad),
    sub(ci('second', b[0], b[1] + rad * 0.9, Math.max(6.2, rad * 0.9)), 0.4),
  ]);

/* Stage 1 legs (left side; the right side mirrors): low arches splayed sideways. */
const F1: XY[][] = [
  [
    [-48, -66],
    [-70, -102],
    [-80, -26],
    [-72, -2],
  ],
  [
    [-56, -58],
    [-84, -84],
    [-94, -24],
    [-86, -2],
  ],
  [
    [-56, -50],
    [-88, -62],
    [-100, -22],
    [-94, -2],
  ],
];
const N1: XY[][] = F1.map((l) => l.map(([x, y]) => [-x, y] as XY));

/* Stage 1: a low, flat, smooth granite pebble of a shell; short eye stalks; both claws low. */
const pebclaw = form({
  id: 'pebclaw',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(F1, 8)),
    pc('legs', 'legBN', 1, ...legs(N1, 8.5)),
    pc(
      'eyes',
      'head',
      2,
      ...stalks(
        [
          [
            [-14, -92],
            [-18, -120],
          ],
          [
            [16, -92],
            [20, -120],
          ],
        ],
        6,
      ),
    ),
    px(
      'body',
      'body',
      3,
      {
        ...stone,
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'dapples', fill: 'extra', n: 7, size: 0.06 },
      },
      po('base', -80, -64, -62, -94, -24, -104, 24, -104, 62, -94, 80, -64, 58, -38, -58, -38),
      lw('M-62 -94L-20 -82L22 -82L62 -94M-20 -82L-30 -50M22 -82L30 -50', 0.7),
      ...barnacles([[-44, -88, 9]]),
    ),
    pc('clawF', 'armF', 4, ...chela([-52, -50], [-54, -26], 13, 20, 0.4)),
    px('claw', 'armN', 5, { ...stone, role: 'hook' }, ...chela([58, -52], [40, -32], 28, 188, 0.7)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [-18, -124],
      [20, -124],
    ],
    size: 22,
  },
  head: [0, -98],
  mouth: [0, -40],
  center: [0, -62],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'one oversized black-tipped crusher claw held low and forward under a flat granite carapace',
});

/* Stage 2 legs: longer and steeper, lifting the shell clear of the ground. */
const F2: XY[][] = [
  [
    [-60, -82],
    [-87, -134],
    [-102, -34],
    [-93, -2],
  ],
  [
    [-70, -70],
    [-106, -110],
    [-119, -32],
    [-110, -2],
  ],
  [
    [-70, -58],
    [-117, -84],
    [-132, -30],
    [-125, -2],
  ],
];
const N2: XY[][] = F2.map((l) => l.map(([x, y]) => [-x, y] as XY));

/** Knobbed granite ridge plates along the top of the adult carapace. */
const knobs = (pts: [number, number, number][]) => pts.map(([x, y, q]) => ci('base', x, y, q));

/* Stage 2: a tall, ridged granite carapace crowned with barnacle cones, raised on long legs;
 * tall eye stalks and the crusher lifted high overhead with its fingers open. */
const pebtor = form({
  id: 'pebtor',
  family,
  plan: 'crustacean',
  cls: 'm',
  k: 0.84,
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(F2, 9)),
    pc('legs', 'legBN', 1, ...legs(N2, 9.5)),
    pc(
      'eyes',
      'head',
      2,
      ...stalks(
        [
          [
            [-30, -120],
            [-40, -170],
          ],
          [
            [0, -120],
            [6, -170],
          ],
        ],
        6.5,
      ),
    ),
    px(
      'body',
      'body',
      3,
      {
        ...stone,
        belly: { fill: 'second', depth: 0.22 },
        marking: { kind: 'dapples', fill: 'extra', n: 8, size: 0.05 },
      },
      ...knobs([
        [-68, -114, 18],
        [-34, -138, 19],
        [4, -142, 19],
        [40, -132, 18],
        [72, -108, 16],
      ]),
      po('base', -92, -70, -74, -114, -36, -136, 6, -140, 44, -128, 78, -104, 92, -70, 66, -44, -66, -44),
      lw('M-74 -114L-44 -98L-6 -104L30 -96L78 -104M-44 -98L-52 -56M-6 -104L-4 -54M30 -96L40 -56', 0.8),
      lw('M-86 -72L86 -72', 0.6),
      ...barnacles([
        [-58, -122, 13],
        [-14, -142, 14],
        [30, -134, 12],
        [72, -110, 11],
        [-84, -88, 10],
      ]),
    ),
    pc('clawF', 'armF', 4, ...chela([-62, -56], [-50, -30], 17, -12, 0.5)),
    px(
      'claw',
      'armN',
      5,
      { ...stone, role: 'hook' },
      ca('base', 70, -72, 104, -120, 14, 13),
      ...chela([104, -120], [96, -162], 30, -122, 0.9, 0.3),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [-40, -174],
      [6, -174],
    ],
    size: 24,
  },
  head: [-16, -140],
  mouth: [0, -48],
  center: [0, -84],
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a huge black-tipped crusher claw raised high over a tall, knobbed, barnacle-crowned granite carapace',
});

/**
 * Rig frame fix: a small cap behind the top of each eye, so the eye outline does not poke above
 * the frame where the eyes are the highest point of the art.
 */
function eyeCap(a: FormArt): FormArt {
  const h = a.eyes.size / 2;
  const caps = a.eyes.at.map(([x, y]) => ci('base', x, y - h + 1, 6));
  const i = Math.max(
    0,
    a.pieces.findIndex((p) => p.bone === 'head'),
  );
  return { ...a, pieces: a.pieces.map((p, j) => (j === i ? { ...p, prims: [...p.prims, ...caps] } : p)) };
}

export default {
  provenance: provenance('content/families/pebclaw/brief.ts', 'ART2-C', 2),
  arts: growingStages([eyeCap(pebclaw), eyeCap(pebtor)], ['pebgrip', 4, 1, 0, 2, 'm']),
} satisfies FormArtModule;
