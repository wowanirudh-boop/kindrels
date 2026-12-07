import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'pugrill';
/** Brick-red shell, sand-tan legs and belly, sea-teal clubs and eyes, deep maroon bands. */
const palette = { base: '#C8453A', second: '#F2D0A4', accent: '#2FA39B', extra: '#6E2236' };
const shell = { surface: 'chitin' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;
type P3 = [number, number, number];

/** A segmented abdomen: a tapering tube with a seam across it at every inner point. */
function abdomen(pts: P3[]) {
  const out = [pa('base', tube(pts))];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1] as P3;
    const b = pts[i + 1] as P3;
    const [x, y, r] = pts[i] as P3;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    out.push(
      lw(
        `M${r1(x + nx * r * 0.92)} ${r1(y + ny * r * 0.92)}Q${r1(x + 5)} ${r1(y)} ${r1(x - nx * r * 0.92)} ${r1(y - ny * r * 0.92)}`,
        0.7,
      ),
    );
  }
  return out;
}

/** Trapezoid armour plates along the upper edge of an abdomen tube, one per segment. */
function plates(pts: P3[], fill: 'extra' | 'base' = 'extra', out0 = 1.12, in0 = 0.42) {
  const nrm = (i: number): [number, number] => {
    const a = pts[Math.max(0, i - 1)] as P3;
    const b = pts[Math.min(pts.length - 1, i + 1)] as P3;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  };
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, y0, ra] = pts[i] as P3;
    const [x1, y1, rb] = pts[i + 1] as P3;
    const [ax, ay] = nrm(i);
    const [bx, by] = nrm(i + 1);
    const ix = (x1 - x0) * 0.12;
    const iy = (y1 - y0) * 0.12;
    out.push(
      sub(
        po(
          fill,
          r1(x0 + ax * ra * in0 + ix * 0.3),
          r1(y0 + ay * ra * in0 + iy * 0.3),
          r1(x0 + ax * ra * out0 + ix),
          r1(y0 + ay * ra * out0 + iy),
          r1(x1 + bx * rb * out0 - ix * 1.6),
          r1(y1 + by * rb * out0 - iy * 1.6),
          r1(x1 + bx * rb * in0 - ix * 0.6),
          r1(y1 + by * rb * in0 - iy * 0.6),
        ),
        0.45,
      ),
    );
  }
  return out;
}

/** The tail fan: a central telson with a ridge, and uropod blades fanning up behind it. */
function fan(x: number, y: number, len: number, w: number, n: number, a0: number, a1: number) {
  const mid = ((a0 + a1) / 2) * (Math.PI / 180);
  const tx = r1(x + Math.cos(mid) * len * 0.9);
  const ty = r1(y + Math.sin(mid) * len * 0.9);
  return [
    ...feathers('base', [x, y], a0, a1, n, len, w, { line: 0.45 }),
    sub(lf('second', x, y, tx, ty, w * 0.75, 0), 0.45),
    lw(`M${x} ${y}L${r1(x + (tx - x) * 0.8)} ${r1(y + (ty - y) * 0.8)}`, 0.6),
  ];
}

/**
 * A smashing club folded under the head: the upper arm from the shoulder to the elbow, the fist
 * (the club heel) at the elbow facing forward in teal, and the folded dactyl as a tan hook.
 */
function club(sx: number, sy: number, ex: number, ey: number, s: number, near = true) {
  const out = [
    ca('base', sx, sy, ex, ey, s * 0.8, s * 0.72),
    sub(el('base', ex + s * 0.45, ey + s * 0.15, s * 1.35, s * 1.2, -10), 0.5),
    sub(el('accent', ex + s * 1.1, ey + s * 0.25, s * 0.78, s * 1.0, -10), 0.45),
  ];
  if (near) {
    out.push(
      lw(
        `M${r1(ex + s * 0.1)} ${r1(ey - s * 0.9)}Q${r1(ex - s * 0.2)} ${r1(ey)} ${r1(ex + s * 0.3)} ${r1(ey + s)}`,
        0.7,
      ),
    );
  }
  return out;
}

