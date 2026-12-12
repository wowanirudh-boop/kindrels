import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lf, limb, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'turrivet';
/** Steel-blue plate, pale steel skin and rim, brass rivets, gunmetal beak and claws. */
const palette = { base: '#5F7B8F', second: '#D6DEE3', accent: '#C99A3E', extra: '#323C46' };
type XY = [number, number];

/** A thick scaled pillar leg with a broad pad; claws on the near side only. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, near: boolean) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.9,
    fill: 'second',
    foot: 'paw',
    footLen: t * 2.4,
    toes: near ? 3 : 0,
    ...(near ? { claws: 'extra' as const } : {}),
  });

/** A hexagonal steel scute with a brass boss rivet at its centre. */
const plate = (cx: number, cy: number, rx: number, ry: number) => [
  sub(
    po(
      'base',
      cx - rx,
      cy,
      cx - rx / 2,
      cy - ry,
      cx + rx / 2,
      cy - ry,
      cx + rx,
      cy,
      cx + rx / 2,
      cy + ry,
      cx - rx / 2,
      cy + ry,
    ),
    0.6,
  ),
  sub(ci('accent', cx, cy, 7), 0.4),
];

/** Brass rivet heads along a row. */
const rivets = (pts: XY[], r = 6.2) => pts.map(([x, y]) => sub(ci('accent', x, y, r), 0.4));

const turrivet = form({
  id: 'turrivet',
  family,
  plan: 'shelled',
  cls: 'l',
  palette,
  surface: 'metal',
  batch: 'P14',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      { surface: 'matte' },
      ...leg([30, -46], [34, -30], [34, -14], 18, false),
      ...leg([-86, -46], [-90, -30], [-88, -14], 18, false),
    ),
    px('tail', 'tail1', 1, { surface: 'matte' }, lf('second', -100, -54, -126, -34, 16, 3)),
    px(
      'head',
      'head',
      2,
      { surface: 'matte' },
      ca('second', 58, -78, 104, -122, 24, 19),
      lw('M80 -88Q90 -104 84 -114', 0.6),
      lw('M92 -96Q102 -110 96 -122', 0.6),
      el('second', 120, -132, 32, 24, -8),
      sub(
        pa('extra', 'M128 -144Q156 -144 158 -118Q154 -108 146 -106Q148 -116 136 -118Q128 -120 128 -144Z'),
        0.5,
      ),
      lw('M144 -114Q130 -110 112 -116', 0.8),
    ),
    px(
      'legs',
      'legFN',
      3,
      { surface: 'matte' },
      ...leg([50, -50], [56, -32], [56, -14], 21, true),
      ...leg([-66, -50], [-70, -32], [-68, -14], 21, true),
    ),
    px(
      'shell',
      'body',
      4,
      { role: 'hook' },
      pa('base', 'M-112 -56C-120 -240 98 -246 88 -56Z'),
      ...plate(-76, -108, 34, 30),
      ...plate(-12, -110, 34, 32),
      ...plate(50, -108, 32, 30),
      ...plate(-44, -164, 28, 24),
      ...plate(18, -164, 28, 24),
      sub(pa('second', 'M-120 -46Q-12 -36 94 -46L90 -72Q-12 -60 -114 -72Z'), 0.6),
      lw('M-84 -68L-86 -46', 0.6),
      lw('M-48 -63L-48 -42', 0.6),
      lw('M-12 -61L-12 -40', 0.6),
      lw('M24 -62L24 -41', 0.6),
      lw('M60 -66L62 -44', 0.6),
      ...rivets([
        [-102, -58],
        [-66, -54],
        [-30, -52],
        [6, -52],
        [42, -53],
        [76, -56],
      ]),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [116, -140],
      [132, -142],
    ],
    size: 22,
    iris: 'base',
  },
  head: [120, -132],
  mouth: [146, -114],
  center: [-14, -96],
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'legs', 'beak', 'claws'],
  hook: 'a high dome of hexagonal steel scutes, each pinned by a brass boss, over a riveted pale rim',
  k: 0.82,
  dx: -8,
});

export default {
  provenance: provenance('content/families/turrivet/brief.ts', 'P14', 1),
  arts: growingStages([turrivet], ['boltkeep', 18, 0.9287, 6, -1, 'm'], ['turrip', 14, 0.9942, -2, -1, 'xs']),
} satisfies FormArtModule;
