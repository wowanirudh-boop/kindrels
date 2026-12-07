import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'umbersnout';
/** Umber fur, cream belly and claws, pale tan spines, a dark leathery beak and soil. */
const palette = { base: '#8A6A4A', second: '#E8D2AE', accent: '#D9B98A', extra: '#4E3A2A' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const rd = (v: number) => Math.round(v * 10) / 10;

/**
 * Spines poking out of the coarse fur along an elliptical back (cx, cy, rx, ry): one spine per
 * angle in `angs` (degrees, -90 is straight up), each `len` long and `w` wide, leaning back by
 * `lean` degrees. The base sits inside the fur so each spine reads as rooted.
 */
function spines(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  angs: number[],
  len: number,
  w: number,
  lean: number,
) {
  return angs.map((a0, i) => {
    const a = (a0 * Math.PI) / 180;
    const bx = cx + rx * Math.cos(a);
    const by = cy + ry * Math.sin(a);
    // Outward normal of the ellipse, leaned back towards -x.
    let nx = Math.cos(a) / rx;
    let ny = Math.sin(a) / ry;
    const n = Math.hypot(nx, ny);
    nx /= n;
    ny /= n;
    const t = (-lean * Math.PI) / 180;
    const ux = nx * Math.cos(t) - ny * Math.sin(t);
    const uy = nx * Math.sin(t) + ny * Math.cos(t);
    const l = len * (i % 2 === 0 ? 1 : 0.82);
    return lf(
      'accent',
      rd(bx - ux * 8),
      rd(by - uy * 8),
      rd(bx + ux * l),
      rd(by + uy * l),
      w,
      i % 2 ? 2 : -2,
    );
  });
}

/** Coarse fur seams: short hooked strokes. */
const seams = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y - r * 0.4}Q${x} ${y + r * 0.5} ${x + r} ${y}`, 0.6));

/** The tubular beak: a long tapering leathery tube with two crease rings and a nostril tip. */
function beak(pts: [number, number, number][], rings: XY[], tip: XY) {
  return [
    sub(pa('extra', tube(pts)), 0.55),
    ...rings.map(([x, y]) => lw(`M${x - 3} ${y - 7}Q${x + 3} ${y} ${x - 1} ${y + 7}`, 0.6)),
    lw(`M${tip[0] - 4} ${tip[1] - 3}l3 3`, 0.7),
  ];
}

const leg = (
  hip: XY,
  knee: XY,
  ankle: XY,
  t: number,
  dir: 1 | -1,
  fill: 'base' | 'extra' = 'base',
  len = 2.8,
) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.62,
    fill,
    foot: 'paw',
    footFill: 'base',
    footLen: t * 0.62 * len,
    toes: 3,
    claws: 'second',
    dir,
  });

const umbersnout = form({
  id: 'umbersnout',
  legacyOffset: true,
  family,
  plan: 'quadruped',
  batch: 'P12',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-60, -52], [-70, -26], [-86, -12], 15, -1),
      ...leg([26, -50], [38, -26], [46, -12], 15, 1),
    ),
    pc('tail', 'tail1', 2, ca('base', -88, -58, -104, -52, 10, 7)),
    pc(
      'spines',
      'body',
      3,
      ...spines(-14, -66, 80, 50, [-140, -127, -114, -101, -88, -75, -62, -49, -36], 54, 12, 22),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.24 } },
      pa(
        'base',
        'M-96 -52C-100 -94 -58 -118 -12 -118C34 -118 64 -98 72 -66C76 -42 58 -28 28 -24C-10 -20 -56 -20 -82 -28C-94 -32 -96 -42 -96 -52Z',
      ),
      ...seams([
        [-70, -76, 9],
        [-38, -92, 10],
        [-2, -94, 9],
        [32, -84, 9],
        [-56, -50, 9],
        [-12, -58, 10],
        [26, -52, 9],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-44, -46], [-50, -22], [-70, -12], 17, -1),
      ...leg([40, -48], [56, -26], [62, -12], 16, 1),
    ),
    px(
      'head',
      'head',
      6,
      { ...fur, role: 'hook' },
      el('base', 70, -70, 30, 25, 12),
      sub(tuft('base', [56, -90], [48, -104], 3, 18), 0.45),
      ...beak(
        [
          [86, -64, 11],
          [106, -50, 8.5],
          [122, -32, 6],
          [130, -18, 5],
        ],
        [
          [98, -57],
          [115, -41],
        ],
        [129, -17],
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [70, -78],
      [84, -79],
    ],
    size: 21,
    iris: 'extra',
  },
  head: [70, -70],
  mouth: [128, -20],
  center: [-14, -60],
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a long tubular leathery beak and short pale spines poking through coarse umber fur',
  k: 0.89,
  dx: -2,
  dy: -1,
});

/** Soil clods kicked back by the hind feet, and the heap the beak and forepaws dig into. */
function heap(l: number, r: number, h: number): string {
  const m = (l + r) / 2;
  return `M${l} 0C${l + 8} ${-h * 0.6} ${m - 30} ${-h} ${m} ${-h}C${m + 28} ${-h} ${r - 10} ${-h * 0.55} ${r} 0Z`;
}

const umberdelve = form({
  id: 'umberdelve',
  family,
  plan: 'quadruped',
  batch: 'P12',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-80, -124], [-96, -68], [-128, -14], 20, -1, 'base', 2.6),
      ...leg([48, -74], [70, -44], [84, -16], 21, 1),
    ),
    pc('tail', 'tail1', 2, ca('base', -122, -150, -140, -160, 12, 9)),
    pc(
      'spines',
      'body',
      3,
      ...spines(-26, -110, 112, 58, [-158, -144, -130, -116, -102, -88, -74, -60, -46, -32, -18], 64, 16, 8),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        'M-138 -140C-140 -182 -84 -196 -30 -184C24 -172 80 -138 96 -96C106 -68 92 -46 62 -42C20 -38 -30 -50 -78 -70C-116 -86 -136 -112 -138 -140Z',
      ),
      ...seams([
        [-104, -136, 10],
        [-64, -150, 11],
        [-20, -140, 10],
        [20, -118, 10],
        [-70, -100, 10],
        [-24, -88, 10],
        [40, -80, 9],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-60, -108], [-66, -56], [-100, -14], 24, -1, 'base', 2.6),
      ...leg([64, -70], [92, -46], [110, -18], 20, 1),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 104, -76, 34, 27, 32),
      sub(tuft('base', [88, -100], [76, -118], 3, 22), 0.45),
      ...beak(
        [
          [120, -60, 12],
          [138, -40, 9.5],
          [152, -20, 7.5],
        ],
        [[134, -46]],
        [150, -16],
      ),
    ),
    px(
      'heap',
      'root',
      7,
      { surface: 'stone', role: 'hook' },
      pa('extra', heap(108, 172, 38)),
      sub(el('extra', 124, -38, 12, 9, -20), 0.5),
      lw('M124 -18Q146 -26 164 -12', 0.6),
    ),
    px(
      'spray',
      'root',
      8,
      { surface: 'stone' },
      // Clods kicked back by the digging hind feet.
      sub(el('extra', -150, -66, 12, 9, -20), 0.5),
      sub(el('extra', -156, -104, 10, 8, 30), 0.5),
      sub(ci('extra', -146, -140, 8), 0.5),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [102, -88],
      [118, -84],
    ],
    size: 28,
    iris: 'extra',
  },
  head: [104, -78],
  mouth: [150, -24],
  center: [-20, -110],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'braced nose-down in a soil heap, rump high, long flared spines fanned up, hind claws spraying clods back',
  k: 0.66,
  dx: 0,
});

export default {
  provenance: provenance('content/families/umbersnout/brief.ts', 'P12', 2),
  arts: [umbersnout, umberdelve],
} satisfies FormArtModule;
