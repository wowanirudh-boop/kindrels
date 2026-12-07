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
function belly(pts: P[], from: number, soil?: [number, number, number, number], share = 0.3): ArtPiece {
  const b = tubeBelly(pts.slice(from), share, 1);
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

/** Round umber saddle spots on the back (patches, clipped to the body). */
const spots = (...at: [number, number][]) => at.map(([x, y]) => mk(el('second', x, y, 17, 12, -10)));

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
          R(Math.max(15, r * 0.55)),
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
  [-120, -10, 8],
  [-94, -16, 14],
  [-62, -30, 19],
  [-28, -30, 22],
  [4, -24, 24],
  [36, -28, 24],
  [58, -48, 23],
  [68, -78, 22],
  [88, -102, 21],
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
      scales,
      pa('base', tube(SAND)),
      ...spots([-62, -40], [6, -36]),
      ...keels(SAND, 2, 6),
      flank(SAND, 1),
      ...rattle(SAND, 2),
      crust(-140, 70, -12, 6),
    ),
    px('head', 'head', 2, { ...scales, role: 'hook' }, ...head(116, -116, 48, 31, 4)),
    belly(SAND, 1, [-140, 70, -12, 6]),
  ],
  eyes: {
    style: 'slit',
    at: [
      [114, -124],
      [138, -124],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [114, -120],
  mouth: [156, -102],
  center: [-10, -30],
  motion: mo,
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a raised S-curve neck over a short sand body',
  k: 0.787,
  dx: -13,
  dy: 0,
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
      scales,
      el('base', -30, -26, 86, 24),
      pa('base', tube(LOOP)),
      ...spots([-90, -84], [-30, -32], [44, -86]),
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
    size: 22,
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
  k: 1.028,
  dx: 3,
  dy: -2,
});

/** Stage 3: the body wound up into a tall tower of three stacked coils, the neck rearing from the top. */
const RINGS: P[][] = [
  [
    [-56, -140, 21],
    [-30, -128, 23],
    [2, -124, 24],
    [32, -128, 24],
    [54, -140, 23],
  ],
  [
    [-88, -92, 25],
    [-46, -78, 27],
    [0, -74, 28],
    [44, -78, 28],
    [82, -92, 26],
  ],
  [
    [-150, -14, 10],
    [-112, -24, 22],
    [-64, -26, 29],
    [0, -24, 31],
    [62, -28, 30],
    [110, -44, 28],
  ],
];
const NECK: P[] = [
  [40, -134, 23],
  [62, -178, 22],
  [52, -224, 21],
  [62, -262, 20],
  [92, -284, 19],
];
/** A pale star on the night-blue stripe at point i of a coil. */
const star = (pts: P[], i: number) => {
  const [x, y] = band(pts)[i] as P;
  return sub(ci('extra', R(x), R(y), 10), 0.4);
};
/** One coil of the tower: a tube with the star stripe and a star; the bottom coil is soil-crusted. */
const coil = (id: string, pts: P[], z: number, at: number, soil = false) =>
  px(
    id,
    'body',
    z,
    { ...scales, role: id === 'coil1' ? 'hook' : undefined },
    pa('base', tube(pts)),
    ...[pts[pts.length - 1] as P, ...(soil ? [] : [pts[0] as P])].map(([x, y, r]) => ci('base', x, y, r)),
    mk(pa('accent', tube(band(pts)))),
    star(pts, at),
    ...(soil ? [crust(-170, 120, -18, 7), ...rattle(pts, 3)] : []),
  );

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
      1.2,
      scales,
      pa('base', tube(RINGS[0] as P[])),
      ci('base', -56, -140, 21),
      pa('base', tube(NECK)),
      mk(pa('accent', tube(band(RINGS[0] as P[])) + tube(band(NECK)))),
      star(RINGS[0] as P[], 1),
      star(NECK, 2),
      ...keels(NECK, 1, 3, 'extra'),
    ),
    belly(NECK, 0, undefined, 0.42),
    coil('coil2', RINGS[1] as P[], 1.6, 1),
    coil('coil1', RINGS[2] as P[], 1.8, 3, true),
    px('head', 'head', 3, scales, ...head(124, -284, 44, 29, 14)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [122, -294],
      [142, -289],
    ],
    size: 27,
    iris: 'accent',
    lid: 0.2,
    tilt: 0.5,
  },
  head: [122, -288],
  mouth: [152, -262],
  center: [0, -90],
  motion: motion('slither', 'strike', 0.4, 0.03),
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'winds up into a tall tower of coils; a night-blue stripe with pale stars runs down its back',
  k: 0.701,
  dx: -1,
  dy: -5,
});

export default {
  provenance: provenance('content/families/sandsift/brief.ts', 'pilot-b', 3),
  arts: [sandsift, duneloop, starwinder],
} satisfies FormArtModule;
