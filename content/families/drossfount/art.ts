import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'drossfount';
/** Verdigris skin and crest, a pale belly and toe pads, running water, weathered bronze rims, rivets and dapples. */
const palette = { base: '#2F8C8C', second: '#E3D6AE', accent: '#86D8EE', extra: '#B87A3E' };
type XY = [number, number];
const r = Math.round;

/** A salamander leg: haunch, shin and a broad four-toed foot with pale pads. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t * 0.78,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    footFill: 'second',
    toes: 4,
    footLen: t * 2.9,
    dir,
  });

/**
 * One gate-plate of the dorsal crest: a flared plate standing on the back at `b`, leaning back by
 * `tilt` degrees, `h` tall, with a bronze rim along its top edge and a rivet at its foot.
 */
function plate(b: XY, h: number, tilt: number, first = false) {
  const a = ((tilt - 90) * Math.PI) / 180;
  const up: XY = [Math.cos(a), Math.sin(a)];
  const ac: XY = [-up[1], up[0]];
  const at = (s: number, t: number): number[] => [
    r(b[0] + up[0] * s + ac[0] * t),
    r(b[1] + up[1] * s + ac[1] * t),
  ];
  const body = po(
    'base',
    ...at(-6, -12),
    ...at(h - 6, -17),
    ...at(h, -8),
    ...at(h, 8),
    ...at(h - 6, 17),
    ...at(-6, 12),
  );
  return [
    first ? body : sub(body, 0.55),
    sub(
      po(
        'extra',
        ...at(h - 13, -16),
        ...at(h - 6, -17),
        ...at(h, -8),
        ...at(h, 8),
        ...at(h - 6, 17),
        ...at(h - 13, 16),
      ),
      0.45,
    ),
    sub(ci('extra', ...(at(8, 0) as [number, number]), 6), 0.4),
  ];
}

/** A curved stream of water spilling from a channel between two plates down the flank. */
const spill = (x: number, y: number, l: number) =>
  pa(
    'accent',
    tube([
      [x, y, 6.5],
      [x - l * 0.3, y - 18, 6.5],
      [x - l * 0.65, y - 10, 6],
      [x - l * 0.85, y + 14, 6],
    ]),
  );

/** A wrinkle fold seam along the flank. */
const fold = (x: number, y: number, l: number) => lw(`M${x} ${y}Q${x + l / 2} ${y + 7} ${x + l} ${y}`, 0.65);

const crest: [XY, number][] = [
  [[-88, -74], 28],
  [[-64, -82], 38],
  [[-38, -92], 48],
  [[-10, -104], 52],
  [[18, -116], 48],
  [[42, -126], 36],
];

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
      ...leg([40, -92], [62, -60], [54, -14], 15),
      ...leg([-58, -54], [-82, -44], [-80, -12], 15, -1),
    ),
    px(
      'crest',
      'crest',
      5,
      { surface: 'metal', role: 'hook' },
      ...crest.flatMap(([b, h], i) => plate(b, h, -14 - i * 2, i === 0)),
    ),
    px(
      'water',
      'tail1',
      4.5,
      { surface: 'gel', role: 'feature' },
      spill(30, -150, 44),
      spill(2, -144, 44),
      spill(-26, -132, 44),
      pa(
        'accent',
        tube([
          [-80, -96, 6.5],
          [-94, -104, 6],
          [-104, -92, 6],
          [-106, -72, 5.5],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.24 },
        marking: { kind: 'dapples', fill: 'extra', n: 9, size: 0.07 },
      },
      pa(
        'base',
        tube([
          [72, -106, 24],
          [44, -94, 30],
          [6, -72, 30],
          [-36, -56, 26],
          [-70, -54, 18],
          [-98, -52, 14],
          [-116, -62, 10],
          [-124, -88, 7],
          [-118, -116, 6],
        ]),
      ),
      sub(lf('base', -104, -46, -130, -92, 18, -8), 0.45),
      sub(lf('base', -114, -78, -112, -124, 16, 8), 0.45),
      fold(-40, -58, 22),
      fold(-12, -64, 22),
      fold(16, -76, 22),
      fold(40, -92, 18),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...leg([58, -90], [84, -58], [76, -12], 17),
      ...leg([-40, -50], [-62, -40], [-60, -10], 17, -1),
    ),
    px(
      'head',
      'head',
      8,
      {},
      pa('base', 'M60 -128C74 -152 116 -158 134 -142C140 -134 136 -126 126 -124L76 -114Z'),
      sub(pa('base', 'M70 -110L124 -118C130 -110 124 -100 110 -98C94 -96 78 -98 66 -104Z'), 0.5),
      ln('M76 -116Q100 -120 126 -124'),
      sub(ci('base', 128, -136, 6), 0.4),
      lw('M70 -136Q66 -120 72 -108', 0.6),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [98, -140],
      [114, -142],
    ],
    size: 21,
    iris: 'accent',
    lid: 0.3,
  },
  head: [100, -130],
  mouth: [128, -118],
  center: [-6, -80],
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a flared dorsal crest of overlapping bronze gate-plates, water spilling in streams from the channels between them',
  batch: 'p03',
  k: 0.89,
  dx: 0,
});

export default {
  provenance: provenance('content/families/drossfount/brief.ts', 'p03', 1),
  arts: growingStages(
    [drossfount],
    ['slagwell', 3, 0.9947, -2, -1, 'm'],
    ['drossdrop', 4, 0.9947, -2, -1, 'xs'],
  ),
} satisfies FormArtModule;
