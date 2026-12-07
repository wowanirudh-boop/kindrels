import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  feathers,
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
  tube,
} from '../../art/plans/kit';

const family = 'hoarsprig';
/** Pale ice-cyan body, frost-blue bands and legs, vivid ice crystals, dark navy mouthparts. */
const palette = { base: '#BDE6EE', second: '#4F86A8', accent: '#7FD8F5', extra: '#2D4E6E' };
const r = Math.round;
type XY = [number, number];

/** A hexagonal ice crystal with one facet seam. */
const hexa = (x: number, y: number, s: number) => {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++)
    pts.push(r(x + Math.cos((i * Math.PI) / 3) * s), r(y + Math.sin((i * Math.PI) / 3) * s));
  return sub(po('accent', ...pts), 0.45);
};

/** A row of crystals along the segment a→b, offset to one side by `off`. */
const crystalRow = (a: XY, b: XY, n: number, s: number, off: number) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.6) / (n + 0.2);
    out.push(hexa(r(a[0] + dx * t + (-dy / l) * off), r(a[1] + dy * t + (dx / l) * off), s * (1 - i * 0.08)));
  }
  return out;
};

/** A triangular mantis head with mouthparts, a face seam and two antennae. */
const head = (x: number, y: number, s: number) => [
  po('base', r(x - 30 * s), r(y - 16 * s), r(x + 34 * s), r(y - 22 * s), r(x + 10 * s), r(y + 22 * s)),
  sub(
    po('extra', r(x - 2 * s), r(y + 6 * s), r(x + 18 * s), r(y + 4 * s), r(x + 10 * s), r(y + 24 * s)),
    0.45,
  ),
  lw(
    `M${r(x - 14 * s)} ${r(y - 4 * s)}Q${r(x + 2 * s)} ${r(y + 2 * s)} ${r(x + 20 * s)} ${r(y - 6 * s)}`,
    0.6,
  ),
];

