import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  claws,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'tuskpup';
/** Granite-grey hide, cream belly and muzzle, iron-gold incisor tusks and lichen, dark paddle and feet. */
const granite = { base: '#8F8579', second: '#E8E1D6', accent: '#D9A441', extra: '#4A4440' };
/** Frost-blue hide, snow belly, ice-blue shards, slate paddle and feet. */
const floe = { base: '#A9C6DA', second: '#F3F8FB', accent: '#3E86C4', extra: '#3B4E5E' };
type XY = [number, number];
type P = [number, number, number][];
const r = Math.round;

/** One chisel incisor: a flat-fronted tooth with a slanted cutting edge. */
const tooth = (x: number, y: number, len: number, w: number, fill: 'accent' | 'second'): Prim => {
  const c = len * 0.14;
  const f = x + w / 2;
  const b = x - w / 2;
  const tb = b + c * 0.6 + w * 0.12;
  return pa(
    fill,
    `M${r(b)} ${y}L${r(f)} ${y}Q${r(f + c)} ${r(y + len * 0.5)} ${r(f + c * 0.6)} ${r(y + len - 3)}Q${r(f + c * 0.5)} ${r(y + len + 1)} ${r(f + c * 0.5 - 4)} ${r(y + len)}L${r(tb)} ${r(y + len - w * 0.5)}Q${r(b + c)} ${r(y + len * 0.5)} ${r(b)} ${y}Z`,
  );
};

/**
 * The beaver head: a broad flat-topped skull, a blunt cream muzzle with a dark nose, and two
 * chisel incisor tusks hanging from under the muzzle (far tusk first, then the near one).
 */
const head = (
  x: number,
  y: number,
  s: number,
  tusk: number,
  tw: number,
  tf: 'accent' | 'second' = 'accent',
) => {
  const mx = x + s * 0.66;
  const my = y + s * 0.26;
  const tx = mx + s * 0.12;
  const ty = my + s * 0.22;
  return [
    tooth(r(tx + tw * 0.7), r(ty - 2), tusk - 2, tw, tf),
    pa(
      'base',
      `M${r(x - s * 1.05)} ${r(y + s * 0.2)}C${r(x - s * 1.05)} ${r(y - s * 0.75)} ${r(x - s * 0.2)} ${r(y - s * 0.95)} ${r(x + s * 0.4)} ${r(y - s * 0.82)}C${r(x + s * 0.95)} ${r(y - s * 0.7)} ${r(x + s * 1.2)} ${r(y - s * 0.2)} ${r(x + s * 1.12)} ${r(y + s * 0.25)}C${r(x + s * 1.02)} ${r(y + s * 0.7)} ${r(x + s * 0.2)} ${r(y + s * 0.85)} ${r(x - s * 0.35)} ${r(y + s * 0.78)}C${r(x - s * 0.8)} ${r(y + s * 0.7)} ${r(x - s * 1.05)} ${r(y + s * 0.55)} ${r(x - s * 1.05)} ${r(y + s * 0.2)}Z`,
    ),
    ...muzzle('second', r(mx), r(my), r(s * 0.5), r(s * 0.4), { nose: 'extra', rot: -8, mouth: false }),
    sub(tooth(r(tx), r(ty), tusk, tw, tf), 0.5),
    lw(
      `M${r(x - s * 0.55)} ${r(y + s * 0.15)}Q${r(x - s * 0.35)} ${r(y + s * 0.5)} ${r(x - s * 0.05)} ${r(y + s * 0.62)}`,
      0.7,
    ),
  ];
};

/** A small round ear with a dark inner ear. */
const ear = (x: number, y: number, s: number): Prim[] => [
  el('base', x, y, s, s * 0.9),
  mk(el('extra', x + 2, y + 2, s * 0.55, s * 0.5)),
];

