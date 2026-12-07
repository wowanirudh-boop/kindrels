import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lw, mk, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'kavespin';
/** Plum-black chitin, pale tide-line markings and joint bands, violet sheen, cream fangs. */
const palette = { base: '#3A2A44', second: '#D6E2DA', accent: '#9C64B4', extra: '#EFE3C8' };
const gloss = { surface: 'glossy' } as const;
type XY = [number, number];

/**
 * A jointed spider leg through `pts`: coxa out from the cephalothorax, femur up to a high knee,
 * tibia and metatarsus down and outward, and a splayed tarsus. The radius tapers from r0 to r1;
 * near legs get pale bands at the knee and the metatarsal joint.
 */
function leg(pts: XY[], r0: number, r1: number, bands: boolean): Prim[] {
  const out: Prim[] = [];
  const n = pts.length - 1;
  const r = (t: number) => Math.round((r0 + (r1 - r0) * t) * 10) / 10;
  for (let i = 0; i < n; i++) {
    const [a, b] = [pts[i] as XY, pts[i + 1] as XY];
    const seg = ca('base', a[0], a[1], b[0], b[1], r(i / n), r((i + 1) / n));
    out.push(i === 0 ? seg : sub(seg, 0.45));
  }
  if (bands)
    for (const i of [n - 2, n - 1]) {
      const k = pts[i] as XY;
      out.push(sub(ci('second', k[0], k[1], r(i / n) + 0.8), 0.4));
    }
  return out;
}

/** Four legs of one side, fanned: the front pair reaching forward, the back pair backward. */
const side = (legs: XY[][], r0: number, r1: number, bands: boolean) => legs.flatMap((p) => leg(p, r0, r1, bands));

/** The glossy abdomen with two wavy pale tide lines across it. */
const abdomen = (cx: number, cy: number, rx: number, ry: number, rot: number): Prim[] => {
  const wave = (y: number, h: number) => {
    const x0 = cx - rx;
    const x1 = cx + rx;
    const s = (x1 - x0) / 4;
    let d = `M${x0} ${y}`;
    for (let i = 0; i < 4; i++)
      d += `Q${x0 + s * (i + 0.5)} ${y + (i % 2 ? h : -h)} ${x0 + s * (i + 1)} ${y}`;
    for (let i = 3; i >= 0; i--)
      d += `Q${x0 + s * (i + 0.5)} ${y + 13 + (i % 2 ? h : -h)} ${x0 + s * i} ${y + 13}`;
    return mk(pa('second', `${d}Z`));
  };
  return [el('base', cx, cy, rx, ry, rot), wave(cy - ry * 0.38, 6), wave(cy + ry * 0.12, 6)];
};

/** Chelicerae: two stout jaws under the face, each ending in a curved cream fang. */
const jaws = (x: number, y: number, s: number): Prim[] => [
  sub(ca('base', x, y, x + 6 * s, y + 18 * s, 9 * s, 7 * s), 0.5),
  sub(ca('base', x + 12 * s, y - 2 * s, x + 18 * s, y + 16 * s, 9 * s, 7 * s), 0.5),
  ...claws(
    'extra',
    [
      [x + 4 * s, y + 20 * s],
      [x + 16 * s, y + 18 * s],
    ],
    13 * s,
    120,
    -0.4,
  ),
];

const kavespin = form({
  id: 'kavespin',
  family,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...side([[[36, -70], [66, -128], [100, -64], [116, -6]], [[26, -70], [26, -150], [56, -80], [70, -6]], [[12, -70], [-14, -152], [-44, -84], [-56, -6]], [[4, -72], [-60, -156], [-96, -80], [-108, -6]]], 7.4, 5.9, false),
    ),
    px('body', 'body', 2, { ...gloss, role: 'hook' }, ...abdomen(-40, -92, 46, 38, -22)),
    px(
      'legs',
      'legBN',
      3,
      { surface: 'chitin' },
      ...side([[[40, -62], [52, -72], [80, -140], [118, -70], [134, -6]], [[32, -58], [40, -74], [46, -160], [82, -76], [96, -6]], [[16, -58], [6, -74], [-30, -160], [-70, -80], [-84, -6]], [[8, -62], [-6, -76], [-84, -150], [-118, -72], [-132, -6]]], 8.2, 5.9, true),
    ),
    px(
      'head',
      'head',
      5,
      gloss,
      el('base', 30, -70, 38, 28, -8),
      ...jaws(48, -56, 1),
      sub(ci('accent', 30, -90, 6.5), 0.4),
      sub(ci('accent', 42, -94, 6.5), 0.4),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -78],
      [62, -80],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [30, -70],
  mouth: [62, -38],
  center: [-30, -80],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a glossy plum-black abdomen crossed by pale wavy tide lines',
  k: 0.84,
});

const kavelurk = form({
  id: 'kavelurk',
  family,
  plan: 'arachnid',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...side([[[37, -92], [69, -169], [104, -84], [121, -8]], [[27, -92], [27, -198], [58, -106], [73, -8]], [[12, -92], [-15, -201], [-46, -111], [-58, -8]], [[4, -95], [-62, -206], [-100, -106], [-112, -8]]], 8, 6.4, false),
    ),
    pc(
      'silk',
      'tail1',
      2,
      lw('M-92 -112L-96 -4', 0.6),
      lw('M-74 -100L-66 -4', 0.6),
      lw('M-96 -110Q-110 -150 -120 -196', 0.6),
    ),
    px('body', 'body', 3, { ...gloss, role: 'hook' }, ...abdomen(-54, -128, 62, 52, -24)),
    px(
      'legs',
      'legBN',
      4,
      { surface: 'chitin' },
      ...side([[[42, -82], [54, -95], [83, -185], [123, -92], [139, -8]], [[33, -77], [42, -98], [48, -211], [85, -100], [100, -8]], [[17, -77], [6, -98], [-31, -211], [-73, -106], [-87, -8]], [[8, -82], [-6, -100], [-87, -198], [-123, -95], [-137, -8]]], 8.8, 6.4, true),
    ),
    px(
      'head',
      'head',
      6,
      gloss,
      el('base', 36, -94, 36, 28, -8),
      ...jaws(54, -80, 1.1),
      sub(ci('accent', 44, -114, 7), 0.4),
    ),
    px(
      'hood',
      'crest',
      7,
      { ...gloss, role: 'feature' },
      pa(
        'base',
        'M-10 -94C-20 -140 -6 -180 14 -206C30 -186 60 -184 86 -176C114 -166 126 -136 110 -96C102 -118 88 -132 64 -132C38 -132 14 -118 -10 -94Z',
      ),
      mk(
        pa(
          'accent',
          'M-2 -102C14 -132 40 -152 70 -152C98 -152 118 -132 112 -100C102 -120 88 -132 64 -132C38 -132 16 -120 -2 -102Z',
        ),
      ),
      lw('M14 -200Q18 -168 34 -150', 0.7),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [54, -102],
      [70, -104],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [34, -94],
  mouth: [70, -56],
  center: [-30, -110],
  motion: motion('breathe', 'pounce', 0.4, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'the tide-lined glossy abdomen, now under a hooded crest, hung on dripping silk lines',
  k: 0.78,
  dx: -4,
});

export default {
  provenance: provenance('content/families/kavespin/brief.ts', 'P07', 1),
  arts: [kavespin, kavelurk],
} satisfies FormArtModule;
