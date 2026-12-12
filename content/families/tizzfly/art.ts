import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'tizzfly';
const palette = { base: '#3DB4A6', second: '#CDEFE4', accent: '#F0C83A', extra: '#2A3E4A' };
type P = [number, number, number][];
const r = Math.round;

/** A long glassy wing from root to tip: membrane, a leading vein and a gold wing-spot near the tip. */
const wing = (x0: number, y0: number, x1: number, y1: number, w: number, bend = 0, spot = true) => {
  const at = (t: number) => [r(x0 + (x1 - x0) * t), r(y0 + (y1 - y0) * t)] as const;
  const [ax, ay] = at(0.72);
  const [bx, by] = at(0.93);
  const [vx, vy] = at(0.88);
  const out = [
    lf('second', x0, y0, x1, y1, w, bend),
    lw(`M${x0} ${y0}Q${r((x0 + x1) / 2 + bend * 0.6)} ${r((y0 + y1) / 2)} ${vx} ${vy}`, 0.6),
  ];
  if (spot) out.push(mk(lf('accent', ax, ay, bx, by, 12, bend * 0.2)));
  return out;
};

/** A ringed abdomen along a tube: the tube, a seam across it at each inner point and two tail claspers. */
const abdomen = (pts: P, fill: 'base' | 'accent' = 'base') => {
  const out = [pa('base', tube(pts))];
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y, rr] = pts[i] as [number, number, number];
    const [ax, ay] = pts[i - 1] as [number, number, number];
    const [bx, by] = pts[i + 1] as [number, number, number];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / l;
    const ny = (bx - ax) / l;
    if (fill === 'accent')
      out.push(sub(ca('accent', r(x + nx * rr), r(y + ny * rr), r(x - nx * rr), r(y - ny * rr), 6), 0.45));
    else out.push(lw(`M${r(x + nx * rr)} ${r(y + ny * rr)}L${r(x - nx * rr)} ${r(y - ny * rr)}`, 0.7));
  }
  const [ex, ey] = pts[pts.length - 1] as [number, number, number];
  const [px0, py0] = pts[pts.length - 2] as [number, number, number];
  const dx = ex - px0;
  const dy = ey - py0;
  const l = Math.hypot(dx, dy) || 1;
  const ux = dx / l;
  const uy = dy / l;
  out.push(
    sub(lf('extra', ex, ey, r(ex + ux * 18 - uy * 7), r(ey + uy * 18 + ux * 7), 10), 0.45),
    sub(lf('extra', ex, ey, r(ex + ux * 18 + uy * 7), r(ey + uy * 18 - ux * 7), 10), 0.45),
  );
  return out;
};

/** Thorax with a pale shoulder stripe, and the head: a small skull with a pale face and mandibles. */
const thorax = (x: number, y: number, rx: number, ry: number, rot: number) => [
  el('base', x, y, rx, ry, rot),
  sub(lf('second', x - rx * 0.5, y + ry * 0.5, x + rx * 0.3, y - ry * 0.7, 12, 2), 0.45),
];
const head = (x: number, y: number, s: number) => [
  ci('base', x, y, s),
  sub(el('second', x + s * 0.55, y + s * 0.45, s * 0.5, s * 0.42), 0.45),
  ...claws(
    'extra',
    [
      [x + s * 0.8, y + s * 0.7],
      [x + s * 0.55, y + s * 0.9],
    ],
    12,
    70,
    0.4,
  ),
];

/**
 * Thin legs tucked under the thorax, each [hip x, y, knee x, y, foot x, y]: a femur and a tibia
 * meeting at a sharp knee, and a short tarsus line; `spines` adds a gold spine on each tibia.
 */
const legs = (specs: number[][], spines = false) =>
  specs.flatMap(([hx = 0, hy = 0, kx = 0, ky = 0, fx = 0, fy = 0]) => [
    ...jointLeg(
      'extra',
      [
        [hx, hy],
        [kx, ky],
        [fx, fy],
      ],
      5,
    ),
    lw(`M${fx} ${fy}L${r(fx + (fx >= kx ? 7 : -7))} ${fy}`, 0.8),
    ...(spines ? claws('accent', [[r((kx + fx) / 2), r((ky + fy) / 2)]], 11, fx > kx ? -150 : -30, 0.3) : []),
  ]);

/** A zigzag spark on a wing tip, pointing along (ux, uy). */
const spark = (x: number, y: number, ux: number, uy: number, s = 1.3) => {
  const L: [number, number][] = [
    [-4, -7],
    [12, -11],
    [9, -2],
    [26, -6],
    [10, 9],
    [13, 1],
    [-4, 6],
  ];
  return sub(
    po('accent', ...L.flatMap(([u, v]) => [r(x + (ux * u - uy * v) * s), r(y + (uy * u + ux * v) * s)])),
    0.45,
  );
};

const common = { family, batch: 'P14', plan: 'insect', palette, surface: 'chitin' } as const;
const glass = { surface: 'glossy' } as const;

