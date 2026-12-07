import type { FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'dockpinch';
/** Rust-red shell and legs, a pale rust-orange fiddler claw, copper seams and rivets, dark tips. */
const palette = { base: '#A84A34', second: '#E39468', accent: '#D8963C', extra: '#4A2220' };
const R = Math.round;
type XY = [number, number];

/** Round copper rivet heads. */
const rivets = (pts: XY[], r = 5.6): Prim[] => pts.map(([x, y]) => sub(ci('accent', x, y, r), 0.4));

/** A walking leg: hip, high knee, foot; a dark pointed dactyl to the ground. */
function walk(h: XY, k: XY, f: XY, r: number): Prim[] {
  const ank: XY = [R(k[0] + (f[0] - k[0]) * 0.66), R(k[1] + (f[1] - k[1]) * 0.66)];
  return [
    ...jointLeg('base', [h, k, ank], r, { knees: true }),
    sub(lf('extra', ank[0], ank[1], f[0], f[1], Math.max(11, r * 1.5), f[0] > k[0] ? -2 : 2), 0.45),
  ];
}

/** The last leg, a flattened copper-edged swimming paddle (the water cue). */
const paddle = (h: XY, k: XY, t: XY, r: number): Prim[] => [
  ...jointLeg('base', [h, k], r),
  sub(lf('base', k[0], k[1], t[0], t[1], r * 2.8, 4), 0.45),
  lw(`M${k[0]} ${k[1]}L${R((k[0] + t[0] * 2) / 3)} ${R((k[1] + t[1] * 2) / 3)}`, 0.6),
];

/**
 * The fiddler's major claw along angle `a`: merus and carpus from the shoulder to the wrist, a long,
 * laterally flattened palm (a slab deepening towards the fingers) with a riveted copper band, and
 * two long slim fingers with an open gape, dark tips and tooth seams.
 */
function major(sh: XY, wr: XY, c: XY, L: number, W: number, a: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const at = (f: number, g: number): XY => [R(c[0] + (u[0] * f - u[1] * g)), R(c[1] + (u[1] * f + u[0] * g))];
  const S = (f: number, g: number) => at(f * L, g * W).join(' ');
  const tip = (b: XY, e: XY) => sub(lf('extra', ...b, ...e, 11, 0), 0.45);
  const tooth = (f: number) => lw(`M${S(f, 0.2)}L${S(f + 0.06, 0.08)}`, 0.7);
  return [
    ca('base', ...sh, ...wr, Math.max(7, W * 0.24), Math.max(6.5, W * 0.22)),
    sub(ci('base', ...wr, Math.max(7, W * 0.27)), 0.45),
    pa(
      'second',
      `M${S(-0.6, -0.34)}L${S(0.5, -0.5)}Q${S(0.68, 0)} ${S(0.5, 0.5)}L${S(-0.6, 0.36)}Q${S(-0.8, 0)} ${S(-0.6, -0.34)}Z`,
    ),
    sub(lf('second', ...at(L * 0.42, W * 0.32), ...at(L * 1.85, W * 0.16), Math.max(12, W * 0.26), 3), 0.5),
    tip(at(L * 1.55, W * 0.2), at(L * 1.86, W * 0.16)),
    sub(lf('second', ...at(L * 0.4, -W * 0.32), ...at(L * 1.78, -W * 0.02), Math.max(12, W * 0.24), -7), 0.5),
    tip(at(L * 1.48, -W * 0.1), at(L * 1.79, -W * 0.02)),
    sub({ k: 'rrect', d: [...at(-L * 0.3, 0), Math.max(11, L * 0.14), W * 0.8, 4, a], fill: 'accent' }, 0.45),
    ...rivets([at(-L * 0.3, -W * 0.22), at(-L * 0.3, W * 0.22)], 5.6),
    lw(`M${S(-0.1, -0.3)}L${S(0.42, -0.4)}`, 0.5),
    tooth(0.8),
    tooth(1.1),
    tooth(1.4),
  ];
}

/** The minor claw: a short arm and a little dark-tipped pincer. */
const minor = (sh: XY, c: XY, s: number): Prim[] => [
  ca('base', ...sh, ...c, s * 0.34, s * 0.3),
  el('base', ...c, s * 0.62, s * 0.46, 10),
  lf('base', c[0] + s * 0.3, c[1] - s * 0.2, c[0] + s * 1.2, c[1] + s * 0.05, Math.max(11, s * 0.42), -4),
  sub(lf('extra', c[0] + s * 0.75, c[1] - s * 0.06, c[0] + s * 1.2, c[1] + s * 0.05, 11, 0), 0.4),
];

/** Long fiddler eye stalks, slightly splayed. */
const stalks = (a: XY, b: XY, h: number): Prim[] => [
  ca('base', ...a, a[0] + 2, a[1] - h, 6, 5.6),
  ca('base', ...b, b[0] + 6, b[1] - h + 6, 6, 5.6),
];

/**
 * The rounded crab carapace: a broad dome, widest at the front, with a toothed front rim, the
 * curved branchial grooves of a crab shell and a copper skirt along the lower edge.
 */
function shell(x0: number, x1: number, top: number, bot: number): Prim[] {
  const m = R((x0 + x1) / 2);
  const w = x1 - x0;
  const h = bot - top;
  return [
    pa(
      'base',
      `M${x0} ${bot - 6}C${x0 - 14} ${R(top + h * 0.45)} ${R(x0 + w * 0.12)} ${top} ${R(x0 + w * 0.55)} ${top}C${R(x1 - w * 0.08)} ${top} ${x1 + 14} ${R(top + h * 0.4)} ${x1} ${bot - 6}Q${m} ${bot + 12} ${x0} ${bot - 6}Z`,
    ),
    sub(
      pa(
        'accent',
        `M${x0 - 4} ${bot - 36}Q${m} ${bot - 16} ${x1 + 4} ${bot - 36}L${x1 + 4} ${bot - 22}Q${m} ${bot - 2} ${x0 - 4} ${bot - 22}Z`,
      ),
      0.45,
    ),
    lw(
      `M${R(x0 + w * 0.28)} ${R(top + h * 0.2)}Q${R(x0 + w * 0.5)} ${R(top + h * 0.5)} ${R(x0 + w * 0.36)} ${R(bot - h * 0.22)}`,
      0.6,
    ),
    lw(
      `M${R(x0 + w * 0.72)} ${R(top + h * 0.16)}Q${R(x0 + w * 0.56)} ${R(top + h * 0.48)} ${R(x0 + w * 0.68)} ${R(bot - h * 0.22)}`,
      0.6,
    ),
    lw(
      `M${R(x0 + w * 0.1)} ${R(top + h * 0.42)}Q${R(x0 + w * 0.2)} ${R(top + h * 0.6)} ${R(x0 + w * 0.12)} ${R(bot - h * 0.24)}`,
      0.5,
    ),
  ];
}

/** A sooty-tipped frontal tooth on the shell rim. */
const tooth = (x: number, y: number, s: number): Prim =>
  sub(lf('base', x - s * 0.4, y + s * 0.4, x + s, y - s * 0.2, 12, 2), 0.45);

const dockpinch = form({
  id: 'dockpinch',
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
      ...walk([-26, -80], [-60, -104], [-80, -2], 7.5),
      ...walk([4, -80], [32, -102], [44, -2], 7.5),
    ),
    pc('eyes', 'head', 2, ...stalks([14, -114], [32, -112], 50)),
    pc('clawF', 'armF', 2, ...minor([38, -70], [58, -58], 24)),
    px(
      'body',
      'body',
      3,
      { surface: 'metal', belly: { fill: 'second', depth: 0.22 } },
      ...shell(-64, 54, -132, -52),
      tooth(44, -106, 14),
      ...rivets([
        [-30, -60],
        [-4, -56],
        [22, -58],
      ]),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...paddle([-50, -66], [-82, -86], [-104, -60], 7.5),
      ...walk([-32, -58], [-62, -76], [-74, -2], 8),
      ...walk([-10, -56], [-30, -74], [-38, -2], 8),
      ...walk([12, -56], [28, -72], [32, -2], 8),
    ),
    px(
      'claw',
      'armN',
      5,
      { surface: 'glossy', role: 'hook' },
      ...major([36, -66], [52, -84], [70, -94], 38, 34, -14),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [16, -166],
      [40, -160],
    ],
    size: 22,
  },
  head: [30, -128],
  mouth: [50, -70],
  center: [-4, -82],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a round rust-red fiddler crab with tall eye stalks and one big pale copper-banded claw held forward',
  k: 0.97,
  dx: -12,
  batch: 'T23d',
});

