import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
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
function belly(pts: P[], from: number): ArtPiece {
  const b = tubeBelly(pts.slice(from), 0.3, 1);
  const prim = { ...pa('extra', tube(b.band)), noOutline: true };
  return px('belly', 'body', 1.5, scales, prim, ...b.scutes.map((d) => lw(d, 0.6)));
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

const SAND: P[] = [
  [-98, -8, 7],
  [-66, -16, 15],
  [-30, -22, 21],
  [8, -23, 23],
  [40, -28, 23],
  [58, -60, 22],
  [44, -94, 21],
  [50, -112, 20],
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
      ...keels(SAND, 2, 5),
      flank(SAND, 1),
      ...rattle(SAND, 2),
    ),
    px('head', 'head', 2, { ...scales, role: 'hook' }, ...head(78, -124, 46, 30, -6)),
    belly(SAND, 1),
  ],
  eyes: {
    style: 'slit',
    at: [
      [76, -132],
      [100, -135],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [76, -128],
  mouth: [116, -112],
  center: [0, -40],
  motion: mo,
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a raised S-curve neck over a short sand body',
  k: 0.98,
  dx: -3,
});

const LOOP: P[] = [
  [-52, -58, 7],
  [-76, -78, 10],
  [-106, -58, 13],
  [-104, -22, 16],
  [-70, -17, 18],
  [-26, -21, 21],
  [16, -22, 22],
  [50, -30, 22],
  [72, -72, 21],
  [54, -112, 20],
  [60, -142, 19],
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
      pa('base', tube(LOOP)),
      ...keels(LOOP, 2, 9),
      flank(LOOP, 1),
      ...rattle(LOOP, 3),
    ),
    px('head', 'head', 2, { ...scales, role: 'hook' }, ...head(88, -154, 40, 26, -8)),
    belly(LOOP, 4),
  ],
  eyes: {
    style: 'slit',
    at: [
      [86, -161],
      [106, -164],
    ],
    size: 20,
    iris: 'accent',
    lid: 0.15,
    tilt: 0.4,
  },
  head: [86, -156],
  mouth: [120, -142],
  center: [-10, -50],
  motion: mo,
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a raised S-curve neck and a tail curled into a loop',
  k: 0.92,
  dx: -2,
});

const STAR: P[] = [
  [-40, -73, 8],
  [-60, -99, 11],
  [-100, -91, 15],
  [-108, -47, 19],
  [-80, -24, 21],
  [-36, -26, 23],
  [8, -29, 24],
  [40, -49, 24],
  [50, -99, 23],
  [28, -143, 22],
  [36, -187, 20],
  [62, -207, 19],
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
      pa('base', tube(STAR)),
      mk(pa('accent', tube(band(STAR)))),
      mk(ci('extra', -100, -64, 7)),
      mk(ci('extra', -50, -40, 7)),
      mk(ci('extra', 14, -46, 7)),
      mk(ci('extra', 38, -112, 7)),
      lw('M-100 -64L-50 -40L14 -46L38 -112', 0.55),
      ...keels(STAR, 3, 10, 'extra'),
      ...rattle(STAR, 3),
    ),
    px('head', 'head', 3, scales, ...head(90, -210, 42, 28, -8)),
    belly(STAR, 4),
  ],
  eyes: {
    style: 'slit',
    at: [
      [88, -216],
      [108, -219],
    ],
    size: 20,
    iris: 'accent',
    lid: 0.2,
    tilt: 0.5,
  },
  head: [88, -212],
  mouth: [124, -198],
  center: [-10, -60],
  motion: motion('slither', 'strike', 0.4, 0.03),
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'rears tall; a night-blue stripe with pale stars runs down its back',
  k: 0.9,
  dx: 2,
});

export default {
  provenance: provenance('content/families/sandsift/brief.ts', 'pilot-b', 3),
  arts: [sandsift, duneloop, starwinder],
} satisfies FormArtModule;