const tizzfly = form({
  ...common,
  id: 'tizzfly',
  cls: 's',
  pieces: [
    px('wingsF', 'wingF', 1, glass, ...wing(30, -84, 86, -202, 30, -6), ...wing(18, -84, -30, -206, 32, 6)),
    px(
      'abdomen',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.25 } },
      ...abdomen([
        [6, -64, 13],
        [-30, -60, 11],
        [-62, -55, 9],
        [-88, -50, 7.5],
        [-106, -46, 6],
      ]),
    ),
    px('thorax', 'body', 4, { belly: { fill: 'second', depth: 0.3 } }, ...thorax(24, -64, 28, 24, -10)),
    pc(
      'legs',
      'legFN',
      5,
      ...legs([
        [42, -46, 66, -40, 74, -5],
        [28, -42, 40, -26, 32, -5],
        [12, -44, 2, -30, -14, -5],
      ]),
    ),
    px('head', 'head', 6, glass, ...head(66, -76, 28)),
    px(
      'wings',
      'wingN',
      7,
      { ...glass, role: 'hook' },
      ...wing(30, -80, 114, -140, 34, -8),
      ...wing(16, -80, -84, -156, 36, 8),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [60, -92],
      [80, -88],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [66, -76],
  mouth: [88, -56],
  center: [0, -64],
  motion: motion('bob', 'pounce', 0.7, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'four long veined glass wings with gold wing-spots raised in an X over a long ringed teal abdomen',
});

const tizzhawk = form({
  ...common,
  id: 'tizzhawk',
  cls: 'm',
  pieces: [
    px(
      'wingsF',
      'wingF',
      1,
      glass,
      ...wing(34, -128, 104, -184, 30, -6),
      ...wing(20, -128, -90, -186, 32, 6),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { belly: { fill: 'second', depth: 0.25 } },
      ...abdomen([
        [8, -110, 15],
        [-30, -108, 12],
        [-66, -104, 10],
        [-92, -94, 8],
        [-106, -76, 6.5],
      ]),
    ),
    px(
      'wings',
      'wingN',
      3,
      { ...glass, role: 'hook' },
      ...wing(34, -122, 114, -140, 36, -6),
      ...wing(20, -122, -104, -142, 38, 6),
    ),
    px('thorax', 'body', 4, { belly: { fill: 'second', depth: 0.3 } }, ...thorax(30, -108, 30, 25, -6)),
    pc(
      'legs',
      'legFN',
      5,
      ...legs(
        [
          [44, -92, 70, -80, 96, -88],
          [32, -88, 50, -64, 78, -60],
          [18, -90, 22, -56, 50, -26],
        ],
        true,
      ),
    ),
    px('head', 'head', 6, glass, ...head(76, -118, 28)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [70, -134],
      [92, -130],
    ],
    size: 36,
    iris: 'accent',
  },
  head: [76, -118],
  mouth: [100, -96],
  center: [0, -110],
  motion: motion('hover', 'pounce', 0.8, 0.03),
  anatomy: ['legs', 'jaws', 'wings', 'claws'],
  hook: 'long glass wings spread flat and wide in flight, a long curved abdomen and spined legs held forward as a basket',
});

const tizzwire = form({
  ...common,
  id: 'tizzwire',
  cls: 'm',
  pieces: [
    px('wingsF', 'wingF', 1, glass, ...wing(24, -74, 92, -122, 38, -6), ...wing(8, -74, -82, -126, 40, 6)),
    px(
      'abdomen',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.25 } },
      ...abdomen(
        [
          [-2, -66, 15],
          [-16, -96, 13],
          [-26, -126, 11],
          [-32, -154, 9],
          [-34, -174, 7],
        ],
        'accent',
      ),
    ),
    px('thorax', 'body', 4, { belly: { fill: 'second', depth: 0.3 } }, ...thorax(18, -60, 28, 24, -20)),
    pc(
      'legs',
      'legFN',
      5,
      ...legs([
        [38, -42, 62, -36, 68, -5],
        [24, -38, 36, -24, 28, -5],
        [8, -40, -4, -26, -20, -5],
      ]),
    ),
    px('head', 'head', 6, glass, ...head(60, -70, 26)),
    px(
      'wings',
      'wingN',
      7,
      { ...glass, role: 'hook' },
      ...wing(24, -70, 90, -30, 40, 8, false),
      spark(88, -32, 0.86, 0.5),
      ...wing(8, -70, -78, -38, 42, -8, false),
      spark(-76, -40, -0.86, 0.5),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [54, -86],
      [74, -82],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [60, -70],
  mouth: [82, -50],
  center: [0, -80],
  motion: motion('pulse', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a copper-ringed abdomen raised straight up like a lightning rod, over flat wings tipped with sparks',
});

export default {
  provenance: provenance('content/families/tizzfly/brief.ts', 'P14', 1),
  arts: growingStages([tizzfly, tizzhawk, tizzwire], ['tizzwing', 9, 0.9958, 5, 0, 'm']),
} satisfies FormArtModule;
