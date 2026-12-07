import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  glowRim,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rayFrill,
  sub,
  tube,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'lampip';
/** Warm-yellow plates, dark plum legs and wing cases, a lemon lantern, a rose shield. */
const palette = { base: '#F2BE3C', second: '#3A2E3E', accent: '#FFF3A8', extra: '#D8604C' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A star of `n` points around (x, y): outer radius r, inner radius r * inner, turned by `rot`. */
function star(
  fill: 'accent' | 'extra' | 'base',
  x: number,
  y: number,
  r: number,
  n: number,
  inner = 0.62,
  rot = 0,
) {
  const d: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rr = i % 2 ? r * inner : r;
    d.push(r1(x + Math.cos(a) * rr), r1(y + Math.sin(a) * rr));
  }
  return po(fill, ...d);
}

/**
 * The lantern abdomen: a pale segmented bulb along `ang` (degrees) with segment seams, ending in
 * a star-pointed tip.
 */
function lantern(x: number, y: number, rx: number, ry: number, ang: number, segs = 2) {
  const a = (ang * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const tip: XY = [x - ux * rx * 0.95, y - uy * rx * 0.95];
  const out = [star('accent', tip[0], tip[1], ry * 0.9, 6, 0.6, ang + 30), el('accent', x, y, rx, ry, ang)];
  for (let i = 1; i <= segs; i++) {
    const t = rx * (0.55 - (i - 1) * 0.5);
    const cx = x + ux * t;
    const cy = y + uy * t;
    out.push(
      lw(
        `M${r1(cx - uy * ry * 0.85)} ${r1(cy + ux * ry * 0.85)}Q${r1(cx - ux * 6)} ${r1(cy - uy * 6)} ${r1(cx + uy * ry * 0.85)} ${r1(cy - ux * ry * 0.85)}`,
        0.6,
      ),
    );
  }
  return out;
}

/**
 * Light: a lemon ray frill of skin fanned behind the head (centre `c`, head radius `r`), larger
 * each stage, and a lit crown rim on the head.
 */
const frill = (c: XY, r: number, len: number, a0 = 110, a1 = 265, n = 5) =>
  px('frill', 'head', 5, { surface: 'gel' }, rayFrill('accent', [c[0] - r * 0.15, c[1]], r * 0.85, r + len, a0, a1, n));
const rim = (c: XY, r: number) => glowRim('accent', c[0], c[1], r, r, Math.max(8, r * 0.28), 200, 320);

/** A row of insect legs: hip, knee and foot for each, with tarsal hooks on the near side. */
const legs = (fill: 'second', rows: XY[][], r: number, hook: boolean) =>
  rows.flatMap((p) => jointLeg(fill, p, r, hook ? { hook: fill } : {}));

/** A segmented antenna: a thin base capsule and beads (serrated, as a firefly's). */
function antenna(a: XY, b: XY, r: number, beads: number) {
  const out = [ca('second', a[0], a[1], b[0], b[1], r, r * 0.8)];
  for (let i = 1; i <= beads; i++) {
    const t = i / (beads + 0.4);
    out.push(sub(ci('second', r1(a[0] + (b[0] - a[0]) * t), r1(a[1] + (b[1] - a[1]) * t), r * 1.15), 0.4));
  }
  return out;
}

/** A plated body tube along `pts`, with a seamed band across it at every inner point. */
function plated(pts: [number, number, number][], fill: 'base' | 'second', first: 'extra' | 'base') {
  const out = [pa(fill, tube(pts))];
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y, r] = pts[i] as [number, number, number];
    const [ax, ay] = pts[i - 1] as [number, number, number];
    const [bx, by] = pts[i + 1] as [number, number, number];
    const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    const f = i === pts.length - 2 ? first : fill;
    out.push(sub(el(f, x, y, r * 0.5, r * 1.02, ang), 0.45));
  }
  return out;
}