const hoarsprig = form({
  id: 'hoarsprig',
  family,
  plan: 'mantid',
  surface: 'chitin',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'second',
        [
          [-26, -86],
          [-76, -138],
          [-112, -4],
        ],
        7.5,
        { knees: true },
      ),
      ...jointLeg(
        'second',
        [
          [-4, -88],
          [22, -136],
          [52, -4],
        ],
        7.5,
        { knees: true },
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      {},
      pa(
        'base',
        tube([
          [-6, -92, 18],
          [-44, -86, 24],
          [-78, -104, 20],
          [-92, -138, 15],
          [-82, -168, 10],
          [-66, -176, 7],
        ]),
      ),
      lw('M-36 -110L-40 -64', 0.6),
      lw('M-64 -116L-88 -80', 0.6),
      lw('M-76 -138L-108 -128', 0.6),
    ),
    px(
      'wing',
      'wingF',
      3,
      {},
      lf('base', -4, -120, -56, -128, 26, -4),
      ...feathers('accent', [-36, -124], 160, 200, 3, 26, 12),
      lw('M-8 -120L-44 -126', 0.6),
    ),
    pc(
      'body',
      'body',
      4,
      ca('base', -14, -92, 18, -160, 20, 13),
      sub(ca('base', 8, -136, 22, -170, 13, 11), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...jointLeg(
        'base',
        [
          [-14, -86],
          [-50, -146],
          [-82, -4],
        ],
        7.8,
        { knees: true, hook: 'second' },
      ),
      ...jointLeg(
        'base',
        [
          [6, -90],
          [44, -140],
          [82, -4],
        ],
        7.8,
        { knees: true, hook: 'second' },
      ),
    ),
    px(
      'arm',
      'armN',
      6,
      { role: 'hook' },
      ca('base', 20, -164, 38, -128, 12, 11),
      sub(ca('base', 38, -128, 80, -158, 13, 10), 0.45),
      ...crystalRow([38, -128], [80, -158], 3, 8.5, 12),
      sub(ca('base', 80, -158, 50, -144, 9, 7), 0.45),
      ...claws('second', [[52, -144]], 13, 140, 0.4),
    ),
    pc('head', 'head', 7, ...head(36, -194, 1)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [14, -204],
      [52, -208],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [36, -194],
  mouth: [46, -172],
  center: [-14, -110],
  k: 0.94,
  dx: 4,
  dy: -2,
  motion: motion('sway', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'a mantis nymph whose folded forelegs are edged with hexagonal ice crystals',
});

/** A faceted crystal scythe from the knee: a long curved blade with a facet seam. */
const scythe = (k: XY, len: number, w: number) => [
  sub(
    pa(
      'accent',
      `M${k[0] - w / 2} ${k[1]}L${k[0] + w / 2} ${k[1] - 4}Q${k[0] + w * 1.4} ${r(k[1] + len * 0.5)} ${r(k[0] - w * 0.2)} ${k[1] + len}Q${r(k[0] + w * 0.4)} ${r(k[1] + len * 0.5)} ${k[0] - w / 2} ${k[1]}Z`,
    ),
    0.5,
  ),
  lw(
    `M${k[0]} ${k[1] + 2}Q${r(k[0] + w * 0.8)} ${r(k[1] + len * 0.5)} ${r(k[0] - w * 0.05)} ${r(k[1] + len * 0.88)}`,
    0.6,
  ),
];

const hoarscythe = form({
  id: 'hoarscythe',
  family,
  plan: 'mantid',
  surface: 'chitin',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'second',
        [
          [-32, -100],
          [-84, -154],
          [-124, -4],
        ],
        8.2,
        { knees: true },
      ),
      ...jointLeg(
        'second',
        [
          [-2, -102],
          [28, -150],
          [62, -4],
        ],
        8.2,
        { knees: true },
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 4, size: 0.13, angle: 74 } },
      el('base', -70, -104, 76, 28, 10),
      sub(el('base', -128, -88, 32, 20, 16), 0.45),
    ),
    px(
      'wing',
      'wingF',
      3,
      { role: 'feature' },
      lf('base', -6, -142, -150, -108, 40, 8),
      ...feathers('accent', [-70, -116], 168, 196, 4, 74, 18, { shrink: 0.2 }),
      lw('M-12 -140Q-80 -132 -140 -110', 0.7),
      lw('M-40 -136L-70 -122', 0.6),
    ),
    pc(
      'body',
      'body',
      4,
      ca('base', -16, -104, 22, -186, 22, 14),
      sub(ca('base', 8, -150, 26, -190, 15, 12), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...jointLeg(
        'base',
        [
          [-16, -98],
          [-56, -162],
          [-92, -4],
        ],
        8.6,
        { knees: true, hook: 'second' },
      ),
      ...jointLeg(
        'base',
        [
          [8, -102],
          [52, -156],
          [96, -4],
        ],
        8.6,
        { knees: true, hook: 'second' },
      ),
    ),
    px(
      'arm',
      'armN',
      6,
      { role: 'hook' },
      ca('base', 22, -186, 42, -146, 14, 13),
      sub(ca('base', 42, -146, 92, -178, 15, 12), 0.45),
      ...crystalRow([42, -146], [92, -178], 3, 9.5, 14),
      ...scythe([96, -178], 104, 26),
    ),
    pc('head', 'head', 7, ...head(42, -220, 1.15)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [17, -232],
      [61, -237],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [42, -220],
  mouth: [54, -196],
  center: [-20, -120],
  k: 0.8,
  dx: 10,
  dy: -2,
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'crystal-edged forelegs ending in long faceted ice scythes',
});

export default {
  provenance: provenance('content/families/hoarsprig/brief.ts', 'P06', 1),
  arts: [hoarsprig, hoarscythe],
} satisfies FormArtModule;
