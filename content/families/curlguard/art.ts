import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  scaleRows,
  scarBrow,
  sub,
  wraps,
} from '../../art/plans/kit';

const family = 'curlguard';
/** Rust-red forged scales, cream skin, steel claws (the metal cue), a brass nose. */
const palette = { base: '#A8473C', second: '#F0DDBE', accent: '#A9BCCB', extra: '#E8B040' };
const plates = { surface: 'glossy' } as const;

/** A scallop seam across a limb at (x, y) of radius r (two scales, free edges pointing back). */
const scallop = (x: number, y: number, r: number) =>
  `M${Math.round(x)} ${Math.round(y - r * 0.8)}Q${Math.round(x - r * 0.7)} ${Math.round(y - r * 0.4)} ${Math.round(x)} ${Math.round(y)}Q${Math.round(x - r * 0.7)} ${Math.round(y + r * 0.4)} ${Math.round(x)} ${Math.round(y + r * 0.8)}`;

/** A scaled forearm ending in a cream paw with three long steel digging claws curving forward. */
const forearm = (sx: number, sy: number, ex: number, ey: number, r: number) => [
  ca('base', sx, sy, ex, ey, r, r * 0.88),
  lw(scallop(sx + (ex - sx) * 0.25, sy + (ey - sy) * 0.25, r), 0.7),
  lw(scallop(sx + (ex - sx) * 0.6, sy + (ey - sy) * 0.6, r), 0.7),
  // Fighting cue: the wrist bound in two broad cream wraps behind the paw.
  ...wraps('second', [sx, sy], [ex, ey], r, { n: 2, from: 0.5, to: 0.9, band: Math.max(10, r * 0.6) }),
  sub(el('second', ex + r * 0.3, ey + r * 0.2, r * 0.75, r * 0.62), 0.5),
  ...claws(
    'accent',
    [
      [ex + r * 0.75, ey - r * 0.4],
      [ex + r * 0.95, ey + r * 0.15],
      [ex + r * 0.7, ey + r * 0.65],
    ],
    r * 1.15,
    40,
    0.45,
  ),
];

const curlguard = form({
  id: 'curlguard',
  family,
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'feet',
      'legFN',
      1,
      el('second', -50, -12, 30, 12),
      el('second', 18, -12, 30, 12),
      ...claws(
        'accent',
        [
          [44, -16],
          [36, -11],
        ],
        14,
        0,
        0.2,
      ),
      ln('M30 -20Q32 -12 30 -4'),
    ),
    px(
      'tail',
      'tail1',
      1,
      { ...plates, role: 'feature' },
      pa('base', 'M-80 -60C-130 -80 -128 -170 -70 -184C-96 -150 -96 -100 -50 -76Z'),
      lw('M-112 -150Q-98 -140 -100 -124', 0.7),
      lw('M-110 -110Q-94 -102 -90 -88', 0.7),
    ),
    px(
      'body',
      'body',
      2,
      plates,
      ci('base', -16, -96, 86),
      ...scaleRows('base', -16, -96, 86, 86, 5, 30, { span: [0.02, 0.82] }),
    ),
    px(
      'head',
      'head',
      3,
      plates,
      ci('base', 50, -132, 54),
      mk(el('second', 72, -112, 40, 40)),
      ...scaleRows('base', 36, -164, 40, 22, 2, 18, { span: [0.1, 0.7] }),
      ...muzzle('second', 104, -106, 26, 15, { nose: 'extra', rot: 8 }),
      lf('base', 30, -168, 6, -150, 22, 4),
      // Fighting cue: a heavy scarred steel-grey brow over the near eye.
      ...scarBrow('accent', [82, -136], 16),
    ),
    px('fists', 'armN', 4, { ...plates, role: 'hook' }, ...forearm(28, -88, 64, -78, 20)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -140],
      [84, -144],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [50, -132],
  mouth: [118, -100],
  center: [-16, -96],
  motion: motion('bob', 'slam', 0.5, 0.03),
  anatomy: ['hands', 'legs', 'tail', 'claws'],
  hook: 'a ball of overlapping forged scales with a clawed paw raised in guard',
  k: 0.92,
  dx: -2,
});

const platefist = form({
  id: 'platefist',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      plates,
      ca('base', -40, -62, -104, -22, 22, 11),
      lw(scallop(-60, -50, 18), 0.7),
      lw(scallop(-84, -36, 15), 0.7),
    ),
    px(
      'armF',
      'armF',
      1,
      { ...plates, role: 'feature' },
      ca('base', -14, -172, 30, -152, 17, 15),
      ...forearm(30, -152, 60, -178, 16),
    ),
    pc(
      'legF',
      'legBN',
      2,
      ...limb({
        hip: [-30, -96],
        knee: [-36, -56],
        ankle: [-40, -22],
        thigh: 26,
        shin: 18,
        fill: 'base',
        foot: 'paw',
        footFill: 'second',
        footLen: 56,
        claws: 'accent',
        dir: 1,
      }),
    ),
    px(
      'body',
      'body',
      3,
      plates,
      el('base', -6, -124, 58, 76),
      mk(el('second', 40, -116, 30, 62, -8)),
      ...scaleRows('base', -18, -124, 46, 76, 6, 24, { to: 'down', span: [0, 0.96] }),
    ),
    pc(
      'legN',
      'legFN',
      4,
      ...limb({
        hip: [18, -96],
        knee: [26, -56],
        ankle: [30, -22],
        thigh: 28,
        shin: 19,
        fill: 'base',
        foot: 'paw',
        footFill: 'second',
        footLen: 60,
        claws: 'accent',
      }),
      lw(scallop(22, -84, 22), 0.7),
    ),
    px(
      'head',
      'head',
      5,
      plates,
      ci('base', 10, -206, 38),
      mk(el('second', 30, -196, 28, 22)),
      ...scaleRows('base', -2, -222, 30, 18, 2, 16, { span: [0.05, 0.7] }),
      ...muzzle('second', 56, -190, 20, 11, { nose: 'extra', rot: 4 }),
      lf('base', -12, -230, -30, -216, 20, 4),
      ...scarBrow('accent', [31, -205], 15),
    ),
    px(
      'armN',
      'armN',
      6,
      { ...plates, role: 'hook' },
      ca('base', 16, -166, 40, -112, 21, 18),
      ...forearm(40, -112, 90, -134, 19),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [14, -210],
      [32, -212],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [10, -206],
  mouth: [62, -180],
  center: [0, -124],
  k: 0.93,
  dx: -2,
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['hands', 'legs', 'tail', 'claws'],
  hook: 'two huge scale-plated forearms with steel digging claws, raised in a guard',
});

export default {
  provenance: provenance('content/families/curlguard/brief.ts', 'pilot-a-v3', 4),
  arts: growingStages([curlguard, platefist], ['curlplate', 4, 0.9395, -5, 0, 'm']),
} satisfies FormArtModule;
