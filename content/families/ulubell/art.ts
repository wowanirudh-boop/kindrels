import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, form, lf, lw, mk, motion, pa, pc, po, provenance, px, rr, sub, tube } from '../../art/plans/kit';

const family = 'ulubell';
/** Lavender bell, frost-white rim and oral arms, rose psychic rings, deep violet inner seams. */
const palette = { base: '#B9A7E0', second: '#EEE8FA', accent: '#D86AB4', extra: '#6A5A9E' };
const gel = { surface: 'gel' } as const;
const R = Math.round;
type XY = [number, number];
type T = (x: number, y: number) => XY;

/** Local frame: origin at the rim centre (ox, oy), rotated `deg` clockwise (the crown leans right). */
const frame =
  (ox: number, oy: number, deg: number): T =>
  (x, y) => {
    const a = (deg * Math.PI) / 180;
    return [R(ox + x * Math.cos(a) - y * Math.sin(a)), R(oy + x * Math.sin(a) + y * Math.cos(a))];
  };
const P = (t: T, x: number, y: number) => t(x, y).join(' ');

/**
 * The bell: a dome of half-width w and height h over `n` scalloped rim lobes `depth` deep with a
 * seam between lobes, a frost-white inner bell (`frost` slot, or none), four rose ring organs in a
 * clover (the moon-jelly cross) and radial canal seams.
 */
function bell(
  t: T,
  w: number,
  h: number,
  n: number,
  depth: number,
  frost: 'second' | 'extra' | null = 'second',
): Prim[] {
  let d = `M${P(t, -w, 0)}C${P(t, -w * 1.04, -h * 0.72)} ${P(t, -w * 0.62, -h)} ${P(t, 0, -h)}C${P(t, w * 0.62, -h)} ${P(t, w * 1.04, -h * 0.72)} ${P(t, w, 0)}`;
  const seams: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = w - (2 * w * i) / n;
    const x1 = w - (2 * w * (i + 1)) / n;
    d += `C${P(t, x0, depth * 1.3)} ${P(t, x1, depth * 1.3)} ${P(t, x1, 0)}`;
    if (i < n - 1) seams.push(lw(`M${P(t, x1, -h * 0.1)}L${P(t, x1, 2)}`, 0.6));
  }
  const [gx, gy] = t(-w * 0.12, -h * 0.6);
  const organs: Prim[] = [0, 90, 180, 270].map((a) => {
    const r = (a * Math.PI) / 180;
    return mk(
      lf(
        'accent',
        R(gx + Math.cos(r) * 4),
        R(gy + Math.sin(r) * 3),
        R(gx + Math.cos(r) * w * 0.3),
        R(gy + Math.sin(r) * h * 0.22),
        R(w * 0.16),
      ),
    );
  });
  const canals: Prim[] = [];
  for (const x of [-0.8, -0.35, 0.35, 0.8])
    canals.push(lw(`M${P(t, x * w * 0.25, -h * 0.88)}Q${P(t, x * w * 0.9, -h * 0.55)} ${P(t, x * w * 0.98, -h * 0.12)}`, 0.5));
  const out: Prim[] = [pa('base', `${d}Z`)];
  if (frost)
    out.push(
      mk(
        pa(
          frost,
          `M${P(t, -w * 0.8, -h * 0.16)}C${P(t, -w * 0.82, -h * 0.7)} ${P(t, -w * 0.4, -h * 0.88)} ${P(t, 0, -h * 0.88)}C${P(t, w * 0.4, -h * 0.88)} ${P(t, w * 0.82, -h * 0.7)} ${P(t, w * 0.8, -h * 0.16)}Q${P(t, 0, -h * 0.3)} ${P(t, -w * 0.8, -h * 0.16)}Z`,
        ),
      ),
    );
  return [...out, ...organs, ...canals, ...seams];
}

/**
 * The shroud: the rim lobes grown into a lavender veil hanging `len` below the rim (local frame),
 * trailing back, with a frost-white hem band, a scalloped hem and fold seams to the hem notches.
 */
