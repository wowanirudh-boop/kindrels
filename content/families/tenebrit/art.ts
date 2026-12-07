import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lw,
  mk,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'tenebrit';
const batch = 'P14';
/** Velvet plum, pale rose cream fangs, magenta poison chevrons, soot black. */
const palette = { base: '#5A2850', second: '#E9C8DC', accent: '#E0407A', extra: '#1E1420' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** Near legs: jointed, with knee caps and a tarsal hook; far legs: soot-dark, plain. */
const legs = (fill: 'base' | 'extra', list: XY[][], r: number, near: boolean) =>
  list.flatMap((pts) => jointLeg(fill, pts, r, near ? { hook: 'extra' } : {}));

/** A magenta chevron pointing forward-down, centred at (x, y). */
const chevron = (x: number, y: number, w: number, h: number) =>
  mk(
    po(
      'accent',
      x - w,
      y - h,
      x,
      y - h * 0.2,
      x + w * 0.2,
      y + h,
      x - w * 0.2,
      y + h * 0.3,
      x - w * 1.1,
      y - h * 0.2,
    ),
  );

/** Short leg hairs: little strokes standing off a leg segment. */
const hairs = (pts: XY[]) => pts.map(([x, y]) => lw(`M${x} ${y}L${x - 4} ${y - 9}`, 0.6));

/** The front body: cephalothorax, chelicerae with fangs, pedipalps and a row of small eyes. */
const front = (x: number, y: number, s: number) => {
  const X = (u: number) => x + u * s;
  const Y = (v: number) => y + v * s;
  return [
    ca('base', X(30), Y(2), X(40), Y(30), 9 * s, 7 * s),
    el('base', x, y, 40 * s, 30 * s, -6),
    sub(ca('base', X(24), Y(10), X(30), Y(40), 11 * s, 9 * s), 0.5),
    sub(ca('base', X(36), Y(6), X(44), Y(36), 11 * s, 9 * s), 0.5),
    ...claws(
      'second',
      [
        [X(28), Y(42)],
        [X(42), Y(38)],
      ],
      14 * s,
      110,
      -0.35,
    ),
    sub(ci('extra', X(-6), Y(-20), 6 * s), 0.4),
    sub(ci('extra', X(8), Y(-25), 6 * s), 0.4),
    sub(ci('extra', X(22), Y(-24), 6 * s), 0.4),
  ];
};

const tenebrit = form({
  id: 'tenebrit',
  family,
  batch,
  plan: 'arachnid',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'base',
        [
          [
            [44, -64],
            [70, -124],
            [100, -5],
          ],
          [
            [30, -62],
            [34, -134],
            [50, -5],
          ],
          [
            [18, -60],
            [-24, -134],
            [-66, -5],
          ],
          [
            [10, -58],
            [-66, -110],
            [-106, -5],
          ],
        ],
        5,
        false,
      ),
    ),
    px('plume', 'tail1', 2, { ...fur, role: 'hook' }, tuft('extra', [-64, -126], [-88, -180], 4, 48)),
    pc(
      'legsR',
      'legBN',
      2,
      ...legs(
        'base',
        [
          [
            [20, -58],
            [-12, -126],
            [-42, -74],
            [-52, -5],
          ],
          [
            [12, -56],
            [-50, -114],
            [-86, -68],
            [-96, -5],
          ],
        ],
        5.5,
        true,
      ),
      ...hairs([
        [-56, -30],
        [-90, -36],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      el('base', -48, -88, 58, 46, -18),
      chevron(-26, -110, 30, 20),
      chevron(-56, -86, 32, 20),
      chevron(-84, -62, 24, 16),
      sub(el('base', -102, -58, 14, 11, -30), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(
        'base',
        [
          [
            [46, -62],
            [84, -120],
            [108, -74],
            [110, -5],
          ],
          [
            [36, -60],
            [58, -132],
            [80, -76],
            [90, -5],
          ],
        ],
        5.5,
        true,
      ),
      ...hairs([
        [70, -102],
        [98, -100],
        [50, -108],
        [92, -40],
      ]),
    ),
    px('head', 'head', 5, fur, ...front(30, -66, 1.12)),
  ],
  eyes: {
    style: 'round',
    at: [
      [32, -74],
      [56, -72],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [34, -66],
  mouth: [64, -32],
  center: [-20, -78],
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a sooty plume rising from a velvety plum abdomen marked with magenta chevrons',
});

const tenebrach = form({
  id: 'tenebrach',
  family,
  batch,
  plan: 'arachnid',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'base',
        [
          [
            [52, -100],
            [82, -172],
            [104, -5],
          ],
          [
            [38, -98],
            [40, -184],
            [58, -5],
          ],
          [
            [22, -96],
            [-30, -180],
            [-78, -5],
          ],
          [
            [14, -94],
            [-74, -152],
            [-104, -5],
          ],
        ],
        5.5,
        false,
      ),
    ),
    px(
      'plumes',
      'tail1',
      2,
      { ...fur, role: 'hook' },
      tuft('extra', [-80, -150], [-108, -212], 3, 32),
      tuft('extra', [-40, -162], [-52, -234], 3, 30),
    ),
    pc(
      'legsR',
      'legBN',
      3,
      ...legs(
        'base',
        [
          [
            [24, -90],
            [-12, -170],
            [-52, -104],
            [-64, -5],
          ],
          [
            [16, -88],
            [-62, -158],
            [-100, -94],
            [-100, -5],
          ],
        ],
        6.5,
        true,
      ),
      ...hairs([
        [-28, -148],
        [-78, -132],
        [-62, -40],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      el('base', -50, -118, 62, 50, -20),
      chevron(-26, -144, 32, 20),
      chevron(-58, -118, 34, 21),
      chevron(-88, -92, 26, 17),
      sub(el('base', -108, -84, 15, 12, -30), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...legs(
        'base',
        [
          [
            [58, -94],
            [96, -170],
            [110, -100],
            [106, -5],
          ],
          [
            [46, -92],
            [66, -178],
            [88, -102],
            [92, -5],
          ],
        ],
        6.5,
        true,
      ),
      ...hairs([
        [78, -140],
        [110, -142],
        [56, -146],
        [82, -150],
        [118, -60],
        [94, -56],
      ]),
    ),
    px('head', 'head', 6, fur, ...front(36, -100, 1.2)),
  ],
  eyes: {
    style: 'round',
    at: [
      [38, -112],
      [66, -110],
    ],
    size: 32,
    iris: 'accent',
  },
  head: [40, -102],
  mouth: [76, -56],
  center: [-20, -110],
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'two tall soot plumes like smokestacks on a raised velvety abdomen with magenta chevrons',
});

export default {
  provenance: provenance('content/families/tenebrit/brief.ts', batch, 1),
  arts: [tenebrit, tenebrach],
} satisfies FormArtModule;
