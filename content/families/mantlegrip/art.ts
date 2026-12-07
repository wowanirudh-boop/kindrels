import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  ln,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'mantlegrip';
/** Basalt charcoal hide, ash-grey belly and rosettes, lava orange seams, yellow molten core. */
const palette = { base: '#3D3740', second: '#B3A39C', accent: '#FF7A1F', extra: '#FFD04A' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A stepped basalt plate (two-step block) standing on (x, y), pointing along angle a (degrees). */
function plate(x: number, y: number, a: number, w: number, h: number) {
  const t = (a * Math.PI) / 180;
  const [ux, uy, nx, ny] = [Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t)];
  const P = (s: number, u: number) => [r1(x + nx * s * w + ux * u * h), r1(y + ny * s * w + uy * u * h)];
  const pts = [
    [-0.5, -0.1],
    [-0.5, 0.5],
    [-0.3, 0.55],
    [-0.3, 1],
    [0.3, 1],
    [0.3, 0.55],
    [0.5, 0.5],
    [0.5, -0.1],
  ];
  return sub(po('base', ...pts.flatMap(([s, u]) => P(s as number, u as number))), 0.55);
}

/** A hind leg: haunch, shin and a long clawed sole. */
const hind = (hip: [number, number], knee: [number, number], ankle: [number, number], t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.62,
    fill: 'base',
    foot: 'sole',
    footLen: t * 2.6,
    toes: 3,
    claws: 'second',
  });

/** A spiral glyph: an ash disc with a carved spiral (shared with Meandrel). */
const glyph = (x: number, y: number, r: number) => [
  mk(ci('second', x, y, r)),
  lw(
    `M${x} ${y}c${r1(r * 0.3)} 0 ${r1(r * 0.3)} ${r1(-r * 0.4)} 0 ${r1(-r * 0.4)}s${r1(-r * 0.6)} ${r1(r * 0.3)} ${r1(-r * 0.6)} ${r1(r * 0.4)}s${r1(r * 0.4)} ${r1(r * 0.75)} ${r1(r * 0.9)} ${r1(r * 0.6)}`,
    1,
  ),
];

const mantlegrip = form({
  id: 'mantlegrip',
  family,
  plan: 'saurian',
  cls: 'xl',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { marking: { kind: 'bands', fill: 'second', n: 5, size: 0.14, angle: 76 } },
      pa(
        'base',
        tube([
          [-34, -60, 30],
          [-72, -34, 24],
          [-110, -18, 17],
          [-140, -18, 12],
          [-158, -32, 8],
          [-156, -50, 6],
        ]),
      ),
    ),
    px('legF', 'legBF', 2, {}, ...hind([-46, -62], [-20, -42], [-40, -16], 25)),
    px(
      'armF',
      'legFF',
      2,
      {},
      ca('base', 34, -146, 70, -128, 18, 16),
      ca('base', 70, -128, 96, -150, 16, 14),
      ...claws(
        'second',
        [
          [102, -158],
          [94, -162],
        ],
        15,
        -70,
        0.4,
      ),
    ),
    px(
      'body',
      'body',
      3,
      {},
      pa(
        'base',
        'M-64 -46C-72 -94 -32 -142 18 -160C56 -172 86 -152 82 -122C78 -94 54 -60 18 -38C-8 -26 -50 -26 -64 -46Z',
      ),
      mk(pa('second', 'M80 -116C74 -90 52 -60 20 -40C14 -64 38 -104 66 -134Z')),
      lw('M72 -104L54 -110', 0.7),
      lw('M62 -84L42 -92', 0.7),
      lw('M48 -64L30 -74', 0.7),
      ...glyph(-6, -108, 13),
    ),
    px(
      'plates',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      pa(
        'accent',
        tube([
          [-72, -44, 9],
          [-64, -96, 11],
          [-36, -140, 12],
          [4, -166, 12],
          [48, -176, 11],
          [80, -186, 9],
        ]),
      ),
      sub(
        pa(
          'extra',
          tube([
            [-66, -80, 7.5],
            [-50, -122, 8],
            [-18, -156, 8],
            [26, -174, 8],
            [64, -182, 7.5],
          ]),
        ),
        0.4,
      ),
      plate(-78, -58, 192, 30, 20),
      plate(-72, -98, 204, 34, 22),
      plate(-48, -134, 222, 36, 24),
      plate(-12, -160, 244, 36, 24),
      plate(28, -174, 260, 34, 22),
      plate(64, -184, 264, 28, 18),
    ),
    px(
      'leg',
      'legBN',
      5,
      { marking: { kind: 'dapples', fill: 'second', n: 6, size: 0.12, seed: 3 } },
      ...hind([-26, -60], [6, -40], [-10, -16], 26),
      lw('M-34 -60Q-16 -50 0 -60', 0.7),
      lw('M-32 -42Q-14 -34 2 -44', 0.7),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      ca('base', 48, -146, 94, -170, 29, 22),
      pa(
        'base',
        'M80 -188C98 -206 130 -202 150 -188C160 -182 168 -176 166 -170C162 -164 146 -162 132 -160C114 -156 98 -150 84 -150Z',
      ),
      sub(
        pa(
          'second',
          'M92 -162C114 -164 140 -166 165 -170C160 -158 140 -152 118 -150C106 -148 96 -150 92 -152Z',
        ),
        0.45,
      ),
      sub(po('base', 90, -190, 104, -206, 128, -202, 124, -190), 0.5),
      ln('M98 -162Q132 -164 164 -170'),
      lw('M154 -182L158 -180', 0.8),
      sub(pa('accent', 'M164 -168L180 -164L173 -169L182 -175L170 -172Z'), 0.4),
    ),
    px(
      'arm',
      'legFN',
      7,
      { marking: { kind: 'dapples', fill: 'second', n: 4, size: 0.14, seed: 7 } },
      ca('base', 46, -126, 70, -88, 23, 20),
      sub(ca('base', 70, -88, 112, -104, 21, 19), 0.5),
      sub(el('second', 84, -114, 8, 7.6, -20), 0.45),
      sub(el('second', 99, -119, 8, 7.6, -20), 0.45),
      sub(el('second', 114, -118, 8, 7.6, 10), 0.45),
      ...claws(
        'second',
        [
          [124, -110],
          [127, -100],
          [122, -90],
        ],
        17,
        50,
        0.45,
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [110, -186],
      [128, -188],
    ],
    size: 27,
    iris: 'accent',
    lid: 0.2,
  },
  head: [118, -178],
  mouth: [164, -170],
  center: [0, -100],
  motion: motion('breathe', 'lunge', 0.3, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
  hook: 'stepped basalt plates down the back with molten seams glowing between them',
  batch: 'P09',
  k: 0.68,
  dx: -6,
});

export default {
  provenance: provenance('content/families/mantlegrip/brief.ts', 'P09', 1),
  arts: [mantlegrip],
} satisfies FormArtModule;
