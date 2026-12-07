import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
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
  tuft,
} from '../../art/plans/kit';

const family = 'oozeskip';
type XY = [number, number];
type P3 = [number, number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
/** Olive skin, pale mud cream, blue sail spots (water), an orange sail rim. */
const palette = { base: '#8FA05A', second: '#E6D6A8', accent: '#3B8FE0', extra: '#E86A3C' };
/** Sulphur branch: lichen olive-grey, pale mineral, sulphur crystals, poison violet. */
const crustPal = { base: '#7B8560', second: '#D8D0B4', accent: '#E6D33A', extra: '#8C5AA8' };
const r = Math.round;

/**
 * The sail dorsal fin from the rear base `a` up to the top `t` and down to the front base `b`: a rim
 * in `rim`, the membrane inset over it, fin rays and spots.
 */
function sail(a: XY, t: XY, b: XY, rim: S, spot: S, spots: XY[]): Prim[] {
  const d = (dy: number) =>
    `M${a[0]} ${a[1]}C${r(a[0] - 8)} ${r(t[1] + 30 + dy)} ${r(t[0] - 24)} ${r(t[1] + dy)} ${t[0]} ${t[1] + dy}C${r(t[0] + 30)} ${r(t[1] + dy)} ${r(b[0] + 4)} ${r(b[1] - 30)} ${b[0]} ${b[1]}Z`;
  const rays: Prim[] = [0.25, 0.5, 0.75].map((f) => {
    const x = r(a[0] + (b[0] - a[0]) * f);
    const y = r(a[1] + (b[1] - a[1]) * f);
    return lw(`M${x} ${y}L${r(x + (t[0] - x) * 0.85 + 6 * (f - 0.5))} ${r(y + (t[1] + 10 - y) * 0.85)}`, 0.6);
  });
  return [pa(rim, d(0)), mk(pa('base', d(9))), ...rays, ...spots.map(([x, y]) => mk(ci(spot, x, y, 6)))];
}

/** A fan of fin rays from `c` between angles a0 and a1 (degrees, 0 = right, 90 = down), scalloped. */
function fan(fill: S, c: XY, R: number, a0: number, a1: number, n: number): Prim[] {
  const pts: number[] = [c[0], c[1]];
  const rays: Prim[] = [];
  for (let i = 0; i <= 2 * n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (2 * n)) * Math.PI) / 180;
    const rr = i % 2 ? R * 0.84 : R;
    pts.push(r(c[0] + Math.cos(a) * rr), r(c[1] + Math.sin(a) * rr));
    if (i % 2 === 0 && i > 0 && i < 2 * n)
      rays.push(
        lw(
          `M${r(c[0] + Math.cos(a) * R * 0.3)} ${r(c[1] + Math.sin(a) * R * 0.3)}L${r(c[0] + Math.cos(a) * R * 0.86)} ${r(c[1] + Math.sin(a) * R * 0.86)}`,
          0.55,
        ),
      );
  }
  return [po(fill, ...pts), ...rays];
}

interface Fish {
  id: string;
  cls: 'xs' | 's' | 'm';
  pal: typeof palette;
  body: P3[];
  head: [number, number, number, number, number];
  bulbs: [XY, XY, number];
  eyes: { style: 'round' | 'stern'; size: number };
  mouth: [number, number, number];
  gill: string;
  sail: [XY, XY, XY, S, S, XY[]];
  shards?: Prim[];
  pect: [XY, XY, number, number, number];
  pectF: [XY, XY, number, number, number];
  caudal: [XY, number, number, number];
  dorsal: [XY, XY, number];
  extra?: ReturnType<typeof px>[];
  surface: 'glossy' | 'stone';
  hook: string;
  attack: 'pounce' | 'slam';
  k: number;
  dx?: number;
}

/** A pectoral fin: a short fleshy lobe and a rayed fan propped on the ground. */
const pectFin = ([s, c, R, a0, a1]: [XY, XY, number, number, number]) => [
  ca('base', s[0], s[1], c[0], c[1], R * 0.42, R * 0.36),
  ...fan('base', c, R, a0, a1, 3).map((p, i) => (i === 0 ? sub(p, 0.5) : p)),
];

