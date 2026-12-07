import type { FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, form, jointLeg, lf, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'pebclaw';
/** Granite grey shell, sand underside and joints, black crusher tips, pale barnacle knobs. */
const palette = {
  base: '#8C8F96',
  second: '#D8C6A2',
  accent: '#24252B',
  extra: '#EEE7D4',
};
const stone = { surface: 'stone' } as const;
type XY = [number, number];
const r = Math.round;

/** Walking legs seen from the front: hip under the shell rim, a high knee, then out and down to a dark tip. */
const legs = (list: XY[][], rad: number) =>
  (list as [XY, XY, XY][]).flatMap(([h, k, f]) => [
    ...jointLeg('base', [h, k, f] as XY[], rad, { knees: true }),
    sub(
      ca('accent', r(k[0] + (f[0] - k[0]) * 0.78), r(k[1] + (f[1] - k[1]) * 0.78), f[0], f[1], rad * 0.78, 5),
      0.45,
    ),
  ]);

/**
 * A chela held forward, palm centred at `p` (size `z`), fingers pointing along `a` degrees:
 * a faceted palm, a fixed and a hinged finger with black tips, a molar knob, a palm seam.
 */
function chela(s: XY, p: XY, z: number, a: number, gape = 1): Prim[] {
  const t = (a * Math.PI) / 180;
  const c = Math.cos(t);
  const n = Math.sin(t);
  const L = (u: number, v: number): XY => [r(p[0] + c * u * z - n * v * z), r(p[1] + n * u * z + c * v * z)];
  const fl = (u0: number, v0: number, u1: number, v1: number, wd: number, b: number, f: 'base' | 'accent') =>
    lf(f, ...L(u0, v0), ...L(u1, v1), Math.max(14, r(wd * z)), b);
  const palm = [L(-1, -0.75), L(0.35, -0.9), L(1, -0.45), L(1.05, 0.5), L(0.2, 0.9), L(-0.95, 0.65)].flat();
  return [
    ca('base', s[0], s[1], ...L(-0.6, 0), Math.max(10, r(z * 0.34)), Math.max(10, r(z * 0.3))),
    fl(0.6, 0.38, 2.05, 0.32, 0.55, 4, 'base'),
    sub(fl(1.45, 0.34, 2.1, 0.3, 0.36, 3, 'accent'), 0.45),
    fl(0.5, -0.45, 2.0, -0.38 - 0.22 * gape, 0.58, -5, 'base'),
    sub(fl(1.4, -0.44 - 0.16 * gape, 2.05, -0.38 - 0.22 * gape, 0.38, -4, 'accent'), 0.45),
    po('second', ...palm),
    sub(ci('second', ...L(0.98, -0.02), Math.max(8, r(z * 0.15))), 0.4),
    lw(
      `M${L(-0.5, -0.78).join(' ')}L${L(0.05, 0).join(' ')}L${L(-0.35, 0.74).join(' ')}M${L(0.05, 0).join(' ')}L${L(1, -0.45).join(' ')}`,
      0.7,
    ),
  ];
}

/** Barnacle knobs: small pale cones with a dark pore. */
const barnacles = (pts: [number, number, number][]) =>
  pts.map(([x, y, q]) =>
    sub(po('extra', x - q, y + q * 0.5, x - q * 0.5, y - q, x + q * 0.5, y - q, x + q, y + q * 0.5), 0.45),
  );

/** A wide, flat faceted granite carapace (front view) with split-stone seams. */
const shell = (w: number, top: number, bot: number): Prim[] => [
  po(
    'base',
    -w,
    -58,
    -w * 0.82,
    top + 14,
    -w * 0.32,
    top,
    w * 0.36,
    top,
    w * 0.84,
    top + 12,
    w,
    -58,
    w * 0.72,
    bot,
    -w * 0.72,
    bot,
  ),
  lw(
    `M${r(-w * 0.82)} ${top + 14}L${r(-w * 0.3)} -66L${r(w * 0.36)} ${top}M${r(-w * 0.3)} -66L${r(w * 0.3)} -62L${r(w * 0.84)} ${top + 12}M${r(w * 0.3)} -62L${r(w)} -58`,
    0.7,
  ),
];

const F1: XY[][] = [
  [
    [-52, -70],
    [-82, -112],
    [-88, -6],
  ],
  [
    [-60, -58],
    [-96, -90],
    [-100, -6],
  ],
  [
    [-60, -44],
    [-104, -64],
    [-110, -6],
  ],
];
const N1: XY[][] = F1.map((l) => l.map(([x, y]) => [-x, y] as XY));

/* Stage 1: a low, wide stone crab; legs splayed sideways, both pincers held forward, one a crusher. */
const pebclaw = form({
  id: 'pebclaw',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(F1, 6.5)),
    pc('legs', 'legBN', 1, ...legs(N1, 7)),
    pc('eyes', 'head', 2, ca('base', 0, -92, -4, -132, 6, 5.5), ca('base', 26, -92, 32, -130, 6, 5.5)),
    px(
      'body',
      'body',
      3,
      {
        ...stone,
        belly: { fill: 'second', depth: 0.26 },
        marking: { kind: 'dapples', fill: 'extra', n: 8, size: 0.07 },
      },
      ...shell(70, -100, -22),
      ...barnacles([
        [-38, -80, 9],
        [44, -78, 8],
      ]),
    ),
    pc('clawF', 'armF', 4, ...chela([-34, -40], [-44, -26], 16, 0, 0.8)),
    px('claw', 'armN', 5, { ...stone, role: 'hook' }, ...chela([40, -46], [40, -26], 29, 184, 1.1)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [-4, -134],
      [32, -132],
    ],
    size: 22,
  },
  head: [14, -92],
  mouth: [6, -40],
  center: [0, -64],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'one oversized black-tipped crusher claw held forward under a wide, flat granite carapace',
});

