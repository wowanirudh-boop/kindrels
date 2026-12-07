import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  hemBand,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'sandsift';
/** Terracotta scales, umber saddles, a cream belly; the night-blue star band arrives last. */
const palette = { base: '#D27A45', second: '#7A3B2A', accent: '#4C59C9', extra: '#FFF1D2' };
const scales = { surface: 'glossy' } as const;

type P = [number, number, number];
/** The upper half of a body tube: a stripe along the back (drawn as a mark, clipped to the body). */
const band = (pts: P[]): P[] => pts.map(([x, y, r]) => [x, y - r * 0.55, Math.max(6, r * 0.4)]);
const mo = motion('slither', 'strike', 0.5, 0.04);

/** The cream belly band with scute seams, drawn over the body tube (style v3). */
function belly(pts: P[], from: number, soil?: [number, number, number, number]): ArtPiece {
  const b = tubeBelly(pts.slice(from), 0.3, 1);
  const prim = { ...pa('extra', tube(b.band)), noOutline: true };
  return px(
    'belly',
    'body',
    1.5,
    scales,
    prim,
    ...b.scutes.map((d) => lw(d, 0.6)),
    ...(soil ? [crust(...soil)] : []),
  );
}

/** Unit tangent and back-side normal of a tube at point i (the back is left of the direction of travel). */
function frame(pts: P[], i: number) {
  const a = pts[Math.max(0, i - 1)] as P;
  const b = pts[Math.min(pts.length - 1, i + 1)] as P;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const tx = (b[0] - a[0]) / len;
  const ty = (b[1] - a[1]) / len;
  return { tx, ty, nx: ty, ny: -tx };
}
const R = (v: number) => Math.round(v);

/** A row of keeled dorsal scales along the back (sub-parts), on points `from`..`to`. */
function keels(pts: P[], from: number, to: number, fill: 'second' | 'extra' = 'second') {
  const out = [];
  for (let i = from; i <= to; i++) {
    const [x, y, r] = pts[i] as P;
    const f = frame(pts, i);
    const cx = x + f.nx * r * 0.62;
    const cy = y + f.ny * r * 0.62;
    const h = r * 0.62;
    out.push(
      sub(
        lf(
          fill,
          R(cx - f.tx * h),
          R(cy - f.ty * h),
          R(cx + f.tx * h),
          R(cy + f.ty * h),
          R(Math.max(12, r * 0.5)),
        ),
        0.4,
      ),
    );
  }
  return out;
}

/** The lateral scale-row seam: one fine line along the flank. */
function flank(pts: P[], from: number) {
  const q = pts.slice(from).map(([x, y, r], j) => {
    const f = frame(pts, from + j);
    return `${R(x + f.nx * r * 0.05)} ${R(y + f.ny * r * 0.05)}`;
  });
  return lw(`M${q.join('L')}`, 0.55);
}

/** A rattle of `n` cream beads at the tail tip, pointing back along the tail. */
function rattle(pts: P[], n: number) {
  const [x, y, r] = pts[0] as P;
  const f = frame(pts, 0);
  const out = [];
  for (let i = 0; i < n; i++) {
    const d = 0.4 * r - i * r * 1.25;
    out.push(
      sub(
        el(
          'extra',
          R(x - f.tx * d),
          R(y - f.ty * d),
          R(r * 0.95),
          R(Math.max(6, r * 0.82)),
          R((Math.atan2(f.ty, f.tx) * 180) / Math.PI),
        ),
        0.45,
      ),
    );
  }
  return out;
}

/** A serpent head: skull, a cream lower jaw and a mouth seam. */
const head = (x: number, y: number, rx: number, ry: number, rot: number) => [
  el('base', x, y, rx, ry, rot),
  sub(el('base', R(x - rx * 0.42), R(y + ry * 0.2), R(rx * 0.55), R(ry * 0.8), rot - 20), 0.4),
  sub(el('extra', x + rx * 0.26, y + ry * 0.64, rx * 0.62, ry * 0.3, rot), 0.45),
  ln(
    `M${Math.round(x + rx * 0.35)} ${Math.round(y + ry * 0.48)}Q${Math.round(x + rx * 0.7)} ${Math.round(y + ry * 0.45)} ${Math.round(x + rx * 0.98)} ${Math.round(y + ry * 0.05)}`,
  ),
  mk(lf('second', R(x - rx * 0.05), R(y - ry * 0.15), R(x - rx * 0.95), R(y + ry * 0.3), R(ry * 0.5), 2)),
];

/**
 * Terra cue: the coils that drag on the ground are crusted with umber soil, a jagged hem along the
 * lower edge of the body and the belly (clipped to each), and the sand they push up kicks back in
 * two or three big puffs.
 */
const crust = (x0: number, x1: number, y: number, n: number) =>
  hemBand('second', x0, x1, y, 40, { jag: true, n, h: 9 });

