import type { FormArtModule, MarkingSpec } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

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
 * The snout and star nose: a velvet cone from the skull to (bx, by), a bare pink snout tube on to
 * the tip (sx, sy), and `n` fleshy pink rays fanning from the tip ±`spread` degrees round the snout
 * line, each `len` long with radius `r` (the hook).
 */
function snout(bx: number, by: number, sx: number, sy: number, w: number) {
  return [
    sub(ca('second', bx, by, sx, sy, w, w * 0.82), 0.5),
    lw(`M${r1(bx + (sx - bx) * 0.3)} ${r1(by + (sy - by) * 0.3 - w * 0.6)}l2 ${r1(w * 1.2)}`, 0.6),
  ];
}
function star(
  bx: number,
  by: number,
  sx: number,
  sy: number,
  n: number,
  spread: number,
  len: number,
  r: number,
) {
  const dir = (Math.atan2(sy - by, sx - bx) * 180) / Math.PI;
  const hub = r * 1.9;
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = rad(dir - spread + (2 * spread * i) / (n - 1));
    const l = hub + len * (0.7 + 0.3 * Math.sin((Math.PI * i) / (n - 1)));
    const x0 = sx + Math.cos(a) * hub * 0.6;
    const y0 = sy + Math.sin(a) * hub * 0.6;
    out.push(
      sub(
        ca('second', r1(x0), r1(y0), r1(sx + Math.cos(a) * l), r1(sy + Math.sin(a) * l), r, r * 1.05),
        0.45,
      ),
    );
  }
  out.push(sub(ci('second', sx, sy, hub), 0.5));
  out.push(lw(`M${r1(sx - hub * 0.3)} ${r1(sy - hub * 0.35)}l${r1(hub * 0.2)} ${r1(hub * 0.5)}`, 0.8));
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

/** The head: a round velvet skull tapering into a cone that ends at the snout base (bx, by), with a jaw seam. */
const head = (x: number, y: number, r: number, bx: number, by: number) => [
  ci('base', x, y, r),
  ca('base', x, y, bx, by, r * 0.8, r * 0.42),
  lw(
    `M${r1(x - r * 0.1)} ${r1(y + r * 0.8)}Q${r1((x + bx) / 2)} ${r1((y + by) / 2 + r * 0.7)} ${r1(bx - 4)} ${r1(by + r * 0.3)}`,
    0.8,
  ),
];

/** Velvet fur seams (shoulder, flank, rump) as short curved folds at [x, y, half-length]. */
const seams = (pts: [number, number, number][]) =>
  pts.map(([x, y, h]) => lw(`M${x} ${y - h}Q${r1(x - h * 0.35)} ${y} ${x} ${y + h}`, 0.7));
/** The pale belly line along the underside. */
const belly = { fill: 'extra', depth: 0.12 } as const;

const holsnout = form({
  id: 'holsnout',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('legBF', 'legBF', 1, ...hind([-56, -44], [-66, -28], [-62, -14], 12, 10)),
    pc('legFF', 'legFF', 1, ...spade(30, -16, 18, 13, -6, 12)),
    pc('tail', 'tail1', 2, ca('base', -78, -56, -100, -50, 10, 7)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly, marking: flecks(5, 2) },
      el('base', -42, -58, 46, 46),
      el('base', 4, -66, 60, 52, -8),
      ...seams([
        [36, -78, 22],
        [-6, -60, 18],
        [-46, -66, 20],
      ]),
    ),
    pc('legBN', 'legBN', 4, ...hind([-48, -60], [-62, -32], [-54, -14], 18, 12)),
    px('head', 'head', 5, fur, ...head(52, -104, 38, 80, -130), ...snout(80, -130, 98, -146, 11)),
    px('nose', 'head', 6, { role: 'hook' }, ...star(80, -130, 98, -146, 7, 95, 16, 6)),
    pc('legFN', 'legFN', 7, ca('base', 40, -66, 50, -32, 15, 12), ...spade(60, -20, 18, 14, -6, 12)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [60, -116],
      [74, -122],
    ],
    size: 19,
  },
  head: [52, -104],
  mouth: [94, -138],
  center: [-10, -64],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a small seven-ray pink star nose at the tip of an upturned snout',
  k: 1.0,
  dx: -10,
});

