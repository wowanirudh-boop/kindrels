import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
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
const r = Math.round;

/**
 * An arching spider leg through hip, knee, ankle(s) and tip: tapering capsules, each later segment
 * a sub-part so the joints show seams; near legs get a short hair off each of the first two
 * segments.
 */
function leg(fill: 'base' | 'extra', pts: XY[], r0: number, hair: boolean) {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i] as XY;
    const [bx, by] = pts[i + 1] as XY;
    const ra = Math.max(5.8, r0 - i * 0.6);
    const seg = ca(fill, ax, ay, bx, by, ra, Math.max(5.8, ra - 0.6));
    out.push(i === 0 ? seg : sub(seg, 0.45));
    if (hair && i < 2) {
      const mx = (ax + bx) / 2;
      const my = (ay + by) / 2;
      const l = Math.hypot(bx - ax, by - ay) || 1;
      const nx = (by - ay) / l;
      const ny = -(bx - ax) / l;
      const s = ny < 0 ? 1 : -1;
      out.push(
        lw(
          `M${r(mx + s * nx * ra)} ${r(my + s * ny * ra)}L${r(mx + s * nx * (ra + 9) - 3)} ${r(my + s * ny * (ra + 9))}`,
          0.6,
        ),
      );
    }
  }
  return out;
}
const legs = (fill: 'base' | 'extra', list: XY[][], r0: number, hair: boolean) =>
  list.flatMap((p) => leg(fill, p, r0, hair));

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

/** Fuzz on the abdomen: two soft hair tufts as sub-parts. */
const fuzz = (x: number, y: number, s: number) => [
  sub(tuft('base', [x, y], [x - 10 * s, y - 20 * s], 3, 30 * s), 0.45),
  sub(tuft('base', [x - 34 * s, y + 24 * s], [x - 54 * s, y + 16 * s], 3, 24 * s), 0.45),
];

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
            [30, -74],
            [26, -150],
            [60, -6],
          ],
          [
            [18, -72],
            [-26, -150],
            [-70, -6],
          ],
        ],
        6,
        false,
      ),
    ),
    px(
      'body',
      'body',
      2,
      { ...fur, role: 'hook', belly: { fill: 'second', depth: 0.22 } },
      el('base', -46, -88, 54, 44, -20),
      chevron(-26, -110, 28, 18),
      chevron(-54, -88, 30, 19),
      chevron(-80, -66, 22, 15),
      sub(el('base', -96, -60, 13, 10, -30), 0.5),
      ...fuzz(-58, -126, 1),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...legs(
        'base',
        [
          [
            [46, -64],
            [80, -134],
            [110, -50],
            [118, -6],
          ],
          [
            [38, -66],
            [52, -148],
            [80, -50],
            [88, -6],
          ],
          [
            [16, -64],
            [-8, -148],
            [-40, -50],
            [-50, -6],
          ],
          [
            [8, -60],
            [-46, -132],
            [-90, -46],
            [-104, -6],
          ],
        ],
        6.4,
        true,
      ),
    ),
    px('head', 'head', 4, fur, ...front(28, -60, 1.05)),
  ],
  eyes: {
    style: 'round',
    at: [
      [30, -70],
      [52, -68],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [32, -62],
  mouth: [60, -26],
  center: [-20, -78],
  k: 0.98,
  dy: 1,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a raised, fuzzy velvet abdomen with three magenta warning chevrons',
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
        'extra',
        [
          [
            [52, -104],
            [86, -170],
            [112, -60],
            [116, -6],
          ],
          [
            [42, -104],
            [52, -182],
            [84, -60],
            [90, -6],
          ],
          [
            [28, -102],
            [-28, -178],
            [-76, -6],
          ],
        ],
        6.4,
        false,
      ),
    ),
    pc(
      'legsR',
      'legBN',
      2,
      ...legs(
        'base',
        [
          [
            [30, -96],
            [-6, -190],
            [-44, -70],
            [-56, -6],
          ],
          [
            [20, -94],
            [-60, -176],
            [-98, -62],
            [-110, -6],
          ],
        ],
        7,
        true,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, role: 'hook', belly: { fill: 'second', depth: 0.22 } },
      el('base', -50, -132, 64, 52, -26),
      chevron(-22, -162, 32, 20),
      chevron(-56, -134, 36, 22),
      chevron(-88, -104, 26, 17),
      sub(el('base', -108, -92, 15, 12, -34), 0.5),
      ...fuzz(-62, -176, 1.2),
    ),
    px(
      'legs',
      'legFN',
      4,
      { role: 'feature' },
      ...legs(
        'base',
        [
          [
            [66, -104],
            [104, -168],
            [124, -214],
          ],
          [
            [56, -110],
            [70, -198],
            [100, -236],
          ],
        ],
        7.4,
        true,
      ),
      ...claws(
        'extra',
        [
          [124, -216],
          [100, -238],
        ],
        12,
        -60,
        0.3,
      ),
    ),
    px('head', 'head', 5, fur, ...front(40, -90, 1.3)),
  ],
  eyes: {
    style: 'round',
    at: [
      [42, -102],
      [72, -100],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [44, -92],
  mouth: [86, -40],
  center: [-20, -112],
  k: 0.88,
  motion: motion('breathe', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a big raised fuzzy abdomen with magenta chevrons, behind forelegs reared up in a threat pose',
});

export default {
  provenance: provenance('content/families/tenebrit/brief.ts', batch, 1),
  arts: [tenebrit, tenebrach],
} satisfies FormArtModule;
