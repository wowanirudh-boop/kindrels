import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, form, jointLeg, lf, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'pebclaw';
/** Granite grey shell, sand underside and joints, black crusher tips, pale barnacle knobs. */
const palette = { base: '#8C8F96', second: '#D8C6A2', accent: '#24252B', extra: '#EEE7D4' };
const stone = { surface: 'stone' } as const;
type XY = [number, number];
const r = Math.round;

/** Walking legs seen from the front: hip under the shell rim, a high knee, then out and down. */
const legs = (list: XY[][], rad: number) =>
  list.flatMap((p) => jointLeg('base', p, rad, { knees: true, hook: 'accent' }));
const mirror = (list: XY[][]): XY[][] => list.map((l) => l.map(([x, y]) => [-x, y] as XY));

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
    lw(`M${L(-0.5, -0.78).join(' ')}L${L(0.05, 0).join(' ')}L${L(-0.35, 0.74).join(' ')}M${L(0.05, 0).join(' ')}L${L(1, -0.45).join(' ')}`, 0.7),
  ];
}

/** Barnacle knobs: small pale cones with a dark pore. */
const barnacles = (pts: [number, number, number][]) =>
  pts.map(([x, y, q]) => sub(po('extra', x - q, y + q * 0.5, x - q * 0.5, y - q, x + q * 0.5, y - q, x + q, y + q * 0.5), 0.45));

/** A wide, flat faceted granite carapace (front view) with split-stone seams. */
const shell = (w: number, top: number, bot: number): Prim[] => [
  po('base', -w, -58, -w * 0.82, top + 14, -w * 0.32, top, w * 0.36, top, w * 0.84, top + 12, w, -58, w * 0.72, bot, -w * 0.72, bot),
  lw(`M${r(-w * 0.82)} ${top + 14}L${r(-w * 0.3)} -66L${r(w * 0.36)} ${top}M${r(-w * 0.3)} -66L${r(w * 0.3)} -62L${r(w * 0.84)} ${top + 12}M${r(w * 0.3)} -62L${r(w)} -58`, 0.7),
];

const L1: XY[][] = [
  [[-50, -82], [-76, -150], [-92, -8]],
  [[-60, -72], [-96, -136], [-106, -8]],
  [[-64, -60], [-110, -114], [-120, -8]],
];

/* Stage 1: a low, wide stone crab; legs splayed sideways, both pincers held forward, one a crusher. */
const pebclaw = form({
  id: 'pebclaw',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(L1, 10)),
    pc('legs', 'legBN', 1, ...legs(mirror(L1), 10)),
    pc('eyes', 'head', 2, ca('base', 4, -96, -2, -128, 7.5, 7), ca('base', 34, -96, 42, -126, 7.5, 7)),
    px(
      'body',
      'body',
      3,
      { ...stone, belly: { fill: 'second', depth: 0.26 }, marking: { kind: 'dapples', fill: 'extra', n: 8, size: 0.07 } },
      ...shell(78, -102, -30),
      ...barnacles([[-46, -88, 10], [52, -90, 9]]),
    ),
    pc('clawF', 'armF', 4, ...chela([-40, -44], [-44, -30], 20, 0, 0.8)),
    px('claw', 'armN', 5, { ...stone, role: 'hook' }, ...chela([44, -50], [52, -34], 32, 180, 1)),
  ],
  eyes: { style: 'bead', at: [[-2, -132], [42, -130]], size: 26 },
  head: [20, -96],
  mouth: [10, -40],
  center: [0, -66],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'one oversized black-tipped crusher claw held forward under a wide, flat granite carapace',
  k: 0.8,
});

const L2: XY[][] = [
  [[-54, -84], [-82, -156], [-98, -8]],
  [[-64, -74], [-102, -142], [-114, -8]],
  [[-70, -62], [-118, -120], [-128, -8]],
];

/* Stage 2: wider still, the shell carries a crag of stacked rock and barnacles, a small reef. */
const pebtor = form({
  id: 'pebtor',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(L2, 11)),
    pc('legs', 'legBN', 1, ...legs(mirror(L2), 11)),
    px(
      'crag',
      'crest',
      2,
      { ...stone, role: 'feature', marking: { kind: 'dapples', fill: 'extra', n: 6, size: 0.08, seed: 3 } },
      po('base', -84, -96, -76, -150, -46, -178, -20, -150, -12, -100),
      po('base', -34, -104, -22, -192, 8, -222, 34, -186, 40, -104),
      po('base', 20, -100, 40, -158, 70, -162, 86, -96),
      lw('M-76 -150L-48 -136L-46 -178M-48 -136L-30 -104M-22 -192L6 -170L8 -222M6 -170L18 -104M40 -158L54 -138L70 -162', 0.7),
      ...barnacles([[-60, -160, 10], [14, -196, 9], [58, -146, 9], [-6, -134, 8]]),
    ),
    pc('eyes', 'head', 3, ca('base', 10, -96, 4, -128, 8, 7.5), ca('base', 40, -96, 50, -126, 8, 7.5)),
    px(
      'body',
      'body',
      4,
      { ...stone, belly: { fill: 'second', depth: 0.26 }, marking: { kind: 'dapples', fill: 'extra', n: 8, size: 0.07 } },
      ...shell(84, -106, -30),
      ...barnacles([[-74, -82, 9], [76, -84, 8]]),
    ),
    pc('clawF', 'armF', 5, ...chela([-44, -44], [-50, -30], 22, 0, 0.8)),
    px('claw', 'armN', 6, { ...stone, role: 'hook' }, ...chela([48, -52], [62, -38], 40, 186, 1.2)),
  ],
  eyes: { style: 'keen', at: [[4, -132], [50, -130]], size: 27 },
  head: [24, -100],
  mouth: [12, -40],
  center: [0, -70],
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a huge black-tipped crusher claw held forward under a carapace crowned with a barnacled rock crag',
  k: 0.72,
});

export default {
  provenance: provenance('content/families/pebclaw/brief.ts', 'T23d', 2),
  arts: [pebclaw, pebtor],
} satisfies FormArtModule;
