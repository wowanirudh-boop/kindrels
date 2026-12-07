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
const side = (legs: XY[][], r0: number, r1: number, bands: boolean) =>
  legs.flatMap((p) => leg(p, r0, r1, bands));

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
      ...side(
        [
          [
            [36, -72],
            [74, -150],
            [106, -84],
            [118, -6],
          ],
          [
            [26, -72],
            [40, -168],
            [60, -96],
            [64, -6],
          ],
          [
            [12, -72],
            [-16, -170],
            [-38, -98],
            [-42, -6],
          ],
          [
            [4, -74],
            [-64, -164],
            [-100, -92],
            [-112, -6],
          ],
        ],
        7.6,
        6.3,
        false,
      ),
    ),
    px('body', 'body', 2, { ...gloss, role: 'hook' }, ...abdomen(-38, -88, 44, 36, -22)),
    px(
      'legs',
      'legBN',
      3,
      { surface: 'chitin' },
      ...side(
        [
          [
            [40, -62],
            [54, -74],
            [92, -124],
            [126, -62],
            [140, -6],
          ],
          [
            [32, -60],
            [42, -78],
            [64, -176],
            [88, -92],
            [94, -6],
          ],
          [
            [16, -60],
            [4, -78],
            [-40, -178],
            [-62, -94],
            [-70, -6],
          ],
          [
            [8, -64],
            [-8, -80],
            [-92, -132],
            [-124, -66],
            [-136, -6],
          ],
        ],
        8.6,
        6.3,
        true,
      ),
    ),
    px(
      'head',
      'head',
      5,
      gloss,
      el('base', 30, -70, 38, 28, -8),
      ...jaws(48, -56, 1),
      sub(ci('accent', 30, -90, 7), 0.4),
      sub(ci('accent', 42, -94, 7), 0.4),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -78],
      [62, -80],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [30, -70],
  mouth: [62, -38],
  center: [-30, -80],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a glossy plum-black abdomen crossed by pale wavy tide lines',
  k: 0.8,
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
      ...side(
        [
          [
            [36, -85],
            [74, -177],
            [106, -99],
            [118, -7],
          ],
          [
            [26, -85],
            [40, -198],
            [60, -113],
            [64, -7],
          ],
          [
            [12, -85],
            [-16, -201],
            [-38, -116],
            [-42, -7],
          ],
          [
            [4, -87],
            [-64, -194],
            [-100, -109],
            [-112, -7],
          ],
        ],
        8.2,
        6.6,
        false,
      ),
    ),
    pc(
      'silk',
      'tail1',
      2,
      lw('M-92 -112L-96 -4', 0.6),
      lw('M-74 -100L-66 -4', 0.6),
      lw('M-96 -110Q-110 -150 -120 -196', 0.6),
    ),
    px('body', 'body', 3, { ...gloss, role: 'hook' }, ...abdomen(-48, -110, 56, 46, -22)),
    px(
      'legs',
      'legBN',
      4,
      { surface: 'chitin' },
      ...side(
        [
          [
            [40, -73],
            [54, -87],
            [92, -146],
            [126, -73],
            [140, -7],
          ],
          [
            [32, -71],
            [42, -92],
            [64, -208],
            [88, -109],
            [94, -7],
          ],
          [
            [16, -71],
            [4, -92],
            [-40, -210],
            [-62, -111],
            [-70, -7],
          ],
          [
            [8, -76],
            [-8, -94],
            [-92, -156],
            [-124, -78],
            [-136, -7],
          ],
        ],
        9.2,
        6.6,
        true,
      ),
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
    size: 24,
    iris: 'accent',
  },
  head: [34, -94],
  mouth: [70, -56],
  center: [-30, -110],
  motion: motion('breathe', 'pounce', 0.4, 0.02),
  anatomy: ['legs', 'jaws'],
  hook: 'the tide-lined glossy abdomen, now under a hooded crest, hung on dripping silk lines',
  k: 0.76,
  dx: -2,
});

export default {
  provenance: provenance('content/families/kavespin/brief.ts', 'P07', 1),
  arts: [kavespin, kavelurk],
} satisfies FormArtModule;