/** The flat, scaly paddle tail: a dark rounded blade with a crosshatch of scale seams. */
const paddle = (c: XY, len: number, w: number, rot: number, fill: 'extra' | 'accent' = 'extra'): Prim[] => {
  const a = (rot * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const at = (u: number, v: number): string => `${r(c[0] + ux * u - uy * v)} ${r(c[1] + uy * u + ux * v)}`;
  const seams: Prim[] = [];
  for (const u of [-0.5, -0.12, 0.26])
    seams.push(lw(`M${at(len * u, -w * 0.85)}L${at(len * u + w * 0.6, w * 0.85)}`, 0.6));
  return [el(fill, c[0], c[1], len, w, rot), ...seams, lw(`M${at(-len * 0.8, 0)}L${at(len * 0.55, 0)}`, 0.6)];
};

/** A big webbed hind foot: a fan of long toes with web seams and small dark claws. */
const webFoot = (heel: XY, len: number, h: number, dir: 1 | -1 = 1): Prim[] => {
  const [x, y] = heel;
  const tip = x + dir * len;
  return [
    sub(
      pa(
        'base',
        `M${x - dir * 4} ${y}Q${r(x + dir * len * 0.25)} ${r(y - h * 1.3)} ${tip} ${r(y - h * 0.6)}Q${tip + dir * 4} ${r(y - h * 0.2)} ${tip} ${y}Z`,
      ),
      0.5,
    ),
    lw(`M${r(x + dir * len * 0.3)} ${r(y - h * 0.5)}L${r(tip - dir * 5)} ${r(y - h * 0.45)}`, 0.6),
    lw(`M${r(x + dir * len * 0.4)} ${r(y - h * 0.15)}L${r(tip - dir * 4)} ${r(y - h * 0.15)}`, 0.6),
    ...claws(
      'extra',
      [
        [tip - dir * 2, y - Math.max(10, h * 0.62)],
        [tip, y - Math.max(6.5, h * 0.3)],
      ],
      9,
      dir === 1 ? -10 : 190,
      0.2,
    ),
  ];
};

/** A short fore leg with a small paw and two dark claws curling forward over the ground. */
const foreLeg = (hip: XY, knee: XY, ankle: XY, t: number, fill: 'base' | 'extra' = 'base'): Prim[] => {
  const fl = t * 2;
  const front = ankle[0] + fl * 0.72;
  const h = Math.max(11, t * 0.7 * 1.25);
  return [
    ...limb({ hip, knee, ankle, thigh: t * 0.85, shin: t * 0.7, fill, foot: 'paw', toes: 3, footLen: fl }),
    ...claws(
      'extra',
      [
        [front - 3, -h * 0.75],
        [front - fl * 0.22, -h * 0.7],
      ],
      Math.max(10, t * 0.7),
      -6,
      0.25,
    ),
  ];
};

/** A hind haunch and shin ending in a webbed foot. */
const hindLeg = (hip: XY, knee: XY, ankle: XY, t: number, foot: number, dir: 1 | -1 = 1): Prim[] => [
  ...limb({ hip, knee, ankle, thigh: t, shin: t * 0.6, fill: 'base', foot: 'none' }),
  ...webFoot([ankle[0] - dir * t * 0.3, 0], foot, t * 0.7, dir),
];

/** The body from overlapping masses, with a countershaded belly, lichen spots and plate seams. */
const body = (masses: Prim[], seams: string[], spots = 4, surface: 'stone' | 'glossy' = 'stone') =>
  px(
    'body',
    'body',
    3,
    {
      surface,
      belly: { fill: 'second', depth: 0.3 },
      ...(spots
        ? {
            marking: {
              kind: 'spots',
              fill: 'accent',
              n: spots,
              size: 0.08,
              seed: 3,
              area: [0.1, 0, 0.8, 0.5],
            },
          }
        : {}),
    },
    ...masses,
    ...seams.map((d) => lw(d, 0.8)),
  );

/** A faceted granite boulder held at the chest (a seven-sided stone with facet edges). */
const boulder = (x: number, y: number, z: number): Prim[] => {
  const R = [1.05, 0.8, 1, 0.88, 0.74, 1, 0.84];
  const pt = (i: number): XY => {
    const a = ((i * (360 / 7) - 80) * Math.PI) / 180;
    return [r(x + Math.cos(a) * z * (R[i] ?? 1)), r(y + Math.sin(a) * z * (R[i] ?? 1) * 0.86)];
  };
  const [ax, ay] = pt(0);
  const [bx, by] = pt(3);
  const [cx, cy] = pt(5);
  return [
    po('second', ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => pt(i))),
    lw(`M${ax} ${ay}L${r(x + z * 0.1)} ${r(y)}L${bx} ${by}`, 0.8),
    lw(`M${r(x + z * 0.1)} ${r(y)}L${cx} ${cy}`, 0.7),
  ];
};

/** An angular granite slab rising from the back (the giant's plates). */
const slab = (x: number, y: number, h: number, w: number, lean: number): Prim =>
  po(
    'base',
    x - w,
    y + 10,
    r(x - w * 0.7 + lean),
    r(y - h * 0.8),
    r(x + lean * 1.2),
    r(y - h),
    x + w,
    y + 10,
  );

/** An angular ice shard frozen onto the back. */
const shard = (x: number, y: number, h: number, lean: number, fill: 'second' | 'accent' = 'second'): Prim =>
  sub(po(fill, x - 10, y + 8, r(x + lean - 2), r(y - h), r(x + lean + 7), r(y - h + 9), x + 12, y + 8), 0.5);

const common = { family, batch: 'P14', plan: 'quadruped', surface: 'stone' } as const;

