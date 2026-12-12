import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, limb, ln, lw, mk, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'leadwart';
/** Lead blue-grey skin, pale belly, verdigris glands, copper warts. */
const palette = { base: '#6E7B8F', second: '#DCD6C3', accent: '#3DBF98', extra: '#D3824A' };
type XY = [number, number];

/** Copper warts set like rivet heads: a boss with a small rim seam. */
const warts = (pts: [number, number, number][]): Prim[] =>
  pts.map(([x, y, r]) => sub(ci('extra', x, y, r), 0.45));

/** A verdigris poison gland: a swollen bulb with pores and a hanging drip. */
function gland(x: number, y: number, rx: number, ry: number, rot: number, drip: boolean): Prim[] {
  const out: Prim[] = [
    sub(el('accent', x, y, rx, ry, rot), 0.5),
    mk(ci('second', x - rx * 0.35, y - ry * 0.2, Math.max(5, ry * 0.18))),
    lw(`M${x - rx * 0.6} ${y + ry * 0.35}Q${x} ${y + ry * 0.75} ${x + rx * 0.6} ${y + ry * 0.3}`, 0.6),
  ];
  if (drip)
    out.push(
      sub(
        pa(
          'accent',
          `M${x + rx * 0.1 - 6} ${y + ry * 0.7}Q${x + rx * 0.1} ${y + ry * 0.7 + 30} ${x + rx * 0.1 + 6} ${y + ry * 0.7}Z`,
        ),
        0.45,
      ),
    );
  return out;
}

/** A folded hind leg: thigh, shin and a long webbed foot with toe seams. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number, foot: number) =>
  limb({ hip, knee, ankle, thigh: t, shin: t * 0.5, fill: 'base', foot: 'sole', footLen: foot, toes: 4 });

/** A short straight foreleg ending in a round hand with toe seams. */
const arm = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.8,
    fill: 'base',
    foot: 'paw',
    footLen: t * 2.6,
    toes: 3,
    haunch: false,
  });

const leadwart = form({
  id: 'leadwart',
  family,
  batch: 'P08',
  plan: 'hopper',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('legsF', 'legBF', 1, ...hind([-36, -50], [6, -34], [-30, -12], 18, 48)),
    pc('armF', 'legFF', 2, ...arm([40, -52], [50, -32], [52, -12], 10)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.38 } },
      el('base', -14, -64, 66, 46, -14),
      ...warts([
        [-50, -88, 7],
        [-26, -100, 8],
        [-4, -106, 7],
        [-60, -64, 6],
        [-34, -76, 6],
      ]),
    ),
    pc('legs', 'legBN', 4, ...hind([-44, -54], [4, -30], [-42, -12], 22, 56), ...warts([[-26, -48, 6]])),
    pc('arm', 'legFN', 5, ...arm([46, -58], [58, -34], [62, -12], 11)),
    px(
      'head',
      'head',
      6,
      {},
      el('base', 52, -88, 50, 32, -8),
      ci('base', 40, -114, 17),
      ci('base', 72, -118, 17),
      sub(el('second', 66, -66, 30, 10, -8), 0.45),
      ln('M18 -78Q60 -70 100 -86'),
      sub(ci('base', 96, -98, 5), 0.4),
      ...warts([[60, -96, 5.5]]),
    ),
    px('glands', 'earN', 7, { surface: 'gel', role: 'hook' }, ...gland(6, -116, 25, 16, -22, true)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [40, -116],
      [72, -120],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [52, -92],
  mouth: [96, -84],
  center: [-10, -64],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'a swollen verdigris poison gland behind the eyes, dripping, on copper-warted lead skin',
  k: 1.12,
  dx: -4,
});

/** The vocal sac: a pale skin bubble under the jaw with verdigris ring folds. */
function sac(x: number, y: number, r: number): Prim[] {
  return [
    sub(el('second', x, y, r, r * 0.86, 0), 0.5),
    lw(`M${x - r * 0.8} ${y - r * 0.3}Q${x} ${y + r * 0.1} ${x + r * 0.8} ${y - r * 0.35}`, 0.7),
    lw(`M${x - r * 0.72} ${y + r * 0.2}Q${x} ${y + r * 0.6} ${x + r * 0.72} ${y + r * 0.15}`, 0.7),
    mk(ci('accent', x - r * 0.4, y - r * 0.55, r * 0.14)),
    mk(ci('accent', x + r * 0.3, y - r * 0.62, r * 0.14)),
    mk(ci('accent', x + r * 0.55, y + r * 0.05, r * 0.14)),
  ];
}

const leadbellow = form({
  id: 'leadbellow',
  family,
  batch: 'P08',
  plan: 'hopper',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc('legsF', 'legBF', 1, ...hind([-44, -56], [4, -40], [-40, -14], 22, 58)),
    pc('armF', 'legFF', 2, ...arm([32, -96], [44, -50], [48, -14], 13)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.35 } },
      el('base', -12, -90, 70, 62, -40),
      ...warts([
        [-56, -96, 8],
        [-44, -124, 9],
        [-20, -142, 9],
        [-62, -70, 7],
        [-32, -104, 7],
        [-8, -120, 7],
      ]),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...hind([-50, -62], [6, -36], [-48, -14], 26, 64),
      ...warts([
        [-30, -54, 7],
        [-8, -42, 6],
      ]),
    ),
    pc('arm', 'legFN', 5, ...arm([40, -92], [52, -50], [56, -14], 14)),
    px('sac', 'jaw', 6, { surface: 'gel' }, ...sac(66, -112, 42)),
    px(
      'head',
      'head',
      7,
      {},
      el('base', 36, -152, 48, 30, -24),
      ci('base', 14, -176, 18),
      ci('base', 44, -190, 18),
      ln('M6 -130Q42 -116 82 -146'),
      sub(ci('base', 76, -164, 5.5), 0.4),
      ...warts([
        [36, -164, 6],
        [54, -170, 5.5],
      ]),
    ),
    px('glands', 'earN', 8, { surface: 'gel', role: 'hook' }, ...gland(-14, -164, 28, 17, -40, true)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [14, -178],
      [44, -192],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [36, -154],
  mouth: [80, -146],
  center: [-10, -90],
  motion: motion('breathe', 'slam', 0.35, 0.04),
  anatomy: ['legs', 'jaws'],
  hook: 'swollen dripping verdigris glands and a huge ringed vocal sac under the thrown-back head',
  k: 1.04,
  dx: 0,
});

export default {
  provenance: provenance('content/families/leadwart/brief.ts', 'P08', 1),
  arts: growingStages([leadwart, leadbellow], ['leadcrest', 3, 1, -9, 0, 'm']),
} satisfies FormArtModule;