/** Stage 1: a hatchling sidewinding flat across the sand, only its head lifted. */
const SAND: P[] = [
  [-128, -10, 8],
  [-100, -16, 14],
  [-66, -30, 19],
  [-30, -30, 22],
  [4, -22, 24],
  [36, -26, 24],
  [60, -44, 23],
  [74, -68, 22],
  [96, -84, 21],
];
const sandsift = form({
  id: 'sandsift',
  family,
  plan: 'serpent',
  cls: 's',
  palette,
  pieces: [
    px(
      'body',
      'body',
      1,
      {
        ...scales,
        marking: { kind: 'spots', fill: 'second', n: 9, size: 0.15, seed: 3, area: [0, 0, 1, 0.8] },
      },
      pa('base', tube(SAND)),
      ...keels(SAND, 2, 6),
      flank(SAND, 1),
      ...rattle(SAND, 2),
      crust(-140, 70, -12, 6),
    ),
    px('head', 'head', 2, { ...scales, role: 'hook' }, ...head(122, -94, 48, 31, 4)),
    belly(SAND, 1, [-140, 70, -12, 6]),
  ],
  eyes: {
    style: 'slit',
    at: [
      [120, -102],
    [144, -102],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [120, -98],
  mouth: [162, -80],
  center: [-10, -30],
  motion: mo,
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a raised S-curve neck over a short sand body',
  k: 0.9,
  dx: -8,
});

/** Stage 2: coiled on the sand, rattle tail raised behind, neck drawn back in a striking S. */
const LOOP: P[] = [
  [-92, -132, 7],
  [-100, -104, 10],
  [-96, -70, 13],
  [-74, -36, 16],
  [-38, -20, 19],
  [4, -20, 21],
  [42, -30, 22],
  [60, -58, 21],
  [42, -94, 20],
  [26, -126, 19],
  [40, -154, 18],
];
const duneloop = form({
  id: 'duneloop',
  family,
  plan: 'serpent',
  cls: 'm',
  palette,
  pieces: [
    px(
      'body',
      'body',
      1,
      {
        ...scales,
        marking: { kind: 'spots', fill: 'second', n: 11, size: 0.13, seed: 5, area: [0, 0, 1, 0.85] },
      },
      el('base', -30, -26, 86, 24),
      pa('base', tube(LOOP)),
      ...keels(LOOP, 3, 9),
      flank(LOOP, 3),
      ...rattle(LOOP, 3),
      crust(-120, 70, -24, 6),
    ),
    px('head', 'head', 2, { ...scales, role: 'hook' }, ...head(70, -164, 40, 26, 6)),
    belly(LOOP, 3, [-120, 70, -24, 6]),
  ],
  eyes: {
    style: 'slit',
    at: [
      [68, -171],
      [88, -170],
    ],
    size: 20,
    iris: 'accent',
    lid: 0.15,
    tilt: 0.4,
  },
  head: [68, -166],
  mouth: [104, -148],
  center: [-10, -50],
  motion: mo,
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a raised S-curve neck and a tail curled into a loop',
  k: 0.92,
  dx: 0,
});

/** Stage 3: rears up tall from a wide ground coil, the long tail laid flat behind it. */
const STAR: P[] = [
  [-156, -10, 8],
  [-124, -14, 12],
  [-86, -20, 16],
  [-46, -24, 20],
  [-6, -24, 23],
  [30, -34, 24],
  [50, -76, 24],
  [44, -130, 23],
  [56, -184, 22],
  [90, -222, 21],
  [130, -232, 20],
];
const starwinder = form({
  id: 'starwinder',
  family,
  plan: 'serpent',
  cls: 'l',
  palette,
  pieces: [
    px(
      'body',
      'body',
      1,
      { ...scales, role: 'hook' },
      el('base', -16, -26, 92, 24),
      pa('base', tube(STAR)),
      mk(pa('accent', tube(band(STAR)))),
      mk(ci('extra', -84, -30, 8)),
      mk(ci('extra', -20, -36, 8)),
      mk(ci('extra', 40, -100, 8)),
      mk(ci('extra', 64, -196, 8)),
      lw('M-84 -30L-20 -36L40 -100L64 -196', 0.55),
      ...keels(STAR, 4, 8, 'extra'),
      ...rattle(STAR, 3),
      crust(-170, 80, -16, 7),
    ),
    px('head', 'head', 3, scales, ...head(160, -220, 44, 29, 22)),
    belly(STAR, 4, [-170, 80, -16, 7]),
  ],
  eyes: {
    style: 'slit',
    at: [
      [158, -230],
      [178, -222],
    ],
    size: 20,
    iris: 'accent',
    lid: 0.2,
    tilt: 0.5,
  },
  head: [158, -224],
  mouth: [186, -192],
  center: [0, -80],
  motion: motion('slither', 'strike', 0.4, 0.03),
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'rears tall; a night-blue stripe with pale stars runs down its back',
  k: 0.84,
  dx: -10,
});

export default {
  provenance: provenance('content/families/sandsift/brief.ts', 'pilot-b', 3),
  arts: [sandsift, duneloop, starwinder],
} satisfies FormArtModule;
