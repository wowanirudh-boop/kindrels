import type { FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lf, lw, motion, pc, po, provenance, px, rr, sub, tuft } from '../../art/plans/kit';

const family = 'marblenip';
/** Cobalt shell, cream marble claw, navy leg tips and veins; moss green on the adult. */
const pal1 = {
  base: '#3F72B8',
  second: '#E8E0CE',
  accent: '#1F2A4A',
  extra: '#7FA6D8',
};
const pal2 = {
  base: '#3F72B8',
  second: '#E8E0CE',
  accent: '#1F2A4A',
  extra: '#6E9A4A',
};
const r = Math.round;
type XY = [number, number];

/**
 * A walking leg: a thick upper segment to a knee, a shin and a sharp navy tip. Near legs are
 * cobalt; far legs are drawn in navy behind the body, so the two sides read with depth, not as a comb.
 */
const legs = (list: XY[][], rad: number, fill: 'base' | 'accent') =>
  (list as [XY, XY, XY][]).flatMap(([h, k, f]) => {
    const m: XY = [r(k[0] + (f[0] - k[0]) * 0.7), r(k[1] + (f[1] - k[1]) * 0.7)];
    return [
      ca(fill, h[0], h[1], k[0], k[1], rad * 1.2, rad),
      sub(ca(fill, k[0], k[1], m[0], m[1], rad, rad * 0.8), 0.45),
      sub(lf('accent', m[0], m[1], f[0], f[1], Math.max(12, rad * 0.8), 0), 0.45),
    ];
  });

/** The high, rounded land-crab dome (side view, facing right) with a front rim seam. */
const dome = (cx: number, cy: number, w: number, h: number): Prim[] => [
  el('base', cx, cy, w, h),
  lw(
    `M${r(cx - w * 0.8)} ${r(cy + h * 0.4)}Q${cx} ${r(cy - h * 0.1)} ${r(cx + w * 0.85)} ${r(cy + h * 0.25)}`,
    0.6,
  ),
];

/**
 * A crab chela: arm from the shoulder `s`, a heavy marbled palm centred at `p` (size `z`, fingers
 * along `a` degrees), a fixed finger below and a hinged finger above with a gap between, navy tips,
 * and a grey marble vein. `step` adds carved step seams (the adult's stone-block crusher).
 */
function chela(s: XY, p: XY, z: number, a: number, gape = 1, step = false): Prim[] {
  const t = (a * Math.PI) / 180;
  const [c, n] = [Math.cos(t), Math.sin(t)];
  const L = (u: number, v: number): XY => [r(p[0] + (c * u - n * v) * z), r(p[1] + (n * u + c * v) * z)];
  return [
    ca('base', s[0], s[1], ...L(-0.75, 0), Math.max(10, r(z * 0.3)), Math.max(10, r(z * 0.28))),
    // fixed finger (lower), then hinged finger (upper) opened by `gape`
    lf('second', ...L(0.5, 0.28), ...L(2.1, 0.4), Math.max(12, r(z * 0.42)), r(z * 0.16)),
    sub(lf('accent', ...L(1.45, 0.38), ...L(2.15, 0.4), Math.max(12, r(z * 0.28)), r(z * 0.07)), 0.45),
    lf('second', ...L(0.4, -0.3), ...L(2.0, -0.3 - 0.55 * gape), Math.max(12, r(z * 0.4)), r(-z * 0.22)),
    sub(
      lf(
        'accent',
        ...L(1.4, -0.28 - 0.47 * gape),
        ...L(2.05, -0.31 - 0.55 * gape),
        Math.max(12, r(z * 0.26)),
        r(-z * 0.07),
      ),
      0.45,
    ),
    step
      ? rr('second', ...L(0, 0), r(z * 1.9), r(z * 1.4), r(z * 0.32), a)
      : el('second', ...L(0, 0), r(z * 0.92), r(z * 0.64), a),
    lw(
      step
        ? `M${L(-0.85, -0.3).join(' ')}L${L(-0.35, -0.3).join(' ')}L${L(-0.35, 0.2).join(' ')}L${L(0.25, 0.2).join(' ')}L${L(0.25, 0.62).join(' ')}M${L(0.05, -0.68).join(' ')}L${L(0.05, -0.25).join(' ')}L${L(0.6, -0.25).join(' ')}`
        : `M${L(-0.7, -0.45).join(' ')}Q${L(-0.1, -0.05).join(' ')} ${L(0.1, 0.6).join(' ')}`,
      0.7,
    ),
  ];
}

/** Eye stalks rising from the front of the dome, `h` tall. */
const stalks = (x: number, y: number, h: number, rad = 6): Prim[] => [
  ca('base', x, y, x - 2, y - h, rad, rad * 0.9),
  ca('base', x + 20, y + 4, x + 22, y - h + 4, rad, rad * 0.9),
];

const moss = (x: number, y: number, w: number) => sub(tuft('extra', [x, y + 6], [x, y - 16], 4, w), 0.45);

