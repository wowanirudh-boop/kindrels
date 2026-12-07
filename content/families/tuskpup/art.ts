import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'tuskpup';
const granite = { base: '#8F8579', second: '#E8E1D6', accent: '#D9A441', extra: '#4A4440' };
const floe = { base: '#A9C6DA', second: '#F3F8FB', accent: '#3E86C4', extra: '#3B4E5E' };
type P = [number, number, number][];
const r = Math.round;

/**
 * The head: skull, a broad split muzzle pad (bristle bosses as a seam, no whiskers), nostril slits,
 * a mouth seam and two tusks hanging below the pad, far tusk first.
 */
const head = (x: number, y: number, s: number, tusk: number, tw: number) => {
  const mx = x + s * 0.78;
  const my = y + s * 0.42;
  const rx = s * 0.66;
  const ry = s * 0.5;
  return [
    lf('second', r(mx + rx * 0.3), r(my + ry * 0.5), r(mx + rx * 0.42), r(my + ry * 0.5 + tusk), tw, -4),
    ci('base', x, y, s),
    sub(el('base', mx, my, rx, ry, -6), 0.5),
    lw(
      `M${r(mx + rx * 0.15)} ${r(my - ry * 0.6)}Q${r(mx + rx * 0.05)} ${r(my)} ${r(mx + rx * 0.2)} ${r(my + ry * 0.7)}`,
      0.7,
    ),
    lw(`M${r(mx + rx * 0.5)} ${r(my - ry * 0.7)}l6 6`, 0.8),
    lw(`M${r(mx + rx * 0.8)} ${r(my - ry * 0.62)}l4 7`, 0.8),
    lf('second', r(mx - rx * 0.15), r(my + ry * 0.6), r(mx - rx * 0.1), r(my + ry * 0.6 + tusk), tw, 4),
    lw(
      `M${r(mx - rx * 0.12)} ${r(my + ry * 0.45 + tusk * 0.35)}L${r(mx + rx * 0.05)} ${r(my + ry * 0.45 + tusk * 0.32)}`,
      0.6,
    ),
  ];
};

/** A clawed fore flipper from the shoulder to the ground, with digit seams and three claws. */
const flipper = (
  x0: number,
  y0: number,
  x1: number,
  w: number,
  fill: 'base' | 'extra' = 'base',
  cl = true,
) => {
  const out = [
    lf(fill, x0, y0, x1, -6, w, 8),
    lw(`M${r(x0 + (x1 - x0) * 0.45)} ${r(y0 * 0.5)}L${r(x1 - 6)} -10`, 0.6),
  ];
  if (cl)
    out.push(
      ...claws(
        'extra',
        [
          [x1 + 4, -10],
          [x1 - 6, -8],
          [x1 - 16, -7],
        ],
        12,
        10,
        0.35,
      ),
    );
  return out;
};

/** Two hind flippers fanned at the tail tip, each with a digit seam. */
const hind = (x: number, y: number, len: number, w: number) => [
  lf('base', x, y, x - len, y - len * 0.5, w, -4),
  sub(lf('base', x, y + 2, x - len * 0.92, Math.min(-4, y + len * 0.4), w, 4), 0.5),
  lw(`M${x - 4} ${y}L${r(x - len * 0.8)} ${r(y - len * 0.4)}`, 0.6),
];

/** The body tube with countershaded belly and lichen spots; seams cross the granite plates. */
const body = (pts: P, seams: string[], fill: 'base' = 'base', spots = 5) =>
  px(
    'body',
    'body',
    3,
    {
      surface: 'stone',
      belly: { fill: 'second', depth: 0.28 },
      ...(spots
        ? {
            marking: {
              kind: 'spots',
              fill: 'accent',
              n: spots,
              size: 0.08,
              seed: 3,
              area: [0.15, 0, 0.85, 0.55],
            },
          }
        : {}),
    },
    pa(fill, tube(pts)),
    ...seams.map((d) => lw(d, 0.8)),
  );

/** A faceted granite boulder (an irregular hexagon) with two facet edges meeting at a ridge. */
const boulder = (x: number, y: number, z: number, rot: number) => {
  const R = [1.05, 0.7, 0.98, 0.84, 0.66, 1, 0.8];
  const pt = (i: number) => {
    const a = ((rot + i * (360 / 7) - 90) * Math.PI) / 180;
    return [r(x + Math.cos(a) * z * (R[i] ?? 1)), r(y + Math.sin(a) * z * (R[i] ?? 1) * 0.78)];
  };
  const [ax, ay] = pt(0);
  const [bx, by] = pt(3);
  const [cx = x, cy = y] = pt(5);
  return [
    po('base', ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => pt(i))),
    lw(`M${ax} ${ay}Q${r(x + z * 0.15)} ${r(y - z * 0.05)} ${bx} ${by}`, 0.7),
    lw(`M${r(x - z * 0.05)} ${r(y + z * 0.1)}L${r((cx + x) / 2)} ${r((cy + y) / 2)}`, 0.6),
  ];
};

