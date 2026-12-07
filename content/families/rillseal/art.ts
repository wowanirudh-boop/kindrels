import type { FormArtModule } from '../../../src/contracts/art';
import { ci, form, lf, lw, motion, muzzle, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'rillseal';
/** Teal fur, pale chest, deep blue droplet spots, pale aqua ribbons. */
const palette = { base: '#4FA3B0', second: '#E6F3EF', accent: '#1F5C78', extra: '#A6E4EA' };

/** A water ribbon: a long curved strand of fringe skin, pointed like a falling drop. */
const ribbon = (x0: number, y0: number, x1: number, y1: number, bend: number) =>
  sub(lf('extra', x0, y0, x1, y1, 14, bend), 0.45);

/** A fore flipper: a long lens with digit seams. */
const flipper = (x0: number, y0: number, x1: number, y1: number, w: number) => [
  lf('base', x0, y0, x1, y1, w, 6),
  lw(
    `M${x0 + (x1 - x0) * 0.3} ${y0 + (y1 - y0) * 0.3}L${x0 + (x1 - x0) * 0.9} ${y0 + (y1 - y0) * 0.9 - 2}`,
    0.6,
  ),
  lw(
    `M${x0 + (x1 - x0) * 0.4 + 6} ${y0 + (y1 - y0) * 0.4}L${x0 + (x1 - x0) * 0.85 + 6} ${y0 + (y1 - y0) * 0.85}`,
    0.6,
  ),
];

const rillseal = form({
  id: 'rillseal',
  family,
  plan: 'pinniped',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ribbon(26, -50, 16, -14, 4), lf('base', 20, -74, 58, -8, 24, 4)),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -100, -22, -126, -46, 24, 4),
      lf('base', -100, -16, -130, -6, 24, -4),
      lw('M-106 -26L-120 -40', 0.6),
      lw('M-106 -14L-124 -8', 0.6),
    ),
    px(
      'crest',
      'body',
      3,
      { surface: 'glossy', role: 'feature' },
      pa('base', 'M42 -150C28 -176 0 -164 -16 -122C-24 -100 -36 -86 -50 -78C-24 -80 2 -100 26 -124Z'),
      lw('M28 -150Q16 -140 12 -126', 0.6),
      lw('M10 -150Q0 -132 -2 -116', 0.6),
      lw('M-8 -134Q-16 -112 -20 -102', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      {
        surface: 'glossy',
        belly: { fill: 'second', depth: 0.22 },
        marking: { kind: 'spots', fill: 'accent', n: 7, size: 0.07, area: [0, 0, 0.75, 0.6] },
      },
      pa(
        'base',
        tube([
          [-108, -18, 12],
          [-72, -30, 28],
          [-24, -48, 40],
          [22, -78, 36],
          [52, -124, 26],
        ]),
      ),
      lw('M-60 -46Q-54 -30 -60 -14', 0.6),
      lw('M10 -64Q22 -56 34 -60', 0.6),
      lw('M16 -92Q30 -86 40 -92', 0.6),
    ),
    px(
      'flipper',
      'legFN',
      5,
      { surface: 'glossy', role: 'hook' },
      ribbon(58, -74, 44, -14, 8),
      ribbon(80, -80, 72, -22, -8),
      ribbon(100, -86, 100, -36, 7),
      ...flipper(34, -72, 128, -96, 30),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      sub(lf('base', 46, -162, 34, -176, 13, 3), 0.5),
      ci('base', 64, -146, 32),
      ...muzzle('second', 92, -132, 22, 16, { nose: 'accent', rot: -14 }),
      lw('M40 -128Q48 -116 60 -116', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [68, -154],
      [86, -157],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [64, -146],
  mouth: [110, -126],
  center: [-24, -48],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'long fore flippers trailing a fringe of pale water ribbons',
  k: 0.92,
  dx: 4,
  dy: -3,
});

export default {
  provenance: provenance('content/families/rillseal/brief.ts', 'P12', 1),
  arts: [rillseal],
} satisfies FormArtModule;
