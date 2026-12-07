import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  form,
  hemBand,
  hollowEyes,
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
  wispTrail,
} from '../../art/plans/kit';

const family = 'kirkskate';
/** Pale lilac-grey, a moon-pale underside and tendrils, stained-glass gold light, slate thorns. */
const palette = { base: '#B9B2D0', second: '#ECE8F4', accent: '#F0C46A', extra: '#5E5682' };
type XY = [number, number];
const r = (v: number) => Math.round(v);
const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;

/**
 * A frayed trailing edge from `a` to `b`: soft wisps of uneven length (`lens`, fractions of `len`)
 * trailing along `dir` (default back towards -x), each curling to one side at its tip (`sy`).
 */
function tatter(a: XY, b: XY, len: number, lens: number[], sy: 1 | -1, dir: XY = [-1, 0]) {
  const n = lens.length;
  const [ux, uy] = dir;
  const [vx, vy] = [uy, -ux];
  const at = (p: XY, u: number, v: number): XY => [p[0] + ux * u + vx * v, p[1] + uy * u + vy * v];
  let d = '';
  for (let i = 0; i < n; i++) {
    const e0: XY = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    const e1: XY = [a[0] + ((b[0] - a[0]) * (i + 1)) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n];
    const l = len * (lens[i] ?? 1);
    const tip = at(e0, l, sy * l * 0.42);
    d += `C${P(at(e0, l * 0.45, -sy * l * 0.05))} ${P(at(tip, -l * 0.05, -sy * l * 0.32))} ${P(tip)}`;
    d += `C${P(at(tip, -l * 0.3, sy * l * 0.02))} ${P(at(e1, l * 0.4, sy * l * 0.15))} ${P(e1)}`;
  }
  return d;
}

/**
 * The skate disc seen from above and in front, snout up: a rounded rhombus centred on (cx, cy),
 * `w` half-wide and `h` tall, its broad rounded wing tips lifted by `lift`; the leading edges run
 * nearly straight from the pointed snout, the trailing edges fray into wisps (`len`, `lens`).
 */
function skate(cx: number, cy: number, w: number, h: number, lift: number, len: number, lens: number[]) {
  const S: XY = [cx, cy - h * 0.55];
  const T: XY = [cx, cy + h * 0.45];
  const ty = cy - lift;
  const N: XY = [cx + w, ty + h * 0.08];
  const F: XY = [cx - w, ty + h * 0.08];
  const back = [...lens].reverse();
  return pa(
    'base',
    `M${P(S)}Q${P([cx + w * 0.42, cy - h * 0.34 - lift * 0.3])} ${P([cx + w * 0.86, ty - h * 0.1])}Q${P([cx + w * 1.06, ty - h * 0.06])} ${P(N)}${tatter(N, T, len, lens, 1, [0.3, 0.95])}${tatter(T, F, len, back, 1, [-0.3, 0.95])}Q${P([cx - w * 1.06, ty - h * 0.06])} ${P([cx - w * 0.86, ty - h * 0.1])}Q${P([cx - w * 0.42, cy - h * 0.34 - lift * 0.3])} ${P(S)}Z`,
  );
}

/** The raised pale body ridge down the middle of the disc, from behind the snout to the tail root. */
const ridge = (cx: number, top: number, bot: number, w: number) =>
  sub(
    pa(
      'second',
      `M${cx} ${top}Q${cx + w} ${r(top + (bot - top) * 0.3)} ${cx + w} ${r((top + bot) / 2)}Q${cx + w * 0.8} ${r(bot - (bot - top) * 0.12)} ${cx} ${bot}Q${cx - w * 0.8} ${r(bot - (bot - top) * 0.12)} ${cx - w} ${r((top + bot) / 2)}Q${cx - w} ${r(top + (bot - top) * 0.3)} ${cx} ${top}Z`,
    ),
    0.35,
  );

/** Thorns along a line: small slate triangles leaning back, as sub-parts. */
const thorns = (pts: XY[], s: number) =>
  pts.map(([x, y]) =>
    sub(po('extra', x - s * 0.6, y + 2, x - s * 0.5, y - s * 1.1, x + s * 0.55, y + 2), 0.4),
  );

/**
 * A pointed-arch patch of window light lying on the wing (a pale mark): standing on (x, y), `w`
 * half-wide and `h` tall to the springing of the arch, sheared by `sh` as light falling at a slant.
 */
