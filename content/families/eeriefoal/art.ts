import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  el,
  feathers,
  form,
  hemBand,
  hollowEyes,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  wispTrail,
} from '../../art/plans/kit';

const family = 'eeriefoal';
/** Fog lavender, dusk violet fins and mane, ghost-teal eyes and wisp cores, pale mist snout. */
const palette = { base: '#B9B2E0', second: '#6C5FA6', accent: '#7FE3D4', extra: '#F3F0FF' };
type XY = [number, number];
type T = [number, number, number][];

/** A tapering wisp from a root to a point, with a teal core streak. */
const wisp = (
  a: XY,
  b: XY,
  w: number,
  bend: number,
  core = true,
  fill: 'base' | 'second' = 'base',
): Prim[] => {
  const out: Prim[] = [lf(fill, a[0], a[1], b[0], b[1], w, bend)];
  if (core) {
    const m: XY = [a[0] + (b[0] - a[0]) * 0.3, a[1] + (b[1] - a[1]) * 0.3];
    out.push(
      sub(
        lf(
          'accent',
          m[0],
          m[1],
          b[0] - (b[0] - a[0]) * 0.08,
          b[1] - (b[1] - a[1]) * 0.08,
          Math.max(11.5, w * 0.4),
          bend * 0.5,
        ),
        0.4,
      ),
    );
  }
  return out;
};

/** A seahorse tail: the tube curl, ring seams on it, and wisps fraying from the curl. */
function tail(pts: T, rings: number[], trail: Prim[]): Prim[] {
  const out: Prim[] = [...trail, pa('base', tube(pts))];
  for (const i of rings) {
    const [x, y, r] = pts[i] as [number, number, number];
    const [ax, ay] = pts[i - 1] as [number, number, number];
    const [bx, by] = pts[i + 1] as [number, number, number];
    const l = Math.hypot(bx - ax, by - ay);
    const nx = (-(by - ay) / l) * r * 0.9;
    const ny = ((bx - ax) / l) * r * 0.9;
    out.push(
      lw(`M${Math.round(x + nx)} ${Math.round(y + ny)}L${Math.round(x - nx)} ${Math.round(y - ny)}`, 0.7),
    );
  }
  return out;
}

/** Belly rings: curved plate seams across the pot belly. */
const rings = (x: number, y0: number, n: number, gap: number, w: number) =>
  Array.from({ length: n }, (_, i) => {
    const y = y0 + i * gap;
    return lw(`M${x - w} ${y - 4}Q${x} ${y + 6} ${x + w} ${y - 2}`, 0.7);
  });

/** A fin ear: a violet leaf with a pale inner fold. */
const finEar = (a: XY, b: XY, w: number, bend = 0) => [
  lf('second', a[0], a[1], b[0], b[1], w, bend),
  sub(
    lf(
      'base',
      a[0] + (b[0] - a[0]) * 0.2,
      a[1] + (b[1] - a[1]) * 0.2,
      b[0] - (b[0] - a[0]) * 0.15,
      b[1] - (b[1] - a[1]) * 0.15,
      Math.max(11.5, w * 0.5),
      bend,
    ),
    0.4,
  ),
];

