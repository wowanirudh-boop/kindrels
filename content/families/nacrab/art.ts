import type { FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import type { PieceOpts } from '../../art/plans/kit';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'nacrab';
/** Olive river-stone shell and legs, a pearl rim, a nacre-teal sheen, red claw tips and bands. */
const palette = { base: '#7C8566', second: '#ECE6F0', accent: '#8CC8BC', extra: '#C9573F' };
const R = Math.round;
type XY = [number, number];

/** A compact walking leg: hip under the shell, a low knee just outside the rim, a pointed foot. */
function leg(h: XY, k: XY, f: XY, r: number): Prim[] {
  const a: XY = [R(k[0] + (f[0] - k[0]) * 0.6), R(k[1] + (f[1] - k[1]) * 0.6)];
  return [
    ...jointLeg('base', [h, k, a], r, { knees: true }),
    sub(lf('base', ...a, ...f, Math.max(12, r * 1.6), f[0] > k[0] ? -2 : 2), 0.45),
  ];
}

/** The last leg: a flattened paddle-like dactyl, pearl-edged. */
const paddle = (h: XY, k: XY, t: XY, r: number): Prim[] => [
  ...jointLeg('base', [h, k], r),
  sub(lf('base', ...k, ...t, r * 3, 5), 0.45),
  sub(lf('second', R((k[0] + t[0] * 2) / 3), R((k[1] + t[1] * 2) / 3), ...t, 12, 3), 0.4),
];

/**
 * The carapace: a pearl rim with a nacre-teal sheen band under a smooth water-worn stone, tilted
 * by `rot`, with a soft wear line and a pale water-polish spot.
 */
function pebble(cx: number, cy: number, rx: number, ry: number, rot = 0): Prim[] {
  return [
    el('second', cx + 4, cy + 12, rx + 8, ry + 2, rot),
    sub(el('accent', cx + 2, cy + 2, rx + 4, ry - 2, rot), 0.4),
    sub(el('base', cx - 1, cy - 8, rx, ry - 6, rot), 0.5),
    lw(
      `M${R(cx - rx * 0.6)} ${R(cy - ry * 0.05)}Q${R(cx - rx * 0.1)} ${R(cy - ry * 0.5)} ${R(cx + rx * 0.45)} ${R(cy - ry * 0.3)}`,
      0.5,
    ),
  ];
}

/** Short eye stalks at the front of the stone. */
const stalks = (a: XY, b: XY, h: number): Prim[] => [
  ca('base', ...a, a[0] + 2, a[1] - h, 6.5, 6),
  ca('base', ...b, b[0] + 5, b[1] - h + 3, 6.5, 6),
];

/** A small open cheliped: arm to wrist, a palm along angle `a`, two red-tipped fingers. */
function nipper(sh: XY, wr: XY, s: number, a: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const at = (f: number, g: number): XY => [
    R(wr[0] + (u[0] * f - u[1] * g) * s),
    R(wr[1] + (u[1] * f + u[0] * g) * s),
  ];
  const fin = (b: XY, e: XY, w: number, bend: number) =>
    sub(lf('base', ...b, ...e, Math.max(12, w * s), bend), 0.5);
  const tip = (b: XY, e: XY) => sub(lf('extra', ...b, ...e, 12, 0), 0.4);
  return [
    ca('base', ...sh, ...wr, Math.max(7, 8 * s), Math.max(6.5, 7 * s)),
    el('base', ...at(20, 0), 22 * s, 16 * s, a),
    fin(at(30, 8), at(62, 4), 14, -3),
    fin(at(28, -9), at(58, -16), 13, 3),
    tip(at(50, 5), at(64, 4)),
    tip(at(47, -14), at(60, -17)),
  ];
}

/** Stone surface with a few pale river-stone flecks on the upper shell. */
const speck = (seed: number): PieceOpts => ({
  surface: 'stone',
  marking: { kind: 'dapples', fill: 'second', n: 5, size: 0.06, seed, area: [0.15, 0, 0.8, 0.5] },
});

const nacrab = form({
  id: 'nacrab',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([-24, -64], [-64, -70], [-76, -2], 7.5),
      ...leg([20, -64], [56, -70], [66, -2], 7.5),
    ),
    pc('clawF', 'armF', 2, ...nipper([44, -76], [62, -98], 0.8, -40)),
    pc('stalks', 'head', 2, ...stalks([34, -116], [50, -112], 26)),
    px('body', 'body', 3, { ...speck(3), role: 'hook' }, ...pebble(0, -96, 62, 48)),
    pc(
      'legs',
      'legBN',
      4,
      ...paddle([-44, -60], [-78, -64], [-100, -44], 7.5),
      ...leg([-22, -54], [-50, -56], [-58, -2], 8),
      ...leg([4, -52], [26, -56], [32, -2], 8),
      ...leg([30, -54], [60, -58], [72, -2], 8),
    ),
    pc('claw', 'armN', 5, ...nipper([52, -66], [74, -84], 0.9, -30)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [36, -140],
      [55, -134],
    ],
    size: 20,
  },
  head: [44, -124],
  mouth: [72, -78],
  center: [0, -88],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a smooth olive river-pebble carapace with an iridescent pearl rim',
  batch: 'T23d',
  dx: -10,
});

