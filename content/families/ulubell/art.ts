import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, mk, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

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
    canals.push(
      lw(
        `M${P(t, x * w * 0.25, -h * 0.88)}Q${P(t, x * w * 0.9, -h * 0.55)} ${P(t, x * w * 0.98, -h * 0.12)}`,
        0.5,
      ),
    );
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
  const tp = pts.map(
    ([x, y], i) => [...t(x, y), R(r0 * (1 - (0.45 * i) / (n - 1)))] as [number, number, number],
  );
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

/** Ulucairn: lavender pad, frost-white fronds, rose rings, ochre pebbles and soil. */
const cairnPalette = { base: '#B4A0DC', second: '#EEE8FA', accent: '#D86AB4', extra: '#B39A72' };
const stone = { surface: 'stone' } as const;
/** A pebble or soil grain caught in a frond (sub-part). */
const pebble = (x: number, y: number, r: number) => sub(ci('extra', x, y, r), 0.45);

/**
 * A raised oral arm (frond): a wavy lavender stem tapering up through world points, frost-white
 * frill lobes on alternate sides, and a tip that curls over into a ghostly wisp.
 */
function frond(pts: [number, number][], r0: number): Prim[] {
  const n = pts.length;
  const tp = pts.map(([x, y], i) => [x, y, R(r0 * (1 - (0.5 * i) / (n - 1)))] as [number, number, number]);
  const [ex, ey, er] = tp[n - 1] as [number, number, number];
  const out: Prim[] = [pa('base', tube(tp)), ci('base', ex, ey, er)];
  for (let i = 1; i < n - 1; i++) {
    const [x, y, r] = tp[i] as [number, number, number];
    const s = i % 2 ? 1 : -1;
    out.push(sub(lf('second', x, y, R(x + s * (r + 14)), R(y - 8), R(r + 5), s * 4), 0.45));
  }
  return out;
}

/**
 * The settled bell: an upside-down jelly lying flat on the soil like a pad, its exumbrella face
 * down. The upper (subumbrella) face shows as a pale ellipse with four rose ring organs and radial
 * canals; the rim lobes are pressed out over the ground like small feet that grip the soil.
 */
function pad(w: number, h: number, feet: number): Prim[] {
  const out: Prim[] = [
    pa(
      'base',
      `M${-w} -10C${-w} ${-h * 0.9} ${-w * 0.5} ${-h * 1.2} 0 ${-h * 1.2}C${w * 0.5} ${-h * 1.2} ${w} ${-h * 0.9} ${w} -10Q${w * 0.6} 0 0 0Q${-w * 0.6} 0 ${-w} -10Z`,
    ),
    mk(el('second', 0, -h * 0.82, w * 0.78, h * 0.36)),
  ];
  for (const [x, y, r] of [
    [-w * 0.3, -h * 0.84, -18],
    [w * 0.3, -h * 0.84, 18],
  ] as [number, number, number][])
    out.push(mk(el('accent', R(x), R(y), 10, 6.5, r)));
  for (const x of [-0.7, -0.35, 0.35, 0.7])
    out.push(
      lw(`M${R(x * w * 0.5)} ${R(-h * 0.5)}Q${R(x * w * 0.9)} ${R(-h * 0.3)} ${R(x * w * 1.02)} -8`, 0.5),
    );
  for (let i = 0; i < feet; i++) {
    const t = -1 + (2 * i) / (feet - 1);
    const x = t * w * 0.98;
    out.push(sub(el('base', R(x + t * 10), -9, 17, 8, R(t * 14)), 0.5));
    out.push(lw(`M${R(x + t * 10 - 6)} -10L${R(x + t * 10 + 6)} -3`, 0.5));
  }
  return out;
}

const cairnEyes: XY[] = [
  [-6, -34],
  [34, -34],
];
const ulucairn = form({
  id: 'ulucairn',
  family,
  plan: 'tentacled',
  cls: 'm',
  palette: cairnPalette,
  pieces: [
    px(
      'soil',
      'tail1',
      0,
      stone,
      pa('extra', 'M-120 0C-110 -12 -66 -16 0 -16C66 -16 110 -12 120 0Z'),
      sub(el('extra', -98, -9, 12, 7, -10), 0.5),
      sub(el('extra', 100, -9, 11, 7, 12), 0.5),
    ),
    px(
      'frondsF',
      'armF',
      1,
      gel,
      ...frond(
        [
          [-30, -50],
          [-62, -82],
          [-80, -112],
          [-106, -130],
          [-118, -112],
        ],
        14,
      ),
      ...frond(
        [
          [6, -54],
          [18, -100],
          [8, -140],
          [22, -178],
          [42, -184],
        ],
        14,
      ),
      ...frond(
        [
          [32, -50],
          [64, -86],
          [76, -124],
          [102, -142],
          [114, -124],
        ],
        14,
      ),
      pebble(-80, -112, 7),
      pebble(76, -124, 7),
    ),
    px('pad', 'body', 3, gel, ...pad(100, 52, 6), ...eyeRings(cairnEyes, 17)),
    px(
      'frondsN',
      'armN',
      5,
      { ...gel, role: 'hook' },
      ...frond(
        [
          [-14, -52],
          [-36, -94],
          [-40, -136],
          [-64, -160],
          [-82, -148],
        ],
        15,
      ),
      ...frond(
        [
          [18, -52],
          [36, -94],
          [32, -134],
          [52, -164],
          [70, -158],
        ],
        15,
      ),
      pebble(-38, -122, 7.5),
      pebble(34, -120, 7),
      pebble(10, -150, 6),
    ),
  ],
  eyes: { style: 'sleepy', at: cairnEyes, size: 24 },
  head: [14, -40],
  mouth: [4, -64],
  center: [0, -60],
  motion: motion('sway', 'slam', 0.3, 0.02),
  anatomy: ['tentacles', 'noLegs', 'roots'],
  k: 0.88,
  hook: 'an upside-down jelly settled flat on the soil like a pad, its frilled oral arms raised as ghostly fronds with pebbles caught in them',
});

export default {
  provenance: provenance('content/families/ulubell/brief.ts', 'P12', 2),
  arts: [ulubell, ulushroud, ulucairn],
} satisfies FormArtModule;
