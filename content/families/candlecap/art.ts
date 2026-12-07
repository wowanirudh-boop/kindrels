import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'candlecap';
/** Ghost-white wax, lavender gills, acid-green marsh gas and spores, plum gill shadow. */
const palette = { base: '#EAE6F2', second: '#9F8FC6', accent: '#9EDB42', extra: '#4E3E66' };
const wax = { surface: 'gel' } as const;
const soft = { surface: 'matte' } as const;

/** A little root-arm: upper and fore segments ending in three root fingerlets. */
const rootArm = (sx: number, sy: number, ex: number, ey: number, hx: number, hy: number, dir: 1 | -1) => [
  ca('base', sx, sy, ex, ey, 9, 7),
  sub(ca('base', ex, ey, hx, hy, 7, 6), 0.45),
  sub(tuft('base', [hx, hy], [hx + dir * 16, hy + 6], 3, 16, false), 0.45),
];

const candlecap = form({
  id: 'candlecap',
  family,
  plan: 'fungus',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('armF', 'armF', 1, ...rootArm(-18, -112, -42, -96, -58, -110, -1)),
    pc(
      'wisps',
      'legFN',
      2,
      pa(
        'base',
        tube([
          [-18, -60, 18],
          [-30, -26, 13],
          [-54, -8, 9],
          [-80, -12, 6],
          [-88, -28, 5],
        ]),
      ),
      sub(
        pa(
          'base',
          tube([
            [-6, -50, 15],
            [2, -22, 11],
            [20, -8, 7],
            [40, -12, 5],
          ]),
        ),
        0.45,
      ),
      sub(
        pa(
          'second',
          tube([
            [-14, -44, 12],
            [-16, -18, 9],
            [-28, -2, 6],
          ]),
        ),
        0.45,
      ),
    ),
    px(
      'stem',
      'body',
      3,
      soft,
      pa(
        'base',
        tube([
          [-12, -46, 19],
          [-12, -84, 27],
          [4, -112, 33],
          [18, -136, 30],
        ]),
      ),
      sub(lf('base', -26, -68, -44, -92, 15, -4), 0.45),
      lw('M-2 -60Q4 -78 4 -90', 0.6),
    ),
    pc(
      'gills',
      'head',
      4,
      el('second', 18, -134, 86, 22, 10),
      lw('M-40 -140L-44 -132', 0.6),
      lw('M60 -124L62 -116', 0.6),
      lw('M84 -118L88 -110', 0.6),
    ),
    pc(
      'spores',
      'head',
      5,
      sub(ci('accent', -46, -128, 8), 0.45),
      sub(lf('accent', -46, -122, -46, -102, 11, 0), 0.4),
      sub(ci('accent', 72, -110, 8), 0.45),
      sub(lf('accent', 72, -104, 72, -86, 11, 0), 0.4),
    ),
    px(
      'cap',
      'head',
      6,
      wax,
      pa(
        'base',
        'M-68 -146C-76 -204 -14 -240 44 -230C94 -220 120 -180 114 -118C110 -108 100 -108 98 -116Q40 -124 -20 -136Q-50 -140 -68 -146Z',
      ),
      lw('M-56 -170Q-30 -208 22 -214', 0.7),
      lw('M20 -140Q52 -164 96 -160', 0.6),
    ),
    pc('arm', 'armN', 7, ...rootArm(22, -86, 46, -72, 64, -84, 1)),
    px(
      'gas',
      'crest',
      8,
      { role: 'hook', surface: 'gel' },
      pa(
        'accent',
        'M116 -104C138 -110 146 -132 136 -150C134 -138 128 -134 124 -136C130 -150 124 -166 112 -174C114 -156 106 -150 100 -140C94 -128 100 -110 116 -104Z',
      ),
      sub(lf('base', 116, -110, 120, -134, 13, 2), 0.4),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [0, -104],
      [30, -101],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [16, -108],
  mouth: [26, -86],
  center: [-10, -110],
  motion: motion('hover', 'slam', 0.35, 0.04),
  anatomy: ['floating', 'hands'],
  hook: 'a nodding hooked cap whose lowest tip holds a floating bead of green marsh-gas flame',
  batch: 'P02',
  k: 0.92,
  dy: -1,
  dx: -5,
});

export default {
  provenance: provenance('content/families/candlecap/brief.ts', 'P02', 1),
  arts: [candlecap],
} satisfies FormArtModule;