/** Two stalked eyes over the head and a pair of antennae with paddle scales. */
function stalks(hx: number, hy: number, h: number, br: number, t = 6.5) {
  return [
    ca('second', hx - 4, hy, hx - 10, hy - h, t, t * 0.92),
    ca('second', hx + 12, hy + 2, hx + 20, hy - h + 4, t, t * 0.92),
    sub(el('accent', hx - 12, hy - h - br * 0.55, br * 0.95, br * 1.08), 0.5),
    sub(el('accent', hx + 22, hy - h + 4 - br * 0.55, br * 0.95, br * 1.08), 0.5),
  ];
}

/** Walking legs: jointed tan legs splayed from under the body to the ground ([hip, knee, foot]). */
const legs = (ls: [number, number][][], r: number) => ls.flatMap((pts) => jointLeg('second', pts, r));

const pugrill = form({
  id: 'pugrill',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [10, -52],
            [16, -28],
            [8, -5],
          ],
        ],
        7,
      ),
    ),
    pc('clubF', 'armF', 2, ...club(58, -80, 76, -46, 14, false)),
    pc('fan', 'tail2', 3, ...fan(-96, -62, 46, 26, 3, 196, 258)),
    px(
      'tail',
      'tail1',
      4,
      { ...shell, belly: { fill: 'second', depth: 0.32 } },
      ...abdomen([
        [6, -70, 32],
        [-26, -54, 27],
        [-54, -46, 23],
        [-78, -48, 19],
        [-96, -62, 15],
      ]),
      sub(lf('second', -30, -30, -40, -12, 13, 0), 0.45),
      sub(lf('second', -56, -26, -66, -10, 12, 0), 0.45),
    ),
    px(
      'body',
      'body',
      5,
      {
        ...shell,
        belly: { fill: 'second', depth: 0.28 },
        marking: { kind: 'bands', fill: 'extra', n: 2, size: 0.13 },
      },
      el('base', 30, -86, 48, 42, -12),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        [
          [
            [44, -54],
            [62, -32],
            [70, -5],
          ],
          [
            [-2, -50],
            [-16, -30],
            [-26, -5],
          ],
        ],
        7,
      ),
    ),
    px(
      'head',
      'head',
      7,
      shell,
      ci('base', 78, -108, 30),
      sub(lf('base', 70, -134, 104, -130, 16, 3), 0.5),
      ca('second', 100, -116, 124, -136, 6, 5.8),
      sub(lf('accent', 100, -108, 126, -104, 17, 3), 0.45),
      ...stalks(76, -130, 18, 17),
    ),
    px('club', 'armN', 8, { ...shell, role: 'hook' }, ...club(74, -92, 90, -70, 16)),
  ],
  eyes: {
    style: 'round',
    at: [
      [64, -158],
      [98, -154],
    ],
    size: 28,
    iris: 'extra',
  },
  head: [78, -110],
  mouth: [96, -96],
  center: [10, -78],
  k: 0.87,
  dx: 2,
  motion: motion('bob', 'strike', 0.55, 0.04),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'two teal club fists folded under a big-eyed head on stalks',
  batch: 'P11',
});

const strikeTail: P3[] = [
  [4, -84, 30],
  [-28, -58, 27],
  [-58, -44, 24],
  [-88, -40, 20],
  [-110, -52, 16],
];

