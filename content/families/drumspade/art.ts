import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, el, form, jointLeg, lf, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'drumspade';
/** Soil-brown velvet, pale belly and wings, dark spade chitin, green rice shoots. */
const palette = { base: '#9B6A44', second: '#E9D3A6', accent: '#4E3222', extra: '#7DBA48' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * A digging spade: a broad dark palm (an ellipse at `c`, radii `rx`/`ry`, turned `ang` degrees),
 * with `n` blunt teeth fanned along its leading edge around the direction `front` (degrees).
 */
function spade(c: XY, rx: number, ry: number, ang: number, front: number, n = 4, len = 14): Prim[] {
  const out: Prim[] = [el('base', c[0], c[1], rx, ry, ang)];
  const a = (ang * Math.PI) / 180;
  for (let i = 0; i < n; i++) {
    const t = ((front - ang - 45 + (90 * i) / (n - 1)) * Math.PI) / 180;
    const lx = rx * 0.86 * Math.cos(t);
    const ly = ry * 0.86 * Math.sin(t);
    const x = c[0] + lx * Math.cos(a) - ly * Math.sin(a);
    const y = c[1] + lx * Math.sin(a) + ly * Math.cos(a);
    const d = Math.hypot(x - c[0], y - c[1]) || 1;
    const ux = (x - c[0]) / d;
    const uy = (y - c[1]) / d;
    out.push(ca('accent', r1(x - ux * 4), r1(y - uy * 4), r1(x + ux * len), r1(y + uy * len), 7.5, 7));
  }
  // A fine seam across the palm where the teeth root.
  const s = (front * Math.PI) / 180;
  out.push(
    lw(
      `M${r1(c[0] + Math.cos(s + 1.3) * rx * 0.5)} ${r1(c[1] + Math.sin(s + 1.3) * ry * 0.5)}Q${r1(c[0] + Math.cos(s) * rx * 0.45)} ${r1(c[1] + Math.sin(s) * ry * 0.45)} ${r1(c[0] + Math.cos(s - 1.3) * rx * 0.5)} ${r1(c[1] + Math.sin(s - 1.3) * ry * 0.5)}`,
      0.55,
    ),
  );
  return out;
}

/** A spade foreleg: a velvet femur from `hip` to `wrist`, then the spade palm. */
const foreleg = (
  hip: XY,
  wrist: XY,
  r: number,
  palm: XY,
  rx: number,
  ry: number,
  ang: number,
  front: number,
) => [
  ca('base', hip[0], hip[1], wrist[0], wrist[1], r, r * 0.85),
  sub(ca('base', wrist[0], wrist[1], palm[0], palm[1], r * 0.8, r * 0.7), 0.45),
  ...spade(palm, rx, ry, ang, front),
];

/** A rice shoot: a narrow green blade from `b` to `t`. */
const blade = (b: XY, t: XY, w: number, bend: number) => lf('extra', b[0], b[1], t[0], t[1], w, bend);

/** Abdomen segment seams across an ellipse body. */
const segs = (xs: number[], y0: number, y1: number) =>
  xs.map((x) => lw(`M${x + 3} ${y0}Q${x - 5} ${(y0 + y1) / 2} ${x + 2} ${y1}`, 0.6));

const drumspade = form({
  id: 'drumspade',
  family,
  plan: 'insect',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'spadeF',
      'armF',
      1,
      { surface: 'chitin' },
      ...foreleg([34, -48], [58, -38], 10, [72, -36], 20, 13, 20, 30),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...jointLeg(
        'base',
        [
          [-8, -40],
          [-14, -22],
          [-6, -5],
        ],
        5,
      ),
      ...jointLeg(
        'base',
        [
          [-40, -40],
          [-64, -30],
          [-58, -5],
        ],
        5.5,
      ),
    ),
    px(
      'seedlings',
      'crest',
      3,
      { role: 'feature' },
      blade([-30, -84], [-62, -146], 12, -7),
      blade([-26, -86], [-20, -160], 12, 3),
      blade([-22, -84], [12, -140], 11, 7),
      sub(el('accent', -26, -84, 16, 8, -10), 0.5),
      lw('M-32 -78L-40 -66M-24 -78L-22 -64', 0.55),
    ),
    px(
      'abdomen',
      'body',
      4,
      {},
      el('base', -36, -50, 46, 38, -6),
      sub(el('second', -34, -22, 36, 11, -4), 0.45),
      ...segs([-62, -44, -26], -80, -24),
      sub(el('base', -78, -46, 10, 14, -8), 0.45),
    ),
    px(
      'shield',
      'body',
      5,
      {},
      el('base', 10, -66, 36, 34, -8),
      lw('M-16 -44Q12 -32 42 -48', 0.6),
      lw('M-6 -86Q10 -96 30 -90', 0.5),
    ),
    px(
      'head',
      'head',
      6,
      {},
      el('base', 52, -58, 26, 24),
      sub(el('second', 66, -44, 12, 8, 20), 0.45),
      ca('accent', 64, -76, 92, -104, 5, 5),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...jointLeg(
        'base',
        [
          [4, -36],
          [-4, -20],
          [6, -5],
        ],
        6,
        {},
      ),
      ...jointLeg(
        'base',
        [
          [-30, -36],
          [-60, -22],
          [-50, -5],
        ],
        7,
        { knees: true },
      ),
    ),
    px(
      'spade',
      'armN',
      8,
      { surface: 'chitin', role: 'hook' },
      ...foreleg([36, -48], [64, -42], 13, [88, -44], 34, 20, 25, 30),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -64],
      [64, -66],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [52, -58],
  mouth: [72, -44],
  center: [-10, -54],
  dx: -10,
  motion: motion('bob', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'claws'],
  hook: 'huge dark toothed spade forelegs planted in front of a squat velvet nymph with rice seedlings on its back',
  batch: 'p03',
});

