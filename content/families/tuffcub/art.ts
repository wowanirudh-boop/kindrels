import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'tuffcub';
/** Grey-tan fur, cream tuff and belly, rust tuff and irises, charcoal mask and paws. */
const palette = { base: '#A3927E', second: '#E9E0CC', accent: '#C26A3A', extra: '#4A4540' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
type Plate = [number, number, number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Strata plates growing out of the hide: angular shards [x, y, width, height, lean] rooted at the
 * back line (the body covers their roots), drawn rear to front so each overlap shows a seam, each
 * with a strata line across it; cream and rust tuff alternate.
 */
function plates(ps: Plate[]): Prim[] {
  const out: Prim[] = [];
  ps.forEach(([x, y, w, h, lean], i) => {
    const W = w / 2;
    const p = po(
      i % 2 ? 'accent' : 'second',
      x - W,
      y + 14,
      x - W - lean * 0.3,
      y - h * 0.55,
      x - lean,
      y - h,
      x + W - lean * 0.45,
      y - h * 0.72,
      x + W,
      y + 14,
    );
    out.push(i === 0 ? p : sub(p, 0.55));
    out.push(
      lw(
        `M${r1(x - W - lean * 0.15 + 3)} ${r1(y - h * 0.32)}L${r1(x + W - lean * 0.3 - 3)} ${r1(y - h * 0.4)}`,
        0.6,
      ),
    );
  });
  return out;
}

/** Fur tufts around the roots of the plates, so the stone grows out of the hide. */
const roots = (ps: Plate[]) =>
  ps.map(([x, y, w]) => sub(tuft('base', [x, y + 8], [x - 5, y - 8], 3, w + 8), 0.45));

/** A furred body: a smooth back over a shaggy scalloped underside (`n` locks), tilted `t` degrees. */
function furBody(cx: number, cy: number, rx: number, ry: number, n: number, t = 0) {
  const a = (t * Math.PI) / 180;
  const P = (ang: number, r: number) => {
    const x = Math.cos(ang) * rx * r;
    const y = Math.sin(ang) * ry * r;
    return `${r1(cx + x * Math.cos(a) - y * Math.sin(a))} ${r1(cy + x * Math.sin(a) + y * Math.cos(a))}`;
  };
  let d = `M${P(0, 1)}`;
  for (let i = 1; i <= 12; i++) d += `L${P(-(Math.PI * i) / 12, 1)}`;
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI - (Math.PI * (i + 1)) / n;
    const am = Math.PI - (Math.PI * (i + 0.7)) / n;
    d += `Q${P(am, 1.14)} ${P(a0, 0.98)}`;
  }
  return pa('base', `${d}Z`);
}

/** A furred leg with a charcoal paw; near legs get toe seams and cream claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, near = true, foot = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.74,
    fill: 'base',
    foot: 'paw',
    footFill: 'extra',
    toes: near ? 3 : 0,
    ...(near ? { claws: 'second' as const } : {}),
    footLen: t * 2.3 * foot,
  });

/** The masked head: crown stripe, eye band, cream cheek, muzzle and a cheek ruff. */
function head(cx: number, cy: number, r: number, rot: number): Prim[] {
  const s = r / 40;
  const P = (x: number, y: number): XY => [r1(cx + x * s), r1(cy + y * s)];
  const [a, b] = P(34, -6);
  const [c, d] = P(-30, -38);
  const [e, f] = P(38, 8);
  const [g, h] = P(-30, -14);
  const [m, n] = P(36, 18);
  const [tx, ty] = P(-30, 18);
  const [ux, uy] = P(-44, 34);
  return [
    ci('base', cx, cy, r),
    mk(lf('second', a, b, c, d, 24 * s, -3)),
    mk(lf('extra', e, f, g, h, 22 * s, 3)),
    mk(el('second', ...P(-4, 26), 24 * s, 13 * s)),
    sub(tuft('base', [tx, ty], [ux, uy], 3, 24 * s), 0.45),
    ...muzzle('second', m, n, 21 * s, 15 * s, { nose: 'extra', rot }),
  ];
}

const ear = (x: number, y: number, r: number) => [
  el('extra', x, y, r, r * 0.86),
  sub(el('second', x + 1, y + 1, r * 0.55, r * 0.45), 0.4),
];

const cubPlates: Plate[] = [
  [-62, -110, 22, 30, 10],
  [-36, -120, 26, 40, 12],
  [-8, -122, 24, 34, 10],
];

const tuffcub = form({
  id: 'tuffcub',
  family,
  plan: 'heavy',
  cls: 's',
  palette,
  surface: 'fur',
  batch: 'P14',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([22, -56], [26, -34], [26, -14], 14, false),
      ...leg([-62, -56], [-68, -34], [-64, -14], 14, false),
    ),
    px(
      'legs',
      'legFN',
      2,
      fur,
      ...leg([40, -58], [46, -34], [46, -14], 16, true, 1.1),
      ...leg([-44, -58], [-52, -34], [-46, -14], 16),
    ),
    px('plates', 'body', 3, { surface: 'stone', role: 'hook' }, ...plates(cubPlates)),
    px(
      'body',
      'body',
      4,
      { surface: 'fur', belly: { fill: 'second', depth: 0.3 } },
      furBody(-14, -72, 72, 50, 7),
      sub(tuft('base', [-84, -88], [-108, -94], 3, 20), 0.45),
      ...roots(cubPlates),
    ),
    px('ear', 'earN', 5, fur, ...ear(38, -134, 15)),
    px('head', 'head', 6, fur, ...head(60, -96, 46, -8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -103],
      [90, -105],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [64, -98],
  mouth: [106, -74],
  center: [-14, -72],
  motion: motion('breathe', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'three small tuff plates, cream and rust with strata seams, growing out of the fur along its spine',
  k: 0.96,
  dx: 2,
});

const digPlates: Plate[] = [
  [-88, -98, 22, 40, 10],
  [-62, -104, 26, 52, 12],
  [-34, -108, 28, 62, 12],
  [-4, -106, 26, 54, 10],
  [24, -100, 22, 40, 8],
];

const tuffdigger = form({
  id: 'tuffdigger',
  family,
  plan: 'heavy',
  cls: 'm',
  palette,
  surface: 'fur',
  batch: 'P14',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([40, -62], [62, -44], [78, -16], 15, false),
      ...leg([-92, -66], [-106, -40], [-100, -14], 16, false),
    ),
    px('legs', 'legFN', 2, fur, ...leg([-72, -64], [-84, -40], [-78, -14], 17)),
    px('plates', 'body', 3, { surface: 'stone', role: 'hook' }, ...plates(digPlates)),
    px(
      'body',
      'body',
      4,
      { surface: 'fur', belly: { fill: 'second', depth: 0.28 } },
      furBody(-18, -72, 98, 38, 9, 5),
      sub(tuft('base', [-104, -84], [-120, -96], 3, 20), 0.45),
      ...roots(digPlates),
      lw('M-60 -70Q-44 -76 -28 -70', 0.6),
    ),
    px(
      'digArm',
      'legFN',
      5,
      { surface: 'fur', role: 'feature' },
      ...leg([56, -60], [86, -46], [104, -20], 18, true, 1.2),
      ...claws(
        'second',
        [
          [124, -26],
          [124, -19],
          [122, -12],
        ],
        18,
        6,
        0.3,
      ),
    ),
    px('ear', 'earN', 6, fur, ...ear(68, -94, 13)),
    px('head', 'head', 7, fur, ...head(88, -62, 34, -30)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [93, -67],
      [112, -69],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [90, -64],
  mouth: [116, -40],
  center: [-18, -72],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a long low digger with five tuff plates rising out of the fur along its back; long digging claws forward',
  k: 0.86,
  dx: -2,
});

const crag: Plate[] = [
  [-72, -130, 24, 34, 10],
  [-48, -150, 28, 44, 12],
  [-20, -168, 32, 56, 12],
  [12, -176, 32, 54, 8],
  [40, -168, 26, 40, 4],
  [60, -150, 20, 28, 0],
];

const tuffgrizzle = form({
  id: 'tuffgrizzle',
  family,
  plan: 'heavy',
  cls: 'l',
  palette,
  surface: 'fur',
  batch: 'P14',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([34, -84], [40, -48], [38, -14], 21, false),
      ...leg([-90, -76], [-98, -44], [-92, -14], 20, false),
    ),
    px(
      'legs',
      'legFN',
      2,
      fur,
      ...leg([56, -86], [62, -48], [60, -14], 24, true, 1.1),
      ...leg([-68, -78], [-78, -44], [-70, -14], 22),
    ),
    px('plates', 'body', 3, { surface: 'stone', role: 'hook' }, ...plates(crag)),
    px(
      'body',
      'body',
      4,
      { surface: 'fur', belly: { fill: 'second', depth: 0.26 } },
      furBody(-32, -92, 86, 56, 8, -8),
      ci('base', 8, -128, 54),
      sub(tuft('base', [-112, -98], [-130, -110], 3, 20), 0.45),
      ...roots(crag),
    ),
    px(
      'ruff',
      'body',
      5,
      { surface: 'fur', role: 'feature' },
      tuft('base', [84, -110], [26, -124], 5, 80),
      sub(tuft('second', [84, -110], [42, -120], 4, 56), 0.5),
    ),
    px('ear', 'earN', 6, fur, ...ear(70, -144, 15)),
    px('head', 'head', 7, fur, ...head(94, -110, 38, -18)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [100, -116],
      [120, -118],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [98, -112],
  mouth: [126, -86],
  center: [-20, -100],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a crag of six tuff plates breaks out of the fur over a massive shoulder hump',
  k: 0.84,
  dx: -4,
});

export default {
  provenance: provenance('content/families/tuffcub/brief.ts', 'P14', 1),
  arts: [tuffcub, tuffdigger, tuffgrizzle],
} satisfies FormArtModule;