const lampip = form({
  id: 'lampip',
  family,
  plan: 'insect',
  cls: 'xs',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        'second',
        [
          [
            [34, -70],
            [52, -44],
            [56, -6],
          ],
          [
            [0, -52],
            [10, -28],
            [12, -6],
          ],
          [
            [-36, -46],
            [-34, -24],
            [-38, -6],
          ],
        ],
        5.5,
        false,
      ),
    ),
    px('lantern', 'tail1', 2, { surface: 'gel', role: 'hook' }, ...lantern(-80, -90, 30, 26, 50)),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.2 } },
      ...plated(
        [
          [-84, -56, 26],
          [-58, -48, 32],
          [-28, -46, 34],
          [2, -52, 35],
          [28, -68, 34],
          [46, -92, 31],
          [56, -118, 26],
        ],
        'base',
        'extra',
      ),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(
        'second',
        [
          [
            [44, -74],
            [66, -46],
            [72, -6],
          ],
          [
            [12, -50],
            [26, -26],
            [30, -6],
          ],
          [
            [-24, -42],
            [-20, -22],
            [-22, -6],
          ],
        ],
        6,
        true,
      ),
    ),
    frill([80, -126], 32, 30),
    pc(
      'head',
      'head',
      5,
      ...antenna([86, -150], [104, -184], 7, 2),
      ...antenna([70, -154], [70, -190], 7, 2),
      ci('base', 80, -126, 32),
      rim([80, -126], 32),
      ...claws(
        'second',
        [
          [100, -106],
          [94, -98],
        ],
        13,
        40,
        0.5,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [82, -132],
      [102, -132],
    ],
    size: 26,
    iris: 'second',
  },
  head: [80, -126],
  mouth: [104, -104],
  center: [-10, -62],
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a pale star-tipped lantern held up at the tail',
  dx: 10,
});

const P = (...v: number[]): XY[] => v.flatMap((x, i): XY[] => (i % 2 ? [] : [[x, v[i + 1] as number]]));

/** A wing case: a gold rim under a dark leaf, with a seam along the inner edge. */
const elytron = (a: XY, b: XY, w: number, bend: number) => [
  lf('base', a[0], a[1], b[0] - 4, b[1] + 2, w + 8, bend),
  sub(lf('second', a[0] + 2, a[1] + 2, b[0], b[1], w, bend), 0.5),
  lw(
    `M${a[0]} ${a[1] - w * 0.25}Q${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2 - w * 0.45)} ${b[0] + 8} ${b[1] - 2}`,
    0.6,
  ),
];

const lampbeam = form({
  id: 'lampbeam',
  family,
  plan: 'insect',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...legs(
        'second',
        [P(40, -84, 58, -50, 62, -6), P(6, -80, 14, -44, 10, -6), P(-24, -76, -40, -46, -46, -6)],
        6.5,
        false,
      ),
    ),
    px('wingF', 'wingF', 1, {}, ...elytron([10, -128], [-80, -170], 32, -6)),
    px('lantern', 'tail1', 2, { surface: 'gel', role: 'hook' }, ...lantern(-74, -62, 36, 28, -40, 3)),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.25 } },
      ...plated(
        [
          [-52, -76, 30],
          [-30, -88, 36],
          [-2, -98, 38],
          [24, -104, 34],
          [44, -108, 28],
        ],
        'base',
        'base',
      ),
    ),
    px('wing', 'wingN', 4, {}, ...elytron([30, -122], [-84, -114], 42, -10)),
    pc(
      'legs',
      'legFN',
      5,
      ...legs(
        'second',
        [P(54, -92, 76, -56, 82, -6), P(20, -86, 28, -46, 22, -6), P(-10, -84, -24, -48, -30, -6)],
        7,
        true,
      ),
    ),
    frill([82, -100], 30, 40, 100, 200, 5),
    pc(
      'head',
      'head',
      6,
      ...antenna([90, -120], [112, -186], 7, 4),
      ...antenna([76, -126], [80, -192], 7, 4),
      ci('base', 82, -100, 30),
      rim([82, -100], 30),
      ...claws('second', P(106, -84, 100, -76), 13, 40, 0.5),
    ),
    px(
      'shield',
      'crest',
      7,
      { surface: 'glossy' },
      pa('extra', 'M6 -112C8 -140 44 -152 70 -138C64 -128 60 -118 60 -108C40 -114 24 -114 6 -112Z'),
      sub(lf('base', 16, -122, 60, -136, 12, -4), 0.45),
    ),
  ],
  eyes: { style: 'bead', at: P(86, -100, 104, -101), size: 24 },
  head: [82, -100],
  mouth: [104, -80],
  center: [-6, -96],
  motion: motion('hover', 'swoop', 0.5, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a long lantern abdomen glowing below the wing cases, star-tipped',
  k: 0.96,
  dx: 2,
});

