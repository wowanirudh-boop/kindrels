import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  ln,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'hoopcoil';
type XY = [number, number];
type T = [number, number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
/** Glossy plum, amber bands and legs, pale gold antenna clubs, deep plum. */
const palette = { base: '#6B3A5A', second: '#E39A3B', accent: '#F5D77E', extra: '#3A1F33' };
const r1 = (v: number) => Math.round(v * 10) / 10;
const rad = (d: number) => (d * Math.PI) / 180;

/** Points along a spiral round centre c from angle a0 to a1 (degrees), radius R0 to R1, body radius w0 to w1. */
function spiral(
  c: XY,
  a0: number,
  a1: number,
  R0: number,
  R1: number,
  w0: number,
  w1: number,
  n: number,
): T[] {
  const out: T[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = rad(a0 + (a1 - a0) * t);
    const R = R0 + (R1 - R0) * t;
    out.push([r1(c[0] + Math.cos(a) * R), r1(c[1] + Math.sin(a) * R), r1(w0 + (w1 - w0) * t)]);
  }
  return out;
}

/**
 * A segmented body: a tube through `pts` (tail first) and, at each point from `from`, a glossy
 * segment (a sub-part ring tilted across the body) with an amber rear band, front overlapping back.
 */
function segments(pts: T[], from: number, fill: S = 'base', band: S = 'second') {
  const [tx, ty, tw] = pts[0] as T;
  const [nx, ny] = pts[1] as T;
  const out = [
    pa(fill, tube(pts)),
    sub(
      lf(
        fill,
        tx + (nx - tx) * 0.4,
        ty + (ny - ty) * 0.4,
        r1(tx - (nx - tx) * 0.8),
        r1(ty - (ny - ty) * 0.8),
        Math.max(10, tw * 2),
        0,
      ),
      0.45,
    ),
  ];
  for (let i = from; i < pts.length; i++) {
    const [x, y, w] = pts[i] as T;
    const a = pts[Math.max(0, i - 1)] as T;
    const b = pts[Math.min(pts.length - 1, i + 1)] as T;
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    const ux = Math.cos(rad(ang));
    const uy = Math.sin(rad(ang));
    out.push(
      sub(el(band, r1(x - ux * w * 0.35), r1(y - uy * w * 0.35), r1(w * 0.55), r1(w * 1.08), r1(ang)), 0.45),
    );
    out.push(
      sub(el(fill, r1(x + ux * w * 0.1), r1(y + uy * w * 0.1), r1(w * 0.62), r1(w * 1.04), r1(ang)), 0.45),
    );
  }
  return out;
}

/** Little jointed legs hanging from body points to the ground (or out from the ring), in pairs. */
const legs = (feet: [XY, XY][], r = 5.5, fill: S = 'second') =>
  feet.flatMap(([a, b]) =>
    jointLeg(fill, [a, [r1(a[0] * 0.3 + b[0] * 0.7), r1(a[1] * 0.2 + b[1] * 0.8 - 8)], b], r),
  );

/** A round millipede head with mandibles, a pale lip and two clubbed antennae. */
function head(x: number, y: number, s: number, club: S = 'accent', ant: S = 'second') {
  return [
    lf(ant, x - 2 * s, y - 14 * s, x + 26 * s, y - 50 * s, 12.5, -4),
    sub(ci(club, x + 27 * s, y - 51 * s, 8), 0.45),
    lf(ant, x + 8 * s, y - 10 * s, x + 40 * s, y - 38 * s, 12.5, -3),
    sub(ci(club, x + 41 * s, y - 39 * s, 7.5), 0.45),
    el('base', x, y, 24 * s, 21 * s, -20),
    ...claws(
      'second',
      [
        [x + 10 * s, y + 18 * s],
        [x + 19 * s, y + 13 * s],
      ],
      10,
      60,
      0.6,
    ),
    ln(
      `M${r1(x + 8 * s)} ${r1(y + 10 * s)}Q${r1(x + 16 * s)} ${r1(y + 14 * s)} ${r1(x + 22 * s)} ${r1(y + 8 * s)}`,
    ),
  ];
}

const coilPts: T[] = [
  ...spiral([-62, -80], 470, 90, 8, 54, 8, 17, 11),
  [-28, -22, 18],
  [4, -24, 18],
  [32, -34, 18],
  [54, -56, 17],
];

const hoopcoil = form({
  id: 'hoopcoil',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [-32, -16],
            [-22, -5],
          ],
          [
            [-4, -18],
            [8, -5],
          ],
          [
            [24, -24],
            [38, -5],
          ],
          [
            [44, -40],
            [60, -5],
          ],
        ],
        6.4,
      ),
    ),
    px('body', 'body', 3, { role: 'hook' }, ...segments(coilPts, 2)),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(
        [
          [
            [-46, -12],
            [-40, -5],
          ],
          [
            [-18, -12],
            [-8, -5],
          ],
          [
            [10, -14],
            [22, -5],
          ],
          [
            [36, -26],
            [48, -5],
          ],
        ],
        6.4,
      ),
    ),
    px('head', 'head', 5, { surface: 'glossy' }, ...head(70, -76, 1)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [70, -84],
      [84, -82],
    ],
    size: 19,
  },
  head: [70, -76],
  mouth: [86, -62],
  center: [-30, -60],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'the rear half of the segmented body curled into a tight hoop',
  k: 0.97,
  dx: 6,
  dy: -1,
});

