import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'snugcheek';
/** Warm cream fur, cinnamon back, tail and nose pad, wheat-gold grain, a pale belly. */
const palette = { base: '#EBD6B3', second: '#B5784A', accent: '#E8B347', extra: '#FBF3E4' };
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];

/** A small rounded ear with a cinnamon inner ear. */
const ear = (cx: number, cy: number, rx: number, ry: number, rot: number) => [
  el('base', cx, cy, rx, ry, rot),
  mk(el('second', cx + 2, cy + 2, rx * 0.6, ry * 0.6, rot)),
];

/** Grain kernels: plump gold grains, each pointing `a` degrees. */
const kernels = (pts: [number, number, number][]) =>
  pts.map(([x, y, a]) =>
    sub(
      lf(
        'accent',
        x,
        y,
        r(x + Math.cos((a * Math.PI) / 180) * 22),
        r(y + Math.sin((a * Math.PI) / 180) * 22),
        14,
        2,
      ),
      0.4,
    ),
  );

/** A taut cheek pouch: the pouch, its seam to the face, two stretch lines and kernels at the lip. */
const pouch = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  grain: [number, number, number][],
) => [
  el('base', cx, cy, rx, ry, rot),
  lw(
    `M${r(cx - rx * 0.75)} ${r(cy - ry * 0.5)}Q${r(cx - rx * 0.2)} ${r(cy - ry * 1.02)} ${r(cx + rx * 0.55)} ${r(cy - ry * 0.8)}`,
    0.7,
  ),
  lw(
    `M${r(cx - rx * 0.1)} ${r(cy + ry * 0.2)}Q${r(cx + rx * 0.25)} ${r(cy + ry * 0.05)} ${r(cx + rx * 0.45)} ${r(cy + ry * 0.3)}`,
    0.5,
  ),
  lw(
    `M${r(cx - rx * 0.3)} ${r(cy + ry * 0.55)}Q${r(cx)} ${r(cy + ry * 0.42)} ${r(cx + rx * 0.2)} ${r(cy + ry * 0.62)}`,
    0.5,
  ),
  ...kernels(grain),
  tuft('base', [r(cx - rx * 0.5), r(cy + ry * 0.75)], [r(cx - rx * 0.6), r(cy + ry * 1.2)], 3, r(rx * 0.6)),
];

/** A forepaw pressed flat: the palm and two finger seams. */
const paw = (x: number, y: number, rot: number) => [
  sub(el('base', x, y, 12, 16, rot), 0.5),
  lw(`M${x + 6} ${y - 9}L${x + 11} ${y - 4}`, 0.5),
  lw(`M${x + 7} ${y + 2}L${x + 12} ${y + 6}`, 0.5),
];

/** A hind foot: the sole and three round toes at the front. */
const foot = (x: number, w: number) => [
  el('base', x, -11, w, 11),
  sub(ci('base', x + w - 4, -9, 7), 0.4),
  sub(ci('base', x + w - 14, -6, 7), 0.4),
  sub(ci('base', x + w - 24, -5, 6), 0.4),
];

/** A dense bushy tail along [x, y, r] points with fur tufts on its outer edge. */
const tail = (pts: [number, number, number][], tufts: [XY, XY, number][]) => [
  ...tufts.map(([b, t, sp]) => tuft('second', b, t, 3, sp)),
  sub(pa('second', tube(pts)), 0.5),
];

