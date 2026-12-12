import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  el,
  form,
  hemBand,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'ulubell';
/** Lavender bell, frost-white rim and oral arms, rose psychic rings, deep violet inner seams. */
const palette = {
  base: '#B9A7E0',
  second: '#EEE8FA',
  accent: '#D86AB4',
  extra: '#6A5A9E',
};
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
  flare = false,
  inner: 'extra' | null = 'extra',
): Prim[] {
  // A dome, or (flare) a true bell: a narrow round crown over sides that flare out to the rim.
  let d = flare
    ? `M${P(t, -w, 0)}C${P(t, -w * 0.7, -h * 0.1)} ${P(t, -w * 0.6, -h * 0.42)} ${P(t, -w * 0.6, -h * 0.66)}C${P(t, -w * 0.6, -h * 1.04)} ${P(t, w * 0.6, -h * 1.04)} ${P(t, w * 0.6, -h * 0.66)}C${P(t, w * 0.6, -h * 0.42)} ${P(t, w * 0.7, -h * 0.1)} ${P(t, w, 0)}`
    : `M${P(t, -w, 0)}C${P(t, -w * 1.04, -h * 0.72)} ${P(t, -w * 0.62, -h)} ${P(t, 0, -h)}C${P(t, w * 0.62, -h)} ${P(t, w * 1.04, -h * 0.72)} ${P(t, w, 0)}`;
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
  if (frost && flare)
    // The flared bell shows a frost-white crown and, through the open rim, its deep violet
    // inner bell: a dark band just above the lobes, so the bell reads by value at 48 px.
    out.push(
      mk(
        pa(
          frost,
          `M${P(t, -w * 0.62, -h * 0.6)}C${P(t, -w * 0.6, -h * 1.02)} ${P(t, w * 0.6, -h * 1.02)} ${P(t, w * 0.62, -h * 0.6)}Q${P(t, 0, -h * 0.72)} ${P(t, -w * 0.62, -h * 0.6)}Z`,
        ),
      ),
    );
  if (frost && flare && inner) out.push(mk(el(inner, ...t(0, -h * 0.04), R(w * 0.84), R(h * 0.11))));
  else if (frost)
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
 * A lock of the lion's-mane curtain: a wavy lavender tress from (x, y) on the rim down to (ex, ey),
 * `w` thick at the root and tapering, swinging `amp` side to side, with hair strands along it and a
 * tip that curls into a ghostly wisp.
 */
function lock(x: number, y: number, ex: number, ey: number, w: number, amp: number): Prim[] {
  const n = 6;
  const len = Math.hypot(ex - x, ey - y) || 1;
  const nx = (ey - y) / len;
  const ny = -(ex - x) / len;
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s = Math.sin(t * Math.PI * 2.2) * amp * t;
    pts.push([R(x + (ex - x) * t + nx * s), R(y + (ey - y) * t + ny * s), Math.max(5.6, w * (1 - 0.6 * t))]);
  }
  const [cx, cy] = pts[n] as [number, number, number];
  const strand = (k: number) =>
    lw(
      `M${pts
        .slice(0, n)
        .map(([px0, py0, pr]) => `${R(px0 + nx * pr * k)} ${R(py0 + ny * pr * k)}`)
        .join('L')}`,
      0.45,
    );
  return [pa('base', tube(pts)), ci('base', R(cx - nx * 6), R(cy - ny * 6), 7), strand(0.1)];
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

const tB = frame(8, -130, 16);
const bellEyes: XY[] = [tB(-50, 0), tB(50, 2)];
/** The tentacles and oral arms stream further back than the bell leans, as it drifts forward. */
const tT = frame(8, -130, 32);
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
      ...wisp(tT, [
        [-74, -4, 7],
        [-86, 34, 6],
        [-70, 70, 5.5],
        [-92, 98, 5],
        [-108, 90, 5],
        [-104, 74, 5],
      ]),
      ...wisp(tT, [
        [-44, -4, 7],
        [-54, 40, 6],
        [-38, 76, 5.5],
        [-52, 106, 5],
        [-72, 104, 5],
      ]),
      ...wisp(tT, [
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
        tT,
        [
          [-16, -20],
          [-26, 24],
          [-18, 50],
          [-32, 76],
        ],
        15,
      ),
    ),
    px('bell', 'body', 4, gel, ...bell(tB, 82, 112, 8, 10, 'second', true), ...eyeRings(bellEyes, 13)),
    pc(
      'oralN',
      'armN',
      2,
      ...ruffle(
        tT,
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
      ...wisp(tT, [
        [40, -14, 7],
        [56, 36, 6],
        [42, 74, 5.5],
        [58, 104, 5],
        [78, 98, 5],
        [80, 80, 5],
      ]),
      ...wisp(tT, [
        [66, -16, 7],
        [96, 28, 6],
        [90, 60, 5.5],
        [110, 80, 5],
        [118, 64, 5],
      ]),
    ),
  ],
  eyes: { style: 'bead', at: bellEyes, size: 20 },
  head: tB(30, -50),
  mouth: tB(0, 20),
  center: tB(0, -50),
  k: 0.96,
  dx: 12,
  dy: -3,
  motion: motion('hover', 'strike', 0.35, 0.05),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'a frosted bell with rose eye-rings, trailing tentacles that curl into wisps',
});

