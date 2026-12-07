import type { FormArtModule } from '../../../src/contracts/art';
import { el, form, lf, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'brackhaven';
/** Sea-teal hide, pale sea-green belly, mangrove leaf green, bark. */
const palette = { base: '#3E8C86', second: '#D3E8DA', accent: '#5DAE4B', extra: '#7A5A44' };

/** An arching prop-root from a trunk foot down to the back. */
const root = (pts: [number, number, number][]) => sub(pa('extra', tube(pts)), 0.5);

/** An oyster cluster: two overlapping pale shells with a lip seam. */
const oysters = (x: number, y: number) => [
  sub(el('second', x - 6, y, 9, 6, -20), 0.45),
  sub(el('second', x + 6, y - 2, 8, 6, 15), 0.45),
];

/** A leaf of the crown, as a sub-part with a midrib. */
const leaf = (x0: number, y0: number, x1: number, y1: number, w: number, b = 0) =>
  sub(lf('accent', x0, y0, x1, y1, w, b), 0.45);

const BODY: [number, number, number][] = [
  [-100, -38, 12],
  [-72, -48, 26],
  [-24, -58, 42],
  [28, -56, 42],
  [66, -48, 34],
];

const brackhaven = form({
  id: 'brackhaven',
  family,
  plan: 'pinniped',
  cls: 'colossal',
  palette,
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, lf('base', 6, -34, 22, -4, 26, 6)),
    pc(
      'fluke',
      'tail1',
      2,
      lf('base', -98, -40, -126, -74, 24, -6),
      sub(lf('base', -98, -36, -128, -12, 24, 6), 0.5),
      lw('M-104 -40L-120 -40', 0.6),
    ),
    px(
      'grove',
      'crest',
      2,
      { surface: 'matte', role: 'hook' },
      root([
        [-46, -132, 7],
        [-66, -116, 6],
        [-76, -86, 5],
      ]),
      root([
        [-42, -132, 7],
        [-30, -114, 6],
        [-30, -96, 5],
      ]),
      root([
        [-14, -140, 7],
        [-4, -118, 6],
        [6, -98, 5],
      ]),
      root([
        [36, -118, 7],
        [22, -104, 6],
        [18, -96, 5],
      ]),
      root([
        [40, -118, 7],
        [54, -102, 6],
        [58, -84, 5],
      ]),
      leaf(-80, -146, -112, -160, 16, 4),
      leaf(56, -126, 84, -136, 16, -4),
      leaf(-30, -170, -22, -200, 16, 4),
      sub(el('accent', -62, -146, 25, 16, -10), 0.45),
      sub(el('accent', 46, -124, 22, 14, 8), 0.45),
      sub(el('accent', -30, -160, 32, 21), 0.45),
      sub(el('accent', 16, -134, 22, 15, -6), 0.45),
      sub(el('accent', 2, -154, 24, 18, 10), 0.45),
      lw('M-44 -164Q-30 -156 -16 -160', 0.6),
      lw('M-8 -148Q4 -142 14 -148', 0.6),
      lw('M-74 -144Q-64 -138 -52 -142', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa('base', tube(BODY)),
      ...oysters(-74, -86),
      ...oysters(-28, -98),
      ...oysters(60, -84),
      lw('M-60 -60Q-30 -70 0 -70', 0.6),
      lw('M10 -72Q30 -70 46 -64', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      { belly: { fill: 'second', depth: 0.25 } },
      el('base', 84, -56, 38, 30, 18),
      sub(el('second', 110, -30, 17, 20, 28), 0.5),
      sub(pa('second', 'M104 -14Q106 -2 114 0Q113 -10 112 -16Z'), 0.4),
      ln('M98 -12Q106 -16 120 -22'),
      lw('M110 -44L114 -38', 0.6),
      lw('M118 -40L122 -34', 0.6),
      lw('M102 -40L106 -34', 0.6),
      lw('M58 -76Q66 -66 62 -50', 0.6),
    ),
    px(
      'flipper',
      'legFN',
      5,
      { role: 'feature' },
      lf('base', 30, -46, 56, -6, 34, -8),
      sub(el('second', 54, -12, 7, 6), 0.4),
      sub(el('second', 45, -9, 7, 6), 0.4),
      lw('M34 -38Q42 -24 46 -12', 0.6),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [82, -66],
      [98, -64],
    ],
    size: 21,
  },
  head: [86, -54],
  mouth: [112, -20],
  center: [-10, -56],
  motion: motion('breathe', 'slam', 0.25, 0.025),
  anatomy: ['fins', 'jaws', 'tail', 'roots'],
  hook: 'a mangrove grove on its back: arching prop-roots, a leafy crown and oyster clusters',
  k: 0.92,
  dx: 4,
  batch: 'P01',
});

export default {
  provenance: provenance('content/families/brackhaven/brief.ts', 'P01', 1),
  arts: [brackhaven],
} satisfies FormArtModule;