const F2: XY[][] = [
  [
    [-58, -76],
    [-86, -122],
    [-90, -6],
  ],
  [
    [-66, -62],
    [-100, -98],
    [-102, -6],
  ],
  [
    [-66, -46],
    [-106, -70],
    [-110, -6],
  ],
];
const N2: XY[][] = F2.map((l) => l.map(([x, y]) => [-x, y] as XY));

/* Stage 2: a bigger stone crab crusted with barnacles along its rim; the crusher is raised high in threat. */
const pebtor = form({
  id: 'pebtor',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(F2, 7)),
    pc('legs', 'legBN', 1, ...legs(N2, 7.5)),
    pc('eyes', 'head', 2, ca('base', -22, -96, -30, -128, 6.5, 6), ca('base', 6, -96, 10, -126, 6.5, 6)),
    px(
      'body',
      'body',
      3,
      {
        ...stone,
        belly: { fill: 'second', depth: 0.26 },
        marking: { kind: 'dapples', fill: 'extra', n: 9, size: 0.07 },
      },
      ...shell(78, -106, -22),
      ...barnacles([
        [-62, -88, 12],
        [-28, -102, 13],
        [8, -106, 11],
        [50, -96, 12],
        [74, -72, 10],
        [-80, -64, 10],
      ]),
    ),
    pc('clawF', 'armF', 4, ...chela([-38, -40], [-46, -26], 18, 0, 0.8)),
    px('claw', 'armN', 5, { ...stone, role: 'hook' }, ...chela([60, -74], [80, -138], 34, -112, 1.4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [-30, -134],
      [10, -132],
    ],
    size: 24,
  },
  head: [-10, -104],
  mouth: [6, -40],
  center: [0, -70],
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a huge black-tipped crusher claw raised high beside a barnacle-crusted granite carapace',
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
  provenance: provenance('content/families/pebclaw/brief.ts', 'T23d', 2),
  arts: [eyeCap(pebclaw), pebtor],
} satisfies FormArtModule;