const drumsward = form({
  id: 'drumsward',
  family,
  plan: 'insect',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'spadeF',
      'armF',
      1,
      { surface: 'chitin' },
      ...foreleg([54, -80], [88, -72], 13, [110, -68], 26, 16, -5, 5),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...jointLeg(
        'base',
        [
          [-10, -48],
          [-4, -26],
          [14, -8],
        ],
        8.5,
      ),
      ...jointLeg(
        'base',
        [
          [-64, -44],
          [-90, -56],
          [-94, -8],
        ],
        8.5,
      ),
    ),
    px(
      'wings',
      'wingF',
      3,
      { surface: 'glossy' },
      lf('second', -10, -82, -150, -64, 20, -3),
      sub(lf('second', -24, -72, -140, -48, 15, -2), 0.45),
      lw('M-30 -82Q-90 -76 -142 -64', 0.55),
    ),
    pc(
      'cerci',
      'tail1',
      4,
      ca('accent', -114, -44, -152, -24, 7.5, 7),
      ca('accent', -110, -56, -146, -88, 7.5, 7),
    ),
    px(
      'abdomen',
      'body',
      5,
      {},
      el('base', -56, -50, 66, 32, -4),
      sub(el('second', -54, -24, 50, 9, -3), 0.45),
      ...segs([-100, -80, -60, -40], -78, -24),
    ),
    px(
      'turf',
      'crest',
      6,
      { role: 'feature' },
      blade([-20, -128], [-44, -192], 14, -6),
      blade([-4, -134], [-10, -210], 14, -2),
      blade([12, -136], [24, -202], 14, 4),
      blade([26, -136], [56, -186], 14, 6),
    ),
    px(
      'shield',
      'body',
      7,
      {},
      el('base', 10, -96, 50, 40, -18),
      sub(pa('extra', 'M-32 -118Q-6 -146 30 -142Q54 -136 58 -118Q30 -128 4 -124Q-16 -120 -32 -118Z'), 0.5),
      lw('M-30 -76Q4 -54 52 -76', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      9,
      ...jointLeg(
        'base',
        [
          [-4, -42],
          [-14, -22],
          [-2, -8],
        ],
        8.5,
      ),
      ...jointLeg(
        'base',
        [
          [-50, -38],
          [-86, -42],
          [-76, -8],
        ],
        9.5,
        { knees: true },
      ),
    ),
    px(
      'spade',
      'armN',
      10,
      { surface: 'chitin', role: 'hook' },
      ...foreleg([46, -82], [86, -126], 15, [106, -152], 36, 22, -55, -50),
    ),
    px(
      'head',
      'head',
      11,
      {},
      el('base', 64, -100, 28, 26, -18),
      sub(el('second', 82, -86, 12, 8, 10), 0.45),
      ca('accent', 84, -112, 122, -110, 7, 7),
      ca('accent', 80, -118, 114, -126, 7, 7),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [56, -108],
      [76, -112],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [64, -100],
  mouth: [86, -84],
  center: [-20, -70],
  k: 0.75,
  dx: 2,
  motion: motion('bob', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'claws', 'wings', 'tail'],
  hook: 'a long velvet mole cricket rearing up with both toothed spades raised, a turf of rice shoots on its domed shield',
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/drumspade/brief.ts', 'p03', 2),
  arts: [drumspade, drumsward],
} satisfies FormArtModule;
