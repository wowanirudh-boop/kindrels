import type { FormArtModule } from '../../../src/contracts/art';
import { el, form, lf, limb, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'drossfount';
/** Verdigris skin and gate plates, a pale belly, running water, weathered bronze bands and dapples. */
const palette = { base: '#2F8C8C', second: '#E3D6AE', accent: '#86D8EE', extra: '#B87A3E' };
type XY = [number, number];

/** A sprawling salamander leg: elbow out, a broad four-toed foot. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t * 0.72,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    toes: 4,
    footLen: t * 2.8,
    dir,
  });

/** A sluice-gate plate on the back: square-topped verdigris with a bronze gate band and a slot seam. */
function gate(x: number, top: number, w: number) {
  const l = x - w / 2;
  const R = x + w / 2;
  return [
    pa(
      'base',
      `M${l} -66L${l} ${top + 5}Q${l} ${top} ${l + 5} ${top}L${R - 5} ${top}Q${R} ${top} ${R} ${top + 5}L${R} -66Z`,
    ),
    sub(pa('extra', `M${l} ${top + 10}L${R} ${top + 8}L${R} ${top + 21}L${l} ${top + 23}Z`), 0.45),
    lw(`M${x} ${top + 28}L${x} -78`, 0.6),
  ];
}

/** A wrinkle fold seam along the flank. */
const fold = (x: number, y: number, l: number) => lw(`M${x} ${y}Q${x + l / 2} ${y + 7} ${x + l} ${y}`, 0.65);

const drossfount = form({
  id: 'drossfount',
  family,
  plan: 'saurian',
  cls: 'xl',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([40, -40], [60, -38], [66, -12], 14),
      ...leg([-58, -40], [-78, -38], [-86, -12], 14, -1),
    ),
    px(
      'gates',
      'crest',
      2,
      { surface: 'metal', role: 'hook' },
      ...gate(-56, -108, 28),
      ...gate(-20, -126, 28),
      ...gate(16, -118, 28),
      ...gate(48, -102, 24),
    ),
    px(
      'water',
      'tail1',
      3,
      { surface: 'gel', role: 'feature' },
      pa(
        'accent',
        tube([
          [60, -78, 6],
          [20, -82, 7],
          [-30, -80, 7],
          [-70, -76, 7],
          [-90, -78, 6],
          [-106, -70, 5],
          [-112, -60, 5],
        ]),
      ),
      lw('M10 -82Q24 -84 34 -80', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.22 },
        marking: { kind: 'dapples', fill: 'extra', n: 6, size: 0.12 },
      },
      pa(
        'base',
        tube([
          [72, -50, 24],
          [36, -54, 28],
          [-14, -52, 28],
          [-60, -48, 22],
          [-96, -52, 13],
          [-124, -60, 7],
          [-134, -64, 5],
        ]),
      ),
      sub(lf('base', -72, -66, -136, -70, 16, -4), 0.45),
      sub(
        pa(
          'base',
          'M-60 -44C-44 -38 -34 -36 -20 -40C-6 -34 8 -34 22 -40C36 -34 50 -36 62 -44L64 -26C36 -16 -26 -16 -60 -26Z',
        ),
        0.5,
      ),
      fold(-46, -50, 24),
      fold(-14, -50, 26),
      fold(18, -50, 26),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([54, -38], [74, -34], [80, -10], 14),
      ...leg([-48, -38], [-68, -34], [-72, -10], 15, -1),
    ),
    px(
      'head',
      'head',
      6,
      {},
      pa('base', 'M40 -62C62 -78 106 -78 124 -66C134 -58 136 -44 128 -36C108 -28 76 -28 44 -30Z'),
      ln('M78 -42Q104 -36 132 -44'),
      sub(el('base', 124, -58, 7, 6), 0.4),
      lw('M62 -62Q70 -48 64 -34', 0.6),
      lw('M80 -70Q96 -74 110 -72', 0.6),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [96, -60],
      [112, -60],
    ],
    size: 21,
    iris: 'accent',
    lid: 0.3,
  },
  head: [96, -54],
  mouth: [130, -42],
  center: [-6, -56],
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a row of verdigris sluice-gate plates along its back, with a channel of water running between them and spilling off',
  batch: 'p03',
  k: 0.88,
  dx: 0,
});

export default {
  provenance: provenance('content/families/drossfount/brief.ts', 'p03', 1),
  arts: [drossfount],
} satisfies FormArtModule;
