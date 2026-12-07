import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'fossipinch';
const batch = 'p04';
/** Grey-green granite, pale limestone, lichen ochre, dark joints and claw tips. */
const palette = { base: '#8A8F7A', second: '#D9D3C0', accent: '#C9A24A', extra: '#4A4E44' };
const r = Math.round;
type XY = [number, number];
const stone = { surface: 'stone' } as const;

/** An ammonite: a pale shell disc, its spiral suture and a few radial ribs. */
function ammonite(cx: number, cy: number, R: number, ribs = 4, inset = false): Prim[] {
  const pts: string[] = [];
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const a = -Math.PI / 2 + t * Math.PI * 4;
    const rr = R * 0.84 * (1 - 0.78 * t);
    pts.push(`${r(cx + Math.cos(a) * rr)} ${r(cy + Math.sin(a) * rr)}`);
  }
  const out: Prim[] = [
    inset ? sub(ci('second', cx, cy, R), 0.5) : ci('second', cx, cy, R),
    lw(`M${pts.join('L')}`, 1),
  ];
  for (let i = 0; i < ribs; i++) {
    const a = Math.PI * (0.15 + (1.7 * i) / ribs);
    const c = Math.cos(a);
    const s = Math.sin(a);
    out.push(
      lw(`M${r(cx + c * R * 0.5)} ${r(cy + s * R * 0.5)}L${r(cx + c * R * 0.9)} ${r(cy + s * R * 0.9)}`, 0.6),
    );
  }
  return out;
}

/** A stone-knuckled claw: arm, a swollen palm with knuckle bumps, two pincer fingers, dark tips. */
function claw(sh: XY, wr: XY, s: number, rot: number): Prim[] {
  const a = (rot * Math.PI) / 180;
  const T = (x: number, y: number): XY => [
    r(wr[0] + (x * Math.cos(a) - y * Math.sin(a)) * s),
    r(wr[1] + (x * Math.sin(a) + y * Math.cos(a)) * s),
  ];
  const el0: XY = [r((sh[0] + wr[0]) / 2 - 4), r(Math.max(sh[1], wr[1]) + 10)];
  return [
    ca('base', sh[0], sh[1], el0[0], el0[1], r(8 * s + 2), r(7 * s + 2)),
    sub(ca('base', el0[0], el0[1], ...T(-6, 0), r(7 * s + 2), r(9 * s + 1)), 0.45),
    lf('base', ...T(26, 8), ...T(70, 12), r(17 * s), r(4 * s)),
    el('base', ...T(16, 0), r(28 * s), r(20 * s), rot),
    sub(lf('base', ...T(24, -12), ...T(66, -6), r(16 * s), r(-5 * s)), 0.45),
    sub(ci('base', ...T(4, -16), r(Math.max(6.5, 7 * s))), 0.45),
    sub(ci('base', ...T(20, -18), r(Math.max(6.5, 6 * s))), 0.45),
    ...claws('extra', [T(62, 11), T(58, -6)], r(Math.max(11, 13 * s)), rot + 10, 0.2),
  ];
}

/** A rock outcrop on the carapace holding the ammonite. */
const outcrop = (...pts: number[]) => po('base', ...pts);

/** A walking leg ending in a dark pointed tip. */
const leg = (fill: 'base' | 'second', pts: XY[], w: number) => jointLeg(fill, pts, w, { hook: 'extra' });