/* Stage 1: a small blue land crab, high-domed, standing tall on three thick legs a side (the far
 * side in navy behind), with one oversize cream marbled crusher held forward and a small claw. */
const F1: XY[][] = [
  [
    [8, -96],
    [34, -124],
    [44, 0],
  ],
  [
    [-44, -98],
    [-70, -126],
    [-84, 0],
  ],
];
const N1: XY[][] = [
  [
    [22, -92],
    [50, -116],
    [62, 0],
  ],
  [
    [-14, -86],
    [-16, -116],
    [-22, 0],
  ],
  [
    [-48, -92],
    [-82, -116],
    [-102, 0],
  ],
];
const marblenip = form({
  id: 'marblenip',
  family,
  plan: 'crustacean',
  cls: 's',
  palette: pal1,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(F1, 8, 'accent')),
    pc('clawF', 'armF', 2, ...chela([36, -104], [70, -110], 12, -10, 0.6)),
    px(
      'body',
      'body',
      3,
      { surface: 'stone', belly: { fill: 'extra', depth: 0.22 } },
      ...dome(-12, -128, 66, 46),
    ),
    pc('eyes', 'head', 4, ...stalks(30, -158, 16)),
    pc('legs', 'legBN', 5, ...legs(N1, 9, 'base')),
    px('claw', 'armN', 6, { surface: 'stone', role: 'hook' }, ...chela([34, -100], [74, -88], 28, 8, 0.8)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [28, -172],
      [50, -168],
    ],
    size: 20,
  },
  head: [40, -146],
  mouth: [56, -104],
  center: [-12, -128],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  dx: -10,
  hook: 'a high cobalt dome on tiptoe legs with one oversized cream-marbled crusher claw held forward',
});

/** A spiny stone rim: a row of short cobalt teeth along the dome's lower front edge. */
const spines = (pts: [number, number, number][]) =>
  pts.map(([x, y, a]) => {
    const t = (a * Math.PI) / 180;
    return lf('base', x, y, r(x + Math.cos(t) * 24), r(y + Math.sin(t) * 24), 12, 0);
  });

/* Stage 2: heavier, wider and set lower on bent, splayed legs; a stepped, mossy cream-stone ridge
 * rises from the dome, a spiny rim runs round its front, and the huge carved-block crusher is
 * raised ready to slam down. */
const F2: XY[][] = [
  [
    [6, -60],
    [46, -88],
    [60, 0],
  ],
  [
    [-46, -60],
    [-82, -90],
    [-92, 0],
  ],
];
const N2: XY[][] = [
  [
    [28, -58],
    [70, -84],
    [88, 0],
  ],
  [
    [-18, -52],
    [-38, -80],
    [-50, 0],
  ],
  [
    [-62, -58],
    [-106, -84],
    [-120, 0],
  ],
];
const marbleclaw = form({
  id: 'marbleclaw',
  family,
  plan: 'crustacean',
  cls: 'l',
  palette: pal2,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(F2, 9, 'accent')),
    pc('clawF', 'armF', 2, ...chela([40, -70], [70, -60], 13, 10, 0.5)),
    px(
      'ridge',
      'crest',
      3,
      { surface: 'stone', role: 'feature' },
      po('second', -80, -116, -70, -146, -44, -146, -38, -176, 4, -176, 10, -146, 32, -146, 44, -116),
      lw('M-70 -146L-44 -146M-38 -176L4 -176M-52 -126L-34 -136L-12 -128L4 -138', 0.7),
      moss(-58, -150, 20),
      moss(-18, -180, 24),
      moss(22, -150, 18),
    ),
    px(
      'body',
      'body',
      4,
      { surface: 'stone', belly: { fill: 'extra', depth: 0.2 } },
      ...spines([
        [58, -82, 10],
        [48, -64, 40],
        [-98, -86, 170],
        [-90, -66, 150],
      ]),
      ...dome(-18, -92, 84, 44),
    ),
    pc('eyes', 'head', 5, ...stalks(38, -120, 26, 6.5)),
    pc('legs', 'legBN', 6, ...legs(N2, 10, 'base')),
    px(
      'claw',
      'armN',
      7,
      { surface: 'stone', role: 'hook' },
      ...chela([44, -72], [90, -100], 28, -14, 0.9, true),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [36, -148],
      [58, -144],
    ],
    size: 21,
  },
  head: [44, -118],
  mouth: [60, -78],
  center: [-18, -92],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  k: 0.86,
  dx: -16,
  hook: 'a huge carved marble-block crusher raised to slam, under a wide cobalt dome with a spiny rim and a mossy stepped stone ridge',
});

/**
 * Rig frame fix: a small cap behind the top of each eye. The eyes are this form's highest point,
 * and the frame counts an eye as `size / 2` while its outline reaches a little further.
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
  provenance: provenance('content/families/marblenip/brief.ts', 'ART2-C', 2),
  arts: growingStages([eyeCap(marblenip), eyeCap(marbleclaw)], ['marblejaw', 3, 0.8666, -4, 0, 'm']),
} satisfies FormArtModule;
