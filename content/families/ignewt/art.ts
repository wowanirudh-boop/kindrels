import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, lw, mk, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'ignewt';
/** Magenta-pink skin, cream belly, flame-orange gills, a violet eye-spot. */
const palette = { base: '#D9548A', second: '#FBE3D4', accent: '#FF7A2F', extra: '#7B4FC9' };
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';

/** A flame frond: a teardrop gill tongue with a side flicker, curling at the tip, and a cream hot core. */
function frond(r: XY, t: XY, w: number, bend: number, fill: S = 'accent', core: S = 'second'): Prim[] {
  const L = Math.hypot(t[0] - r[0], t[1] - r[1]);
  const ux = (t[0] - r[0]) / L;
  const uy = (t[1] - r[1]) / L;
  const b = bend / 10;
  const P = (u: number, v: number) =>
    `${Math.round(r[0] + ux * u * L - uy * v * w)} ${Math.round(r[1] + uy * u * L + ux * v * w)}`;
  const d = `M${P(0, -0.45)}Q${P(0.3, -0.72 + b * 0.2)} ${P(0.55, -0.34 + b * 0.3)}L${P(0.7, -0.66 + b * 0.4)}Q${P(0.76, -0.2 + b * 0.5)} ${P(1, b * 0.7)}Q${P(0.62, 0.62 + b * 0.3)} ${P(0, 0.45)}Z`;
  return [
    pa(fill, d),
    sub(
      lf(
        core,
        r[0] + ux * L * 0.14,
        r[1] + uy * L * 0.14,
        r[0] + ux * L * 0.7 - uy * w * b * 0.2,
        r[1] + uy * L * 0.7 + ux * w * b * 0.2,
        Math.max(11, w * 0.5),
        bend * 0.4,
      ),
      0.4,
    ),
  ];
}

/** A splayed newt leg: upper limb, forearm, a palm and four spread fingers. */
function leg(s: XY, e: XY, w: XY, r: number, fill: S = 'base', fingers = 4): Prim[] {
  const out: Prim[] = [
    ca(fill, s[0], s[1], e[0], e[1], r, r * 0.85),
    sub(ca(fill, e[0], e[1], w[0], w[1], r * 0.85, r * 0.7), 0.5),
  ];
  if (fingers > 3) out.push(sub(ci(fill, e[0], e[1], r * 0.95), 0.45));
  const gy = 0;
  out.push(sub(el(fill, w[0] + 4, gy - 7, r * 1.2, 6.5), 0.5));
  for (let i = 0; i < fingers; i++) {
    const a = ((-10 + (i * 150) / Math.max(1, fingers - 1)) * Math.PI) / 180;
    const x = w[0] + 4 + Math.cos(a) * r * 0.9;
    out.push(sub(ca(fill, w[0] + 4, gy - 6, Math.round(x + Math.cos(a) * 8), gy - 6, 5.5, 5.5), 0.4));
  }
  return out;
}

/** Costal grooves: short vertical skin folds along the flank. */
const grooves = (x: number, y: number, n: number, step: number, h: number): Prim[] =>
  Array.from({ length: n }, (_, i) =>
    lw(`M${x + i * step} ${y - h / 2}Q${x + i * step + 3} ${y} ${x + i * step} ${y + h / 2}`, 0.6),
  );

const ignewt = form({
  id: 'ignewt',
  family,
  plan: 'saurian',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'gillsF',
      'earF',
      1,
      { role: 'feature' },
      ...frond([46, -92], [44, -136], 24, 4),
      ...frond([40, -90], [18, -130], 24, 4),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([12, -36], [28, -26], [32, -10], 8, 'base', 3),
      ...leg([-50, -36], [-68, -28], [-68, -10], 8, 'base', 3),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa('base', 'M-56 -60C-84 -76 -114 -74 -126 -52C-112 -34 -84 -24 -56 -26Z'),
      lw('M-68 -42Q-96 -48 -118 -52', 0.8),
      lw('M-88 -68L-94 -60', 0.6),
      lw('M-108 -66L-112 -58', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.32 },
        marking: { kind: 'spots', fill: 'extra', n: 4, size: 0.13, seed: 3, area: [0.1, 0, 0.85, 0.55] },
      },
      el('base', -16, -42, 56, 25, -3),
      ...grooves(-44, -40, 3, 18, 16),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([28, -34], [48, -28], [52, -10], 9.5),
      ...leg([-42, -34], [-62, -28], [-58, -10], 10),
    ),
    px(
      'head',
      'head',
      5,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', 60, -64, 48, 35, -4),
      mk(el('extra', 58, -91, 13, 8, -4)),
      mk(el('second', 59, -91, 6, 5, -4)),
      ln('M106 -58Q90 -44 64 -46'),
    ),
    px(
      'gills',
      'earN',
      6,
      { role: 'hook' },
      ...frond([28, -80], [-2, -124], 26, 6),
      ...frond([22, -72], [-28, -96], 26, 4),
      ...frond([22, -62], [-28, -60], 24, -4),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [76, -72],
      [98, -74],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [60, -64],
  mouth: [104, -54],
  center: [-16, -42],
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'hands'],
  hook: 'three short flame frills either side of a big flat head',
  batch: 'p04',
  dx: 6,
});