function veil(t: T, w: number, len: number, n: number): Prim[] {
  let d = `M${P(t, w * 0.94, -8)}C${P(t, w * 0.96, len * 0.4)} ${P(t, w * 0.7, len * 0.8)} ${P(t, w * 0.55, len)}`;
  let hem = `M${P(t, w * 0.62, len * 0.72)}`;
  const folds: Prim[] = [];
  const x0 = w * 0.55;
  const x1 = -w * 1.15;
  for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n;
    const b = x0 + ((x1 - x0) * (i + 1)) / n;
    const ya = len * (1 + (0.25 * i) / n);
    const yb = len * (1 + (0.25 * (i + 1)) / n);
    d += `C${P(t, a, ya + 18)} ${P(t, b, yb + 18)} ${P(t, b, yb)}`;
    hem += `L${P(t, b, yb * 0.72)}`;
    if (i < n - 1) folds.push(lw(`M${P(t, b * 0.7, 6)}Q${P(t, b * 0.85, yb * 0.5)} ${P(t, b, yb - 2)}`, 0.6));
  }
  d += `C${P(t, -w * 1.1, len * 0.6)} ${P(t, -w, len * 0.2)} ${P(t, -w * 0.94, -8)}Z`;
  hem += `L${P(t, x1 * 1.2, len * 1.6)}L${P(t, x0, len * 1.6)}Z`;
  return [pa('base', d), mk(pa('second', hem)), ...folds];
}

/** A rose ring round each eye (the eyes are drawn over it). */
const eyeRings = (at: XY[], r: number) => at.map(([x, y]) => sub(ci('accent', x, y, r), 0.45));

/** A tentacle through local points [x, y, radius]: it tapers and curls into a round-tipped wisp. */
function wisp(t: T, pts: [number, number, number][]): Prim[] {
  const w = pts.map(([x, y, r]) => [...t(x, y), Math.max(5.9, r)] as [number, number, number]);
  const [ex, ey, er] = w[w.length - 1] as [number, number, number];
  return [pa('base', tube(w)), ci('base', ex, ey, er)];
}

/**
 * A ruffled oral arm: a frost-white tapering ribbon down local points, with frill lobes on
 * alternate sides (sub-parts) and a centre seam.
 */
function ruffle(t: T, pts: [number, number][], r0: number): Prim[] {
  const n = pts.length;
  const tp = pts.map(([x, y], i) => [...t(x, y), R(r0 * (1 - (0.45 * i) / (n - 1)))] as [number, number, number]);
  const [ex, ey, er] = tp[n - 1] as [number, number, number];
  const out: Prim[] = [pa('second', tube(tp)), ci('second', ex, ey, er)];
  for (let i = 1; i < n - 1; i++) {
    const [x, y, r] = tp[i] as [number, number, number];
    const s = i % 2 ? 1 : -1;
    out.push(sub(lf('second', x, y - 2, R(x + s * (r + 12)), R(y + 10), R(r + 4), s * 4), 0.45));
  }
  out.push(lw(`M${tp.map(([x, y]) => `${x} ${y}`).join('L')}`, 0.5));
  return out;
}

const tB = frame(0, -124, 7);
const bellEyes: XY[] = [tB(30, -34), tB(62, -30)];
const ulubell = form({
  id: 'ulubell',
  family,
  plan: 'tentacled',
  cls: 's',
  palette,
  pieces: [
    px(
      'tentF',
      'tail1',
      1,
      gel,
      ...wisp(tB, [
        [-74, -4, 7],
        [-86, 34, 6],
        [-70, 70, 5.5],
        [-92, 98, 5],
        [-108, 90, 5],
        [-104, 74, 5],
      ]),
      ...wisp(tB, [
        [-44, -4, 7],
        [-54, 40, 6],
        [-38, 76, 5.5],
        [-52, 106, 5],
        [-72, 104, 5],
      ]),
      ...wisp(tB, [
        [-12, -4, 7],
        [-8, 50, 6],
        [6, 84, 5.5],
        [-6, 114, 5],
      ]),
    ),
    pc(
      'oralF',
      'armF',
      1,
      ...ruffle(
        tB,
        [
          [-16, -20],
          [-26, 24],
          [-18, 50],
          [-32, 76],
        ],
        15,
      ),
    ),
    px('bell', 'body', 4, gel, ...bell(tB, 84, 104, 8, 10), ...eyeRings(bellEyes, 19)),
    pc(
      'oralN',
      'armN',
      2,
      ...ruffle(
        tB,
        [
          [18, -20],
          [12, 26],
          [26, 54],
          [16, 86],
        ],
        16,
      ),
    ),
    px(
      'tentN',
      'tail2',
      2,
      { ...gel, role: 'hook' },
      ...wisp(tB, [
        [40, -14, 7],
        [56, 36, 6],
        [42, 74, 5.5],
        [58, 104, 5],
        [78, 98, 5],
        [80, 80, 5],
      ]),
      ...wisp(tB, [
        [66, -16, 7],
        [96, 28, 6],
        [90, 60, 5.5],
        [110, 80, 5],
        [118, 64, 5],
      ]),
    ),
  ],
  eyes: { style: 'oval', at: bellEyes, size: 26 },
  head: tB(30, -50),
  mouth: tB(0, 20),
  center: tB(0, -50),
  k: 0.96,
  motion: motion('hover', 'strike', 0.35, 0.05),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a frosted bell with rose eye-rings, trailing tentacles that curl into wisps',
});

