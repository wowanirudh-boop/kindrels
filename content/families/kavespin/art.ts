import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lw, mk, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'kavespin';
/** Plum-black chitin, pale tide-line markings and joint bands, violet sheen, cream fangs. */
const palette = { base: '#3A2A44', second: '#D6E2DA', accent: '#9C64B4', extra: '#EFE3C8' };
const gloss = { surface: 'glossy' } as const;
type XY = [number, number];

/** A jointed spider leg through `pts` (coxa to tip); near legs get pale bands at each joint. */
function leg(pts: XY[], r: number, bands: boolean): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i] as XY, pts[i + 1] as XY];
    const r0 = Math.max(5.8, r * (1 - 0.12 * i));
    const seg = ca('base', a[0], a[1], b[0], b[1], r0, Math.max(5.8, r0 * 0.88));
    out.push(i === 0 ? seg : sub(seg, 0.45));
  }
  if (bands)
    for (let i = 1; i + 1 < pts.length; i++) {
      const k = pts[i] as XY;
      out.push(sub(ci('second', k[0], k[1], Math.max(5.5, r * (1.05 - 0.12 * (i - 1)))), 0.4));
    }
  return out;
}

/** Four legs of one side: two reaching forward, two back, all arching high over the body. */
const side = (legs: XY[][], r: number, bands: boolean) => legs.flatMap((p) => leg(p, r, bands));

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
            [34, -70],
            [64, -124],
            [96, -6],
          ],
          [
            [22, -70],
            [36, -140],
            [58, -6],
          ],
          [
            [6, -70],
            [-20, -136],
            [-22, -6],
          ],
          [
            [-2, -72],
            [-48, -162],
            [-80, -6],
          ],
        ],
        5.8,
        false,
      ),
    ),
    px('body', 'body', 2, { ...gloss, role: 'hook' }, ...abdomen(-46, -92, 52, 42, -22)),
    px(
      'legs',
      'legBN',
      3,
      { surface: 'chitin' },
      ...side(
        [
          [
            [44, -60],
            [86, -110],
            [110, -76],
            [124, -6],
          ],
          [
            [30, -56],
            [58, -128],
            [80, -76],
            [88, -6],
          ],
          [
            [14, -56],
            [-18, -128],
            [-42, -76],
            [-52, -6],
          ],
          [
            [4, -60],
            [-58, -158],
            [-96, -84],
            [-112, -6],
          ],
        ],
        6.4,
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
      sub(ci('accent', 30, -90, 5.5), 0.4),
      sub(ci('accent', 42, -94, 5.5), 0.4),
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
  k: 0.95,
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
            [40, -94],
            [76, -158],
            [104, -6],
          ],
          [
            [26, -94],
            [42, -176],
            [64, -6],
          ],
          [
            [10, -94],
            [-22, -172],
            [-26, -6],
          ],
          [
            [0, -96],
            [-56, -184],
            [-88, -6],
          ],
        ],
        6.4,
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
    px('body', 'body', 3, { ...gloss, role: 'hook' }, ...abdomen(-54, -128, 62, 52, -24)),
    px(
      'legs',
      'legBN',
      4,
      { surface: 'chitin' },
      ...side(
        [
          [
            [48, -84],
            [94, -140],
            [118, -90],
            [130, -6],
          ],
          [
            [34, -80],
            [64, -160],
            [88, -90],
            [94, -6],
          ],
          [
            [16, -80],
            [-20, -160],
            [-46, -90],
            [-56, -6],
          ],
          [
            [6, -84],
            [-68, -178],
            [-106, -96],
            [-120, -6],
          ],
        ],
        7.2,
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
      sub(ci('accent', 44, -114, 6), 0.4),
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
  k: 0.9,
  dx: -2,
});

export default {
  provenance: provenance('content/families/kavespin/brief.ts', 'P07', 1),
  arts: [kavespin, kavelurk],
} satisfies FormArtModule;