/*
 * Ulushroud: grown into a lion's-mane jelly. The bell flattens into a wide saucer with deep rim
 * lobes, and a dense curtain of hair-fine tentacles in locks streams down and back as it drifts,
 * framing long frost-white oral curtains; every lock ends in a curled wisp.
 */
/** World points (identity frame). */
const I: T = (x, y) => [x, y];
const tS = frame(14, -170, 10);
const shroudEyes: XY[] = [tS(-56, 2), tS(52, 4)];
const mane = (list: [number, number, number, number, number, number][]) =>
  list.flatMap(([x, y, ex, ey, w, a]) => {
    const [sx, sy] = tS(x, y);
    return lock(sx, sy, ex, ey, w, a);
  });
const ulushroud = form({
  id: 'ulushroud',
  family,
  plan: 'tentacled',
  cls: 'm',
  palette,
  pieces: [
    px(
      'maneF',
      'tail1',
      1,
      gel,
      ...mane([
        [-84, 0, -118, -46, 9, 10],
        [-50, 4, -108, -8, 9, 12],
        [-14, 6, -76, 0, 9, 12],
        [24, 6, -40, -4, 9, 12],
      ]),
    ),
    pc(
      'oral',
      'armF',
      2,
      ...ruffle(
        I,
        [
          [8, -150],
          [-6, -110],
          [-24, -74],
          [-36, -38],
          [-56, -14],
        ],
        17,
      ),
    ),
    px('bell', 'body', 4, gel, ...bell(tS, 104, 62, 10, 12), ...eyeRings(shroudEyes, 12)),
    px(
      'maneN',
      'tail2',
      5,
      { ...gel, role: 'hook' },
      ...mane([
        [-72, 8, -122, -84, 8, 8],
        [-34, 10, -96, -34, 9, 12],
        [6, 12, -54, -14, 9, 12],
        [48, 10, -14, -22, 9, 12],
        [86, 4, 34, -50, 8, 10],
      ]),
    ),
  ],
  eyes: { style: 'bead', at: shroudEyes, size: 20 },
  head: tS(0, -30),
  mouth: tS(0, 30),
  center: tS(0, -20),
  k: 0.94,
  dx: 8,
  dy: -10,
  motion: motion('hover', 'strike', 0.28, 0.05),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: "a wide saucer bell over a lion's-mane curtain of hair-fine tentacles streaming back, each lock curling into a wisp",
});