/**
 * The boulder claw along angle `a`: a round stone palm, a worn seam, two blunt red-tipped fingers
 * with a clear gape between them.
 */
function boulder(sh: XY, wr: XY, c: XY, r: number, a: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const at = (f: number, g: number): XY => [
    R(c[0] + (u[0] * f - u[1] * g) * r),
    R(c[1] + (u[1] * f + u[0] * g) * r),
  ];
  return [
    ca('base', ...sh, ...wr, 11, 10),
    sub(ci('base', ...wr, 13), 0.45),
    el('base', ...c, r * 1.1, r * 0.9, a),
    sub(lf('base', ...at(0.6, 0.42), ...at(1.8, 0.4), r * 0.6, 5), 0.5),
    sub(lf('base', ...at(0.55, -0.46), ...at(1.72, -0.5), r * 0.54, -6), 0.5),
    sub(lf('extra', ...at(1.36, 0.42), ...at(1.82, 0.4), 13, 0), 0.4),
    sub(lf('extra', ...at(1.28, -0.5), ...at(1.74, -0.5), 13, 0), 0.4),
    lw(`M${at(-0.5, -0.5).join(' ')}Q${at(-0.1, 0).join(' ')} ${at(-0.5, 0.55).join(' ')}`, 0.6),
  ];
}

const nacrestone = form({
  id: 'nacrestone',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([-46, -68], [-88, -74], [-100, -2], 8.5),
      ...leg([10, -68], [52, -74], [62, -2], 8.5),
    ),
    pc('clawF', 'armF', 2, ...nipper([46, -74], [70, -88], 0.8, -16)),
    pc('stalks', 'head', 2, ...stalks([14, -126], [32, -122], 26)),
    px(
      'body',
      'body',
      3,
      { ...speck(5), role: 'hook' },
      ...pebble(-24, -96, 90, 46),
      lw('M-78 -116Q-68 -100 -74 -80', 0.6),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...paddle([-70, -62], [-100, -68], [-114, -46], 8.5),
      ...leg([-44, -58], [-78, -60], [-88, -2], 9),
      ...leg([-16, -56], [-38, -58], [-44, -2], 9),
    ),
    px(
      'boulder',
      'armN',
      5,
      { surface: 'stone', role: 'feature' },
      ...boulder([30, -80], [58, -104], [90, -134], 40, -45),
    ),
    pc('legN', 'legFN', 6, ...leg([12, -56], [30, -40], [36, -2], 9)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [16, -154],
      [37, -148],
    ],
    size: 22,
  },
  head: [36, -142],
  mouth: [62, -92],
  center: [-12, -100],
  motion: motion('breathe', 'slam', 0.4, 0.025),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a broad, low river-stone shell with a pearl rim, beside one massive round boulder claw',
  batch: 'T23d',
  k: 0.84,
  dx: -8,
});

