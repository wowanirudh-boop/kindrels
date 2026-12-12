import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, carapace, fangs, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'voidhatch';
/** Mid-grey charcoal body, cream banding, egg sac and spiderlings, warm sand fangs, burrow-dark extra. */
const palette = { base: '#686460', second: '#EEE4CA', accent: '#D6A464', extra: '#262422' };
const r1 = (v: number) => Math.round(v);

/** Round bumps (riding spiderlings) as one path. */
const dots = (fill: 'second' | 'base', pts: XY[], r: number): Prim =>
  pa(
    fill,
    pts
      .map(
        ([x, y]) =>
          `M${r1(x - r)} ${r1(y)}Q${r1(x - r)} ${r1(y - r)} ${r1(x)} ${r1(y - r)}Q${r1(x + r)} ${r1(y - r)} ${r1(x + r)} ${r1(y)}Q${r1(x + r)} ${r1(y + r)} ${r1(x)} ${r1(y + r)}Q${r1(x - r)} ${r1(y + r)} ${r1(x - r)} ${r1(y)}Z`,
      )
      .join(''),
  );

/** The wolf spider's back: a cream stripe down the carapace (one marking per piece). */
const STRIPE = { kind: 'stripes', fill: 'second', n: 1, size: 0.3, angle: 0 } as const;
/** Abdomen: cream chevron banding. */
const CHEV = { kind: 'stripes', fill: 'second', n: 3, size: 0.14, angle: 70 } as const;

/** The egg sac: a round pale silk ball held at the spinnerets, with seams of silk. */
function eggSac(x: number, y: number, r: number): Prim[] {
  return [
    ci('second', x, y, r),
    lw(`M${x - r * 0.8} ${y - r * 0.2}Q${x} ${y + r * 0.35} ${x + r * 0.8} ${y - r * 0.25}`, 0.5),
    lw(`M${x - r * 0.3} ${y - r * 0.9}Q${x + r * 0.15} ${y} ${x - r * 0.15} ${y + r * 0.9}`, 0.5),
  ];
}

/**
 * Legs on a ground ellipse: each leg leaves the hip line at angle `deg` (0 = forward, 90 = towards
 * the viewer), rises to a knee only `lift` above the hip and drops on a diagonal shin to a foot on
 * the ellipse (cx, cy, rx, ry), so near feet sit low, far feet high, and no leg stands as a column.
 */
function fan(
  hip: XY,
  spread: number,
  foot: [number, number, number, number],
  degs: number[],
  lift: number,
  r: number,
  band?: 'second',
): Prim[] {
  const [cx, cy, rx, ry] = foot;
  return degs.flatMap((deg) => {
    const a = (deg * Math.PI) / 180;
    const f: XY = [r1(cx + rx * Math.cos(a)), r1(cy + ry * Math.sin(a))];
    const h: XY = [r1(hip[0] + spread * Math.cos(a)), r1(hip[1] + 6 * Math.sin(a))];
    const k: XY = [r1(h[0] + (f[0] - h[0]) * 0.36), r1(h[1] - lift)];
    const n: XY = [r1(h[0] + (f[0] - h[0]) * 0.74), r1(k[1] + (f[1] - k[1]) * 0.4)];
    return aLeg('base', [h, k, n, f], r, band ? { band } : {});
  });
}

/* Voidhatch: a low wolf spider, legs spread wide on the ground, its round egg sac held up behind. */
const voidhatch = form({
  id: 'voidhatch',
  family,
  plan: 'arachnid',
  cls: 's',
  surface: 'fur',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...fan([22, -58], 18, [10, -36, 96, 36], [-18, -52, -128, -162], 50, 6)),
    px('sac', 'tail2', 2, { role: 'hook', surface: 'matte' }, ...eggSac(-74, -104, 38)),
    px(
      'abdomen',
      'tail1',
      3,
      { marking: CHEV, belly: { fill: 'accent', depth: 0.3 } },
      el('base', -30, -72, 42, 31, -26),
    ),
    px(
      'body',
      'body',
      4,
      { marking: STRIPE },
      ...carapace('base', 32, -56, 34, 23, -4),
      ...fangs('base', 'accent', 60, -44, 1, 18),
    ),
    pc('legsN', 'legBN', 5, ...fan([22, -52], 18, [10, -36, 98, 36], [18, 58, 122, 162], 44, 7.4, 'second')),
  ],
  eyes: {
    style: 'bead',
    at: [
      [52, -70],
      [64, -66],
    ],
    size: 20,
  },
  head: [58, -64],
  mouth: [68, -22],
  center: [-10, -62],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a low, wide-legged mid-grey wolf spider holding a round pale egg sac up at its spinnerets',
});