/** Ulufrond: lavender pad, frost-white fronds, rose rings, ochre pebbles and soil. */
const cairnPalette = {
  base: '#B4A0DC',
  second: '#EEE8FA',
  accent: '#D86AB4',
  extra: '#B39A72',
};
const stone = { surface: 'stone' } as const;
/** A pebble or soil grain caught in a frond (sub-part). */
const pebble = (x: number, y: number, r: number) => sub(ci('extra', x, y, r), 0.45);

/*
 * Ulufrond: the jelly has come down onto the island soil. Its bell still stands, but it has
 * grown a crust of soil strata and set stones, and its tentacles spread over the ground like roots
 * that grip the soil, each tip still curling into a wisp; the frilled oral arms hang to the
 * ground with pebbles caught in them.
 */
const tC = frame(0, -46, 0);
const cairnEyes: XY[] = [tC(-60, 2), tC(60, 2)];
/** A rooting tentacle over the ground through world points [x, y, radius], tip curled up. */
const root = (pts: [number, number, number][]) => wisp(I, pts);
const ulufrond = form({
  id: 'ulufrond',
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
      pa('extra', 'M-122 0C-108 -10 -66 -13 0 -13C66 -13 108 -10 122 0Z'),
      sub(el('extra', -100, -10, 13, 8, -10), 0.5),
      sub(el('extra', 104, -10, 12, 8, 12), 0.5),
    ),
    px(
      'rootsF',
      'armF',
      1,
      gel,
      ...root([
        [-40, -40, 9],
        [-78, -26, 8],
        [-104, -12, 7],
        [-124, -18, 6],
        [-120, -34, 6],
      ]),
      ...root([
        [40, -40, 9],
        [80, -26, 8],
        [106, -12, 7],
        [124, -20, 6],
        [118, -36, 6],
      ]),
    ),
    px(
      'bell',
      'body',
      3,
      gel,
      ...bell(tC, 92, 128, 8, 10, null, true, null),
      // Terra: a crust of soil caked round the flared skirt of the bell, with set stones in it.
      hemBand('extra', -96, 96, -70, 30, { n: 6, h: 9, jag: true }),
      sub(el('extra', -40, -66, 14, 10, -14), 0.45),
      sub(el('extra', 30, -68, 12, 9, 10), 0.45),
      ...eyeRings(cairnEyes, 13),
    ),
    px(
      'roots',
      'armN',
      4,
      gel,
      ...root([
        [-60, -36, 9],
        [-70, -14, 8],
        [-92, -6, 7],
        [-106, -14, 6],
      ]),
      ...root([
        [60, -36, 9],
        [72, -14, 8],
        [94, -6, 7],
        [108, -14, 6],
      ]),
    ),
    px(
      'oral',
      'armN',
      5,
      { ...gel, role: 'hook' },
      ...ruffle(
        I,
        [
          [-14, -44],
          [-24, -28],
          [-18, -12],
        ],
        14,
      ),
      ...ruffle(
        I,
        [
          [16, -44],
          [26, -28],
          [20, -12],
        ],
        14,
      ),
      pebble(-30, -20, 8),
      pebble(32, -22, 7.5),
      pebble(2, -14, 7),
    ),
  ],
  eyes: { style: 'bead', at: cairnEyes, size: 21 },
  head: tC(0, -70),
  mouth: [0, -30],
  center: tC(0, -60),
  motion: motion('sway', 'slam', 0.3, 0.02),
  anatomy: ['tentacles', 'noLegs', 'roots'],
  k: 0.9,
  hook: 'a stone-crusted jelly bell standing on the soil, its tentacles spread over the ground like roots that curl into wisps',
});

export default {
  provenance: provenance('content/families/ulubell/brief.ts', 'art2-d', 4),
  arts: growingStages([ulubell, ulushroud, ulufrond], ['uluchime', 0, 0.8086, 10, 0, 'm']),
} satisfies FormArtModule;
