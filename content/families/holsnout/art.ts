import type { FormArtModule, MarkingSpec } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, limb, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'holsnout';
/** Dusky violet velvet, pink nose rays and spade paws, ochre claws and star-stones, pale star flecks. */
const palette = { base: '#5A4E86', second: '#E99AB2', accent: '#C99A55', extra: '#EEE8FF' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Pale star flecks scattered over the back (the astra cue). */
const flecks = (n: number, seed: number): MarkingSpec => ({
  kind: 'spots',
  fill: 'extra',
  n,
  size: 0.045,
  seed,
  area: [0.1, 0.05, 0.85, 0.5],
});

/**
 * The star nose: `n` blunt pink rays fanning from a nose pad at (x, y) along `dir` degrees,
 * spreading ±`spread` degrees, each `len` long with radius `r`; the pad shows a nostril seam.
 */
function star(x: number, y: number, dir: number, n: number, spread: number, len: number, r: number) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = rad(dir - spread + (2 * spread * i) / (n - 1));
    const l = len * (0.8 + 0.2 * Math.sin((Math.PI * i) / (n - 1)));
    out.push(sub(ca('second', x, y, r1(x + Math.cos(a) * l), r1(y + Math.sin(a) * l), r * 1.15, r), 0.45));
  }
  out.push(sub(ci('second', x, y, r * 1.35), 0.5));
  out.push(lw(`M${r1(x - r * 0.5)} ${r1(y - r * 0.6)}L${r1(x + r * 0.2)} ${r1(y + r * 0.6)}`, 0.8));
  return out;
}

/** A spade forepaw: a broad pink palm turned outward with toe seams and four ochre digging claws. */
function spade(x: number, y: number, rx: number, ry: number, rot: number, clawLen: number) {
  const c = Math.cos(rad(rot));
  const s = Math.sin(rad(rot));
  const at = (u: number, v: number): XY => [r1(x + c * u - s * v), r1(y + s * u + c * v)];
  return [
    sub(el('second', x, y, rx, ry, rot), 0.5),
    lw(`M${at(-rx * 0.1, -ry * 0.45).join(' ')}L${at(rx * 0.75, -ry * 0.45).join(' ')}`, 0.6),
    lw(`M${at(-rx * 0.1, ry * 0.2).join(' ')}L${at(rx * 0.8, ry * 0.2).join(' ')}`, 0.6),
    ...claws(
      'accent',
      [at(rx * 0.82, -ry * 0.7), at(rx * 0.95, -ry * 0.12), at(rx * 0.85, ry * 0.5)],
      clawLen,
      rot + 10,
      0.3,
    ),
  ];
}

/** A small hind leg with a pink paw. */
const hind = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh,
    shin,
    fill: 'base',
    foot: 'paw',
    footFill: 'second',
    toes: 3,
    claws: 'accent',
  });

/** The head: a round velvet skull tapering into a long snout to (sx, sy) with a bare pink tip, and a jaw seam. */
const head = (x: number, y: number, r: number, sx: number, sy: number, sr: number) => [
  ci('base', x, y, r),
  ca('base', x + r * 0.3, y - r * 0.1, sx, sy, r * 0.66, sr),
  sub(ca('second', r1(sx - (sx - x) * 0.22), r1(sy - (sy - y) * 0.22), sx, sy, sr * 0.92, sr * 0.9), 0.5),
  lw(
    `M${r1(x + r * 0.1)} ${r1(y + r * 0.75)}Q${r1((x + sx) / 2 + r * 0.2)} ${r1((y + sy) / 2 + sr * 1.8)} ${r1(sx - sr * 0.6)} ${r1(sy + sr * 0.8)}`,
    0.8,
  ),
];

/** Velvet seams: the shoulder and the rump fold. */
const seams = (sh: XY, rump: XY, h: number) => [
  lw(`M${sh[0]} ${sh[1] - h}Q${sh[0] - h * 0.35} ${sh[1]} ${sh[0]} ${sh[1] + h}`, 0.7),
  lw(
    `M${rump[0]} ${rump[1] - h * 0.8}Q${rump[0] + h * 0.35} ${rump[1]} ${rump[0]} ${rump[1] + h * 0.8}`,
    0.7,
  ),
];

const holsnout = form({
  id: 'holsnout',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('legFF', 'legFF', 1, ...hind([34, -50], [40, -30], [40, -14], 12, 10)),
    pc('legBF', 'legBF', 1, ...hind([-56, -50], [-64, -30], [-60, -14], 12, 10)),
    pc('tail', 'tail1', 2, ca('base', -66, -58, -94, -46, 12, 8)),
    px(
      'body',
      'body',
      3,
      { ...fur, marking: flecks(5, 2) },
      el('base', -8, -66, 70, 56),
      ...seams([28, -70], [-50, -60], 26),
    ),
    pc('legBN', 'legBN', 4, ...hind([-36, -64], [-46, -34], [-42, -14], 17, 13)),
    px('head', 'head', 5, fur, ...head(54, -98, 36, 100, -132, 13)),
    px('nose', 'head', 6, { role: 'hook' }, ...star(108, -140, -45, 7, 140, 22, 6)),
    pc('legFN', 'legFN', 7, ca('base', 30, -70, 48, -34, 16, 13), ...spade(60, -22, 22, 18, -14, 15)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [66, -112],
      [80, -118],
    ],
    size: 19,
  },
  head: [54, -98],
  mouth: [100, -122],
  center: [-8, -66],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a small seven-ray pink star nose on a sniffing snout',
  k: 0.98,
  dx: -14,
});

