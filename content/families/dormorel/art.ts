import type { FormArtModule } from '../../../src/contracts/art';
import {
  claws,
  el,
  form,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rr,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'dormorel';
/** Honeycomb-tan cap, pale stem flesh, soil-brown pits and rootlets, a green sprout. */
const palette = { base: '#C9A46A', second: '#F1E4CB', accent: '#8A6440', extra: '#86B84E' };
type XY = [number, number];
type T = [number, number, number];

/** Rotates every point of a path string by `deg` about (px, py) (positive leans the top forward). */
function rot(d: string, deg: number, px: number, py: number): string {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (_, xs: string, ys: string) => {
    const [x, y] = rotPt([Number(xs), Number(ys)], c, s, px, py);
    return `${x} ${y}`;
  });
}
const rotPt = ([x, y]: XY, c: number, s: number, px: number, py: number): XY => [
  Math.round(px + (x - px) * c - (y - py) * s),
  Math.round(py + (x - px) * s + (y - py) * c),
];

/**
 * A honeycombed morel hood (drawn upright, then leaned by `lean` degrees about its rim centre):
 * staggered rows of long brown pits (narrower towards the sides), the tan ridges between them, and a
 * rim seam.
 */
function cap(d: string, rows: [number, number[]][], cx: number, hw: number, lean = 0, pv: XY = [0, -100]) {
  const a = (lean * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const pits = rows.flatMap(([y, xs]) =>
    xs.map((x) => {
      const t = Math.min(1, Math.abs(x - cx) / hw);
      const [qx, qy] = rotPt([x, y], c, s, pv[0], pv[1]);
      // An irregular six-sided pit, taller than wide, narrower towards the sides of the hood.
      const w = 11.5 * (1 - 0.4 * t * t);
      const j = ((x * 7 + y * 3) % 5) - 2;
      const q: number[] = [];
      for (const [u, v] of [
        [0, -15 - j],
        [w, -7 + j],
        [w - 1, 8],
        [j * 0.6, 15],
        [-w, 7 - j],
        [-w + 1, -8],
      ] as XY[])
        q.push(...rotPt([qx + u, qy + v], c, s, qx, qy));
      return sub(po('accent', ...q), 0.4);
    }),
  );
  return px(
    'cap',
    'crest',
    4,
    { surface: 'matte', role: 'hook' },
    pa('base', rot(d, lean, pv[0], pv[1])),
    ...pits,
  );
}

/** A root arm: a knobbly tube with root-node seams, ending in pale mycelium fingers. */
const rootArm = (pts: T[], fingerTip: XY, nodes: number[]) => {
  const end = pts[pts.length - 1] as T;
  const out = [
    pa('second', tube(pts)),
    sub(tuft('second', [end[0], end[1]], fingerTip, 4, end[2] * 2.4), 0.45),
  ];
  for (const i of nodes) {
    const a = pts[i] as T;
    const b = pts[i + 1] as T;
    const x = (a[0] + b[0]) / 2;
    const y = (a[1] + b[1]) / 2;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (-(b[1] - a[1]) / l) * a[2];
    const ny = ((b[0] - a[0]) / l) * a[2];
    out.push(
      lw(
        `M${Math.round(x + nx * 0.8)} ${Math.round(y + ny * 0.8)}L${Math.round(x - nx * 0.8)} ${Math.round(y - ny * 0.8)}`,
        0.6,
      ),
    );
  }
  return out;
};

/** A stubby rooty foot: a pale sole with two brown rootlets clawing into the soil. */
const foot = (x: number, w: number, dir: 1 | -1) => [
  sub(el('second', x, -11, w, 11), 0.5),
  ...claws(
    'accent',
    [
      [x + dir * w * 0.7, -11],
      [x + dir * w * 0.25, -8],
    ],
    13,
    dir === 1 ? 20 : 160,
    dir === 1 ? 0.25 : -0.25,
  ),
];

/** A two-leaf sprout at the cap tip. */
const sprout = (x: number, y: number, s: number) =>
  pc(
    'sprout',
    'crest',
    5,
    lf('extra', x, y + 4, x - s, y - s * 0.9, s * 0.6, -3),
    lf('extra', x, y + 4, x + s * 1.05, y - s * 0.75, s * 0.6, 3),
    lw(`M${x} ${y + 2}L${x + s * 0.65} ${y - s * 0.5}`, 0.6),
  );

const dormorel = form({
  id: 'dormorel',
  family,
  plan: 'fungus',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...rootArm(
        [
          [-30, -76, 11],
          [-58, -62, 10],
          [-70, -40, 9],
        ],
        [-80, -14],
        [0],
      ),
    ),
    pc('feet', 'legFN', 2, ...foot(-26, 25, -1), ...foot(32, 27, 1)),
    px(
      'stem',
      'body',
      3,
      { surface: 'matte' },
      rr('second', 2, -64, 92, 110, 38),
      lw('M-30 -40Q-34 -26 -28 -16', 0.6),
      lw('M40 -44Q44 -30 38 -18', 0.6),
      ln('M6 -52Q16 -46 26 -52'),
    ),
    cap(
      'M-66 -108Q-74 -172 -36 -212Q-10 -242 6 -242Q24 -240 46 -210Q78 -170 70 -108Q36 -94 2 -100Q-32 -94 -66 -108Z',
      [
        [-214, [-8, 20]],
        [-186, [-26, 4, 34]],
        [-156, [-46, -16, 14, 44]],
        [-126, [-36, -6, 24, 52]],
      ],
      2,
      64,
    ),
    sprout(6, -242, 22),
    pc(
      'arm',
      'armN',
      6,
      ...rootArm(
        [
          [36, -74, 11],
          [64, -84, 10],
          [80, -104, 9],
        ],
        [92, -132],
        [0],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [-6, -76],
      [28, -76],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [10, -76],
  mouth: [16, -52],
  center: [2, -100],
  k: 0.86,
  motion: motion('sway', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'hands', 'roots'],
  hook: 'a tall honeycombed morel hood over a pale stem body, one root arm waving',
  batch: 'p03',
});

const dorburrow = form({
  id: 'dorburrow',
  family,
  plan: 'fungus',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...rootArm(
        [
          [-48, -62, 12],
          [-84, -50, 11],
          [-100, -26, 10],
        ],
        [-110, -2],
        [0, 1],
      ),
    ),
    pc('feet', 'legFN', 2, ...foot(-62, 28, -1), ...foot(10, 30, 1)),
    px(
      'stem',
      'body',
      3,
      { surface: 'matte' },
      rr('second', -14, -62, 104, 120, 44, 14),
      lw('M-62 -46Q-66 -30 -60 -18', 0.6),
      lw('M-36 -30Q-38 -20 -34 -12', 0.6),
      ln('M16 -38Q28 -30 40 -34'),
    ),
    cap(
      'M-74 -112Q-84 -196 -40 -248Q-14 -284 6 -286Q28 -284 50 -248Q92 -196 82 -112Q42 -96 4 -102Q-36 -96 -74 -112Z',
      [
        [-262, [-4, 20]],
        [-234, [-24, 6, 34]],
        [-204, [-42, -12, 18, 48]],
        [-172, [-56, -26, 4, 34, 62]],
        [-140, [-48, -18, 12, 42, 68]],
      ],
      4,
      72,
      14,
      [4, -104],
    ),
    sprout(...rotPt([6, -286], Math.cos(0.244), Math.sin(0.244), 4, -104), 24),
    pc(
      'arm',
      'armN',
      6,
      ...rootArm(
        [
          [32, -38, 13],
          [68, -40, 12],
          [90, -20, 11],
        ],
        [100, -2],
        [0, 1],
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [2, -66],
      [34, -60],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [18, -62],
  mouth: [28, -34],
  center: [0, -110],
  k: 0.79,
  dx: -8,
  motion: motion('sway', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'hands', 'roots'],
  hook: 'a taller, deeply pitted morel hood leaning forward over a stem body crouched to dig',
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dormorel/brief.ts', 'p03', 1),
  arts: [dormorel, dorburrow],
} satisfies FormArtModule;