function fish(o: Fish) {
  const [hx, hy, hrx, hry, hrot] = o.head;
  const [b1, b2, br] = o.bulbs;
  const [mx, my, ml] = o.mouth;
  const [cc, cR, ca0, ca1] = o.caudal;
  const crust = o.pal === crustPal;
  return form({
    id: o.id,
    family,
    batch: 'P10',
    plan: 'pinniped',
    cls: o.cls,
    palette: o.pal,
    surface: o.surface,
    pieces: [
      pc('pectF', 'legFF', 1, ...pectFin(o.pectF)),
      pc(
        'tail',
        'tail1',
        1,
        ...fan('base', cc, cR, ca0, ca1, 3),
        sub(lf('base', o.dorsal[0][0], o.dorsal[0][1], o.dorsal[1][0], o.dorsal[1][1], o.dorsal[2], -3), 0.5),
      ),
      px('sail', 'body', 2, { role: 'hook' }, ...sail(...o.sail), ...(o.shards ?? [])),
      px(
        'body',
        'body',
        3,
        {
          surface: o.surface,
          belly: { fill: 'second', depth: 0.26 },
          marking: {
            kind: 'spots',
            fill: crust ? 'extra' : 'accent',
            n: 6,
            size: 0.05,
            seed: 4,
            area: [0.1, 0.05, 0.7, 0.45],
          },
        },
        pa('base', tube(o.body)),
        el('base', hx, hy, hrx, hry, hrot),
      ),
      ...(o.extra ?? []),
      px(
        'head',
        'head',
        5,
        { surface: o.surface },
        sub(ci('base', b1[0], b1[1], br), 0.5),
        sub(ci('base', b2[0], b2[1], br), 0.5),
        lw(o.gill, 0.8),
        lw(`M${mx} ${my}Q${r(mx - ml * 0.45)} ${r(my + ml * 0.16)} ${r(mx - ml)} ${r(my + ml * 0.1)}`, 0.9),
        lw(
          `M${r(mx - ml * 0.94)} ${r(my - ml * 0.06)}Q${r(mx - ml * 1.08)} ${r(my + ml * 0.1)} ${r(mx - ml * 0.94)} ${r(my + ml * 0.24)}`,
          0.6,
        ),
      ),
      pc('pect', 'legFN', 6, ...pectFin(o.pect), sub(el('base', o.body[2]?.[0] ?? 0, -9, 15, 8, -10), 0.5)),
    ],
    eyes: { style: o.eyes.style, at: [b1, b2], size: o.eyes.size, iris: 'accent' },
    head: [hx, hy],
    mouth: [mx, my],
    center: [o.body[2]?.[0] ?? 0, o.body[2]?.[1] ?? -40],
    motion: motion(o.cls === 'm' ? 'breathe' : 'bob', o.attack, 0.5, 0.035),
    anatomy: ['fins', 'jaws', 'tail'],
    hook: o.hook,
    k: o.k,
    dx: o.dx ?? 0,
  });
}

const oozeskip = fish({
  id: 'oozeskip',
  cls: 'xs',
  pal: palette,
  body: [
    [-104, -18, 6],
    [-72, -24, 14],
    [-34, -34, 24],
    [4, -42, 30],
    [40, -46, 32],
  ],
  head: [70, -46, 44, 30, -4],
  bulbs: [[56, -78], [78, -80], 15],
  eyes: { style: 'round', size: 24 },
  mouth: [112, -38, 40],
  gill: 'M40 -70Q52 -48 40 -18',
  sail: [
    [-62, -44],
    [-34, -130],
    [14, -72],
    'extra',
    'accent',
    [
      [-40, -96],
      [-20, -80],
    ],
  ],
  pect: [[46, -26], [64, -31], 30, 0, 110],
  pectF: [[26, -30], [42, -28], 24, 10, 110],
  caudal: [[-100, -20], 36, 145, 225],
  dorsal: [[-56, -38], [-92, -20], 12],
  surface: 'glossy',
  hook: 'a spotted sail fin over a chubby mudskipper, bulging eyes on top of the head',
  attack: 'pounce',
  k: 0.95,
  dx: 10,
});

const oozegill = fish({
  id: 'oozegill',
  cls: 's',
  pal: palette,
  body: [
    [-108, -16, 6],
    [-76, -22, 14],
    [-38, -34, 24],
    [0, -48, 30],
    [32, -62, 32],
  ],
  head: [64, -72, 44, 30, -18],
  bulbs: [[50, -102], [72, -110], 14],
  eyes: { style: 'round', size: 22 },
  mouth: [104, -72, 38],
  gill: 'M34 -96Q48 -72 34 -46',
  sail: [
    [-66, -40],
    [-42, -168],
    [4, -84],
    'extra',
    'accent',
    [
      [-48, -128],
      [-32, -110],
      [-16, -94],
    ],
  ],
  pect: [[52, -42], [70, -30], 30, 0, 110],
  pectF: [[24, -50], [46, -28], 24, 10, 110],
  caudal: [[-106, -20], 34, 145, 225],
  dorsal: [[-64, -38], [-102, -22], 12],
  extra: [
    px(
      'gills',
      'head',
      4,
      { role: 'feature' },
      sub(tuft('accent', [32, -90], [4, -104], 3, 28), 0.5),
      sub(tuft('accent', [30, -64], [2, -56], 3, 26), 0.5),
    ),
  ],
  surface: 'glossy',
  hook: 'a tall spotted sail fin, the head reared on pectoral fins, blue gill frills',
  attack: 'pounce',
  k: 0.96,
  dx: 14,
});

