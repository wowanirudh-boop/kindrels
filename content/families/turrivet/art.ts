import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, limb, lw, motion, pa, provenance, px, rr, sub } from '../../art/plans/kit';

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
    px('tail', 'tail1', 1, { surface: 'matte' }, lf('second', -100, -46, -124, -30, 16, 3)),
    px(
      'head',
      'head',
      2,
      { surface: 'matte' },
      ca('second', 58, -66, 104, -112, 24, 19),
      lw('M80 -76Q90 -92 84 -102', 0.6),
      lw('M92 -84Q102 -98 96 -110', 0.6),
      el('second', 120, -122, 32, 24, -8),
      sub(
        pa('extra', 'M128 -134Q156 -134 158 -108Q154 -98 146 -96Q148 -106 136 -108Q128 -110 128 -134Z'),
        0.5,
      ),
      lw('M144 -104Q130 -100 112 -106', 0.8),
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
      pa('base', 'M-112 -44C-118 -232 96 -238 86 -44Z'),
      sub(rr('second', -13, -44, 214, 22, 10), 0.6),
      sub(pa('base', 'M-92 -64C-96 -200 72 -206 66 -64Q-12 -54 -92 -64Z'), 0.6),
      sub(pa('base', 'M-62 -100C-62 -192 42 -196 38 -100Q-12 -92 -62 -100Z'), 0.6),
      lw('M-12 -94L-12 -60', 0.6),
      lw('M-50 -96L-66 -64', 0.6),
      lw('M26 -96L40 -64', 0.6),
      lw('M-30 -166L-16 -144L4 -166', 0.6),
      ...rivets([
        [-96, -44],
        [-62, -44],
        [-28, -44],
        [6, -44],
        [40, -44],
        [72, -44],
      ]),
      ...rivets([
        [-78, -70],
        [-46, -66],
        [24, -66],
        [54, -72],
      ]),
      ...rivets(
        [
          [-46, -102],
          [-22, -98],
          [2, -98],
          [24, -102],
        ],
        6.2,
      ),
      ...rivets([[-14, -176]], 7),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [116, -130],
      [132, -132],
    ],
    size: 22,
    iris: 'base',
  },
  head: [120, -122],
  mouth: [146, -104],
  center: [-14, -96],
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'legs', 'beak', 'claws'],
  hook: 'a domed shell of three overlapping steel plates pinned by rows of brass rivets',
  k: 0.84,
  dx: -8,
});

export default {
  provenance: provenance('content/families/turrivet/brief.ts', 'P14', 1),
  arts: [turrivet],
} satisfies FormArtModule;