/** A dorsal crest fin: a wavy membrane over the back with fin rays. */
const crest = (d: string, rays: string[], fill: S = 'base'): Prim[] => [
  pa(fill, d),
  ...rays.map((r) => lw(r, 0.6)),
];

const ignisage = form({
  id: 'ignisage',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'gillsF',
      'earF',
      1,
      { role: 'feature' },
      ...frond([58, -112], [62, -168], 26, 4),
      ...frond([52, -110], [32, -164], 26, 4),
      ...frond([48, -106], [12, -152], 24, 4),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([16, -50], [32, -36], [36, -10], 9, 'base', 3),
      ...leg([-56, -50], [-76, -40], [-76, -10], 9, 'base', 3),
    ),
    px(
      'crest',
      'crest',
      2,
      { role: 'feature' },
      ...crest(
        'M-96 -68C-82 -96 -60 -82 -46 -98C-30 -110 -14 -88 2 -102C16 -112 26 -94 40 -94L30 -70L-90 -60Z',
        ['M-62 -76L-58 -90', 'M-30 -82L-26 -100', 'M2 -84L4 -98'],
      ),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa('base', 'M-62 -76C-96 -98 -122 -92 -128 -66C-124 -44 -118 -26 -104 -12C-100 -30 -84 -46 -60 -42Z'),
      lw('M-74 -60Q-108 -66 -114 -36', 0.8),
      lw('M-110 -86L-104 -76', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.32 },
        marking: { kind: 'spots', fill: 'extra', n: 5, size: 0.12, seed: 4, area: [0.1, 0, 0.85, 0.55] },
      },
      el('base', -18, -60, 64, 26, -6),
      ...grooves(-52, -54, 4, 18, 18),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([30, -50], [54, -38], [58, -10], 10.5),
      ...leg([-44, -48], [-68, -38], [-64, -10], 11),
    ),
    px(
      'head',
      'head',
      5,
      { belly: { fill: 'second', depth: 0.3 } },
      ca('base', 30, -70, 56, -88, 24, 26),
      el('base', 70, -92, 44, 30, -8),
      mk(el('extra', 66, -116, 12, 8, -8)),
      mk(el('second', 67, -116, 6.5, 6, -8)),
      ln('M112 -88Q98 -72 72 -72'),
    ),
    px(
      'gills',
      'earN',
      6,
      { role: 'hook' },
      ...frond([44, -106], [24, -168], 24, 8),
      ...frond([38, -98], [-22, -142], 24, 6),
      ...frond([36, -86], [-36, -96], 24, 2),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [84, -100],
      [104, -104],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [70, -92],
  mouth: [110, -82],
  center: [-18, -60],
  motion: motion('breathe', 'lunge', 0.32, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
  hook: 'three long flame fronds either side of the head',
  batch: 'p04',
  k: 0.97,
  dx: 6,
});

const ignoracle = form({
  id: 'ignoracle',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'gillsF',
      'earF',
      1,
      { role: 'feature' },
      ...frond([72, -170], [90, -230], 24, -6),
      ...frond([66, -170], [62, -238], 24, 2),
      ...frond([60, -166], [34, -228], 24, 6),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([8, -60], [26, -42], [30, -10], 11, 'base', 2),
      ...leg([-70, -58], [-92, -44], [-92, -10], 11, 'base', 2),
    ),
    px(
      'crest',
      'crest',
      2,
      { role: 'feature' },
      ...crest(
        'M-116 -58C-104 -92 -84 -80 -70 -98C-54 -116 -38 -92 -20 -110C-4 -126 10 -104 26 -118C36 -124 40 -112 44 -106L30 -80L-100 -48Z',
        ['M-86 -72L-82 -88', 'M-40 -90L-36 -106', 'M10 -100L14 -114'],
      ),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        'M-80 -80C-116 -98 -134 -76 -128 -48C-122 -22 -96 -8 -64 -14C-84 -24 -98 -36 -92 -52C-88 -60 -80 -60 -70 -56Z',
      ),
      lw('M-90 -76Q-122 -70 -112 -36', 0.8),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.32 },
        marking: { kind: 'spots', fill: 'extra', n: 6, size: 0.11, seed: 6, area: [0.08, 0, 0.9, 0.55] },
      },
      el('base', -28, -72, 72, 32, -10),
      ...grooves(-60, -64, 3, 24, 22),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([24, -62], [54, -44], [58, -10], 13),
      ...leg([-56, -58], [-84, -44], [-80, -10], 13.5),
    ),
    px(
      'head',
      'head',
      5,
      { belly: { fill: 'second', depth: 0.3 } },
      ca('base', 28, -88, 58, -132, 28, 26),
      el('base', 78, -146, 42, 28, -8),
      mk(el('extra', 74, -168, 13, 8, -8)),
      mk(el('accent', 75, -168, 7, 6, -8)),
      ln('M118 -142Q104 -126 80 -126'),
    ),
    px(
      'gills',
      'earN',
      6,
      { role: 'hook' },
      ...frond([54, -162], [46, -228], 24, 8),
      ...frond([48, -154], [0, -212], 24, 6),
      ...frond([46, -144], [-28, -180], 22, 4),
      ...frond([46, -132], [-30, -136], 22, 0),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [92, -152],
      [110, -156],
    ],
    size: 20,
    iris: 'extra',
    lid: 0.2,
  },
  head: [78, -146],
  mouth: [116, -136],
  center: [-28, -72],
  motion: motion('breathe', 'strike', 0.28, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
  hook: 'a crown of flame fronds around a raised head with a glowing brow eye-spot',
  batch: 'p04',
  k: 0.94,
  dx: 4,
});

