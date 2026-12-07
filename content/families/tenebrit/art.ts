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
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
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

/** A soft rising wisp of soot smoke: S-curled tongues from (x, y), scaled by s. */
const smoke = (x: number, y: number, s: number) => {
  const Q = (u: number, v: number) => `${r(x + u * s)} ${r(y + v * s)}`;
  return [
    pa(
      'second',
      `M${Q(14, 6)}C${Q(-14, -10)} ${Q(-4, -40)} ${Q(-26, -58)}C${Q(-36, -68)} ${Q(-24, -90)} ${Q(-38, -104)}C${Q(-6, -92)} ${Q(-12, -70)} ${Q(2, -60)}C${Q(6, -76)} ${Q(22, -84)} ${Q(18, -108)}C${Q(40, -84)} ${Q(34, -56)} ${Q(22, -40)}C${Q(30, -26)} ${Q(36, -10)} ${Q(30, 8)}Z`,
    ),
    sub(
      pa(
        'base',
        `M${Q(10, -6)}C${Q(-4, -18)} ${Q(2, -34)} ${Q(-8, -48)}C${Q(8, -42)} ${Q(16, -28)} ${Q(20, -8)}Z`,
      ),
      0.4,
    ),
  ];
};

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
            [46, -80],
            [72, -146],
            [102, -6],
          ],
          [
            [34, -80],
            [30, -158],
            [62, -6],
          ],
          [
            [22, -80],
            [-28, -156],
            [-70, -6],
          ],
          [
            [14, -78],
            [-74, -136],
            [-116, -6],
          ],
        ],
        5,
        false,
      ),
    ),
    px('smoke', 'tail1', 2, { role: 'hook' }, ...smoke(-84, -108, 0.95)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      el('base', -46, -84, 54, 44, -20),
      chevron(-26, -106, 28, 18),
      chevron(-54, -84, 30, 19),
      chevron(-80, -62, 22, 15),
      sub(el('base', -96, -56, 13, 10, -30), 0.5),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...legs(
        'base',
        [
          [
            [50, -70],
            [86, -148],
            [112, -64],
            [118, -6],
          ],
          [
            [40, -74],
            [56, -162],
            [80, -70],
            [86, -6],
          ],
          [
            [22, -74],
            [-6, -164],
            [-36, -72],
            [-44, -6],
          ],
          [
            [14, -70],
            [-50, -152],
            [-88, -64],
            [-100, -6],
          ],
        ],
        6.2,
        true,
      ),
    ),
    px('head', 'head', 5, fur, ...front(30, -62, 1.12)),
  ],
  eyes: {
    style: 'round',
    at: [
      [32, -72],
      [56, -70],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [34, -64],
  mouth: [64, -26],
  center: [-20, -76],
  k: 0.96,
  dy: -3,
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'jaws', 'stinger'],
  hook: 'a soft wisp of soot smoke curling up from a velvety abdomen marked with magenta chevrons',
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
            [52, -106],
            [84, -176],
            [102, -6],
          ],
          [
            [40, -106],
            [40, -186],
            [64, -6],
          ],
          [
            [28, -104],
            [-30, -184],
            [-74, -6],
          ],
          [
            [20, -100],
            [-78, -160],
            [-110, -6],
          ],
        ],
        5.6,
        false,
      ),
    ),
    px('smoke', 'tail1', 2, { role: 'hook' }, ...smoke(-92, -150, 0.85), ...smoke(-58, -170, 0.6)),
    pc(
      'legsR',
      'legBN',
      3,
      ...legs(
        'base',
        [
          [
            [30, -96],
            [-4, -196],
            [-40, -90],
            [-50, -6],
          ],
          [
            [20, -92],
            [-60, -186],
            [-96, -80],
            [-104, -6],
          ],
        ],
        6.2,
        true,
      ),
    ),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      el('base', -50, -122, 64, 52, -24),
      chevron(-24, -150, 32, 20),
      chevron(-56, -124, 36, 22),
      chevron(-88, -96, 26, 17),
      sub(el('base', -106, -86, 15, 12, -30), 0.5),
    ),
    px(
      'legs',
      'legFN',
      5,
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
        6.6,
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
    px('head', 'head', 6, fur, ...front(40, -90, 1.3)),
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
  hook: 'a raised velvety abdomen with magenta chevrons trailing two curling wisps of soot smoke',
});

export default {
  provenance: provenance('content/families/tenebrit/brief.ts', batch, 1),
  arts: [tenebrit, tenebrach],
} satisfies FormArtModule;
