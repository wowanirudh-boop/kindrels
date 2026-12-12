import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'thatchgeck';
/** Night-indigo skin, pale lichen belly and fringes, gold star flecks, moss green frills. */
const palette = { base: '#3F3F8F', second: '#D8E2C8', accent: '#F6D25A', extra: '#7EA85A' };
const r1 = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** A four-point star fleck of radius r at (x, y), as a mark on the skin. */
const star = (x: number, y: number, r: number, rot = 0): Prim => {
  const d: number[] = [];
  for (let i = 0; i < 8; i++) {
    const a = ((i * 45 + rot) * Math.PI) / 180;
    const q = i % 2 ? r * 0.4 : r;
    d.push(r1(x + Math.cos(a) * q), r1(y + Math.sin(a) * q));
  }
  return mk(po('accent', ...d));
};

/** A gecko leg: haunch, shin and three splayed toes, each ending in a round adhesive pad. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1, fill: 'base' = 'base'): Prim[] => {
  const toes: Prim[] = [];
  const [ax, ay] = ankle;
  const spread: XY[] = [
    [ax + dir * 20, -7],
    [ax + dir * 7, -6],
    [ax - dir * 9, -7],
  ];
  for (const [tx, ty] of spread) {
    toes.push(sub(ca(fill, ax, ay + 2, tx, ty, 6, 5.5), 0.45));
    toes.push(sub(ci('second', tx, ty, 6), 0.45));
  }
  return [...limb({ hip, knee, ankle, thigh: t, shin: t * 0.72, fill, foot: 'none', dir }), ...toes];
};

const thatchgeck = form({
  id: 'thatchgeck',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      { surface: 'matte' },
      ...leg([38, -44], [58, -54], [66, -16], 10, 1),
      ...leg([-40, -44], [-64, -54], [-70, -16], 10, 1),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'matte', role: 'hook' },
      lf('extra', -54, -58, -112, -134, 58, -10),
      pa(
        'base',
        tube([
          [-40, -44, 13],
          [-60, -58, 10],
          [-70, -74, 8],
        ]),
      ),
      lf('base', -62, -64, -110, -132, 54, -10),
      lw('M-64 -68Q-82 -98 -106 -126', 0.7),
      lw('M-78 -92L-96 -94', 0.5),
      lw('M-90 -110L-106 -108', 0.5),
      lw('M-76 -88L-72 -108', 0.5),
      star(-96, -104, 8, 15),
      star(-78, -80, 6),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'matte', belly: { fill: 'second', depth: 0.32 } },
      ca('base', -44, -42, 34, -46, 22, 21),
      star(-20, -60, 7, 10),
      star(14, -62, 6),
    ),
    px(
      'fringe',
      'body',
      4,
      { surface: 'matte', role: 'feature' },
      tuft('extra', [-30, -24], [-34, -10], 3, 26),
      tuft('extra', [2, -24], [0, -10], 3, 24),
    ),
    px(
      'legs',
      'legFN',
      5,
      { surface: 'matte' },
      ...leg([26, -38], [48, -50], [54, -14], 11, 1),
      ...leg([-34, -38], [-58, -50], [-60, -14], 12, 1),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'matte' },
      pa(
        'base',
        'M28 -50C26 -80 50 -100 80 -100C100 -100 110 -88 116 -80C124 -72 126 -64 120 -60C106 -54 72 -46 28 -50Z',
      ),
      sub(el('base', 76, -86, 20, 15, -8), 0.45),
      ln('M118 -66Q92 -60 60 -56'),
      lw('M114 -78L117 -76', 0.7),
    ),
    px(
      'jawFringe',
      'head',
      7,
      { surface: 'matte', role: 'feature' },
      tuft('extra', [58, -50], [56, -36], 3, 26),
      tuft('extra', [84, -50], [86, -40], 3, 18),
    ),
  ],
  eyes: {
    style: 'slit',
    at: [
      [74, -84],
      [96, -84],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [78, -76],
  mouth: [112, -64],
  center: [-6, -44],
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a broad leaf-shaped tail held curled up behind it, rimmed in moss and flecked with gold stars',
  k: 0.95,
  batch: 'P14',
});

export default {
  provenance: provenance('content/families/thatchgeck/brief.ts', 'P14', 2),
  arts: growingStages([thatchgeck], ['roofscale', 0, 1, -3, 0, 's'], ['thatchling', 0, 1, -3, -12, 'xs']),
} satisfies FormArtModule;
