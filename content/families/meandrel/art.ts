import type { FormArtModule } from '../../../src/contracts/art';
import { ci, el, form, lf, ln, lw, mk, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'meandrel';
/** River-dolphin pink, pale blush belly, river teal (water cue), olive river weed. */
const palette = { base: '#E88AA4', second: '#FBE2E4', accent: '#2C8C8E', extra: '#7C9A3A' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A spiral glyph: a teal disc with a carved spiral where the meander starts (shared with Mantlegrip). */
const glyph = (x: number, y: number, r: number) => [
  mk(ci('accent', x, y, r)),
  lw(
    `M${x} ${y}c${r1(r * 0.3)} 0 ${r1(r * 0.3)} ${r1(-r * 0.4)} 0 ${r1(-r * 0.4)}s${r1(-r * 0.6)} ${r1(r * 0.3)} ${r1(-r * 0.6)} ${r1(r * 0.4)}s${r1(r * 0.4)} ${r1(r * 0.75)} ${r1(r * 0.9)} ${r1(r * 0.6)}`,
    1,
  ),
];

/** River-weed fronds trailing back and down from a flipper edge at (x, y). */
const weed = (x: number, y: number, n: number) =>
  [
    [-18, 34, 3],
    [-34, 22, -4],
    [-4, 30, 5],
  ]
    .slice(0, n)
    .map(([dx, dy, b], i) =>
      sub(lf('extra', x + i * 6, y - i * 4, x + (dx as number), y + (dy as number), 13, b as number), 0.45),
    );

/** A broad paddle flipper swept back, with finger ridges. */
const paddle = (x: number, y: number, tx: number, ty: number, w: number) => [
  lf('base', x, y, tx, ty, w, -4),
  lw(`M${x - 2} ${y + 2}Q${r1((x + tx) / 2 - 4)} ${r1((y + ty) / 2 - 4)} ${tx + 8} ${ty - 4}`, 0.6),
  lw(`M${x + 2} ${y + 8}Q${r1((x + tx) / 2 + 2)} ${r1((y + ty) / 2 + 2)} ${tx + 10} ${ty + 2}`, 0.6),
];

const meandrel = form({
  id: 'meandrel',
  family,
  plan: 'swimmer',
  cls: 'xl',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'fluke',
      'tail2',
      1,
      {},
      pa(
        'base',
        'M-92 -98C-108 -106 -122 -124 -138 -140C-134 -116 -128 -106 -116 -96C-128 -88 -132 -74 -136 -56C-122 -70 -108 -88 -92 -94Z',
      ),
      lw('M-100 -100L-120 -122', 0.6),
      lw('M-100 -92L-118 -72', 0.6),
    ),
    px('flipperF', 'wingF', 2, {}, lf('base', 6, -66, -26, -42, 24, -3), ...weed(-24, -44, 2)),
    px(
      'ridge',
      'crest',
      2,
      {},
      pa('base', 'M-66 -96Q-56 -112 -44 -106Q-32 -118 -18 -110Q-6 -120 8 -112Q20 -116 26 -100Z'),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.36 } },
      pa(
        'base',
        tube([
          [-98, -96, 8],
          [-72, -86, 16],
          [-38, -74, 29],
          [0, -70, 36],
          [38, -78, 33],
          [62, -96, 27],
          [80, -112, 24],
        ]),
      ),
      mk(
        pa(
          'accent',
          tube([
            [-66, -80, 7],
            [-50, -94, 7.5],
            [-32, -78, 8],
            [-14, -94, 8],
            [6, -78, 8],
            [26, -94, 8],
            [44, -82, 7.5],
            [58, -100, 7],
            [68, -116, 6],
          ]),
        ),
      ),
      ...glyph(-80, -90, 10),
      lw('M60 -82Q70 -90 70 -104', 0.7),
      lw('M50 -74Q60 -84 60 -100', 0.6),
      lw('M-96 -92Q-84 -86 -72 -86', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      {
        role: 'hook',
        marking: { kind: 'dapples', fill: 'second', n: 5, size: 0.1, seed: 4, area: [0, 0, 0.45, 0.7] },
      },
      el('base', 82, -118, 31, 25, -16),
      sub(
        pa('base', 'M94 -114C118 -108 144 -98 164 -90C167 -84 163 -80 156 -81C136 -84 114 -86 96 -90Z'),
        0.5,
      ),
      ln('M100 -99Q130 -92 162 -86'),
      lw('M112 -97L115 -92L119 -95L122 -90L126 -93L129 -88L133 -91L136 -87', 0.6),
      lw('M66 -132Q80 -144 98 -138', 0.6),
    ),
    px(
      'flipper',
      'wingN',
      5,
      {},
      ...paddle(28, -64, -12, -30, 32),
      ...weed(-8, -36, 3),
      lw('M96 -140Q102 -144 108 -142', 0.7),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [94, -110],
      [106, -112],
    ],
    size: 23.5,
    iris: 'accent',
  },
  head: [88, -118],
  mouth: [150, -86],
  center: [0, -80],
  motion: motion('swim', 'lunge', 0.3, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a long narrow toothed beak under a bulging melon, and a teal meander wave along the body',
  batch: 'P09',
  k: 0.79,
  dx: -8,
  dy: -8,
});

export default {
  provenance: provenance('content/families/meandrel/brief.ts', 'P09', 1),
  arts: [meandrel],
} satisfies FormArtModule;
