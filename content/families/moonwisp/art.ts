import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  earLeaf,
  el,
  form,
  hemBand,
  hollowEyes,
  lf,
  ln,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  provenance,
  px,
  sub,
  tube,
  tuft,
  wispTrail,
} from '../../art/plans/kit';

const family = 'moonwisp';
/** Pale periwinkle fur, moon-white mist (ghost cue), moon-gold eye glow, indigo ear insides. */
const palette = { base: '#A9B4E0', second: '#EEF0FB', accent: '#FFE28A', extra: '#4B4A8E' };
type XY = [number, number];

/** A long finger from the wrist to a round disc pad. */
const finger = (w: XY, tip: XY) => [
  sub(ca('base', w[0], w[1], tip[0], tip[1], 6.4, 6)),
  sub(ci('second', tip[0], tip[1], 8), 0.4),
];

/** A reaching arm: upper arm, forearm and fingers spread from the wrist. */
const arm = (s: XY, e: XY, w: XY, tips: XY[], r: number) => [
  ca('base', s[0], s[1], e[0], e[1], r, r * 0.85),
  sub(ca('base', e[0], e[1], w[0], w[1], r * 0.85, r * 0.7), 0.5),
  ...tips.flatMap((t) => finger(w, t)),
];

/** A mist tatter: wisps streaming from (x, y) towards (tx, ty). */
function mist(x: number, y: number, tx: number, ty: number, n: number, w: number) {
  const [dx, dy] = [tx - x, ty - y];
  const l = Math.hypot(dx, dy);
  const [nx, ny] = [-dy / l, dx / l];
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0 : i / (n - 1) - 0.5;
    const len = 1 - Math.abs(t) * 0.5 - (i % 2) * 0.15;
    const ex = Math.round(x + dx * len + nx * t * w * 1.2);
    const ey = Math.round(y + dy * len + ny * t * w * 1.2);
    return sub(
      lf('second', Math.round(x + nx * t * w * 0.4), Math.round(y + ny * t * w * 0.4), ex, ey, 17, 6 - i * 3),
      0.4,
    );
  });
}

const moonwisp = form({
  id: 'moonwisp',
  family,
  plan: 'hopper',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wisps',
      'root',
      0,
      {},
      ...mist(-108, -40, -124, -70, 1, 10),
      ...mist(100, -54, 112, -82, 1, 10),
      ...mist(-118, -150, -124, -184, 1, 10),
    ),
    px(
      'tail',
      'tail1',
      1,
      {},
      pa(
        'base',
        tube([
          [-36, -94, 8],
          [-78, -104, 7],
          [-102, -138, 6.6],
          [-92, -176, 6.6],
          [-66, -194, 6.6],
        ]),
      ),
      ...mist(-68, -192, -34, -240, 3, 24),
    ),
    px('legF', 'legBF', 1, {}, el('base', -36, -90, 30, 18, 50), ...mist(-28, -74, -108, -44, 3, 26)),
    px(
      'armF',
      'legFF',
      2,
      {},
      ...arm(
        [4, -122],
        [30, -96],
        [58, -88],
        [
          [84, -100],
          [88, -84],
          [78, -70],
        ],
        11,
      ),
    ),
    px(
      'body',
      'body',
      3,
      {},
      el('base', -6, -112, 34, 54, 40),
      mk(el('second', 8, -104, 18, 38, 40)),
      sub(tuft('base', [-30, -130], [-48, -150], 4, 34), 0.45),
    ),
    px(
      'leg',
      'legBN',
      4,
      {},
      el('base', -20, -82, 38, 20, 40),
      lw('M-46 -104Q-24 -86 -2 -60', 0.6),
      // Ghost cue: below the haunch the body trails off into broad mist lobes with a pale hem.
      wispTrail('base', [-52, -96], [16, -60], 84, { angle: 118, lobes: 3, curl: 0.8 }),
      hemBand('second', -130, 20, -38, 60, { n: 3, h: 8 }),
    ),
    px(
      'ears',
      'earF',
      5,
      {},
      ...earLeaf('base', 'extra', [10, -204], [-34, -252], 50, -8),
      ...earLeaf('base', 'extra', [66, -206], [104, -252], 50, 8),
    ),
    px(
      'head',
      'head',
      6,
      { role: 'hook' },
      el('base', 40, -168, 56, 50),
      mk(el('second', 42, -162, 48, 42)),
      sub(tuft('base', [-8, -148], [-26, -128], 4, 30), 0.45),
      sub(tuft('base', [88, -148], [104, -128], 4, 28), 0.45),
      ...muzzle('base', 42, -136, 11, 8, { nose: 'extra', mouth: false }),
      ln('M34 -126Q42 -122 50 -126'),
      lw('M2 -190Q20 -206 38 -198', 0.6),
      lw('M46 -198Q64 -206 82 -190', 0.6),
    ),
    px(
      'arm',
      'legFN',
      7,
      {},
      ...arm(
        [24, -124],
        [58, -112],
        [88, -132],
        [
          [110, -164],
          [122, -146],
          [124, -126],
          [112, -108],
        ],
        12,
      ),
    ),
  ],
  eyes: hollowEyes({
    style: 'glow',
    at: [
      [20, -170],
      [64, -170],
    ],
    size: 44,
    iris: 'accent',
  }),
  head: [40, -168],
  mouth: [42, -130],
  center: [-6, -112],
  motion: motion('hover', 'pounce', 0.45, 0.04),
  anatomy: ['legs', 'jaws', 'hands', 'tail', 'floating'],
  hook: 'twin enormous glowing moon eyes in a huge round moon-white face under giant ears',
  batch: 'P09',
  k: 0.9,
  dx: 0,
  dy: 0,
});

export default {
  provenance: provenance('content/families/moonwisp/brief.ts', 'P09', 1),
  arts: growingStages([moonwisp], ['wanelight', 4, 0.9953, -2, 19, 'm'], ['moonfleck', 14, 1, -2, 19, 'xs']),
} satisfies FormArtModule;
