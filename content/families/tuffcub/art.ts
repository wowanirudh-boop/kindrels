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
const r1 = (v: number) => Math.round(v * 10) / 10;

/** One tuff slab: a chipped block rotated by `t` degrees, with a strata seam across it. */
function slab(
  cx: number,
  cy: number,
  w: number,
  h: number,
  t: number,
  fill: 'second' | 'accent',
  first: boolean,
) {
  const a = (t * Math.PI) / 180;
  const R = (x: number, y: number) => [
    r1(cx + x * Math.cos(a) - y * Math.sin(a)),
    r1(cy + x * Math.sin(a) + y * Math.cos(a)),
  ];
  const W = w / 2;
  const H = h / 2;
  const p = po(
    fill,
    ...R(-W, -H + 4),
    ...R(-W + 6, -H),
    ...R(W - 4, -H),
    ...R(W, -H + 5),
    ...R(W - 3, H),
    ...R(-W + 3, H),
  );
  const [x0, y0] = R(-W + 7, 2);
  const [x1, y1] = R(W - 9, 1);
  return [first ? p : sub(p, 0.55), lw(`M${x0} ${y0}L${x1} ${y1}`, 0.6)];
}

/** A stack of `n` slabs rising from (x, y), alternating cream and rust tuff, each a little smaller. */
function stack(x: number, y: number, n: number, w: number, h: number, lean = 0): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++)
    out.push(
      ...slab(
        x + (i % 2 ? 7 : -3) + i * lean,
        y - h * 0.86 * i,
        w * (1 - 0.1 * i),
        h,
        i % 2 ? 6 : -5,
        i % 2 ? 'accent' : 'second',
        i === 0,
      ),
    );
  return out;
}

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

/** A furred leg with a charcoal paw, toe seams and cream claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, foot = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.74,
    fill: 'base',
    foot: 'paw',
    footFill: 'extra',
    toes: 3,
    claws: 'second',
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
      ...leg([28, -58], [32, -34], [32, -14], 15),
      ...leg([-72, -58], [-78, -34], [-74, -14], 15),
    ),
    px('slabs', 'body', 2, { surface: 'stone', role: 'hook' }, ...stack(-34, -128, 2, 70, 30, 2)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.3 } },
      furBody(-20, -76, 82, 52, 7),
      sub(tuft('base', [-96, -92], [-122, -98], 3, 20), 0.45),
      lw('M-64 -96Q-50 -104 -36 -98', 0.6),
      lw('M-20 -110Q-4 -116 10 -108', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...leg([44, -60], [50, -34], [50, -14], 17, 1.1),
      ...leg([-56, -58], [-64, -34], [-58, -14], 17),
    ),
    px('ear', 'earN', 5, fur, ...ear(48, -124, 14)),
    px('head', 'head', 6, fur, ...head(70, -88, 42, -8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [76, -94],
      [96, -96],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [74, -90],
  mouth: [112, -66],
  center: [-20, -76],
  motion: motion('breathe', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'two tuff slabs, cream and rust with strata seams, stacked on its back',
  k: 0.94,
  dy: -2,
});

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
      ...leg([34, -66], [38, -38], [40, -14], 16),
      ...leg([-84, -78], [-96, -44], [-90, -14], 16),
    ),
    px('slabs', 'body', 2, { surface: 'stone', role: 'hook' }, ...stack(-46, -140, 3, 66, 26, 1)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.28 } },
      furBody(-18, -88, 96, 50, 8, 7),
      sub(tuft('base', [-108, -110], [-128, -122], 3, 20), 0.45),
      lw('M-78 -116Q-62 -124 -46 -118', 0.6),
      lw('M-30 -128Q-12 -132 4 -124', 0.6),
      lw('M24 -112Q36 -116 48 -106', 0.6),
    ),
    px('legs', 'legFN', 4, fur, ...leg([-62, -76], [-74, -42], [-66, -14], 18)),
    px(
      'digArm',
      'armN',
      5,
      { surface: 'fur', role: 'feature' },
      ...leg([52, -76], [70, -44], [68, -16], 19, 1.15),
      ...claws(
        'second',
        [
          [90, -24],
          [90, -17],
          [88, -10],
        ],
        24,
        8,
        0.3,
      ),
    ),
    px('ear', 'earN', 6, fur, ...ear(64, -112, 13)),
    px('head', 'head', 7, fur, ...head(92, -76, 36, -26)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [98, -82],
      [116, -86],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [96, -78],
  mouth: [124, -50],
  center: [-18, -88],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'three stacked tuff slabs on a long digging back; long cream digging claws',
  k: 0.86,
  dx: -2,
});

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
      ...leg([40, -72], [46, -40], [44, -14], 20),
      ...leg([-80, -70], [-88, -40], [-82, -14], 19),
    ),
    px('slabs', 'body', 2, { surface: 'stone', role: 'hook' }, ...stack(-6, -166, 4, 70, 26, -2)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.26 } },
      furBody(-26, -88, 92, 58, 8, -4),
      ci('base', 12, -122, 48),
      sub(tuft('base', [-110, -100], [-128, -110], 3, 20), 0.45),
      lw('M-90 -112Q-74 -120 -58 -114', 0.6),
      lw('M-58 -76Q-44 -84 -30 -78', 0.6),
    ),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...leg([60, -76], [66, -42], [64, -14], 23, 1.15),
      ...leg([-62, -72], [-72, -40], [-64, -14], 22),
    ),
    px(
      'ruff',
      'body',
      5,
      { surface: 'fur', role: 'feature' },
      tuft('base', [86, -104], [24, -120], 5, 84),
      sub(tuft('second', [86, -104], [40, -116], 4, 60), 0.5),
      lw('M58 -138Q48 -126 44 -112', 0.6),
    ),
    px('ear', 'earN', 6, fur, ...ear(72, -134, 15)),
    px('head', 'head', 7, fur, ...head(96, -98, 36, -18)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [102, -104],
      [120, -107],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [100, -100],
  mouth: [126, -76],
  center: [-20, -96],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'four tuff slabs stand as a cairn on a massive shoulder hump with a grizzled ruff',
  k: 0.84,
  dx: -4,
});

export default {
  provenance: provenance('content/families/tuffcub/brief.ts', 'P14', 1),
  arts: [tuffcub, tuffdigger, tuffgrizzle],
} satisfies FormArtModule;