/** An angular ice shard rising from the back. */
const shard = (x: number, y: number, h: number, lean: number, fill: 'second' | 'accent' = 'second') =>
  sub(po(fill, x - 10, y + 6, r(x + lean - 2), r(y - h), r(x + lean + 6), r(y - h + 8), x + 12, y + 6), 0.5);

const common = { family, batch: 'P14', plan: 'pinniped', surface: 'stone' } as const;

const tuskpup = form({
  ...common,
  id: 'tuskpup',
  cls: 's',
  k: 0.92,
  dx: -4,
  palette: granite,
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(22, -60, 58, 26, 'extra', false)),
    pc('tail', 'tail1', 2, ...hind(-88, -22, 34, 20)),
    body(
      [
        [-92, -20, 12],
        [-60, -38, 32],
        [-14, -54, 46],
        [26, -80, 42],
        [46, -110, 34],
      ],
      ['M-44 -76Q-32 -54 -40 -28', 'M-2 -98Q10 -72 2 -40', 'M-74 -54Q-66 -42 -70 -26'],
    ),
    pc('flipper', 'legFN', 4, ...flipper(40, -70, 86, 32)),
    px(
      'head',
      'head',
      5,
      { role: 'hook' },
      ...head(78, -142, 40, 30, 14),
      lw('M50 -160Q58 -146 54 -130', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [76, -154],
      [100, -156],
    ],
    size: 26,
  },
  head: [78, -142],
  mouth: [110, -110],
  center: [-14, -54],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'two short ivory tusks under a broad split muzzle pad on a granite seal pup',
});

const tuskboulder = form({
  ...common,
  id: 'tuskboulder',
  cls: 'l',
  k: 0.93,
  dx: -4,
  palette: granite,
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(14, -70, 54, 30, 'extra', false)),
    pc('tail', 'tail1', 2, ...hind(-96, -20, 32, 22)),
    body(
      [
        [-100, -18, 12],
        [-70, -34, 34],
        [-24, -56, 52],
        [16, -98, 50],
        [32, -138, 40],
      ],
      ['M-56 -80Q-44 -56 -52 -26', 'M-8 -110Q6 -80 -2 -40', 'M30 -150Q44 -126 52 -112'],
      'base',
      6,
    ),
    px(
      'plates',
      'crest',
      4,
      { marking: { kind: 'spots', fill: 'accent', n: 4, size: 0.12, seed: 5 } },
      ...boulder(-62, -84, 36, -14),
      ...boulder(-12, -128, 40, 8),
    ),
    pc('flipper', 'legFN', 5, ...flipper(34, -84, 84, 38)),
    px(
      'head',
      'head',
      6,
      { role: 'hook' },
      ...head(68, -170, 40, 70, 18),
      sub(el('base', 46, -140, 26, 18, -30), 0.5),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [64, -184],
      [88, -186],
    ],
    size: 24,
  },
  head: [68, -170],
  mouth: [100, -138],
  center: [-24, -60],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'great ivory tusks that reach the ground, under a muzzle pad, with boulder plates rising along the back',
});

const tuskfloe = form({
  ...common,
  id: 'tuskfloe',
  cls: 'l',
  k: 0.9,
  dx: -2,
  palette: floe,
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(16, -46, 54, 28, 'extra', false)),
    pc('tail', 'tail1', 2, ...hind(-100, -20, 30, 22)),
    pc(
      'ice',
      'crest',
      3,
      shard(-66, -50, 56, -8),
      shard(-50, -56, 46, -2, 'accent'),
      shard(-30, -60, 74, -4),
      shard(-8, -66, 52, 4, 'accent'),
      shard(14, -72, 56, 10),
    ),
    body(
      [
        [-104, -18, 12],
        [-70, -32, 32],
        [-24, -44, 42],
        [24, -60, 40],
        [52, -82, 32],
      ],
      [
        'M-50 -60Q-40 -42 -46 -22',
        'M-80 -44Q-72 -34 -76 -22',
        'M0 -80Q10 -60 4 -28',
        'M40 -96Q50 -80 46 -60',
      ],
      'base',
      0,
    ),
    pc('flipper', 'legFN', 4, ...flipper(36, -56, 84, 34)),
    px('head', 'head', 5, { role: 'hook' }, ...head(80, -106, 36, 52, 16)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [78, -118],
      [100, -120],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [80, -106],
  mouth: [108, -78],
  center: [-24, -44],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'long frosted tusks under a muzzle pad, on a low blue-white seal crusted with ice shards',
});

export default {
  provenance: provenance('content/families/tuskpup/brief.ts', 'P14', 1),
  arts: [tuskpup, tuskboulder, tuskfloe],
} satisfies FormArtModule;