const fossipinch = form({
  id: 'fossipinch',
  family,
  batch,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        'second',
        [
          [26, -50],
          [52, -90],
          [66, -44],
          [68, -6],
        ],
        8,
      ),
      ...leg(
        'second',
        [
          [36, -56],
          [72, -98],
          [90, -48],
          [94, -6],
        ],
        8,
      ),
    ),
    px('clawF', 'armF', 2, stone, ...claw([30, -76], [48, -118], 0.72, -44)),
    pc(
      'legs',
      'legBN',
      6,
      ...leg(
        'base',
        [
          [-56, -66],
          [-98, -106],
          [-118, -52],
          [-122, -6],
        ],
        8,
      ),
      ...leg(
        'base',
        [
          [-48, -56],
          [-80, -92],
          [-96, -44],
          [-98, -6],
        ],
        8,
      ),
      ...leg(
        'base',
        [
          [-40, -48],
          [-60, -78],
          [-72, -38],
          [-72, -6],
        ],
        8,
      ),
    ),
    px(
      'fossil',
      'crest',
      4,
      { surface: 'stone', role: 'hook' },
      outcrop(-64, -86, -60, -136, -30, -166, 6, -156, 22, -90),
      ...ammonite(-22, -126, 32),
    ),
    px(
      'shell',
      'body',
      5,
      {
        surface: 'stone',
        belly: { fill: 'second', depth: 0.32 },
        marking: { kind: 'spots', fill: 'accent', n: 4, size: 0.08, seed: 7, area: [0.45, 0.05, 1, 0.5] },
      },
      po('base', -76, -60, -62, -96, 20, -102, 54, -90, 66, -64, 50, -40, -62, -38),
      lw('M-70 -64L58 -68', 0.8),
      lw('M-62 -84L-54 -68', 0.6),
      lw('M34 -94L26 -70', 0.6),
    ),
    pc(
      'head',
      'head',
      6,
      ca('base', 26, -94, 20, -124, 7, 6),
      ca('base', 46, -92, 50, -122, 7, 6),
      sub(po('second', 52, -62, 70, -60, 64, -44, 54, -48), 0.45),
    ),
    px('claw', 'armN', 8, stone, ...claw([46, -56], [62, -92], 0.86, -32)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [20, -130],
      [50, -130],
    ],
    size: 22,
  },
  head: [36, -102],
  mouth: [64, -52],
  center: [-6, -68],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a slab crab with an ammonite fossil set in a stone outcrop on its back',
  k: 0.9,
  dx: 0,
});

const fossiclast = form({
  id: 'fossiclast',
  family,
  batch,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...leg(
        'second',
        [
          [26, -58],
          [56, -104],
          [70, -50],
          [72, -6],
        ],
        9,
      ),
      ...leg(
        'second',
        [
          [36, -64],
          [78, -112],
          [96, -54],
          [98, -6],
        ],
        9,
      ),
    ),
    px('clawF', 'armF', 2, stone, ...claw([30, -110], [52, -150], 0.9, -40)),
    pc(
      'legs',
      'legBN',
      6,
      ...leg(
        'base',
        [
          [-80, -76],
          [-112, -122],
          [-128, -60],
          [-128, -6],
        ],
        9,
      ),
      ...leg(
        'base',
        [
          [-72, -64],
          [-96, -104],
          [-106, -50],
          [-104, -6],
        ],
        9,
      ),
      ...leg(
        'base',
        [
          [-62, -54],
          [-82, -90],
          [-92, -42],
          [-90, -6],
        ],
        9,
      ),
    ),
    px(
      'fossil',
      'crest',
      4,
      { surface: 'stone', role: 'hook' },
      outcrop(-90, -120, -84, -170, -50, -204, -14, -196, 0, -150),
      ...ammonite(-46, -164, 34),
    ),
    px(
      'shell',
      'body',
      5,
      {
        surface: 'stone',
        belly: { fill: 'second', depth: 0.25 },
        marking: { kind: 'spots', fill: 'accent', n: 5, size: 0.06, seed: 11, area: [0.4, 0.05, 1, 0.55] },
      },
      po('base', -104, -80, -98, -130, -60, -150, -6, -164, 40, -146, 62, -112, 70, -80, 50, -54, -84, -50),
      ...ammonite(8, -122, 18, 2, true),
      ...ammonite(-70, -96, 15, 2, true),
      lw('M-98 -88L-20 -84L62 -96', 0.8),
      lw('M-6 -164L8 -144L0 -104', 0.7),
      lw('M50 -132L34 -110', 0.6),
    ),
    pc(
      'head',
      'head',
      6,
      ca('base', 30, -138, 26, -168, 7.5, 7),
      ca('base', 50, -130, 56, -160, 7.5, 7),
      sub(po('second', 60, -76, 78, -74, 72, -58, 62, -62), 0.45),
    ),
    px('crusher', 'armN', 8, { surface: 'stone', role: 'feature' }, ...claw([40, -64], [62, -90], 1.45, -30)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [26, -174],
      [56, -166],
    ],
    size: 24,
  },
  head: [40, -146],
  mouth: [72, -66],
  center: [-14, -100],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a broken boulder carapace with three ammonite spirals and one huge crushing claw',
  k: 0.78,
  dx: -6,
});

export default {
  provenance: provenance('content/families/fossipinch/brief.ts', 'p04', 1),
  arts: [fossipinch, fossiclast],
} satisfies FormArtModule;