const holburrow = form({
  id: 'holburrow',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legFF', 'legFF', 1, ...hind([38, -56], [44, -32], [44, -14], 13, 11)),
    pc('legBF', 'legBF', 1, ...hind([-70, -56], [-78, -32], [-74, -14], 13, 11)),
    pc('tail', 'tail1', 2, ca('base', -84, -66, -112, -54, 13, 9)),
    px(
      'body',
      'body',
      3,
      { ...fur, marking: flecks(7, 5) },
      el('base', -14, -74, 82, 60, -6),
      ...seams([34, -84], [-62, -66], 30),
    ),
    pc('legBN', 'legBN', 4, ...hind([-50, -70], [-60, -36], [-56, -14], 20, 14)),
    px('head', 'head', 5, fur, ...head(66, -112, 36, 112, -144, 13)),
    px('nose', 'head', 6, { role: 'hook' }, ...star(122, -152, -38, 9, 145, 27, 6.5)),
    pc('legFN', 'legFN', 7, ca('base', 38, -78, 50, -34, 17, 14), ...spade(62, -22, 24, 18, -12, 16)),
    px(
      'digPaw',
      'legFN',
      8,
      { ...fur, role: 'feature' },
      ca('base', 54, -92, 92, -66, 15, 13),
      ...spade(104, -58, 24, 18, -24, 22),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [80, -126],
      [96, -132],
    ],
    size: 21,
  },
  head: [66, -112],
  mouth: [114, -134],
  center: [-14, -74],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a nine-ray pink star nose on a long digging body, one spade paw raised to dig',
  k: 0.86,
  dx: -14,
});

/** A point on an orbit ellipse (centre, radii, tilt in degrees) at angle t degrees. */
const orb = (c: XY, rx: number, ry: number, tilt: number, t: number): XY => {
  const x = rx * Math.cos(rad(t));
  const y = ry * Math.sin(rad(t));
  return [
    r1(c[0] + x * Math.cos(rad(tilt)) - y * Math.sin(rad(tilt))),
    r1(c[1] + x * Math.sin(rad(tilt)) + y * Math.cos(rad(tilt))),
  ];
};
/** The orbit line from t0 to t1 degrees, as a polyline. */
const orbit = (c: XY, rx: number, ry: number, tilt: number, t0: number, t1: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 12; i++) pts.push(orb(c, rx, ry, tilt, t0 + ((t1 - t0) * i) / 12).join(' '));
  return lw(`M${pts.join('L')}`, 0.9);
};
/** A star-stone: a lumpy, angular ochre nodule with one facet seam. */
const stone = ([x, y]: XY, r: number) => [
  sub(
    po(
      'accent',
      x - r,
      y + r * 0.1,
      x - r * 0.6,
      y - r * 0.85,
      x + r * 0.3,
      y - r,
      x + r,
      y - r * 0.3,
      x + r * 0.7,
      y + r * 0.8,
      x - r * 0.4,
      y + r * 0.9,
    ),
    0.5,
  ),
  lw(`M${r1(x - r * 0.6)} ${r1(y - r * 0.85)}L${r1(x)} ${r1(y)}L${r1(x + r * 0.7)} ${r1(y + r * 0.8)}`, 0.6),
];
const O: XY = [-28, -142];

const holdelver = form({
  id: 'holdelver',
  family,
  plan: 'quadruped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'orbitBack',
      'tail1',
      1,
      { surface: 'stone', role: 'feature' },
      orbit(O, 106, 40, -8, 180, 360),
      ...stone(orb(O, 106, 40, -8, 215), 18),
      ...stone(orb(O, 106, 40, -8, 280), 16),
    ),
    pc('legFF', 'legFF', 2, ...hind([40, -62], [48, -34], [48, -16], 16, 13)),
    pc('legBF', 'legBF', 2, ...hind([-80, -62], [-90, -34], [-86, -16], 16, 13)),
    pc('tail', 'tail1', 2, ca('base', -96, -80, -126, -62, 15, 10)),
    px(
      'body',
      'body',
      3,
      { ...fur, marking: flecks(8, 7) },
      el('base', -20, -84, 94, 68, -4),
      ...seams([40, -96], [-70, -76], 34),
    ),
    pc('legBN', 'legBN', 4, ...hind([-58, -80], [-70, -40], [-66, -16], 23, 17)),
    px('head', 'head', 5, fur, ...head(74, -112, 38, 120, -128, 14)),
    px('nose', 'head', 6, { role: 'hook' }, ...star(132, -134, -14, 11, 150, 32, 7.2)),
    pc('legFN', 'legFN', 7, ca('base', 42, -88, 60, -36, 20, 16), ...spade(74, -24, 28, 21, -10, 18)),
    px(
      'orbitFront',
      'body',
      8,
      { surface: 'stone', role: 'feature' },
      orbit(O, 106, 40, -8, 0, 180),
      ...stone(orb(O, 106, 40, -8, 150), 17),
      ...stone(orb(O, 106, 40, -8, 70), 15),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [90, -124],
      [106, -128],
    ],
    size: 24,
  },
  head: [74, -112],
  mouth: [122, -120],
  center: [-20, -84],
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'an eleven-ray pink star nose, with ochre star-stones orbiting round its body',
  k: 0.76,
  dx: -12,
});

export default {
  provenance: provenance('content/families/holsnout/brief.ts', 'P06', 1),
  arts: [holsnout, holburrow, holdelver],
} satisfies FormArtModule;