const pugstrike = form({
  id: 'pugstrike',
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [16, -66],
            [26, -36],
            [22, -5],
          ],
        ],
        7.5,
      ),
    ),
    pc('clubF', 'armF', 2, ...club(48, -122, 74, -96, 17, false)),
    pc('fan', 'tail2', 3, ...fan(-110, -54, 54, 28, 3, 200, 262)),
    px(
      'tail',
      'tail1',
      4,
      { ...shell, belly: { fill: 'second', depth: 0.32 } },
      ...abdomen(strikeTail),
      ...plates(strikeTail),
      sub(lf('second', -30, -34, -40, -14, 14, 0), 0.45),
      sub(lf('second', -60, -22, -70, -6, 13, 0), 0.45),
    ),
    px(
      'body',
      'body',
      5,
      { ...shell, belly: { fill: 'second', depth: 0.3 } },
      el('base', 22, -112, 42, 52, -32),
      sub(po('extra', -8, -126, 4, -156, 26, -164, 20, -138), 0.45),
      sub(po('extra', -22, -100, -12, -128, 2, -132, -6, -106), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        [
          [
            [34, -72],
            [52, -40],
            [60, -5],
          ],
          [
            [0, -64],
            [-10, -34],
            [-20, -5],
          ],
        ],
        7.5,
      ),
    ),
    px(
      'head',
      'head',
      7,
      shell,
      ci('base', 54, -160, 30),
      sub(lf('base', 40, -186, 78, -188, 16, 3), 0.5),
      ca('second', 76, -170, 104, -198, 6.5, 6.2),
      sub(lf('accent', 78, -162, 110, -170, 18, 3), 0.45),
      ...stalks(52, -184, 20, 16),
    ),
    px('club', 'armN', 8, { ...shell, role: 'hook' }, ...club(62, -138, 84, -122, 20)),
  ],
  eyes: {
    style: 'round',
    at: [
      [40, -213],
      [74, -209],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [54, -162],
  mouth: [80, -146],
  center: [10, -100],
  k: 0.84,
  dx: 16,
  motion: motion('bob', 'strike', 0.5, 0.04),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'reared up in a boxing guard with two big teal club fists raised',
  batch: 'P11',
});

const maulTail: P3[] = [
  [0, -92, 40],
  [-34, -64, 35],
  [-66, -50, 30],
  [-94, -48, 25],
  [-114, -62, 20],
];
/** A centre line through the carapace, front to back: its plates make the shoulder ridge. */
const maulRidge: P3[] = [
  [60, -140, 40],
  [32, -130, 52],
  [2, -116, 50],
  [-22, -100, 38],
];

const pugmauler = form({
  id: 'pugmauler',
  family,
  plan: 'crustacean',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [14, -72],
            [28, -38],
            [24, -9],
          ],
        ],
        9,
      ),
    ),
    pc(
      'clubF',
      'armF',
      2,
      ...club(54, -118, 82, -84, 22, false),
      ...claws('second', [[116, -78]], 16, 10, 0.2),
    ),
    pc('fan', 'tail2', 3, ...fan(-114, -64, 58, 32, 3, 200, 262)),
    px(
      'tail',
      'tail1',
      4,
      { ...shell, belly: { fill: 'second', depth: 0.32 } },
      ...abdomen(maulTail),
      ...plates(maulTail),
      sub(lf('second', -36, -32, -46, -10, 16, 0), 0.45),
      sub(lf('second', -68, -22, -78, -4, 15, 0), 0.45),
    ),
    px(
      'body',
      'body',
      5,
      { ...shell, belly: { fill: 'second', depth: 0.3 } },
      el('base', 22, -120, 56, 58, -24),
      ...plates(maulRidge, 'extra', 1.14, 0.62),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...legs(
        [
          [
            [40, -78],
            [62, -42],
            [72, -9],
          ],
          [
            [-4, -70],
            [-18, -38],
            [-30, -9],
          ],
        ],
        9,
      ),
    ),
    px(
      'head',
      'head',
      7,
      shell,
      ci('base', 70, -168, 30),
      sub(lf('base', 52, -192, 92, -194, 18, 3), 0.5),
      ca('second', 92, -174, 118, -202, 7.2, 7),
      sub(lf('accent', 94, -168, 124, -176, 18, 3), 0.45),
      ...stalks(68, -190, 16, 15, 8),
    ),
    px(
      'club',
      'armN',
      8,
      { ...shell, role: 'hook' },
      ...club(70, -142, 92, -124, 27),
      ...claws(
        'second',
        [
          [132, -136],
          [136, -112],
        ],
        18,
        0,
        0.2,
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [56, -214],
      [90, -210],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [70, -170],
  mouth: [96, -152],
  center: [6, -104],
  k: 0.74,
  dx: 6,
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'huge teal club fists with spiked heels raised in a brawler’s guard',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/pugrill/brief.ts', 'P11', 1),
  arts: [pugrill, pugstrike, pugmauler],
} satisfies FormArtModule;
