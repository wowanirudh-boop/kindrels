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

/** A frilled gill rim: a band under the rim line (x0, y0)–(x1, y1) with `n` scallops `drop` deep. */
function frill(x0: number, y0: number, x1: number, y1: number, n: number, drop: number): string {
  let d = `M${x0} ${y0}L${x1} ${y1}`;
  for (let i = n; i > 0; i--) {
    const xa = x0 + ((x1 - x0) * i) / n;
    const ya = y0 + ((y1 - y0) * i) / n;
    const xb = x0 + ((x1 - x0) * (i - 1)) / n;
    const yb = y0 + ((y1 - y0) * (i - 1)) / n;
    d += `Q${Math.round((xa + xb) / 2)} ${Math.round((ya + yb) / 2 + drop * 1.6)} ${Math.round(xb)} ${Math.round(yb)}`;
  }
  return `${d}Z`;
}

const candlecap = form({
  id: 'candlecap',
  family,
  plan: 'fungus',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('armF', 'armF', 1, ...rootArm(-24, -96, -48, -82, -64, -96, -1)),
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
    px(
      'gills',
      'head',
      6.5,
      { surface: 'matte' },
      pa('second', frill(-27, -173, 68, -107, 6, 14)),
      lw('M-6 -153L-12 -144', 0.5),
      lw('M25 -133L21 -123', 0.5),
      lw('M50 -117L48 -107', 0.5),
      sub(ci('accent', -20, -146, 7), 0.4),
      sub(ci('accent', 10, -124, 7.5), 0.4),
      sub(ci('accent', 40, -104, 7), 0.4),
    ),
    px(
      'cap',
      'head',
      6,
      wax,
      pa(
        'base',
        'M-25 -170C-17 -230 29 -260 70 -239C109 -220 112 -172 90 -132C80 -114 79 -97 83 -82C68 -83 58 -96 61 -112Q16 -138 -25 -170Z',
      ),
      lw('M-9 -165Q3 -221 54 -233', 0.6),
      lw('M17 -145Q39 -199 82 -217', 0.6),
      lw('M44 -126Q76 -160 94 -189', 0.6),
    ),
    pc('arm', 'armN', 7, ...rootArm(20, -70, 44, -58, 62, -70, 1)),
    px(
      'gas',
      'crest',
      8,
      { role: 'hook', surface: 'gel' },
      pa(
        'accent',
        'M114 -54C132 -56 140 -76 132 -94C130 -86 126 -84 122 -86C126 -100 118 -112 106 -118C110 -102 102 -96 98 -86C92 -70 100 -54 114 -54Z',
      ),
      sub(lf('base', 114, -62, 116, -84, 12, 2), 0.4),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [-8, -96],
      [18, -92],
    ],
    size: 28,
    iris: 'extra',
  },
  head: [6, -96],
  mouth: [10, -76],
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
