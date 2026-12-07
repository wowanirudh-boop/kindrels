import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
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
  tuft,
} from '../../art/plans/kit';

const family = 'strataclaw';
/** Rust-red fur, ochre strata, steel claws and slate band, copper ore. */
const palette = { base: '#8E3B34', second: '#D6A24A', accent: '#AEB9C4', extra: '#D9773A' };
const fur = { surface: 'fur' } as const;

type XY = [number, number];

/** A bevelled iron claw blade from `at`, `len` long, angled `ang` degrees below the horizontal. */
function blade([x, y]: XY, len: number, ang: number, w: number, bevel = true) {
  const a = (ang * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const P = (u: number, v: number): number[] => [
    Math.round(x + c * u - s * v),
    Math.round(y + s * u + c * v),
  ];
  const out = [
    sub(po('accent', ...P(-4, -w), ...P(len * 0.62, -w * 0.8), ...P(len, w * 0.4), ...P(-4, w)), 0.45),
  ];
  if (bevel) {
    const [x0, y0] = P(2, -w * 0.15);
    const [x1, y1] = P(len * 0.72, -w * 0.05);
    out.push(lw(`M${x0} ${y0}L${x1} ${y1}`, 0.6));
  }
  return out;
}

const strataclaw = form({
  id: 'strataclaw',
  family,
  plan: 'heavy',
  cls: 'colossal',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...limb({
        hip: [-78, -60],
        knee: [-82, -32],
        ankle: [-80, -14],
        thigh: 20,
        shin: 16,
        fill: 'base',
        haunch: false,
      }),
      ...limb({
        hip: [40, -80],
        knee: [58, -46],
        ankle: [70, -18],
        thigh: 20,
        shin: 18,
        fill: 'base',
        haunch: false,
        footLen: 40,
        toes: 0,
      }),
      ...blade([84, -26], 34, 44, 8, false),
      ...blade([90, -18], 30, 22, 7.5, false),
    ),
    px('tail', 'tail1', 2, fur, sub(tuft('base', [-100, -78], [-120, -96], 3, 22), 0.5)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.18 } },
      pa('base', 'M-110 -12C-124 -60 -104 -116 -44 -132C8 -144 58 -128 78 -96L82 -30Q0 -6 -110 -12Z'),
      lw('M-100 -46Q-92 -40 -84 -46', 0.7),
      lw('M-30 -34Q-22 -28 -14 -34', 0.7),
    ),
    px(
      'strata',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      po(
        'second',
        -110,
        -56,
        -108,
        -94,
        -92,
        -116,
        -72,
        -120,
        -64,
        -142,
        -40,
        -146,
        -34,
        -168,
        -8,
        -174,
        4,
        -158,
        24,
        -162,
        34,
        -144,
        56,
        -140,
        64,
        -122,
        82,
        -100,
        78,
        -84,
        40,
        -100,
        0,
        -110,
        -40,
        -106,
        -80,
        -88,
      ),
      sub(
        po(
          'accent',
          -108,
          -74,
          -60,
          -92,
          0,
          -106,
          50,
          -116,
          76,
          -108,
          80,
          -96,
          50,
          -104,
          0,
          -94,
          -60,
          -80,
          -100,
          -62,
        ),
        0.45,
      ),
      sub(
        po('base', -94, -110, -40, -124, 10, -136, 60, -134, 62, -122, 10, -122, -40, -110, -96, -96),
        0.45,
      ),
      sub(po('accent', -62, -140, -20, -152, 22, -156, 30, -142, -20, -136, -60, -124), 0.45),
      sub(po('extra', -72, -96, -58, -102, -50, -92, -58, -82, -70, -86), 0.4),
      sub(po('extra', -8, -120, 6, -124, 14, -112, 2, -104, -10, -110), 0.4),
      sub(po('extra', 40, -132, 52, -128, 54, -118, 42, -116), 0.4),
      lw('M-96 -54L-40 -68L20 -82', 0.6),
      lw('M-28 -162L-4 -164', 0.6),
    ),
    px(
      'ore',
      'body',
      5,
      { surface: 'metal', role: 'feature' },
      po('extra', -30, -164, -48, -192, -40, -202, -16, -170),
      po('extra', -18, -168, -20, -206, -10, -214, -2, -172),
      po('extra', -4, -170, 4, -192, 14, -190, 8, -166),
      lw('M-14 -206L-10 -174', 0.6),
    ),
    px(
      'legs',
      'legFN',
      6,
      fur,
      ...limb({
        hip: [-56, -74],
        knee: [-60, -36],
        ankle: [-56, -14],
        thigh: 24,
        shin: 18,
        fill: 'base',
        toes: 3,
      }),
      ...limb({
        hip: [58, -94],
        knee: [80, -56],
        ankle: [98, -24],
        thigh: 24,
        shin: 21,
        fill: 'base',
        footLen: 30,
        toes: 0,
      }),
      sub(el('base', 116, -20, 22, 16, -10), 0.5),
      lw('M124 -32Q128 -20 124 -8', 0.6),
    ),
    px(
      'claws',
      'legFN',
      7,
      { surface: 'metal', role: 'feature' },
      ...blade([124, -36], 46, 26, 7.5),
      ...blade([132, -23], 44, 12, 7.5),
      ...blade([134, -10], 36, 0, 7),
    ),
    px(
      'head',
      'head',
      8,
      fur,
      el('base', 94, -86, 32, 28, -12),
      ca('base', 112, -82, 140, -62, 15, 9),
      mk(lf('second', 140, -64, 82, -110, 14, -3)),
      sub(ci('base', 76, -108, 10), 0.5),
      sub(el('extra', 141, -60, 8, 7), 0.4),
      ln('M136 -52Q124 -50 112 -62'),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [102, -92],
      [114, -88],
    ],
    size: 24,
  },
  head: [96, -80],
  mouth: [130, -56],
  center: [-14, -78],
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'jaws', 'claws', 'tail'],
  hook: 'a stepped outcrop of banded ochre and slate strata with copper ore seams rising from the back',
  k: 0.76,
  dx: -18,
});

export default {
  provenance: provenance('content/families/strataclaw/brief.ts', 'P13', 1),
  arts: [strataclaw],
} satisfies FormArtModule;