/**
 * The armoured shell under the brood: overlapping hard plates round the rear and lower rim of the
 * abdomen (scalloping its outline), each showing a dark lower edge, the spiderlings riding on top.
 */
function shell(x: number, y: number, rx: number, ry: number, tilt: number): Prim[] {
  const t = (tilt * Math.PI) / 180;
  const P = (deg: number, k: number): XY => {
    const a = (deg * Math.PI) / 180;
    const u = Math.cos(a) * rx * k;
    const v = Math.sin(a) * ry * k;
    return [r1(x + u * Math.cos(t) - v * Math.sin(t)), r1(y + u * Math.sin(t) + v * Math.cos(t))];
  };
  return [160, 128, 96, 64].flatMap((deg, i) => {
    const [px0, py0] = P(deg, 0.8);
    const a = tilt + deg - 90 + i * 4;
    const ar = (a * Math.PI) / 180;
    // A dark plate edge, then the grey plate face lifted towards the body centre over it.
    return [
      sub(el('extra', px0, py0, 27, 19, a), 0.45),
      sub(el('base', r1(px0 + Math.sin(ar) * 6), r1(py0 - Math.cos(ar) * 6), 25, 16, a), 0.45),
    ];
  });
}

/* Voidcradle: big, rearing at the rim of its burrow, front legs raised, spiderlings on its back. */
const BROOD: XY[] = [
  [-92, -104],
  [-76, -126],
  [-54, -138],
  [-30, -140],
  [-8, -132],
  [-60, -96],
  [-38, -108],
  [-16, -108],
  [-86, -74],
  [-40, -88],
];

const voidcradle = form({
  id: 'voidcradle',
  family,
  plan: 'arachnid',
  cls: 'l',
  surface: 'fur',
  palette,
  pieces: [
    pc('burrow', 'tail2', 0, el('extra', -14, -11, 60, 6, 0)),
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [50, -118],
          [74, -176],
          [104, -208],
          [112, -194],
        ],
        6.4,
      ),
      ...aLeg(
        'base',
        [
          [34, -100],
          [58, -144],
          [90, -112],
          [104, -84],
        ],
        6.2,
      ),
      ...aLeg(
        'base',
        [
          [14, -86],
          [2, -128],
          [-22, -90],
          [-28, -52],
        ],
        6,
      ),
      ...aLeg(
        'base',
        [
          [4, -82],
          [-34, -124],
          [-74, -92],
          [-88, -52],
        ],
        6,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { marking: CHEV, belly: { fill: 'accent', depth: 0.3 } },
      el('base', -44, -88, 58, 44, -14),
    ),
    pc('shell', 'tail1', 2, ...shell(-44, -88, 58, 44, -14)),
    px(
      'brood',
      'crest',
      3,
      { role: 'hook' },
      dots('second', BROOD.slice(0, 5), 12),
      dots('second', BROOD.slice(5), 11),
    ),
    px(
      'body',
      'body',
      4,
      { marking: STRIPE },
      ...carapace('base', 32, -112, 40, 28, -32),
      ...fangs('base', 'accent', 70, -118, 1.15, 22),
    ),
    pc(
      'legsN',
      'legBN',
      5,
      ...aLeg(
        'base',
        [
          [6, -76],
          [-34, -122],
          [-84, -66],
          [-106, -6],
        ],
        8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [18, -84],
          [4, -130],
          [-30, -60],
          [-42, -6],
        ],
        8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [32, -94],
          [70, -110],
          [84, -54],
          [92, -6],
        ],
        8,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [48, -124],
          [88, -164],
          [110, -152],
          [114, -124],
        ],
        8.2,
        { band: 'second' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [46, -136],
      [60, -132],
    ],
    size: 21,
  },
  head: [54, -130],
  mouth: [80, -94],
  center: [-14, -96],
  motion: motion('breathe', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a rearing mid-grey wolf spider at its burrow rim, its back heaped with pale riding spiderlings',
});

export default {
  provenance: provenance('content/families/voidhatch/brief.ts', 'T23c', 3),
  arts: growingStages([voidhatch, voidcradle], ['voidscale', 1, 1, 2, -1, 'm']),
} satisfies FormArtModule;
