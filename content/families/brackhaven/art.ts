import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
  [-86, -44, 20],
  [-64, -54, 34],
  [-38, -64, 47],
  [-8, -69, 54],
  [24, -69, 54],
  [52, -63, 48],
  [76, -54, 40],
  [98, -44, 30],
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
        [-46, -148, 7],
        [-66, -132, 6],
        [-76, -102, 5],
      ]),
      root([
        [-42, -148, 7],
        [-30, -130, 6],
        [-30, -112, 5],
      ]),
      root([
        [-14, -156, 7],
        [-4, -134, 6],
        [6, -114, 5],
      ]),
      root([
        [36, -134, 7],
        [22, -120, 6],
        [18, -112, 5],
      ]),
      root([
        [40, -134, 7],
        [54, -118, 6],
        [58, -100, 5],
      ]),
      leaf(-80, -162, -112, -176, 16, 4),
      leaf(56, -142, 84, -152, 16, -4),
      leaf(-30, -186, -22, -216, 16, 4),
      sub(el('accent', -62, -162, 25, 16, -10), 0.45),
      sub(el('accent', 46, -140, 22, 14, 8), 0.45),
      sub(el('accent', -30, -176, 32, 21), 0.45),
      sub(el('accent', 16, -150, 22, 15, -6), 0.45),
      sub(el('accent', 2, -170, 24, 18, 10), 0.45),
      lw('M-44 -180Q-30 -172 -16 -176', 0.6),
      lw('M-8 -164Q4 -158 14 -164', 0.6),
      lw('M-74 -160Q-64 -154 -52 -158', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa('base', tube(BODY)),
      ...oysters(-80, -94),
      ...oysters(-30, -116),
      ...oysters(64, -94),
      lw('M-60 -64Q-30 -76 0 -78', 0.6),
      lw('M66 -92Q76 -74 72 -54', 0.6),
      lw('M78 -88Q86 -74 84 -60', 0.6),
    ),
    pc(
      'head',
      'head',
      4,
      el('second', 112, -30, 18, 21, 28),
      sub(pa('second', 'M104 -14Q106 -2 114 0Q113 -10 112 -16Z'), 0.4),
      ln('M100 -12Q108 -16 122 -22'),
      lw('M112 -44L116 -38', 0.6),
      lw('M120 -40L124 -34', 0.6),
      lw('M104 -40L108 -34', 0.6),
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
      [90, -64],
      [106, -60],
    ],
    size: 21,
  },
  head: [96, -48],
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
  arts: growingStages(
    [brackhaven],
    ['havensprig', 14, 0.9985, -5, 0, 'm'],
    ['brackbud', 0, 0.9985, -5, -3, 'xs'],
  ),
} satisfies FormArtModule;
