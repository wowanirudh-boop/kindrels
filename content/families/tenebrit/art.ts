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
  list.flatMap((pts) => jointLeg(fill, pts, r, near ? { hook: 'extra', knees: true } : {}));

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
        'extra',
        [
          [
            [44, -76],
            [96, -112],
            [118, -8],
          ],
          [
            [34, -74],
            [72, -136],
            [96, -8],
          ],
          [
            [20, -72],
            [4, -146],
            [-16, -8],
          ],
          [
            [12, -70],
            [-34, -136],
            [-70, -8],
          ],
        ],
        6,
        false,
      ),
    ),
    px('plume', 'tail1', 2, { ...fur, role: 'hook' }, tuft('extra', [-70, -136], [-92, -188], 4, 46)),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -52, -94, 62, 50, -16),
      chevron(-36, -118, 22, 14),
      chevron(-60, -96, 24, 15),
      chevron(-82, -72, 20, 13),
      sub(el('base', -108, -64, 14, 11, -30), 0.5),
    ),
    px('head', 'head', 4, fur, ...front(28, -76, 1)),
    pc(
      'legs',
      'legBN',
      5,
      ...legs(
        'base',
        [
          [
            [46, -70],
            [88, -124],
            [112, -8],
          ],
          [
            [34, -66],
            [60, -140],
            [80, -8],
          ],
          [
            [18, -64],
            [-6, -146],
            [-36, -8],
          ],
          [
            [8, -62],
            [-46, -128],
            [-92, -8],
          ],
        ],
        7,
        true,
      ),
      ...hairs([
        [70, -98],
        [100, -70],
        [48, -104],
        [70, -70],
        [8, -112],
        [-20, -84],
        [-24, -100],
        [-66, -78],
      ]),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [30, -86],
      [52, -84],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [32, -78],
  mouth: [62, -44],
  center: [-20, -84],
  k: 1,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a sooty plume rising from a velvety plum abdomen marked with magenta chevrons',
});

export default {
  provenance: provenance('content/families/tenebrit/brief.ts', batch, 1),
  arts: [tenebrit],
} satisfies FormArtModule;
