import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  lf,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'muckpad';
/** Muddy river blue-grey hide, pale belly, duckweed and hyacinth-leaf green, violet hyacinth roots and flowers. */
const palette = { base: '#6F8F9A', second: '#DCE4DC', accent: '#5FA347', extra: '#7656B0' };
const mo = motion('breathe', 'slam', 0.3, 0.025);
const hide = { surface: 'glossy' } as const;
const r = Math.round;
type T = [number, number, number][];
type XY = [number, number];

/** Duckweed speckling: small green dots stuck to the wet hide, mostly on the upper flank. */
const duckweed = (seed: number) =>
  ({ kind: 'spots', fill: 'accent', n: 9, size: 0.05, seed, area: [0.05, 0, 0.8, 0.5] }) as const;

/**
 * One water-hyacinth rosette lying on the water: a swollen float stalk and a round glossy leaf
 * turned up at angle `a` (degrees, 0 = right, -90 = up).
 */
function leaf(x: number, y: number, s: number, a: number): Prim[] {
  const t = (a * Math.PI) / 180;
  const fx = r(x + Math.cos(t) * s * 0.45);
  const fy = r(y + Math.sin(t) * s * 0.45);
  return [
    sub(el('accent', fx, fy, r(s * 0.32), r(s * 0.24), a), 0.45),
    sub(lf('accent', fx, fy, r(x + Math.cos(t) * s * 1.35), r(y + Math.sin(t) * s * 1.35), r(s * 0.85), 3), 0.45),
    lw(
      `M${fx} ${fy}L${r(x + Math.cos(t) * s * 1.2)} ${r(y + Math.sin(t) * s * 1.2)}`,
      0.5,
    ),
  ];
}

/** Feathery violet hyacinth roots trailing from (x, y) towards `tip`. */
const roots = (x: number, y: number, tip: XY, n: number, spread: number): Prim =>
  sub(tuft('extra', [x, y], tip, n, spread), 0.4);

/**
 * The trailing mat: hyacinth leaves and roots draped over the tail stock and the paddle, the roots
 * streaming back and down into the water. Drawn on the tail bone so it trails with the tail.
 */
function mat(leaves: [number, number, number, number][], rootSets: [number, number, XY, number, number][]) {
  return px(
    'mat',
    'tail1',
    3.5,
    { surface: 'glossy', role: 'hook' },
    ...rootSets.map(([x, y, tip, n, w]) => roots(x, y, tip, n, w)),
    ...leaves.flatMap(([x, y, s, a]) => leaf(x, y, s, a)),
  );
}

/** The manatee body: a tube from tail stock to neck, a pale belly, skin folds, duckweed specks. */
const body = (pts: T, folds: string[], seed: number) =>
  px(
    'body',
    'body',
    3,
    { ...hide, belly: { fill: 'second', depth: 0.3 }, marking: duckweed(seed) },
    pa('base', tube(pts)),
    ...folds.map((f) => lw(f, 0.6)),
  );

/** A round paddle tail, turned a little towards the viewer, with a centre seam. */
const paddle = (x: number, y: number, rx: number, ry: number, rot: number) =>
  pc(
    'tail',
    'tail1',
    2,
    el('base', x, y, rx, ry, rot),
    lw(`M${r(x + rx * 0.9)} ${y}Q${x} ${r(y + 2)} ${r(x - rx * 0.8)} ${r(y - ry * 0.3)}`, 0.6),
  );

/** A fore flipper: a paddle from (x0, y0) to (x1, y1) with three pale nails near its tip. */
function flipper(
  id: string,
  bone: 'legFN' | 'legFF',
  z: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  w: number,
  extra: Prim[] = [],
) {
  const l = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / l;
  const uy = (y1 - y0) / l;
  return pc(
    id,
    bone,
    z,
    lf('base', x0, y0, x1, y1, w, 4),
    ...[0, 1, 2].map((i) =>
      sub(el('second', r(x1 - ux * (8 + i * 8) - uy * 4), r(y1 - uy * (8 + i * 8) + ux * 4), 6, 6), 0.4),
    ),
    lw(`M${r(x0 + ux * 6)} ${r(y0 + uy * 6)}L${r(x1 - ux * 10)} ${r(y1 - uy * 10)}`, 0.6),
    ...extra,
  );
}

/** The head: a rounded skull, a big split upper lip pad with nostrils, a small chin. */
const head = (x: number, y: number, s: number) =>
  px(
    'head',
    'head',
    5,
    hide,
    el('base', x, y, s, s * 0.86, 10),
    ...muzzle('base', r(x + s * 0.74), r(y + s * 0.3), r(s * 0.6), r(s * 0.54), { rot: 14, mouth: false }),
    sub(el('second', r(x + s * 0.5), r(y + s * 0.78), r(s * 0.36), r(s * 0.2), 8), 0.45),
    lw(`M${r(x + s * 0.98)} ${r(y - s * 0.08)}q${r(s * 0.1)} ${r(-s * 0.08)} ${r(s * 0.2)} 0`, 0.8),
    lw(
      `M${r(x + s * 0.9)} ${r(y + s * 0.4)}Q${r(x + s * 0.98)} ${r(y + s * 0.6)} ${r(x + s * 0.9)} ${r(y + s * 0.78)}`,
      0.7,
    ),
    lw(
      `M${r(x + s * 0.4)} ${r(y + s * 0.74)}Q${r(x + s * 0.7)} ${r(y + s * 0.86)} ${r(x + s * 1.02)} ${r(y + s * 0.62)}`,
      0.8,
    ),
  );