function lancet(x: number, y: number, w: number, h: number, sh = -0.3) {
  const q = (px: number, py: number) => `${r(px + sh * (py - y))} ${r(py)}`;
  const top = y - h - w * 2.2;
  return mk(
    pa(
      'second',
      `M${q(x - w, y)}L${q(x - w, y - h)}Q${q(x - w, y - h - w * 1.4)} ${q(x, top)}Q${q(x + w, y - h - w * 1.4)} ${q(x + w, y - h)}L${q(x + w, y)}Z`,
    ),
  );
}

/** Pelvic fin lobes at the tail root, one each side, hanging down and out. */
const pelvic = (x: number, y: number, s: number) => [
  sub(lf('base', x - 6, y, x - s * 0.9, y + s * 0.8, s * 0.55, -5), 0.45),
  sub(lf('base', x + 6, y, x + s * 0.9, y + s * 0.8, s * 0.55, 5), 0.45),
];

/** Two small dorsal fins near the tail tip, as on a skate: low rounded lobes over the tail. */
const dorsals = (at: XY[], s: number) =>
  at.map(([x, y]) => sub(lf('base', x - s * 0.6, y + s * 0.3, x + s * 0.5, y - s * 0.75, Math.max(12, s * 0.55), 3), 0.45));

/**
 * A long whip tail through `pts` with a thorn row, its tip fraying into a ghost wisp of three
 * curling lobes that drifts from `wisp[0]` towards `wisp[1]` and on past it.
 */
const tail = (pts: [number, number, number][], th: XY[], wisp: [XY, XY], w = 14) => {
  const [a, b] = wisp;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  const half = w * 1.1;
  const back: XY = [a[0] - ux * w, a[1] - uy * w];
  return [
    wispTrail(
      'base',
      [r(back[0] - uy * half), r(back[1] + ux * half)],
      [r(back[0] + uy * half), r(back[1] - ux * half)],
      l * 1.9,
      {
        angle: (Math.atan2(uy, ux) * 180) / Math.PI,
        lobes: 3,
        curl: 1,
      },
    ),
    pa('base', tube(pts)),
    ...thorns(th, 10),
  ];
};

/**
 * Lays a disc drawn upright (snout up) down into a swimming three-quarter top view: squashes it
 * by `fy` about (cx, cy), as the disc tips away from the viewer, then turns it by `deg` so the
 * snout leads up and to the right. Every path here uses absolute coordinate pairs only.
 */
function tilt(pieces: ArtPiece[], cx: number, cy: number, fy: number, deg: number): ArtPiece[] {
  const t = (deg * Math.PI) / 180;
  const f = (x: number, y: number): XY => {
    const dx = x - cx;
    const dy = (y - cy) * fy;
    return [
      Math.round((cx + dx * Math.cos(t) - dy * Math.sin(t)) * 10) / 10,
      Math.round((cy + dx * Math.sin(t) + dy * Math.cos(t)) * 10) / 10,
    ];
  };
  const pairs = (d: number[]) => d.flatMap((v, i) => (i % 2 ? [] : f(v, d[i + 1] ?? 0)));
  const prim = (p: Prim): Prim => {
    if (typeof p.d === 'string') {
      let i = 0;
      let x = 0;
      return {
        ...p,
        d: p.d
          .replace(/-?\d+(?:\.\d+)?/g, (m) => {
            if (i++ % 2 === 0) {
              x = Number(m);
              return '\u0000';
            }
            const [X, Y] = f(x, Number(m));
            return `${X} ${Y}`;
          })
          .replace(/\u0000\s*/g, ''),
      };
    }
    const d = p.d;
    if (p.k === 'circle') return { ...p, d: [...f(d[0] ?? 0, d[1] ?? 0), d[2] ?? 0] };
    if (p.k === 'ellipse')
      return { ...p, d: [...f(d[0] ?? 0, d[1] ?? 0), d[2] ?? 0, (d[3] ?? 0) * fy, (d[4] ?? 0) + deg] };
    if (p.k === 'poly') return { ...p, d: pairs(d) };
    // capsule and leaf: two end points, then radii or width and bend.
    return { ...p, d: [...pairs(d.slice(0, 4)), ...d.slice(4)] };
  };
  return pieces.map((pc0) => ({ ...pc0, prims: pc0.prims.map(prim) }));
}

