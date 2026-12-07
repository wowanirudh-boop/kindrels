import type { FormArtModule, Prim } from '../../../src/contracts/art';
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
/** Rust-red shell and legs, a pale copper-cream fiddler claw, copper seams and rivets, dark tips. */
const palette = { base: '#A84A34', second: '#EBC9A0', accent: '#D0843E', extra: '#4A2220' };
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
 * The fiddler's major claw along angle `a`: merus and carpus from the shoulder to the wrist, a long
 * pale palm with a riveted copper band, a fixed finger in front and a curved dactyl behind, both
 * dark-tipped, with tooth seams on the gape.
 */
function major(sh: XY, wr: XY, c: XY, L: number, W: number, a: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const u: XY = [Math.cos(t), Math.sin(t)];
  const at = (f: number, g: number): XY => [R(c[0] + (u[0] * f - u[1] * g)), R(c[1] + (u[1] * f + u[0] * g))];
  const fin = (b: XY, e: XY, w: number, bend: number, fill: 'second' | 'extra' = 'second') =>
    sub(lf(fill, ...b, ...e, w, bend), 0.5);
  const tooth = (f: number) => {
    const p = at(f * L, W * 0.05);
    const q = at(f * L + L * 0.08, W * 0.18);
    return lw(`M${p.join(' ')}L${q.join(' ')}`, 0.7);
  };
  return [
    ca('base', ...sh, ...wr, W * 0.26, W * 0.24),
    sub(ci('base', ...wr, W * 0.3), 0.45),
    el('second', ...c, L * 0.55, W * 0.5, a),
    lf('second', ...at(L * 0.3, W * 0.2), ...at(L * 1.35, W * 0.1), W * 0.42, 4),
    fin(at(L * 1.05, W * 0.14), at(L * 1.37, W * 0.1), Math.max(11, W * 0.26), 2, 'extra'),
    lf('second', ...at(L * 0.2, -W * 0.3), ...at(L * 1.3, -W * 0.08), W * 0.4, -10),
    fin(at(L * 1.0, -W * 0.16), at(L * 1.32, -W * 0.08), Math.max(11, W * 0.24), -4, 'extra'),
    sub(
      { k: 'rrect', d: [...at(-L * 0.22, 0), Math.max(11, L * 0.16), W * 0.98, 4, a], fill: 'accent' },
      0.45,
    ),
    ...rivets([at(-L * 0.22, -W * 0.3), at(-L * 0.22, W * 0.3)], Math.max(5.6, W * 0.07)),
    tooth(0.62),
    tooth(0.86),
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

/** The square fiddler carapace with straight bevelled edges, a copper seam and a rivet row. */
function shell(x0: number, x1: number, top: number, bot: number, seam: number): Prim[] {
  const m = R((x0 + x1) / 2);
  return [
    pa(
      'base',
      `M${x0} ${bot - 4}L${x0 - 6} ${top + 12}Q${x0 - 4} ${top} ${x0 + 12} ${top}L${x1 - 10} ${top - 2}Q${x1 + 4} ${top} ${x1 + 6} ${top + 12}L${x1 + 2} ${bot - 4}Q${m} ${bot + 10} ${x0} ${bot - 4}Z`,
    ),
    sub(ca('accent', seam, top + 2, seam - 2, bot + 2, 5.6, 5.6), 0.45),
    lw(`M${x0 + 4} ${top + 14}L${x1 - 2} ${top + 12}`, 0.7),
    lw(`M${x0 + 10} ${bot - 10}L${x0 + 4} ${top + 18}`, 0.6),
  ];
}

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
    pc('eyes', 'head', 2, ...stalks([16, -110], [32, -110], 44)),
    pc('clawF', 'armF', 2, ...minor([38, -70], [58, -58], 24)),
    px(
      'body',
      'body',
      3,
      { surface: 'metal', belly: { fill: 'second', depth: 0.22 } },
      ...shell(-58, 48, -114, -54, -6),
      ...rivets([
        [-7, -100],
        [-7, -82],
        [-8, -64],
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
      ...major([36, -66], [56, -86], [76, -96], 46, 38, -16),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [18, -158],
      [38, -152],
    ],
    size: 20,
  },
  head: [30, -120],
  mouth: [50, -70],
  center: [-4, -82],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a square rust-red fiddler crab with tall eye stalks and one big pale copper-banded claw held forward',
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
    pc('eyes', 'head', 2, ...stalks([14, -126], [32, -126], 46)),
    pc('clawF', 'armF', 2, ...minor([44, -78], [70, -66], 22)),
    px(
      'body',
      'body',
      3,
      { surface: 'metal', belly: { fill: 'second', depth: 0.2 } },
      ...shell(-74, 54, -128, -62, -12),
      sub(po('base', -70, -114, -60, -126, 44, -128, 52, -116), 0.45),
      ...rivets([
        [-50, -104],
        [-30, -104],
        [8, -104],
        [28, -104],
        [-13, -88],
        [-14, -72],
      ]),
      ...bolt(-48, -126, 11),
      ...bolt(-22, -128, 13),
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
      ...major([40, -72], [76, -104], [90, -138], 68, 52, -78),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [16, -176],
      [38, -170],
    ],
    size: 21,
  },
  head: [28, -140],
  mouth: [56, -76],
  center: [-8, -94],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a hull-plated fiddler crab with rivet rows and bolt heads, waving one giant pale claw held high',
  k: 0.97,
  dx: 2,
  batch: 'T23d',
});

export default {
  provenance: provenance('content/families/dockpinch/brief.ts', 'T23d', 2),
  arts: [dockpinch, dockrivet],
} satisfies FormArtModule;
