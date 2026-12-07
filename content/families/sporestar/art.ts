import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, lw, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

type XY = [number, number];
const family = 'sporestar';
const batch = 'T23d';
/** Ochre body and legs, pale cream dapples and belly, moss-green tubercles, umber saddle and knees. */
const palette = { base: '#B98A4E', second: '#EFDDBC', accent: '#6E9B3A', extra: '#5E3D26' };

/**
 * A harvestman leg: from the body (`a`) up to a high knee (`k`), down to the foot (`f`), with a
 * dark knee joint and a short tarsus lying along the ground (or curling, when the leg is raised).
 * `t` is the femur radius; the leg tapers to the tip.
 */
function leg(a: XY, k: XY, f: XY, t: number, tarsus: XY): Prim[] {
  return [
    ca('base', a[0], a[1], k[0], k[1], t, t * 0.9),
    ca('base', k[0], k[1], f[0], f[1], t * 0.9, t * 0.8),
    ca('base', f[0], f[1], tarsus[0], tarsus[1], t * 0.8, t * 0.8),
    sub(ci('extra', k[0], k[1], t), 0.45),
  ];
}

/** A moss tubercle cluster on the back: a green tuft (grass) rooted in the hide. */
const moss = (base: XY, tip: XY, n: number, w: number) => sub(tuft('accent', base, tip, n, w), 0.45);

/**
 * The body: one fused, flat-bottomed dome (a harvestman has no waist) with a seam above the belly.
 */
function body(cx: number, cy: number, rx: number, ry: number): Prim[] {
  const R = (v: number) => Math.round(v * 10) / 10;
  return [
    pa(
      'base',
      `M${R(cx - rx)} ${R(cy + ry * 0.35)}C${R(cx - rx)} ${R(cy - ry * 1.1)} ${R(cx + rx)} ${R(cy - ry * 1.1)} ${R(cx + rx)} ${R(cy + ry * 0.35)}Q${R(cx)} ${R(cy + ry * 0.75)} ${R(cx - rx)} ${R(cy + ry * 0.35)}Z`,
    ),
    lw(`M${R(cx - rx * 0.7)} ${R(cy - ry * 0.05)}Q${R(cx)} ${R(cy + ry * 0.15)} ${R(cx + rx * 0.7)} ${R(cy - ry * 0.05)}`, 0.6),
  ];
}

const sporestar = form({
  id: 'sporestar',
  family,
  plan: 'arachnid',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([36, -70], [66, -148], [88, -14], 7, [100, -9]),
      ...leg([14, -80], [18, -156], [28, -14], 7, [40, -9]),
      ...leg([-14, -80], [-20, -156], [-30, -14], 7, [-42, -9]),
      ...leg([-36, -70], [-66, -148], [-88, -14], 7, [-100, -9]),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 }, marking: { kind: 'dapples', fill: 'second', n: 5, size: 0.14, seed: 2 } },
      ...body(0, -66, 58, 38),
      moss([-30, -92], [-38, -120], 3, 24),
      moss([-2, -98], [-4, -124], 3, 22),
    ),
    pc('palps', 'head', 4, ca('base', 46, -58, 62, -40, 7, 6.5), sub(ca('extra', 62, -40, 66, -26, 6.5, 6), 0.45)),
    px(
      'legs',
      'legBN',
      5,
      { role: 'hook' },
      ...leg([44, -58], [80, -140], [100, -12], 7.5, [114, -7]),
      ...leg([30, -70], [42, -150], [56, -12], 7.5, [70, -7]),
      ...leg([-30, -70], [-44, -150], [-58, -12], 7.5, [-72, -7]),
      ...leg([-44, -58], [-80, -140], [-100, -12], 7.5, [-114, -7]),
    ),
    pc('turret', 'head', 6, el('base', 24, -104, 22, 17), sub(el('extra', 24, -91, 20, 6), 0.4)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [17, -108],
      [34, -108],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [24, -104],
  mouth: [62, -40],
  center: [0, -66],
  k: 0.9,
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs'],
  hook: 'a round ochre body slung low between eight legs arched high like the split rays of an earthstar, eyes on a turret',
  batch,
});

const sporegrove = form({
  id: 'sporegrove',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg([38, -134], [80, -236], [132, -232], 8.5, [146, -216]),
      ...leg([14, -144], [24, -240], [44, -14], 8.5, [58, -9]),
      ...leg([-14, -144], [-30, -240], [-40, -14], 8.5, [-54, -9]),
      ...leg([-38, -134], [-86, -224], [-116, -14], 8.5, [-130, -9]),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 }, marking: { kind: 'dapples', fill: 'second', n: 6, size: 0.14, seed: 5 } },
      ...body(0, -128, 66, 42),
      moss([-36, -158], [-48, -192], 3, 30),
      moss([-4, -166], [-6, -198], 3, 28),
      moss([-62, -136], [-88, -150], 3, 22),
    ),
    pc('palps', 'head', 4, ca('base', 52, -118, 74, -98, 8.5, 8), sub(ca('extra', 74, -98, 80, -82, 8, 7.5), 0.45)),
    px(
      'legs',
      'legBN',
      5,
      { role: 'hook' },
      ...leg([46, -120], [96, -224], [152, -196], 9, [162, -176]),
      ...leg([30, -134], [58, -232], [96, -12], 9, [112, -7]),
      ...leg([-30, -134], [-52, -236], [-74, -12], 9, [-90, -7]),
      ...leg([-46, -120], [-106, -212], [-140, -12], 9, [-156, -7]),
    ),
    pc('turret', 'head', 6, el('base', 28, -172, 27, 21), sub(el('extra', 28, -156, 25, 7.5), 0.4)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [19, -177],
      [40, -177],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [28, -172],
  mouth: [80, -82],
  center: [0, -128],
  k: 0.74,
  dx: -2,
  motion: motion('bob', 'pounce', 0.5, 0.035),
  anatomy: ['legs'],
  hook: 'raised high on stilt legs mid-stride, the long feeler legs lifted forward, moss tufts thick on its back',
  batch,
});

export default {
  provenance: provenance('content/families/sporestar/brief.ts', 'T23d', 2),
  arts: [sporestar, sporegrove],
} satisfies FormArtModule;
