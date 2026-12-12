import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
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

/** A hexagonal ice crystal. */
const hexa = (x: number, y: number, s: number) => {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++)
    pts.push(r(x + Math.cos((i * Math.PI) / 3) * s), r(y + Math.sin((i * Math.PI) / 3) * s));
  return sub(po('accent', ...pts), 0.45);
};

/** A row of crystals along the segment a→b, offset to its underside by `off`. */
const crystalRow = (a: XY, b: XY, n: number, s: number, off: number) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    out.push(hexa(r(a[0] + dx * t + (-dy / l) * off), r(a[1] + dy * t + (dx / l) * off), s * (1 - i * 0.1)));
  }
  return out;
};

/** A triangular mantis head (wide brow, pointed chin) with navy mouthparts and a face seam. */
const head = (x: number, y: number, s: number) => [
  po('base', r(x - 26 * s), r(y - 14 * s), r(x + 30 * s), r(y - 20 * s), r(x + 12 * s), r(y + 22 * s)),
  sub(
    po('extra', r(x + 2 * s), r(y + 6 * s), r(x + 20 * s), r(y + 3 * s), r(x + 13 * s), r(y + 24 * s)),
    0.45,
  ),
  lw(
    `M${r(x - 12 * s)} ${r(y - 4 * s)}Q${r(x + 2 * s)} ${r(y + 2 * s)} ${r(x + 20 * s)} ${r(y - 6 * s)}`,
    0.6,
  ),
];

/** The slanted thorax: a thick mesothorax and a long thin prothorax rising to the neck. */
const thorax = (base: XY, neck: XY, w: number) => [
  ca('base', base[0] - 14, base[1] + 4, base[0] + 14, base[1] - 8, w * 1.5, w * 1.3),
  sub(ca('base', base[0] + 6, base[1] - 6, neck[0], neck[1], w, w * 0.8), 0.45),
  lw(`M${base[0] + 12} ${base[1] - 22}L${base[0] + 22} ${base[1] - 6}`, 0.6),
];

/** Four short walking legs, knees just above the body, splayed low. */
const walkers = (fill: 'base' | 'second', legs: [XY, XY, XY][], rad: number) =>
  legs.flatMap((l) => jointLeg(fill, l, rad, { knees: true, hook: fill === 'base' ? 'second' : undefined }));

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
      ...walkers(
        'second',
        [
          [
            [-36, -66],
            [-72, -88],
            [-96, -4],
          ],
          [
            [-6, -70],
            [26, -90],
            [44, -4],
          ],
        ],
        7,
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
          [-6, -70, 22],
          [-50, -64, 26],
          [-92, -72, 22],
          [-118, -102, 17],
          [-116, -136, 12],
          [-104, -150, 8],
        ]),
      ),
      ci('base', -102, -150, 8.5),
      lw('M-34 -88L-36 -42', 0.6),
      lw('M-62 -88L-66 -40', 0.6),
      lw('M-86 -96L-110 -56', 0.6),
      lw('M-100 -116L-126 -106', 0.6),
    ),
    px(
      'wing',
      'wingF',
      3,
      {},
      lf('second', -8, -90, -64, -94, 22, -4),
      ...feathers('accent', [-44, -92], 170, 196, 3, 26, 12),
    ),
    pc('body', 'body', 4, ...thorax([0, -74], [46, -150], 11)),
    pc(
      'legs',
      'legFN',
      5,
      ...walkers(
        'base',
        [
          [
            [-24, -62],
            [-56, -84],
            [-74, -4],
          ],
          [
            [6, -66],
            [40, -86],
            [62, -4],
          ],
        ],
        7.6,
      ),
    ),
    px(
      'arm',
      'armN',
      6,
      { role: 'hook' },
      ca('base', 40, -138, 58, -104, 10, 10),
      sub(ca('base', 58, -104, 104, -140, 14, 11), 0.45),
      ...crystalRow([58, -104], [104, -140], 3, 9, 13),
      sub(ca('base', 104, -140, 70, -120, 9, 7), 0.45),
      ...claws('second', [[72, -120]], 13, 160, 0.4),
    ),
    pc('head', 'head', 7, ...head(56, -170, 1)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [40, -172],
      [74, -177],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [56, -170],
  mouth: [68, -150],
  center: [-30, -80],
  k: 0.94,
  dx: 4,
  dy: -2,
  motion: motion('sway', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'a mantis nymph whose folded forelegs are edged with hexagonal ice crystals',
});

/** A faceted crystal scythe from the knee: a curved sickle blade with a facet seam. */
const scythe = (k: XY, len: number, w: number) => [
  sub(
    pa(
      'accent',
      `M${k[0] - w / 2} ${k[1]}L${k[0] + w / 2} ${k[1] - 4}Q${k[0] + w * 1.5} ${r(k[1] + len * 0.45)} ${r(k[0] - w * 0.4)} ${k[1] + len}Q${r(k[0] + w * 0.4)} ${r(k[1] + len * 0.5)} ${k[0] - w / 2} ${k[1]}Z`,
    ),
    0.5,
  ),
  lw(
    `M${k[0]} ${k[1] + 2}Q${r(k[0] + w * 0.8)} ${r(k[1] + len * 0.5)} ${r(k[0] - w * 0.15)} ${r(k[1] + len * 0.88)}`,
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
      ...walkers(
        'second',
        [
          [
            [-44, -70],
            [-86, -94],
            [-112, -4],
          ],
          [
            [-6, -74],
            [28, -96],
            [48, -4],
          ],
        ],
        8.6,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 5, size: 0.14, angle: 84 } },
      pa(
        'base',
        tube([
          [-6, -74, 22],
          [-60, -66, 28],
          [-120, -60, 24],
          [-166, -56, 14],
          [-180, -55, 10],
        ]),
      ),
      ci('base', -180, -55, 10.5),
    ),
    px(
      'wing',
      'wingF',
      3,
      { role: 'feature' },
      lf('base', -4, -96, -172, -74, 40, -6),
      ...feathers('accent', [-110, -84], 172, 192, 3, 72, 18, { shrink: 0.15 }),
      lw('M-10 -96Q-90 -94 -160 -76', 0.7),
      lw('M-40 -106L-80 -92', 0.6),
    ),
    pc('body', 'body', 4, ...thorax([0, -80], [52, -176], 12)),
    pc(
      'legs',
      'legFN',
      5,
      ...walkers(
        'base',
        [
          [
            [-30, -66],
            [-68, -92],
            [-90, -4],
          ],
          [
            [8, -70],
            [46, -94],
            [72, -4],
          ],
        ],
        8.6,
      ),
    ),
    px(
      'arm',
      'armN',
      6,
      { role: 'hook' },
      ca('base', 46, -160, 66, -126, 12, 12),
      sub(ca('base', 66, -126, 112, -190, 16, 12), 0.45),
      ...crystalRow([66, -126], [112, -190], 3, 10, 15),
      ...scythe([114, -192], 92, 24),
    ),
    pc('head', 'head', 7, ...head(62, -198, 1.1)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [44, -200],
      [84, -205],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [62, -198],
  mouth: [76, -174],
  center: [-40, -84],
  k: 0.73,
  dx: 12,
  dy: -2,
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'crystal-edged forelegs raised to strike, ending in long faceted ice scythes',
});

export default {
  provenance: provenance('content/families/hoarsprig/brief.ts', 'P06', 1),
  arts: growingStages([hoarsprig, hoarscythe], ['hoarfrost', 0, 1, 5, 0, 'm']),
} satisfies FormArtModule;