/** Ignilorn: the drowned branch. Pale translucent body, deep-blue veil gills, violet wisps. */
const lorn = { base: '#B2C6C9', second: '#E8F6F4', accent: '#3C6FB0', extra: '#8E7FD6' };
const ignilorn = form({
  id: 'ignilorn',
  family,
  plan: 'saurian',
  cls: 'm',
  palette: lorn,
  surface: 'glossy',
  pieces: [
    px(
      'veilsF',
      'earF',
      1,
      { role: 'feature' },
      ...frond([60, -134], [0, -186], 22, -12, 'accent', 'extra'),
      ...frond([56, -130], [-34, -160], 22, -10, 'accent', 'extra'),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([10, -56], [28, -40], [32, -10], 10, 'base', 3),
      ...leg([-66, -54], [-88, -42], [-88, -10], 10, 'base', 3),
    ),
    px(
      'crest',
      'crest',
      2,
      { role: 'feature' },
      ...crest(
        'M-110 -58C-96 -84 -74 -70 -60 -88C-44 -104 -26 -84 -10 -100C4 -112 18 -96 30 -100L24 -72L-96 -48Z',
        ['M-74 -68L-70 -82', 'M-38 -80L-34 -96', 'M-2 -86L2 -100'],
        'extra',
      ),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        'M-76 -78C-100 -88 -114 -86 -130 -98C-120 -82 -124 -72 -126 -62C-116 -68 -108 -60 -124 -42C-108 -46 -98 -40 -92 -30C-88 -44 -80 -50 -66 -48Z',
      ),
      lw('M-80 -64Q-104 -72 -120 -88', 0.7),
      lw('M-84 -56Q-100 -56 -112 -46', 0.7),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.34 },
        marking: { kind: 'dapples', fill: 'extra', n: 5, size: 0.12, seed: 2, area: [0.1, 0, 0.85, 0.5] },
      },
      el('base', -24, -66, 68, 28, -8),
      ...grooves(-60, -60, 4, 20, 20),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([26, -56], [52, -42], [56, -10], 12),
      ...leg([-50, -54], [-76, -42], [-72, -10], 12.5),
    ),
    px(
      'head',
      'head',
      5,
      { belly: { fill: 'second', depth: 0.3 } },
      ca('base', 30, -78, 56, -110, 26, 26),
      el('base', 78, -118, 44, 30, -10),
      mk(el('extra', 72, -142, 12, 8, -10)),
      mk(el('second', 73, -142, 6.5, 6, -10)),
      ln('M120 -112Q106 -96 80 -98'),
    ),
    px(
      'veils',
      'earN',
      6,
      { role: 'hook' },
      ...frond([46, -128], [-44, -168], 22, -14, 'accent', 'extra'),
      ...frond([42, -118], [-72, -126], 22, -12, 'accent', 'extra'),
      ...frond([42, -106], [-50, -82], 22, -10, 'accent', 'extra'),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [92, -124],
      [112, -128],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [78, -118],
  mouth: [118, -106],
  center: [-24, -66],
  motion: motion('hover', 'swoop', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
  hook: 'long trailing veil gills streaming back from both sides of the head',
  batch: 'p04',
  k: 0.93,
  dx: 6,
});

export default {
  provenance: provenance('content/families/ignewt/brief.ts', 'p04', 1),
  arts: [ignewt, ignisage, ignoracle, ignilorn],
} satisfies FormArtModule;