const T1 = { cx: 0, cy: -140, fy: 0.74, deg: 26 } as const;
const t1 = (x: number, y: number): [number, number] => {
  const t = (T1.deg * Math.PI) / 180;
  const dx = x - T1.cx;
  const dy = (y - T1.cy) * T1.fy;
  return [
    Math.round(T1.cx + dx * Math.cos(t) - dy * Math.sin(t)),
    Math.round(T1.cy + dx * Math.sin(t) + dy * Math.cos(t)),
  ];
};

const kirkskate = form({
  id: 'kirkskate',
  family,
  plan: 'ray',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: tilt(
    [
      px(
        'tail',
        'tail1',
        1,
        {},
        ...pelvic(0, -92, 34),
        ...tail(
          [
            [0, -96, 13],
            [4, -66, 11],
            [-8, -40, 9],
            [-34, -26, 8],
          ],
          [
            [3, -76],
            [-2, -52],
          ],
          [
            [-34, -26],
            [-62, -30],
          ],
          13,
        ),
        ...dorsals([[-20, -36]], 22),
      ),
      px(
        'disc',
        'body',
        2,
        { role: 'hook' },
        skate(0, -146, 112, 116, 6, 26, [0.7, 1, 0.8]),
        ridge(0, -200, -96, 22),
        ...thorns(
          [
            [0, -158],
            [0, -138],
            [0, -118],
          ],
          10,
        ),
        lw('M-40 -170Q-58 -150 -84 -146', 0.6),
        lw('M40 -170Q58 -150 84 -146', 0.6),
        hemBand('second', -140, 140, -128, 80, { n: 5, h: 9 }),
      ),
    ],
    T1.cx,
    T1.cy,
    T1.fy,
    T1.deg,
  ),
  eyes: hollowEyes({
    style: 'round',
    at: [t1(-22, -178), t1(22, -178)],
    size: 30,
    iris: 'accent',
  }),
  head: t1(0, -176),
  mouth: t1(0, -198),
  center: [0, -142],
  k: 0.9,
  motion: motion('hover', 'swoop', 0.45, 0.05),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a small pale skate disc seen from above, snout up, with a pale ridge and thorn row down its back, wing edges fraying into wisps, and a thorny tail',
});

/**
 * Kirkhaunt rears upright like a spire: the same disc grown broad, snout high, its rounded wing
 * tips lifted, the thorn ridge running down its back, pointed-arch window light standing on the
 * wings, and the wisps hanging below like a shroud.
 */
const kirkhaunt = form({
  id: 'kirkhaunt',
  family,
  plan: 'ray',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      {},
      ...pelvic(0, -108, 44),
      ...tail(
        [
          [0, -110, 15],
          [8, -76, 12],
          [-6, -46, 10],
          [-38, -30, 8.5],
          [-62, -40, 7],
        ],
        [
          [5, -88],
          [2, -60],
        ],
        [
          [-60, -40],
          [-90, -56],
        ],
        16,
      ),
      ...dorsals(
        [
          [-24, -38],
          [-48, -32],
        ],
        24,
      ),
    ),
    px(
      'disc',
      'body',
      2,
      { role: 'hook' },
      skate(0, -196, 140, 178, 86, 40, [0.8, 1, 0.7, 0.9]),
      ridge(0, -276, -118, 28),
      lancet(-96, -214, 7, 16, 0),
      lancet(-72, -202, 8, 24, 0),
      lancet(72, -202, 8, 24, 0),
      lancet(96, -214, 7, 16, 0),
      ...thorns(
        [
          [0, -222],
          [0, -198],
          [0, -174],
          [0, -150],
        ],
        11,
      ),
      lw('M-48 -236Q-80 -228 -116 -240', 0.6),
      lw('M48 -236Q80 -228 116 -240', 0.6),
      hemBand('second', -170, 170, -168, 140, { n: 6, h: 11 }),
    ),
  ],
  eyes: hollowEyes({
    style: 'round',
    at: [
      [-26, -252],
      [26, -252],
    ],
    size: 30,
    iris: 'accent',
  }),
  head: [0, -250],
  mouth: [0, -276],
  center: [0, -196],
  k: 0.68,
  motion: motion('hover', 'swoop', 0.3, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'the same skate reared upright like a spire, broad rounded wing tips lifted, pointed-arch window light on its wings and wisps hanging below like a shroud',
});

export default {
  provenance: provenance('content/families/kirkskate/brief.ts', 'P07', 1),
  arts: [kirkskate, kirkhaunt],
} satisfies FormArtModule;