const snugcheek = form({
  id: 'snugcheek',
  family,
  plan: 'round',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { ...fur, role: 'feature' },
      ...tail(
        [
          [-56, -48, 14],
          [-94, -84, 19],
          [-106, -132, 21],
          [-92, -174, 18],
          [-66, -192, 13],
        ],
        [
          [[-104, -96], [-132, -104], 34],
          [[-112, -140], [-138, -152], 34],
          [[-86, -184], [-102, -208], 30],
        ],
      ),
      lw('M-90 -100Q-100 -136 -84 -166', 0.6),
    ),
    pc('earF', 'earF', 2, ...ear(-6, -166, 20, 22, -10)),
    pc('feetF', 'legBN', 2, el('base', -36, -11, 28, 11)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.2 } },
      ci('base', 0, -94, 80),
      mk(
        pa('second', 'M-80 -96C-80 -146 -46 -176 0 -174C-30 -150 -42 -112 -38 -62C-58 -56 -78 -70 -80 -96Z'),
      ),
      sub(tuft('base', [-60, -40], [-74, -24], 3, 30), 0.45),
      sub(tuft('base', [-70, -130], [-88, -138], 3, 28), 0.45),
    ),
    pc('feet', 'legBN', 4, ...foot(28, 30)),
    pc('ear', 'earN', 5, ...ear(28, -164, 20, 22, 20)),
    px(
      'cheek',
      'head',
      6,
      { ...fur, role: 'hook' },
      ...pouch(64, -74, 56, 48, 8, [
        [104, -98, 20],
        [98, -92, 60],
        [108, -90, -10],
      ]),
    ),
    px(
      'face',
      'head',
      7,
      fur,
      sub(el('base', 90, -114, 22, 17, 6), 0.5),
      sub(el('second', 106, -116, 9, 8), 0.4),
      lw('M104 -104Q98 -100 92 -103', 0.6),
    ),
    pc('paws', 'legFN', 8, ...paw(108, -64, -20), ...paw(100, -38, -10)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [38, -122],
      [70, -120],
    ],
    size: 38,
  },
  head: [40, -112],
  mouth: [100, -100],
  center: [0, -94],
  motion: motion('bob', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'tail', 'jaws', 'hands'],
  hook: 'a huge taut cheek pouch stuffed with grain, paws pressed to it, on a cream ball of fur',
  batch: 'P13',
  k: 0.88,
  dx: 0,
});

const stashcheek = form({
  id: 'stashcheek',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(-14, -206, 20, 22, -10)),
    pc('cheekF', 'head', 1, el('base', 116, -138, 30, 34, 0)),
    pc('feetF', 'legBN', 2, el('base', -40, -11, 30, 11)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'extra', depth: 0.3 } },
      pa(
        'base',
        'M-80 -84C-86 -150 -50 -204 4 -204C56 -204 82 -160 78 -96C76 -40 50 -10 0 -10C-50 -10 -76 -36 -80 -84Z',
      ),
      mk(
        pa('second', 'M-82 -90C-84 -150 -50 -200 -4 -202C-36 -170 -46 -124 -42 -64C-60 -58 -80 -66 -82 -90Z'),
      ),
      sub(tuft('base', [-74, -150], [-92, -158], 3, 28), 0.45),
    ),
    pc('ear', 'earN', 4, ...ear(24, -206, 20, 22, 20)),
    px(
      'cheek',
      'head',
      5,
      { ...fur, role: 'hook' },
      ...pouch(66, -112, 62, 54, 6, [
        [108, -140, 20],
        [102, -134, 60],
        [114, -130, -12],
      ]),
    ),
    px(
      'face',
      'head',
      6,
      fur,
      sub(el('base', 92, -154, 22, 17, 6), 0.5),
      sub(el('second', 108, -156, 9, 8), 0.4),
      lw('M106 -144Q100 -140 94 -143', 0.6),
    ),
    px(
      'tail',
      'tail1',
      7,
      { ...fur, role: 'feature' },
      ...tail(
        [
          [-74, -100, 16],
          [-86, -52, 24],
          [-50, -28, 25],
          [10, -26, 24],
          [58, -32, 20],
          [80, -54, 15],
        ],
        [
          [[-100, -70], [-106, -94], 30],
          [[-56, -38], [-80, -40], 30],
          [[18, -38], [-6, -40], 30],
          [[84, -62], [94, -84], 24],
        ],
      ),
      lw('M-70 -40Q-30 -30 20 -32', 0.6),
    ),
    pc('feet', 'legBN', 8, ...foot(78, 26)),
    pc('paws', 'legFN', 9, ...paw(118, -110, -20), ...paw(110, -82, -10)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [40, -164],
      [72, -162],
    ],
    size: 36,
  },
  head: [44, -154],
  mouth: [102, -142],
  center: [0, -100],
  motion: motion('bob', 'slam', 0.45, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'hands'],
  hook: 'both taut grain-stuffed cheeks bulging past the face, paws pressed to them, the bushy tail wrapped round like a blanket',
  batch: 'P13',
  k: 0.88,
  dx: -6,
});

export default {
  provenance: provenance('content/families/snugcheek/brief.ts', 'P13', 2),
  arts: [snugcheek, stashcheek],
} satisfies FormArtModule;