/** The calf: low and level in the water, its back bare and muddy, a small hyacinth mat on the tail. */
const muckpad = form({
  id: 'muckpad',
  family,
  plan: 'pinniped',
  cls: 'm',
  palette,
  batch: 'P09',
  pieces: [
    flipper('flipperF', 'legFF', 1, 36, -36, 58, -4, 18),
    paddle(-104, -40, 28, 16, -18),
    body(
      [
        [-82, -38, 14],
        [-50, -46, 28],
        [0, -52, 38],
        [48, -52, 36],
        [78, -50, 30],
      ],
      ['M60 -82Q66 -64 62 -44', 'M-40 -70Q-36 -56 -40 -40'],
      4,
    ),
    mat(
      [
        [-92, -50, 16, -120],
        [-78, -46, 14, -70],
        [-112, -46, 14, -160],
      ],
      [
        [-96, -36, [-118, -6], 4, 22],
        [-78, -36, [-84, -8], 3, 14],
      ],
    ),
    flipper('flipper', 'legFN', 6, 46, -34, 76, -4, 20, [...leaf(70, -10, 9, -40)]),
    head(88, -56, 30),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [88, -66],
      [102, -66],
    ],
    size: 20,
    lid: 0.2,
  },
  head: [88, -56],
  mouth: [116, -36],
  center: [0, -54],
  motion: mo,
  anatomy: ['fins', 'jaws', 'tail'],
  k: 0.92,
  dx: 4,
  hook: 'a trailing mat of water-hyacinth leaves and violet roots draped over a river manatee’s tail',
});

/** A water-hyacinth flower spike: a short stalk and a cone of violet flowers with pale throats. */
function spike(x: number, y: number, s: number): Prim[] {
  const out: Prim[] = [ca('accent', x, y, x + 2, y - s * 1.1, 4, 3.5)];
  const rows: [number, number, number][] = [
    [0, -1.15, 0.36],
    [-0.32, -1.45, 0.34],
    [0.32, -1.5, 0.34],
    [0, -1.8, 0.32],
    [-0.24, -2.1, 0.28],
    [0.24, -2.12, 0.28],
    [0, -2.4, 0.24],
  ];
  for (const [u, v, k] of rows) {
    const cx = r(x + 2 + u * s);
    const cy = r(y + v * s);
    out.push(sub(el('extra', cx, cy, r(s * k), r(s * k * 0.82)), 0.45));
    out.push(sub(el('second', cx, r(cy - s * k * 0.15), r(s * k * 0.35), r(s * k * 0.28)), 0.35));
  }
  return out;
}

/**
 * The adult rears its fore-body out of the water, flipper raised, holding up a hyacinth flower
 * spike; a heavy raft of hyacinth leaves and roots trails from its tail and far flipper.
 */
const muckbloom = form({
  id: 'muckbloom',
  family,
  plan: 'pinniped',
  cls: 'xl',
  palette,
  batch: 'P09',
  pieces: [
    flipper('flipperF', 'legFF', 1, 44, -100, 66, -60, 18, [...leaf(62, -62, 10, 60)]),
    paddle(-120, -26, 30, 14, -8),
    body(
      [
        [-98, -28, 15],
        [-64, -38, 34],
        [-20, -56, 50],
        [16, -88, 48],
        [36, -124, 38],
        [46, -146, 30],
      ],
      ['M-30 -100Q-22 -72 -30 -40', 'M4 -120Q18 -100 12 -78'],
      7,
    ),
    mat(
      [
        [-108, -38, 18, -110],
        [-90, -34, 16, -65],
        [-128, -36, 16, -150],
        [-72, -36, 14, -40],
        [-140, -30, 13, 170],
      ],
      [
        [-112, -24, [-150, 0], 5, 28],
        [-90, -24, [-100, 0], 4, 20],
        [-134, -24, [-168, -2], 3, 16],
      ],
    ),
    head(62, -170, 36),
    flipper('flipper', 'legFN', 6, 34, -112, 94, -148, 22),
    px('bloom', 'legFN', 7, { role: 'feature' }, ...spike(92, -152, 26)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [62, -180],
      [79, -180],
    ],
    size: 22,
    lid: 0.25,
  },
  head: [62, -170],
  mouth: [94, -148],
  center: [-10, -70],
  motion: mo,
  anatomy: ['fins', 'jaws', 'tail'],
  k: 0.9,
  dx: 4,
  hook: 'a manatee rearing from the water holding up a violet hyacinth spike, a hyacinth raft trailing from its tail',
});

export default {
  provenance: provenance('content/families/muckpad/brief.ts', 'P09', 2),
  arts: [muckpad, muckbloom],
} satisfies FormArtModule;
