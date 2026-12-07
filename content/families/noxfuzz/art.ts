import type { ArtPiece, EyeSpec, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lw,
  mk,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'noxfuzz';
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
type E = [number, number, number, number, number];
/** Velvet purple, deep plum legs, poison-green bristles, pink toe tips. */
const palette = { base: '#A23FB0', second: '#3B1F4A', accent: '#9EE34B', extra: '#F7B3D2' };
/** Basalt branch: dark basalt, ash grey, ember orange, yellow glow. */
const cinder = { base: '#3A2F42', second: '#9A8F98', accent: '#FF8A2A', extra: '#FFD45A' };
const r = Math.round;

/** Leg lists as flat numbers, four points each: hip, knee, ankle, foot. */
const q = (...v: number[]): XY[][] => {
  const out: XY[][] = [];
  for (let i = 0; i < v.length; i += 8)
    out.push([0, 2, 4, 6].map((j): XY => [v[i + j] as number, v[i + j + 1] as number]));
  return out;
};

interface LegStyle {
  fill: S;
  knee: S | null;
  tip: S;
  r: number;
}

/**
 * A segmented tarantula leg (femur, tibia, tarsus) tapering from `s.r` to `min`, the later
 * segments overlapping at fine joint seams, with a knee ring, a tarsal claw tip and optionally a
 * hair tuft on the femur. Feet on the ground rest their rounded end on the ground line.
 */
function leg(p0: XY[], s: LegStyle, min: number, hairy: S | null): Prim[] {
  const p = p0.map(([x, y]): XY => [x, y > -12 ? -min : y]);
  const out: Prim[] = [];
  for (let i = 0; i + 1 < p.length; i++) {
    const a = p[i] as XY;
    const b = p[i + 1] as XY;
    const r0 = Math.max(min, s.r * (1 - 0.14 * i));
    const r1 = Math.max(min, s.r * (1 - 0.14 * (i + 1)));
    const c: Prim = { k: 'capsule', d: [a[0], a[1], b[0], b[1], r0, r1], fill: s.fill };
    out.push(i === 0 ? c : sub(c, 0.45));
  }
  if (s.knee) {
    const k = p[1] as XY;
    out.push(sub(ci(s.knee, k[0], k[1], Math.max(min + 0.5, s.r * 0.95)), 0.45));
  }
  const f = p[p.length - 1] as XY;
  const g = p[p.length - 2] as XY;
  const dir = f[0] >= g[0] ? 1 : -1;
  if (f[1] > -24) out.push(sub(el(s.tip, f[0] + dir * min * 0.6, -min, min * 1.5, min), 0.4));
  else out.push(...claws(s.tip, [[f[0], f[1] - min * 0.4]], min * 2.2, dir === 1 ? 70 : 110, dir * 0.2));
  if (hairy) {
    const [a, b] = [p[0], p[1]] as [XY, XY];
    const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const n: XY = [((b[1] - a[1]) / d) * 14, (-(b[0] - a[0]) / d) * 14];
    const up = n[1] < 0 ? 1 : -1;
    out.push(sub(tuft(hairy, m, [r(m[0] + n[0] * up), r(m[1] + n[1] * up)], 3, 14), 0.4));
  }
  return out;
}

interface Spider {
  id: string;
  cls: 'xs' | 's' | 'm';
  pal: typeof palette;
  abd: E;
  car: E;
  near: XY[][];
  far: XY[][];
  leg: LegStyle;
  /** Indices of near legs with a hair tuft on the femur. */
  hairy?: number[];
  hair: S;
  tufts: [XY, XY, number, number][];
  /** Pointed (flame) tufts instead of soft locks. */
  sharp?: boolean;
  abdFill: S;
  abdMark: Prim[];
  abdMarking?: ArtPiece['marking'];
  /** Two tiny side eyes beside the main pair. */
  small: [XY, XY];
  eyes: EyeSpec;
  /** Chelicera centre and size (fangs bared on later stages). */
  jaw?: [number, number, number];
  palp?: XY[];
  mane?: [XY, XY, number, number][];
  hook: string;
  attack: 'pounce' | 'slam';
  k: number;
  dx?: number;
}

function spider(o: Spider) {
  const min = r((5.2 / o.k) * 10) / 10;
  const [ax, ay, arx, ary, arot] = o.abd;
  const [cx, cy, crx, cry, crot] = o.car;
  const head: Prim[] = [
    el('base', cx, cy, crx, cry, crot),
    sub(el('base', cx - crx * 0.2, cy - cry * 0.55, crx * 0.55, cry * 0.4, crot), 0.45),
    lw(
      `M${r(cx - crx * 0.85)} ${r(cy + cry * 0.3)}Q${cx} ${r(cy + cry * 0.8)} ${r(cx + crx * 0.8)} ${r(cy + cry * 0.4)}`,
      0.7,
    ),
    ...o.small.map(([x, y]) => sub(ci('second', x, y, min + 0.6), 0.4)),
  ];
  const front: Prim[] = [];
  if (o.palp) front.push(...leg(o.palp, { ...o.leg, knee: null, r: o.leg.r * 0.85 }, min, null));
  if (o.jaw) {
    const [jx, jy, js] = o.jaw;
    front.push(
      sub(el('base', jx, jy, js * 0.8, js, 14), 0.5),
      ...claws(
        o.pal === cinder ? 'accent' : 'second',
        [[jx + js * 0.2, jy + js * 0.75]],
        js * 1.2,
        100,
        -0.45,
      ),
    );
  }
  const pieces: ArtPiece[] = [
    px('legsF', 'legBF', 1, {}, ...o.far.flatMap((p) => leg(p, { ...o.leg, knee: null }, min, null))),
    px(
      'bristles',
      'body',
      2,
      { role: 'hook' },
      ...o.tufts.map(([b, t, n, s]) => tuft('accent', b, t, n, s, !o.sharp)),
    ),
    px(
      'abdomen',
      'body',
      3,
      { surface: 'fur', ...(o.abdMarking ? { marking: o.abdMarking } : {}) },
      el(o.abdFill, ax, ay, arx, ary, arot),
      sub(
        tuft(o.abdFill, [ax - arx * 0.7, ay + ary * 0.2], [ax - arx * 1.12, ay + ary * 0.35], 3, ary * 0.6),
        0.45,
      ),
      ...o.abdMark,
    ),
    px(
      'legs',
      'legBN',
      4,
      {},
      ...o.near.flatMap((p, i) => leg(p, o.leg, min, o.hairy?.includes(i) ? o.hair : null)),
    ),
  ];
  if (o.mane)
    pieces.push(
      px('mane', 'head', 5, { role: 'feature' }, ...o.mane.map(([b, t, n, s]) => tuft('accent', b, t, n, s))),
    );
  pieces.push(px('head', 'head', 6, { surface: 'fur' }, ...head, ...front));
  return form({
    id: o.id,
    family,
    batch: 'P10',
    plan: 'arachnid',
    cls: o.cls,
    palette: o.pal,
    surface: 'fur',
    pieces,
    eyes: o.eyes,
    head: [cx, cy],
    mouth: o.jaw ? [o.jaw[0], o.jaw[1]] : [cx + crx, cy + cry * 0.4],
    center: [ax, ay],
    motion: motion('breathe', o.attack, 0.55, 0.03),
    anatomy: ['legs', 'jaws'],
    hook: o.hook,
    k: o.k,
    dx: o.dx ?? 0,
  });
}

const plumLeg: LegStyle = { fill: 'second', knee: 'base', tip: 'extra', r: 6 };

const noxfuzz = spider({
  id: 'noxfuzz',
  cls: 'xs',
  pal: palette,
  abd: [-48, -96, 62, 56, -10],
  car: [40, -66, 40, 30, -4],
  near: q(
    60,
    -52,
    100,
    -112,
    120,
    -62,
    122,
    -8,
    44,
    -46,
    64,
    -118,
    84,
    -60,
    82,
    -8,
    22,
    -44,
    0,
    -96,
    -16,
    -50,
    -22,
    -8,
    10,
    -46,
    -36,
    -74,
    -66,
    -40,
    -82,
    -8,
  ),
  far: q(
    54,
    -58,
    86,
    -128,
    106,
    -70,
    104,
    -8,
    38,
    -56,
    44,
    -132,
    60,
    -70,
    56,
    -8,
    20,
    -56,
    -10,
    -110,
    -36,
    -60,
    -44,
    -8,
  ),
  leg: plumLeg,
  hairy: [1, 2],
  hair: 'second',
  tufts: [
    [[-34, -140], [-30, -178], 3, 30],
    [[-72, -130], [-92, -164], 3, 30],
    [[-100, -100], [-124, -112], 3, 24],
  ],
  abdFill: 'base',
  abdMark: [],
  abdMarking: { kind: 'stripes', fill: 'second', n: 3, size: 0.1, angle: -24 },
  small: [
    [26, -84],
    [68, -88],
  ],
  eyes: {
    style: 'round',
    at: [
      [42, -76],
      [60, -78],
    ],
    size: 22,
    iris: 'accent',
  },
  hook: 'poison-green bristle tufts sprouting from a fuzzy purple abdomen',
  attack: 'pounce',
  k: 0.92,
  dx: -2,
});

const noxbristle = spider({
  id: 'noxbristle',
  cls: 's',
  pal: palette,
  abd: [-54, -104, 58, 48, -16],
  car: [34, -82, 36, 26, -10],
  near: q(
    52,
    -72,
    86,
    -146,
    116,
    -156,
    126,
    -126,
    40,
    -66,
    66,
    -146,
    92,
    -80,
    96,
    -8,
    20,
    -64,
    -4,
    -130,
    -24,
    -70,
    -30,
    -8,
    8,
    -66,
    -40,
    -96,
    -76,
    -56,
    -100,
    -8,
  ),
  far: q(
    46,
    -78,
    70,
    -168,
    102,
    -178,
    114,
    -150,
    32,
    -76,
    42,
    -158,
    66,
    -90,
    62,
    -8,
    16,
    -76,
    -14,
    -140,
    -40,
    -80,
    -52,
    -8,
  ),
  leg: { ...plumLeg, r: 6.5 },
  hairy: [1, 2],
  hair: 'second',
  tufts: [
    [[-16, -140], [-10, -176], 3, 26],
    [[-46, -148], [-52, -188], 3, 30],
    [[-80, -138], [-102, -170], 3, 28],
    [[-104, -110], [-126, -126], 3, 24],
  ],
  abdFill: 'base',
  abdMark: [],
  abdMarking: { kind: 'stripes', fill: 'second', n: 4, size: 0.09, angle: -24 },
  small: [
    [22, -98],
    [60, -102],
  ],
  eyes: {
    style: 'round',
    at: [
      [36, -92],
      [52, -94],
    ],
    size: 21,
    iris: 'accent',
  },
  palp: [
    [62, -70],
    [84, -86],
    [96, -60],
  ],
  jaw: [62, -60, 11],
  hook: 'four green bristle tufts along the abdomen; front legs raised to warn',
  attack: 'pounce',
  k: 0.9,
  dx: -4,
});

const noxdread = spider({
  id: 'noxdread',
  cls: 'm',
  pal: palette,
  abd: [-58, -100, 62, 54, -8],
  car: [36, -94, 42, 30, -14],
  near: q(
    58,
    -82,
    96,
    -158,
    126,
    -160,
    128,
    -124,
    44,
    -74,
    80,
    -152,
    108,
    -84,
    112,
    -8,
    24,
    -72,
    0,
    -146,
    -24,
    -80,
    -28,
    -8,
    10,
    -72,
    -46,
    -108,
    -88,
    -62,
    -112,
    -8,
  ),
  far: q(
    52,
    -92,
    76,
    -184,
    110,
    -196,
    122,
    -164,
    36,
    -90,
    54,
    -172,
    80,
    -96,
    78,
    -8,
    18,
    -90,
    -16,
    -156,
    -48,
    -90,
    -62,
    -8,
  ),
  leg: { ...plumLeg, r: 7 },
  hairy: [1, 2, 3],
  hair: 'second',
  tufts: [
    [[-30, -142], [-28, -182], 3, 30],
    [[-68, -146], [-84, -186], 3, 32],
    [[-104, -120], [-128, -144], 3, 28],
  ],
  abdFill: 'base',
  abdMark: [],
  abdMarking: { kind: 'stripes', fill: 'second', n: 4, size: 0.09, angle: -20 },
  small: [
    [22, -112],
    [66, -118],
  ],
  eyes: {
    style: 'stern',
    at: [
      [40, -106],
      [56, -110],
    ],
    size: 22,
    iris: 'accent',
  },
  palp: [
    [66, -82],
    [92, -104],
    [106, -74],
  ],
  jaw: [68, -70, 16],
  mane: [
    [[8, -112], [-12, -146], 4, 36],
    [[34, -120], [38, -152], 3, 28],
  ],
  hook: 'green bristle tufts on the abdomen and a bristle mane over the carapace, fangs bared',
  attack: 'slam',
  k: 0.88,
  dx: 2,
});

/** Glowing fissures across the ash abdomen. */
const cracks = [
  mk(
    pa(
      'accent',
      tube([
        [-90, -116, 6],
        [-74, -98, 6],
        [-80, -82, 6],
        [-62, -62, 5.8],
      ]),
    ),
  ),
  mk(
    pa(
      'accent',
      tube([
        [-44, -134, 6],
        [-32, -112, 6],
        [-42, -94, 6],
        [-26, -70, 5.8],
      ]),
    ),
  ),
];

const noxcinder = spider({
  id: 'noxcinder',
  cls: 'm',
  pal: cinder,
  abd: [-50, -84, 68, 54, -4],
  car: [42, -62, 40, 28, -4],
  near: q(
    62,
    -50,
    98,
    -124,
    124,
    -66,
    126,
    -8,
    46,
    -44,
    68,
    -128,
    90,
    -60,
    90,
    -8,
    26,
    -42,
    2,
    -112,
    -22,
    -54,
    -30,
    -8,
    12,
    -44,
    -40,
    -86,
    -80,
    -44,
    -104,
    -8,
  ),
  far: q(
    56,
    -56,
    86,
    -142,
    108,
    -72,
    108,
    -8,
    40,
    -54,
    46,
    -146,
    64,
    -72,
    60,
    -8,
    22,
    -54,
    -12,
    -124,
    -44,
    -66,
    -56,
    -8,
  ),
  leg: { fill: 'base', knee: 'accent', tip: 'extra', r: 7 },
  hairy: [1, 2],
  hair: 'accent',
  tufts: [
    [[-20, -128], [-14, -176], 3, 34],
    [[-56, -134], [-64, -186], 3, 36],
    [[-92, -116], [-120, -150], 3, 32],
  ],
  sharp: true,
  abdFill: 'second',
  abdMark: cracks,
  small: [
    [28, -78],
    [70, -82],
  ],
  eyes: {
    style: 'stern',
    at: [
      [44, -72],
      [60, -74],
    ],
    size: 22,
    iris: 'extra',
  },
  palp: [
    [70, -50],
    [94, -64],
    [106, -38],
  ],
  jaw: [70, -42, 14],
  hook: 'ember-tipped hair tufts and glowing cracks on an ash-grey abdomen, ember-jointed basalt legs',
  attack: 'slam',
  k: 0.9,
});

export default {
  provenance: provenance('content/families/noxfuzz/brief.ts', 'P10', 1),
  arts: [noxfuzz, noxbristle, noxdread, noxcinder],
} satisfies FormArtModule;
