import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lf, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'zoltspore';
/** Acid yellow-green flesh and warts, a violet cap, electric cyan sparks, dark plum gills. */
const palette = { base: '#B5C93A', second: '#7A3FA0', accent: '#7CEFF5', extra: '#3E2450' };
const rd = (v: number) => Math.round(v * 10) / 10;

/** The spark fringe: a zigzag of sharp sparks hanging from the gill rim between x0 and x1. */
function sparks(x0: number, x1: number, y: (x: number) => number, n: number, drop: number): Prim {
  const top: number[] = [];
  const zig: number[] = [];
  const step = (x1 - x0) / n;
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * step;
    top.unshift(rd(x), rd(y(x) - 6));
    if (i < n) {
      const xm = x + step * 0.55;
      const d = drop * (i % 2 ? 0.7 : 1);
      zig.push(rd(x), rd(y(x) + 4), rd(xm - 4), rd(y(xm) + d * 0.55), rd(xm + 3), rd(y(xm) + d * 0.45), rd(xm), rd(y(xm) + d));
    }
  }
  zig.push(rd(x1), rd(y(x1) + 4));
  return po('accent', ...zig, ...top);
}

/** A wart: an acid bulb standing on the cap. */
const wart = (x: number, y: number, r: number) => sub(ci('base', x, y, r), 0.45);

/** A root foot: a stubby foot with splayed root toes. */
const foot = (x: number, dir: 1 | -1): Prim[] => [
  lf('base', x, -8, x + dir * 34, -5, 14, dir * -2),
  lf('base', x, -10, x + dir * 22, -2, 12, dir * 3),
  el('base', x, -12, 24, 13),
  lw(`M${x + dir * 8} -18L${x + dir * 12} -6`, 0.6),
];

const rim = (x: number) => -146 + 16 * (1 - (x / 98) ** 2);

const zoltspore = form({
  id: 'zoltspore',
  family,
  batch: 'p16',
  plan: 'fungus',
  cls: 's',
  palette,
  pieces: [
    px('feet', 'legFN', 1, { role: 'feature' }, ...foot(-30, -1), ...foot(32, 1)),
    px(
      'stem',
      'body',
      2,
      { surface: 'matte' },
      pa('base', 'M-34 -144Q-38 -104 -50 -66Q-64 -24 -40 -12L42 -12Q64 -24 52 -66Q40 -104 34 -144Z'),
      lw('M-22 -66Q-28 -40 -24 -20', 0.6),
      lw('M26 -62Q32 -40 28 -20', 0.6),
      lw('M-6 -66Q4 -60 14 -66', 0.8),
      ca('base', -44, -76, -72, -54, 10, 8),
      ...claws(
        'base',
        [
          [-74, -50],
          [-68, -46],
        ],
        12,
        120,
        -0.3,
      ),
      ca('base', 46, -76, 74, -52, 10, 8),
      ...claws(
        'base',
        [
          [76, -48],
          [70, -44],
        ],
        12,
        60,
        0.3,
      ),
    ),
    px(
      'cap',
      'crest',
      3,
      { surface: 'glossy' },
      wart(-62, -206, 12),
      wart(-8, -232, 14),
      wart(48, -216, 11),
      pa('second', 'M-104 -146Q-102 -230 0 -232Q102 -230 104 -146Q0 -126 -104 -146Z'),
      sub(ci('base', -30, -196, 11), 0.45),
      sub(ci('base', 24, -186, 9), 0.45),
      sub(ci('base', 70, -170, 8), 0.45),
      sub(ci('base', -78, -166, 8), 0.45),
      sub(pa('extra', 'M-98 -146Q0 -126 98 -146Q88 -126 0 -114Q-88 -126 -98 -146Z'), 0.5),
      lw('M-60 -132L-54 -122', 0.6),
      lw('M-20 -126L-18 -116', 0.6),
      lw('M20 -126L18 -116', 0.6),
      lw('M60 -132L54 -122', 0.6),
    ),
    px('gills', 'crest', 4, { surface: 'gel', role: 'hook' }, sparks(-92, 92, rim, 8, 26)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [-12, -90],
      [16, -90],
    ],
    size: 22,
    iris: 'second',
  },
  head: [0, -92],
  mouth: [4, -66],
  center: [0, -80],
  motion: motion('sway', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'roots', 'hands'],
  hook: 'a fringe of cyan sparks crackling from the gills under its violet cap',
  k: 1,
});

export default {
  provenance: provenance('content/families/zoltspore/brief.ts', 'p16', 1),
  arts: [zoltspore],
} satisfies FormArtModule;