/** A tentacle in world points (identity frame). */
const I: T = (x, y) => [x, y];

const tS = frame(-2, -124, 18);
const shroudEyes: XY[] = [tS(26, -38), tS(56, -34)];
const ulushroud = form({
  id: 'ulushroud',
  family,
  plan: 'tentacled',
  cls: 'm',
  palette,
  pieces: [
    px(
      'tentF',
      'tail1',
      1,
      gel,
      ...wisp(I, [
        [-70, -110, 7],
        [-96, -114, 6],
        [-112, -98, 5.5],
        [-122, -110, 5],
        [-114, -124, 5],
      ]),
      ...wisp(I, [
        [-30, -64, 7],
        [-56, -48, 6],
        [-84, -50, 5.5],
        [-104, -34, 5],
        [-120, -40, 5],
      ]),
    ),
    pc(
      'oralF',
      'armF',
      1,
      ...ruffle(
        I,
        [
          [-20, -100],
          [-40, -72],
          [-62, -60],
          [-84, -46],
        ],
        14,
      ),
    ),
    px(
      'tentN',
      'tail2',
      2,
      { ...gel, role: 'hook' },
      ...wisp(I, [
        [-60, -86, 7],
        [-86, -80, 6],
        [-104, -64, 5.5],
        [-124, -68, 5],
        [-122, -86, 5],
      ]),
      ...wisp(I, [
        [-10, -58, 7],
        [-30, -32, 6],
        [-56, -20, 5.5],
        [-80, -8, 5],
        [-100, -12, 5],
      ]),
    ),
    pc('veil', 'armN', 3, ...veil(tS, 74, 46, 5)),
    pc(
      'oralN',
      'armN',
      2,
      ...ruffle(
        I,
        [
          [4, -96],
          [-4, -60],
          [-26, -38],
          [-46, -18],
        ],
        15,
      ),
    ),
    px('bell', 'body', 5, gel, ...bell(tS, 76, 116, 8, 8), ...eyeRings(shroudEyes, 17)),
  ],
  eyes: { style: 'oval', at: shroudEyes, size: 23 },
  head: tS(30, -60),
  mouth: tS(10, 30),
  center: tS(0, -60),
  k: 0.97,
  motion: motion('hover', 'strike', 0.3, 0.05),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a tall frosted bell trailing a scalloped shroud veil, its tentacles streaming behind in wisps',
});

/** Ulucairn: lavender bell, ochre cairn stone, rose rings, frost highlights. */
const cairnPalette = { base: '#B4A0DC', second: '#B39A72', accent: '#D86AB4', extra: '#EEE8FA' };
const stone = { surface: 'stone' } as const;
/** A flat stacked stone: a rounded slab with a fine seam (sub-part). */
const slab = (x: number, y: number, w: number, h: number, rot = 0) =>
  sub(rr('second', x, y, w, h, R(h * 0.22), rot), 0.5);
/** An angular stone plate grown on the bell (local frame). */
const plate = (t: T, ...pts: number[]) => {
  const out: number[] = [];
  for (let i = 0; i < pts.length; i += 2) out.push(...t(pts[i] as number, pts[i + 1] as number));
  return sub(po('second', ...out), 0.5);
};
/** A tentacle rooted in the ground: it ends in two short rootlets. */
const rooted = (pts: [number, number, number][], fx: number) => {
  const [x, y] = pts[pts.length - 1] as [number, number, number];
  return [...wisp(I, pts), ca("base", x, y, x + fx * 18, -6, 6.2, 6), ca("base", x, y, x - fx * 8, -6, 6.2, 6)];
};

