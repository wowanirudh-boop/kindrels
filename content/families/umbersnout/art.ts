import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  dustKick,
  el,
  form,
  hemBand,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  spadeClaws,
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
  rot = 0,
  fill: 'accent' | 'second' = 'accent',
) {
  const ro = (rot * Math.PI) / 180;
  const R = (x: number, y: number): [number, number] => [
    x * Math.cos(ro) - y * Math.sin(ro),
    x * Math.sin(ro) + y * Math.cos(ro),
  ];
  return angs.map((a0, i) => {
    const a = (a0 * Math.PI) / 180;
    const [ox, oy] = R(rx * Math.cos(a), ry * Math.sin(a));
    const bx = cx + ox;
    const by = cy + oy;
    // Outward normal of the ellipse (turned with it), leaned back towards -x.
    let [nx, ny] = R(Math.cos(a) / rx, Math.sin(a) / ry);
    const n = Math.hypot(nx, ny);
    nx /= n;
    ny /= n;
    const t = (-lean * Math.PI) / 180;
    const ux = nx * Math.cos(t) - ny * Math.sin(t);
    const uy = nx * Math.sin(t) + ny * Math.cos(t);
    const l = len * (i % 2 === 0 ? 1 : 0.82);
    return lf(fill, rd(bx - ux * 8), rd(by - uy * 8), rd(bx + ux * l), rd(by + uy * l), w, i % 2 ? 2 : -2);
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
  batch: 'art2-d',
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
      // Terra: soil caked on the belly fur, the line's earth mark.
      hemBand('extra', -100, 70, -34, 30, { n: 6, h: 10, jag: true }),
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

/**
 * The digger: grown big and heavy, it rears its forequarters up off the ground and swings one
 * forepaw forward on huge spade claws, hind feet dug in and kicking dust; the spines stand as a
 * tall soil-crusted crest and the flank is banded with packed earth strata.
 */
const umberdelve = form({
  id: 'umberdelve',
  family,
  plan: 'quadruped',
  batch: 'art2-d',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('dust', 'root', 0, ...dustKick('accent', [-120, -4], 24, -1, 3)),
    pc('legsBF', 'legBF', 1, ...leg([-78, -100], [-98, -60], [-112, -14], 22, 1)),
    pc('legsFF', 'legFF', 1.5, ...leg([40, -136], [62, -84], [70, -14], 20, 1)),
    pc('tail', 'tail1', 2, ca('base', -112, -92, -132, -84, 12, 9)),
    pc(
      'spines',
      'body',
      3,
      ...spines(-20, -118, 102, 56, [-164, -146, -128, -110, -92, -74, -56, -40], 62, 16, 26, -22),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.2 }, role: 'feature' },
      el('base', -20, -118, 104, 58, -22),
      // Terra: a thick soil crust caked up the belly and flank.
      hemBand('extra', -124, 80, -84, 50, { n: 7, h: 18, jag: true }),
      ...seams([
        [-70, -150, 10],
        [-24, -170, 11],
        [20, -170, 10],
        [-40, -136, 10],
      ]),
    ),
    pc('legsBN', 'legBN', 5, ...leg([-56, -98], [-52, -54], [-76, -14], 26, 1)),
    px(
      'head',
      'head',
      6,
      fur,
      el('base', 96, -170, 34, 28, -18),
      sub(tuft('base', [78, -192], [64, -210], 3, 22), 0.45),
      ...beak(
        [
          [114, -160, 12],
          [134, -146, 9.5],
          [152, -128, 7.5],
        ],
        [[130, -149]],
        [151, -125],
      ),
    ),
    px(
      'arm',
      'legFN',
      7,
      { ...fur, role: 'hook' },
      ...limb({
        hip: [56, -140],
        knee: [92, -122],
        ankle: [116, -96],
        thigh: 24,
        shin: 17,
        fill: 'base',
        foot: 'none',
      }),
      sub(el('base', 124, -90, 20, 15, 30), 0.5),
      ...spadeClaws('second', [134, -84], 54, { n: 3, angle: 46, spread: 30 }),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [94, -180],
      [110, -178],
    ],
    size: 29,
    iris: 'extra',
  },
  head: [96, -172],
  mouth: [150, -128],
  center: [-20, -118],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'reared up on its haunches, one forepaw swung forward on huge spade claws, a tall crest of spines over earth-banded flanks, hind feet kicking up dust',
  k: 0.64,
  dx: 0,
});

export default {
  provenance: provenance('content/families/umbersnout/brief.ts', 'art2-d', 2),
  arts: growingStages([umbersnout, umberdelve], ['umberjaw', 2, 1, -4, 0, 'm']),
} satisfies FormArtModule;