/** The kit: a chubby, humped beaver on short legs with a big head and two short gold tusks. */
const tuskpup = form({
  ...common,
  id: 'tuskpup',
  cls: 's',
  k: 0.98,
  dx: 2,
  palette: granite,
  pieces: [
    pc('legsF', 'legFF', 1, ...foreLeg([22, -52], [26, -30], [28, -12], 14)),
    pc('tail', 'tail1', 2, ...paddle([-98, -17], 30, 13, -14)),
    pc('legBF', 'legBF', 2, ...webFoot([-44, 0], 34, 11)),
    body(
      [el('base', -40, -60, 58, 52, -12), el('base', 14, -78, 42, 46, -20)],
      ['M-52 -108Q-38 -78 -50 -46', 'M-8 -118Q4 -92 -4 -62'],
      4,
    ),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...foreLeg([40, -58], [44, -34], [46, -12], 16),
      ...hindLeg([-48, -64], [-26, -38], [-36, -20], 28, 44),
    ),
    pc('ear', 'earN', 5, ...ear(38, -146, 14)),
    px('head', 'head', 6, { role: 'hook' }, ...head(64, -116, 40, 26, 12)),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -128],
      [90, -130],
    ],
    size: 24,
  },
  head: [64, -116],
  mouth: [100, -100],
  center: [-30, -66],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'two short iron-gold incisor tusks under a blunt muzzle, on a granite beaver kit with a flat paddle tail',
});

/** The giant: reared up on its hind feet and paddle tail, hugging a boulder, tusks to the chest. */
const tuskboulder = form({
  ...common,
  id: 'tuskboulder',
  cls: 'l',
  k: 0.95,
  dx: 6,
  palette: granite,
  pieces: [
    pc('tail', 'tail1', 1, ...paddle([-74, -18], 44, 16, 6)),
    pc('legBF', 'legBF', 2, ...webFoot([-10, 0], 44, 14)),
    px(
      'slabs',
      'body',
      2,
      { role: 'feature' },
      slab(-72, -120, 34, 18, -12),
      slab(-64, -158, 38, 18, -10),
      slab(-48, -194, 32, 16, -6),
    ),
    body(
      [el('base', -26, -72, 58, 62, -6), el('base', -10, -150, 44, 58, 12)],
      ['M-78 -104Q-52 -94 -26 -104', 'M-60 -170Q-40 -160 -14 -168'],
      4,
    ),
    px('legs', 'legFN', 4, {}, ...hindLeg([-22, -66], [8, -44], [-2, -22], 34, 62)),
    px(
      'boulder',
      'legFF',
      5,
      { marking: { kind: 'spots', fill: 'accent', n: 3, size: 0.14, seed: 9 } },
      ...boulder(42, -108, 42),
    ),
    pc(
      'arms',
      'legFF',
      6,
      ...limb({
        hip: [8, -170],
        knee: [36, -152],
        ankle: [64, -134],
        thigh: 18,
        shin: 13,
        fill: 'base',
        foot: 'none',
      }),
      ...claws(
        'extra',
        [
          [70, -140],
          [72, -130],
          [70, -120],
        ],
        14,
        80,
        0.3,
      ),
    ),
    pc('ear', 'earN', 7, ...ear(-4, -232, 15)),
    px('head', 'head', 8, { role: 'hook' }, ...head(22, -204, 40, 58, 15)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [28, -216],
      [48, -218],
    ],
    size: 22,
  },
  head: [22, -204],
  mouth: [56, -188],
  center: [-20, -110],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
  hook: 'long iron-gold incisor tusks reaching the chest of an upright granite beaver hugging a boulder',
});

/** The ice branch: long and low for sliding, the paddle raised to slap, the back crusted with ice shards. */
const tuskfloe = form({
  ...common,
  id: 'tuskfloe',
  cls: 'l',
  k: 0.92,
  dx: 4,
  palette: floe,
  surface: 'glossy',
  pieces: [
    pc('tail', 'tail1', 1, ...paddle([-92, -120], 46, 14, -78, 'accent')),
    pc('legsF', 'legFF', 1, ...foreLeg([36, -30], [48, -18], [56, -12], 13)),
    pc(
      'ice',
      'body',
      2,
      shard(-70, -76, 34, -6),
      shard(-48, -82, 50, -4, 'accent'),
      shard(-24, -84, 40, 0),
      shard(0, -80, 54, 4, 'accent'),
      shard(22, -72, 34, 8),
    ),
    body(
      [el('base', -40, -50, 58, 40, -8), el('base', 22, -46, 48, 36, 4)],
      ['M-56 -84Q-46 -56 -54 -16', 'M-6 -80Q4 -56 -4 -14'],
      0,
      'glossy',
    ),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...foreLeg([48, -30], [60, -18], [68, -12], 15),
      ...hindLeg([-70, -36], [-86, -24], [-90, -18], 22, 40, -1),
    ),
    pc('ear', 'earN', 5, ...ear(58, -86, 13)),
    px('head', 'head', 6, { role: 'hook' }, ...head(82, -66, 32, 34, 12, 'second')),
  ],
  eyes: {
    style: 'stern',
    at: [
      [88, -76],
      [106, -78],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [82, -66],
  mouth: [110, -54],
  center: [-20, -46],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'long frosted incisor tusks on a low, sleek blue-white beaver with ice shards and a raised paddle tail',
});

export default {
  provenance: provenance('content/families/tuskpup/brief.ts', 'P14', 2),
  arts: [tuskpup, tuskboulder, tuskfloe],
} satisfies FormArtModule;