/** A barnacle-like bolt head grown from the hull plate: a squat cone with a copper cap. */
const bolt = (x: number, y: number, s: number): Prim[] => [
  sub(po('base', x - s, y, x - s * 0.55, y - s * 1.2, x + s * 0.55, y - s * 1.2, x + s, y), 0.5),
  sub(el('accent', x, y - s * 1.2, s * 0.62, Math.max(6, s * 0.4)), 0.4),
];

const dockrivet = form({
  id: 'dockrivet',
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
      ...walk([-38, -86], [-80, -112], [-102, -2], 8),
      ...walk([0, -86], [34, -110], [50, -2], 8),
    ),
    pc('eyes', 'head', 2, ...stalks([10, -136], [28, -134], 52)),
    pc('clawF', 'armF', 2, ...minor([44, -78], [70, -66], 22)),
    px(
      'body',
      'body',
      3,
      { surface: 'metal', belly: { fill: 'second', depth: 0.2 } },
      ...shell(-80, 52, -146, -62),
      tooth(46, -122, 16),
      ...rivets([
        [-50, -70],
        [-22, -64],
        [8, -64],
        [34, -68],
      ]),
      ...bolt(-52, -128, 12),
      ...bolt(-24, -140, 14),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...paddle([-60, -70], [-98, -92], [-120, -64], 8),
      ...walk([-38, -62], [-76, -82], [-92, -2], 8.5),
      ...walk([-12, -60], [-40, -80], [-54, -2], 8.5),
      ...walk([14, -60], [34, -78], [40, -2], 8.5),
    ),
    px(
      'claw',
      'armN',
      5,
      { surface: 'glossy', role: 'hook' },
      ...major([40, -72], [66, -98], [82, -134], 62, 70, -74),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [12, -190],
      [36, -184],
    ],
    size: 23,
  },
  head: [24, -150],
  mouth: [56, -76],
  center: [-8, -94],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a hull-plated fiddler crab with rivet rows and bolt heads, waving one giant pale claw held high',
  k: 0.92,
  dx: -8,
  batch: 'T23d',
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
  provenance: provenance('content/families/dockpinch/brief.ts', 'T23d', 3),
  arts: [eyeCap(dockpinch), dockrivet],
} satisfies FormArtModule;
