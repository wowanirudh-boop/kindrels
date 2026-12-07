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
  ls.flatMap((p) => jointLeg(fill, p, r, { hook: 'second', knees: fill === 'base' }));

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
            [-12, -66],
            [-50, -126],
            [-78, -70],
            [-90, -8],
          ],
          [
            [4, -68],
            [-2, -132],
            [-10, -70],
            [-12, -8],
          ],
          [
            [20, -70],
            [60, -126],
            [92, -70],
            [104, -8],
          ],
        ],
        10,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 4, size: 0.14, angle: 14 } },
      el('base', -70, -60, 52, 36, 12),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...legs(
        'base',
        [
          [
            [-18, -60],
            [-66, -120],
            [-104, -64],
            [-118, -8],
          ],
          [
            [0, -62],
            [-24, -128],
            [-44, -66],
            [-50, -8],
          ],
          [
            [16, -64],
            [42, -124],
            [66, -66],
            [72, -8],
          ],
        ],
        10,
      ),
    ),
    px(
      'head',
      'head',
      5,
      {},
      el('base', 26, -86, 40, 34, -16),
      sub(ci('base', 46, -116, 15), 0.5),
    ),
    px(
      'jaws',
      'head',
      6,
      { role: 'hook' },
      finger(104, -126, 170, -118, 16, -18),
      finger(104, -86, 164, -108, 14, 16),
      el('base', 80, -102, 50, 32, -14),
      sub(el('second', 82, -118, 36, 11, -14), 0.45),
      po('accent', 132, -122, 140, -108, 148, -120),
      po('accent', 128, -96, 136, -110, 144, -100),
    ),
    px(
      'palps',
      'legBN',
      4,
      { role: 'feature' },
      ...jointLeg(
        'base',
        [
          [40, -100],
          [62, -168],
          [108, -186],
          [134, -156],
        ],
        10,
        { knees: true },
      ),
      sub(el('accent', 136, -146, 12, 11), 0.45),
      sub(tuft('accent', [70, -150], [54, -146], 3, 20), 0.45),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [52, -118],
      [40, -120],
    ],
    size: 26,
  },
  head: [26, -86],
  mouth: [164, -112],
  center: [-40, -66],
  k: 0.74,
  dx: -10,
  motion: motion('breathe', 'pounce', 0.7, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'huge two-part pincer jaws thrust forward, red-brown at the tips',
});

export default {
  provenance: provenance('content/families/jawdash/brief.ts', 'P06', 1),
  arts: [jawdash],
} satisfies FormArtModule;