const holburrow = form({
  id: 'holburrow',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legBF', 'legBF', 1, ...hind([-80, -70], [-92, -36], [-86, -14], 13, 11)),
    pc('legFF', 'legFF', 1, ca('base', 30, -60, 40, -26, 12, 10), ...spade(48, -18, 20, 14, 0, 13)),
    pc('tail', 'tail1', 2, ca('base', -96, -118, -108, -138, 10, 7)),
    px(
      'mound',
      'body',
      2,
      { surface: 'stone' },
      pa('accent', 'M92 0C96 -16 108 -24 122 -24C136 -24 146 -14 150 0Z'),
      lw('M108 -10Q120 -16 132 -10', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly, marking: flecks(7, 5) },
      el('base', -60, -100, 50, 54, 10),
      el('base', -6, -74, 72, 50, 22),
      ...seams([
        [32, -64, 24],
        [-18, -84, 26],
        [-70, -98, 24],
      ]),
    ),
    pc('legBN', 'legBN', 4, ...hind([-68, -86], [-78, -42], [-66, -14], 20, 14)),
    px('head', 'head', 5, fur, ...head(58, -56, 32, 84, -44), ...snout(84, -44, 104, -38, 10)),
    px('nose', 'head', 6, { role: 'hook' }, ...star(84, -44, 104, -38, 9, 100, 20, 6.3)),
    px(
      'digPaw',
      'legFN',
      7,
      { ...fur, role: 'feature' },
      ca('base', 30, -96, 50, -136, 15, 13),
      ...spade(58, -150, 22, 16, -50, 18),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [62, -66],
      [76, -62],
    ],
    size: 21,
  },
  head: [58, -52],
  mouth: [98, -34],
  center: [-20, -80],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a nine-ray pink star nose pushed into a mound of dug earth, one spade paw raised to dig',
  k: 0.86,
  dx: -10,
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
const O: XY = [-24, -157];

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
      orbit(O, 112, 40, -8, 180, 360),
      ...stone(orb(O, 112, 40, -8, 215), 18),
      ...stone(orb(O, 112, 40, -8, 272), 16),
    ),
    pc('legBF', 'legBF', 2, ...hind([-86, -70], [-96, -38], [-92, -16], 16, 13)),
    pc('legFF', 'legFF', 2, ca('base', 50, -80, 58, -32, 15, 12), ...spade(68, -18, 24, 16, 6, 16)),
    pc('tail', 'tail1', 2, ca('base', -108, -80, -130, -64, 13, 9)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly, marking: flecks(8, 7) },
      el('base', -62, -84, 58, 70),
      el('base', -10, -104, 76, 78, 14),
      ...seams([
        [46, -84, 30],
        [-10, -100, 34],
        [-70, -88, 30],
      ]),
    ),
    pc('legBN', 'legBN', 4, ...hind([-70, -84], [-82, -42], [-72, -16], 24, 17)),
    px('head', 'head', 5, fur, ...head(84, -70, 36, 116, -64), ...snout(116, -64, 136, -60, 12)),
    px('nose', 'head', 6, { role: 'hook' }, ...star(116, -64, 136, -60, 11, 110, 24, 6.8)),
    pc('legFN', 'legFN', 7, ca('base', 56, -84, 74, -36, 20, 16), ...spade(84, -22, 28, 20, -6, 18)),
    px(
      'orbitFront',
      'body',
      8,
      { surface: 'stone', role: 'feature' },
      orbit(O, 112, 40, -8, 0, 180),
      ...stone(orb(O, 112, 40, -8, 140), 17),
      ...stone(orb(O, 112, 40, -8, 60), 15),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [92, -82],
      [108, -82],
    ],
    size: 24,
  },
  head: [84, -70],
  mouth: [130, -56],
  center: [-20, -96],
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'an eleven-ray pink star nose on a long snout, with ochre star-stones orbiting its hunched back',
  k: 0.75,
  dx: -8,
  dy: -1.5,
});

export default {
  provenance: provenance('content/families/holsnout/brief.ts', 'P06', 1),
  arts: [holsnout, holburrow, holdelver],
} satisfies FormArtModule;
