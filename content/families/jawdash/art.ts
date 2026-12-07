import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  jointLeg,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'jawdash';
/** Sand ochre, dark umber bands, pale hair, red-brown jaw tips. */
const palette = { base: '#C9913F', second: '#5E3B1E', accent: '#F3E0B2', extra: '#9A3B22' };

const legs = (fill: 'base' | 'second', ls: XY[][], r: number) =>
  ls.flatMap((p) => jointLeg(fill, p, r, { hook: fill, knees: true }));

/** One pincer finger: a tapering hooked blade from the jaw base to a tip curling by `hook`. */
function finger(x0: number, y0: number, x1: number, y1: number, w: number, hook: number) {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2 + hook;
  return pa(
    'extra',
    `M${x0} ${y0 - w}Q${mx} ${my - w * 0.8} ${x1} ${y1}Q${mx} ${my + w * 0.4} ${x0} ${y0 + w}Z`,
  );
}

const jawdash = form({
  id: 'jawdash',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  batch: 'P06',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(
        'second',
        [
          [
            [-10, -62],
            [-42, -142],
            [-80, -8],
          ],
          [
            [4, -66],
            [6, -128],
            [16, -8],
          ],
          [
            [20, -70],
            [62, -122],
            [96, -8],
          ],
        ],
        8,
      ),
      ...jointLeg(
        'second',
        [
          [40, -92],
          [62, -150],
          [100, -170],
          [122, -150],
        ],
        9,
        { knees: true },
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 5, size: 0.13, angle: 14 } },
      el('base', -74, -56, 54, 34, 14),
      sub(tuft('accent', [-122, -46], [-138, -40], 3, 20), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...legs(
        'base',
        [
          [
            [-14, -58],
            [-66, -140],
            [-116, -8],
          ],
          [
            [0, -62],
            [-20, -132],
            [-34, -8],
          ],
          [
            [16, -66],
            [44, -128],
            [70, -8],
          ],
        ],
        8,
      ),
    ),
    px(
      'head',
      'head',
      4,
      {},
      el('base', 22, -82, 38, 30, -18),
      sub(ci('base', 44, -108, 14), 0.5),
      lw('M-4 -62Q22 -48 52 -66', 0.6),
    ),
    px(
      'jaws',
      'head',
      5,
      { role: 'hook' },
      finger(100, -122, 164, -116, 14, -16),
      finger(100, -86, 158, -104, 12, 14),
      el('base', 74, -100, 44, 30, -14),
      sub(el('second', 76, -114, 32, 10, -14), 0.45),
      po('accent', 128, -116, 134, -104, 142, -114),
      po('accent', 124, -94, 132, -106, 138, -98),
      lw('M44 -88Q72 -76 100 -92', 0.6),
    ),
    px(
      'palps',
      'legBN',
      6,
      { role: 'feature' },
      ...jointLeg(
        'base',
        [
          [56, -84],
          [80, -172],
          [122, -190],
          [148, -158],
        ],
        9,
        { knees: true },
      ),
      sub(el('accent', 150, -150, 11, 10), 0.45),
      sub(tuft('accent', [68, -130], [54, -118], 3, 22), 0.45),
      sub(tuft('accent', [138, -176], [124, -166], 3, 18), 0.45),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [50, -110],
      [38, -112],
    ],
    size: 24,
  },
  head: [22, -82],
  mouth: [156, -108],
  center: [-40, -66],
  k: 0.78,
  dx: -12,
  motion: motion('breathe', 'pounce', 0.7, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'huge two-part pincer jaws thrust forward, red-brown at the tips',
});

export default {
  provenance: provenance('content/families/jawdash/brief.ts', 'P06', 1),
  arts: [jawdash],
} satisfies FormArtModule;