/** A veined hindwing: a pale membrane leaf with two vein lines. */
const hindwing = (a: XY, b: XY, w: number, bend: number) => [
  lf('accent', a[0], a[1], b[0], b[1], w, bend),
  lw(
    `M${a[0]} ${a[1]}Q${r1((a[0] + b[0]) / 2 + bend)} ${r1((a[1] + b[1]) / 2)} ${r1(a[0] + (b[0] - a[0]) * 0.9)} ${r1(a[1] + (b[1] - a[1]) * 0.9)}`,
    0.6,
  ),
  lw(
    `M${r1(a[0] + (b[0] - a[0]) * 0.4)} ${r1(a[1] + (b[1] - a[1]) * 0.4)}l${r1(w * 0.3)} ${r1(w * 0.4)}`,
    0.6,
  ),
];

const lampcrown = form({
  id: 'lampcrown',
  legacyOffset: true,
  family,
  plan: 'insect',
  cls: 'm',
  palette,
  pieces: [
    px('hindF', 'wingF', 0, { surface: 'gel' }, ...hindwing([-4, -150], [-56, -222], 34, -8)),
    pc(
      'legsF',
      'legFF',
      1,
      ...legs('second', [P(20, -96, 40, -60, 44, -6), P(-12, -88, -22, -50, -28, -6)], 7, false),
    ),
    px('elytraF', 'wingF', 1, {}, ...elytron([0, -150], [-30, -244], 34, 8)),
    px('lantern', 'tail1', 2, { surface: 'gel', role: 'hook' }, ...lantern(-64, -66, 42, 32, -58, 3)),
    px(
      'body',
      'body',
      3,
      { surface: 'glossy', belly: { fill: 'second', depth: 0.25 } },
      ...plated(
        [
          [-46, -76, 34],
          [-26, -100, 40],
          [-4, -120, 40],
          [18, -138, 36],
          [36, -154, 30],
        ],
        'base',
        'base',
      ),
    ),
    px('hind', 'wingN', 4, { surface: 'gel' }, ...hindwing([-10, -134], [-90, -180], 34, -8)),
    px('elytra', 'wingN', 5, {}, ...elytron([10, -140], [-64, -222], 38, 10)),
    pc(
      'legs',
      'legFN',
      6,
      ...legs('second', [P(32, -110, 56, -76, 62, -6), P(0, -96, -6, -54, -10, -6)], 7.5, true),
      ...legs('second', [P(50, -140, 82, -122, 100, -138)], 7, true),
    ),
    px(
      'crown',
      'crest',
      7,
      { surface: 'gel', role: 'feature' },
      star('accent', 40, -196, 58, 5, 0.45, -90),
      sub(star('base', 40, -196, 36, 5, 0.5, -90), 0.45),
    ),
    frill([86, -156], 32, 46, 95, 200, 5),
    pc(
      'head',
      'head',
      8,
      ...antenna([96, -182], [124, -226], 7.5, 3),
      ci('base', 86, -156, 32),
      rim([86, -156], 32),
      ...claws('second', P(112, -138, 106, -130), 14, 40, 0.5),
    ),
    px(
      'shield',
      'crest',
      9,
      { surface: 'glossy' },
      pa('extra', 'M10 -160C12 -192 50 -206 76 -190C68 -180 64 -170 64 -158C44 -164 28 -164 10 -160Z'),
      sub(lf('base', 20, -172, 64, -188, 12, -4), 0.45),
    ),
  ],
  eyes: { style: 'keen', at: P(90, -154, 108, -155), size: 24, iris: 'extra' },
  head: [86, -156],
  mouth: [112, -134],
  center: [-6, -120],
  motion: motion('hover', 'swoop', 0.4, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a great star-tipped lantern; the rose shield flares into a glowing star crown',
  k: 0.93,
  dx: -2,
});

export default {
  provenance: provenance('content/families/lampip/brief.ts', 'P08', 1),
  arts: [lampip, lampbeam, lampcrown],
} satisfies FormArtModule;