const eeriefoal = form({
  id: 'eeriefoal',
  family,
  batch: 'p16',
  plan: 'floater',
  cls: 'xs',
  palette,
  pieces: [
    pc('earF', 'earF', 1, ...finEar([-14, -196], [-30, -236], 18, -4)),
    px(
      'fan',
      'tail2',
      2,
      { surface: 'gel' },
      ...feathers('second', [-34, -112], 160, 240, 4, 44, 16, { line: 0.4 }),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...tail(
        [
          [-6, -78, 24],
          [-26, -52, 18],
          [-26, -26, 14],
          [-6, -16, 11],
          [10, -26, 9],
          [4, -40, 7],
        ],
        [1, 2, 3],
        [
          wispTrail('base', [-30, -110], [4, -46], 90, { angle: 136, lobes: 3, curl: 0.8 }),
          hemBand('extra', -130, -10, -22, 40, { n: 3, h: 7 }),
        ],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'extra', depth: 0.22 } },
      el('base', 4, -108, 42, 46, 12),
      ...rings(18, -122, 4, 14, 22),
      ...feathers('second', [0, -134], 110, 150, 2, 34, 14, { line: 0.45 }),
    ),
    px(
      'head',
      'head',
      4,
      {},
      el('base', 12, -170, 46, 40, -6),
      ca('base', 44, -160, 96, -146, 15, 12),
      sub(el('extra', 96, -146, 13, 13), 0.5),
      ln('M104 -144L90 -142'),
      ...feathers('second', [-14, -196], -150, -110, 3, 30, 14, { line: 0.4 }),
      ...finEar([10, -200], [-2, -244], 20, 4),
    ),
  ],
  eyes: hollowEyes({
    style: 'gentle',
    at: [
      [16, -178],
      [44, -180],
    ],
    size: 34,
    iris: 'accent',
  }),
  head: [12, -170],
  mouth: [104, -146],
  center: [0, -120],
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['floating', 'noLegs', 'fins', 'tail'],
  hook: 'a short curled tail fraying into two wisps',
  k: 0.92,
  dx: 4,
});

const eeriesteed = form({
  id: 'eeriesteed',
  family,
  batch: 'p16',
  plan: 'floater',
  cls: 'm',
  palette,
  pieces: [
    pc('earF', 'earF', 1, ...finEar([32, -212], [22, -246], 16, -4)),
    px(
      'fan',
      'tail2',
      2,
      { surface: 'gel' },
      ...feathers('second', [-26, -110], 170, 250, 4, 54, 18, { line: 0.4 }),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...tail(
        [
          [4, -64, 22],
          [-14, -40, 17],
          [-20, -20, 13],
          [-4, -8, 10],
          [12, -18, 8],
          [8, -32, 7],
        ],
        [1, 2, 3],
        [
          wispTrail('base', [-6, -112], [10, -46], 120, { angle: 168, lobes: 3, curl: 0.9 }),
          hemBand('extra', -130, -50, -40, 40, { n: 2, h: 7 }),
        ],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'extra', depth: 0.22 } },
      pa(
        'base',
        tube([
          [44, -190, 18],
          [20, -168, 20],
          [6, -138, 26],
          [8, -104, 34],
          [12, -74, 28],
          [4, -60, 22],
        ]),
      ),
      ...rings(26, -130, 5, 14, 20),
      ...feathers('second', [18, -150], 100, 140, 2, 34, 14, { line: 0.45 }),
    ),
    px(
      'mane',
      'crest',
      4,
      { role: 'feature', surface: 'gel' },
      ...wisp([30, -212], [-38, -222], 18, 10, false, 'second'),
      ...wisp([20, -196], [-58, -190], 18, 8, false, 'second'),
      ...wisp([8, -176], [-66, -154], 18, 6, false, 'second'),
      ...wisp([-2, -152], [-64, -120], 16, 4, false, 'second'),
    ),
    px(
      'head',
      'head',
      5,
      {},
      el('base', 52, -202, 34, 28, -14),
      ca('base', 70, -196, 116, -176, 17, 14),
      sub(el('extra', 114, -176, 16, 15, -20), 0.5),
      sub(el('second', 118, -186, 6.5, 6, -20), 0.4),
      ln('M128 -168L110 -166'),
      lw('M70 -184Q86 -176 100 -176', 0.7),
      ...finEar([50, -222], [50, -256], 18, 6),
    ),
  ],
  eyes: hollowEyes({
    style: 'keen',
    at: [
      [56, -208],
      [78, -212],
    ],
    size: 24,
    iris: 'accent',
  }),
  head: [52, -202],
  mouth: [124, -170],
  center: [8, -120],
  motion: motion('hover', 'swoop', 0.3, 0.035),
  anatomy: ['floating', 'noLegs', 'fins', 'tail'],
  hook: 'a long curled tail fraying into three trailing wisps',
  k: 0.92,
  dx: 4,
  dy: -6,
});

export default {
  provenance: provenance('content/families/eeriefoal/brief.ts', 'p16', 1),
  arts: growingStages([eeriefoal, eeriesteed], ['eeriecolt', 0, 1, -5, 4, 'm']),
} satisfies FormArtModule;