const oozebarrow = fish({
  id: 'oozebarrow',
  cls: 'm',
  pal: palette,
  body: [
    [-108, -26, 8],
    [-76, -34, 20],
    [-34, -48, 34],
    [10, -58, 40],
    [46, -62, 42],
  ],
  head: [78, -62, 48, 38, -4],
  bulbs: [[64, -98], [90, -100], 16],
  eyes: { style: 'round', size: 22 },
  mouth: [124, -54, 56],
  gill: 'M44 -94Q60 -66 46 -28',
  sail: [
    [-86, -50],
    [-50, -212],
    [20, -100],
    'extra',
    'accent',
    [
      [-58, -168],
      [-42, -140],
      [-24, -118],
      [-72, -118],
    ],
  ],
  pect: [[56, -34], [80, -30], 30, 0, 110],
  pectF: [[34, -40], [54, -28], 24, 10, 110],
  caudal: [[-104, -28], 34, 145, 220],
  dorsal: [[-82, -48], [-106, -30], 14],
  extra: [
    px(
      'mud',
      'body',
      4,
      {
        surface: 'matte',
        role: 'feature',
        marking: { kind: 'dapples', fill: 'base', n: 4, size: 0.18, seed: 2 },
      },
      pa(
        'second',
        'M-116 0Q-110 -22 -90 -18Q-78 -34 -58 -22Q-42 -36 -20 -24Q0 -36 20 -22Q40 -30 52 -14Q76 -22 90 -8Q102 -10 106 0Z',
      ),
    ),
  ],
  surface: 'glossy',
  hook: 'a huge spotted sail over a heavy wide-mouthed fish-beast wallowing in a mud mound',
  attack: 'slam',
  k: 0.9,
  dx: 4,
});

/** A sulphur crystal cluster: angular shards rising from a base point. */
const shards = (x: number, y: number, h: number, lean = 0) => [
  sub(po('accent', x - 8, y, x - 10 + lean, y - h * 0.7, x + lean, y - h, x + 8, y), 0.45),
  sub(po('accent', x + 2, y, x + 10 + lean, y - h * 0.6, x + 14, y), 0.45),
];

const oozecrust = fish({
  id: 'oozecrust',
  cls: 'm',
  pal: crustPal,
  body: [
    [-104, -16, 7],
    [-72, -24, 16],
    [-32, -36, 26],
    [6, -46, 32],
    [42, -52, 34],
  ],
  head: [72, -54, 46, 32, -6],
  bulbs: [[58, -86], [82, -88], 15],
  eyes: { style: 'stern', size: 22 },
  mouth: [116, -48, 42],
  gill: 'M42 -80Q56 -56 42 -22',
  sail: [
    [-82, -36],
    [-48, -140],
    [14, -78],
    'second',
    'extra',
    [
      [-52, -104],
      [-32, -94],
      [-12, -84],
    ],
  ],
  shards: [
    ...shards(-76, -104, 36, -12),
    ...shards(-54, -132, 56, -2),
    ...shards(-28, -132, 48, 8),
    ...shards(-4, -108, 34, 12),
    ...shards(-92, -34, 24, -8),
  ],
  pect: [[50, -28], [68, -30], 28, 0, 110],
  pectF: [[30, -34], [46, -28], 22, 10, 110],
  caudal: [[-100, -20], 34, 145, 222],
  dorsal: [[-78, -32], [-98, -20], 12],
  surface: 'stone',
  hook: 'a sail fin crusted with sulphur crystals and violet poison spots, eyes bulging on top',
  attack: 'slam',
  k: 0.94,
  dx: 2,
});

export default {
  provenance: provenance('content/families/oozeskip/brief.ts', 'P10', 1),
  arts: [oozeskip, oozegill, oozebarrow, oozecrust],
} satisfies FormArtModule;