/**
 * A crust of stone plates grown over the back of the crown (local frame): a jagged band along the
 * dome from angle a0 to a1 (degrees, 180 = back rim, 90 = top), with a seam between plates.
 */
function crust(t: T, w: number, h: number, a0: number, a1: number, n: number): Prim[] {
  const at = (deg: number, k: number): number[] => {
    const a = (deg * Math.PI) / 180;
    return t(Math.cos(a) * w * k, -Math.sin(a) * h * k);
  };
  const outer: number[] = [];
  const inner: number[] = [];
  const seams: Prim[] = [];
  for (let i = 0; i <= n * 2; i++) {
    const deg = a0 + ((a1 - a0) * i) / (n * 2);
    outer.push(...at(deg, i % 2 ? 1.14 : 1.05));
    inner.unshift(...at(deg, 0.8));
    if (i % 2 === 0 && i > 0 && i < n * 2) {
      const [x0, y0] = at(deg, 0.8);
      const [x1, y1] = at(deg, 1.05);
      seams.push(lw(`M${x0} ${y0}L${x1} ${y1}`, 0.7));
    }
  }
  return [po('second', ...outer, ...inner), ...seams];
}

const tC = frame(4, -68, -4);
const cairnEyes: XY[] = [tC(30, -36), tC(60, -32)];
const ulucairn = form({
  id: 'ulucairn',
  family,
  plan: 'tentacled',
  cls: 'm',
  palette: cairnPalette,
  pieces: [
    px('cairn', 'tail1', 1, stone, pa('second', 'M-100 0C-102 -40 -70 -72 -10 -74C50 -76 98 -44 100 0Z')),
    px(
      'roots',
      'tail2',
      2,
      { ...gel, role: 'hook' },
      ...rooted(
        [
          [-50, -70, 7],
          [-84, -62, 6],
          [-96, -40, 6],
          [-108, -26, 5.5],
          [-112, -8, 5.5],
        ],
        -1,
      ),
      ...rooted(
        [
          [56, -70, 7],
          [86, -60, 6],
          [96, -38, 6],
          [110, -24, 5.5],
          [112, -8, 5.5],
        ],
        1,
      ),
    ),
    px(
      'bell',
      'body',
      3,
      gel,
      ...bell(tC, 80, 104, 8, 8, null),
      ...eyeRings(cairnEyes, 18),
    ),
    px('plates', 'head', 4, { ...stone, role: 'feature' }, ...crust(tC, 80, 104, 176, 112, 3)),
    px(
      'stones',
      'tail1',
      5,
      stone,
      slab(-66, -16, 56, 30, -4),
      slab(-6, -14, 62, 28, 3),
      slab(56, -16, 54, 30, -6),
      slab(-44, -44, 46, 24, 8),
      slab(40, -44, 44, 24, -6),
    ),
    px(
      'rootsN',
      'armN',
      6,
      gel,
      ...rooted(
        [
          [-18, -66, 7],
          [-30, -50, 6],
          [-16, -32, 6],
          [-32, -8, 5.5],
        ],
        -1,
      ),
      ...rooted(
        [
          [24, -64, 7],
          [38, -46, 6],
          [24, -28, 6],
          [40, -8, 5.5],
        ],
        1,
      ),
    ),
  ],
  eyes: { style: 'sleepy', at: cairnEyes, size: 24 },
  head: tC(30, -50),
  mouth: tC(0, 10),
  center: tC(0, -50),
  motion: motion('sway', 'slam', 0.3, 0.02),
  anatomy: ['tentacles', 'noLegs', 'roots'],
  k: 0.86,
  dy: -1.5,
  hook: 'a frosted bell settled on a cairn of ochre stones, a crust of stone plates on its crown, its tentacles rooted in the ground',
});

export default {
  provenance: provenance('content/families/ulubell/brief.ts', 'P12', 1),
  arts: [ulubell, ulushroud, ulucairn],
} satisfies FormArtModule;