/**
 * A closed brawling chela at (x, y), fingers along angle `a`: a rounded palm with a mottled red
 * band grown into the shell, and the two fingers shut on a notched seam.
 */
function chela(x: number, y: number, r: number, a: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const at = (f: number, g: number): XY => [x + (u[0] * f - u[1] * g) * r, y + (u[1] * f + u[0] * g) * r];
  const S = (q: XY) => `${R(q[0])} ${R(q[1])}`;
  const band: XY[] = [
    [-0.5, -0.62],
    [-0.36, -0.3],
    [-0.5, 0.05],
    [-0.4, 0.62],
    [0.02, 0.66],
    [-0.08, 0.3],
    [0.06, -0.1],
    [-0.04, -0.66],
  ];
  const L = (b: XY, e: XY, w: number, f: 'base' | 'extra' = 'base') =>
    sub(lf(f, ...b, ...e, Math.max(12, w * r), 0), 0.5);
  return [
    el('base', x, y, r * 1.05, r * 0.8, a),
    mk(pa('extra', `M${band.map((p) => S(at(...p))).join('L')}Z`)),
    L(at(0.5, 0.34), at(1.8, 0.06), 0.56),
    L(at(0.42, -0.4), at(1.74, -0.08), 0.52),
    L(at(1.4, 0.12), at(1.82, 0.05), 0.3, 'extra'),
    L(at(1.32, -0.15), at(1.76, -0.07), 0.3, 'extra'),
    lw(
      `M${S(at(0.7, -0.02))}L${S(at(1.05, -0.02))}L${S(at(1.15, 0.08))}L${S(at(1.25, -0.04))}L${S(at(1.6, -0.02))}`,
      0.7,
    ),
  ];
}

const nacrebrawl = form({
  id: 'nacrebrawl',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([-30, -92], [-72, -104], [-90, -2], 8.5),
      ...leg([10, -92], [46, -104], [58, -2], 8.5),
    ),
    px(
      'fistF',
      'armF',
      2,
      { surface: 'chitin' },
      ca('base', 30, -128, 50, -170, 9, 8),
      ...chela(54, -196, 30, -72),
    ),
    pc('stalks', 'head', 2, ...stalks([10, -150], [26, -146], 24)),
    px('body', 'body', 3, { ...speck(7), role: 'hook' }, ...pebble(-8, -118, 64, 44, -14)),
    pc(
      'legs',
      'legBN',
      4,
      ...paddle([-46, -86], [-86, -92], [-112, -66], 8),
      ...leg([-26, -80], [-62, -94], [-76, -2], 9),
      ...leg([0, -78], [20, -92], [24, -2], 9),
      ...leg([24, -82], [58, -96], [76, -2], 9),
    ),
    px(
      'fist',
      'armN',
      5,
      { surface: 'chitin' },
      ca('base', 40, -104, 74, -126, 10, 9),
      sub(ci('base', 74, -126, 12), 0.45),
      ...chela(94, -158, 34, -62),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [12, -176],
      [30, -170],
    ],
    size: 20,
  },
  head: [24, -156],
  mouth: [56, -112],
  center: [-8, -118],
  motion: motion('bob', 'lunge', 0.6, 0.035),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'the pearl-rimmed river-stone carapace, tilted up on braced legs behind two equal closed red-banded chelae',
  batch: 'T23d',
  k: 0.92,
  dx: 2,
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
  provenance: provenance('content/families/nacrab/brief.ts', 'T23d', 2),
  arts: [eyeCap(nacrab), nacrestone, nacrebrawl],
} satisfies FormArtModule;