/** A keel: a side plate standing out from a body point along its outward normal (`side` 1 or -1). */
function keels(pts: T[], idx: number[], side: 1 | -1, len: number, fill: S, w = 16) {
  return idx.map((i) => {
    const [x, y, r] = pts[i] as T;
    const a = pts[Math.max(0, i - 1)] as T;
    const b = pts[Math.min(pts.length - 1, i + 1)] as T;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const tx = (b[0] - a[0]) / l;
    const ty = (b[1] - a[1]) / l;
    const nx = -ty * side;
    const ny = tx * side;
    const bx = x + nx * r * 0.7;
    const by = y + ny * r * 0.7;
    return sub(
      po(
        fill,
        r1(bx - tx * w * 0.6),
        r1(by - ty * w * 0.6),
        r1(bx + nx * len - tx * w * 0.35),
        r1(by + ny * len - ty * w * 0.35),
        r1(bx + nx * len * 1.15 + tx * w * 0.1),
        r1(by + ny * len * 1.15 + ty * w * 0.1),
        r1(bx + tx * w * 0.5),
        r1(by + ty * w * 0.5),
      ),
      0.45,
    );
  });
}

const marchPts: T[] = [
  ...spiral([-104, -66], 430, 120, 6, 24, 7, 16, 6),
  [-92, -40, 20],
  [-64, -38, 22],
  [-34, -38, 23],
  [-4, -40, 23],
  [26, -44, 23],
  [52, -58, 22],
  [68, -82, 21],
];

const hoopmarch = form({
  id: 'hoopmarch',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        [
          [
            [-70, -24],
            [-58, -5],
          ],
          [
            [-40, -24],
            [-28, -5],
          ],
          [
            [-10, -26],
            [2, -5],
          ],
          [
            [20, -30],
            [34, -5],
          ],
          [
            [44, -44],
            [60, -5],
          ],
        ],
        7.4,
      ),
    ),
    px('body', 'body', 3, { role: 'hook' }, ...segments(marchPts, 4)),
    px(
      'keels',
      'crest',
      4,
      { role: 'feature', surface: 'glossy' },
      ...keels(marchPts, [6, 7, 8, 9, 10, 11, 12], -1, 22, 'base', 22),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...legs(
        [
          [
            [-84, -22],
            [-74, -5],
          ],
          [
            [-54, -20],
            [-42, -5],
          ],
          [
            [-24, -20],
            [-12, -5],
          ],
          [
            [6, -22],
            [18, -5],
          ],
          [
            [34, -30],
            [48, -5],
          ],
        ],
        7.6,
      ),
    ),
    px('head', 'head', 6, { surface: 'glossy' }, ...head(84, -104, 1.15)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [84, -114],
      [100, -112],
    ],
    size: 22,
  },
  head: [84, -104],
  mouth: [102, -86],
  center: [-20, -44],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a long armoured march of keeled segments ending in a single tail curl',
  k: 0.86,
  dx: 8,
  dy: -1,
});

/** Pale moon lilac, glowing gold keels and bands, star white, plum seams. */
const flarePal = { base: '#C9A0C0', second: '#F2C14E', accent: '#FFF6C8', extra: '#6B3A5A' };

const flarePts: T[] = [
  ...spiral([-14, -104], 440, 96, 54, 70, 10, 19, 11),
  [22, -30, 19],
  [48, -44, 18],
  [62, -66, 17],
];
const flareTip = (i: number, len: number): XY => {
  const [x, y, r] = flarePts[i] as T;
  const d = Math.hypot(x + 14, y + 104);
  return [r1(x + ((x + 14) / d) * (r * 0.7 + len * 1.15)), r1(y + ((y + 104) / d) * (r * 0.7 + len * 1.15))];
};

/** A four-point star at a keel tip. */
const star = (x: number, y: number, rr: number) =>
  sub(
    po(
      'accent',
      x,
      y - rr,
      x + rr * 0.28,
      y - rr * 0.28,
      x + rr,
      y,
      x + rr * 0.28,
      y + rr * 0.28,
      x,
      y + rr,
      x - rr * 0.28,
      y + rr * 0.28,
      x - rr,
      y,
      x - rr * 0.28,
      y - rr * 0.28,
    ),
    0.4,
  );

const hoopflare = form({
  id: 'hoopflare',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette: flarePal,
  surface: 'glossy',
  pieces: [
    px(
      'keels',
      'crest',
      1,
      { role: 'feature', surface: 'gel' },
      ...keels(flarePts, [1, 3, 5, 7], 1, 24, 'second', 18),
      star(...flareTip(3, 24), 12),
      star(...flareTip(5, 24), 12),
      star(...flareTip(7, 24), 12),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...legs(
        [
          [
            [-50, -24],
            [-40, -5],
          ],
          [
            [-20, -16],
            [-8, -5],
          ],
          [
            [30, -22],
            [44, -5],
          ],
        ],
        7,
      ),
    ),
    px('body', 'body', 3, { role: 'hook' }, ...segments(flarePts, 1)),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(
        [
          [
            [-64, -24],
            [-56, -5],
          ],
          [
            [-34, -16],
            [-24, -5],
          ],
          [
            [8, -18],
            [20, -5],
          ],
        ],
        7.2,
      ),
    ),
    px('head', 'head', 5, { surface: 'glossy' }, ...head(78, -84, 1.1, 'accent', 'second')),
  ],
  eyes: {
    style: 'bead',
    at: [
      [78, -94],
      [94, -92],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [78, -84],
  mouth: [96, -68],
  center: [-14, -104],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a pale body closed into a full upright hoop, ringed with glowing gold keels and star points',
  k: 0.92,
  dx: -6,
  dy: -1,
});

export default {
  provenance: provenance('content/families/hoopcoil/brief.ts', 'P06', 1),
  arts: [hoopcoil, hoopmarch, hoopflare],
} satisfies FormArtModule;
