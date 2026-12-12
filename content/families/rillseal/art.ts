import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, form, lf, lw, motion, muzzle, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'rillseal';
/** Teal fur, pale chest, deep blue droplet spots, pale aqua water ribbons. */
const palette = { base: '#4FA3B0', second: '#E6F3EF', accent: '#1F5C78', extra: '#A6E4EA' };
type P3 = [number, number, number];
const rd = (v: number) => Math.round(v * 10) / 10;

/**
 * A seal flipper lying flat: a paddle from the heel (x0, y0) to the toe edge (x1, y1), narrow at
 * the heel and broad at the end, the end scalloped into `n` digits with a seam running to each notch.
 */
function paddle(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  w: number,
  n = 3,
  fill: 'base' | 'second' = 'base',
) {
  const L = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / L;
  const uy = (y1 - y0) / L;
  const Q = (a: number, b: number) =>
    `${rd(x0 + ux * a * L - uy * b * w)} ${rd(y0 + uy * a * L + ux * b * w)}`;
  let d = `M${Q(0, -0.26)}C${Q(0.4, -0.3)} ${Q(0.7, -0.52)} ${Q(0.9, -0.5)}`;
  for (let i = 0; i < n; i++) {
    const b0 = -0.5 + i / n;
    const b1 = -0.5 + (i + 1) / n;
    d += `Q${Q(1.06, (b0 + b1) / 2)} ${Q(0.9, b1)}`;
  }
  d += `C${Q(0.7, 0.52)} ${Q(0.4, 0.3)} ${Q(0, 0.26)}Z`;
  const seams = [];
  for (let i = 1; i < n; i++) seams.push(lw(`M${Q(0.3, (i / n - 0.5) * 0.4)}L${Q(0.88, -0.5 + i / n)}`, 0.6));
  return [pa(fill, d), ...seams];
}

/** A water ribbon: a wide, soft streamer waving from the flipper, swelling then tapering to a free tip. */
const ribbon = (pts: P3[]) => {
  const [a, b, c] = pts as [P3, P3, P3];
  return [sub(pa('extra', tube(pts)), 0.45), lw(`M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`, 0.5)];
};

/** Fur seams: short soft arcs across the coat. */
const coat = (pts: P3[]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y - r * 0.3}Q${x} ${y + r * 0.6} ${x + r} ${y - r * 0.2}`, 0.6));

const rillseal = form({
  id: 'rillseal',
  family,
  plan: 'pinniped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('flipperF', 'legFF', 1, ca('base', 20, -76, 34, -26, 13, 11), ...paddle(30, -14, 78, -12, 24, 3)),
    pc('tail', 'tail1', 2, ...paddle(-92, -20, -118, -48, 26, 3), ...paddle(-88, -14, -126, -14, 28, 4)),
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
        surface: 'fur',
        belly: { fill: 'second', depth: 0.26 },
        marking: { kind: 'spots', fill: 'accent', n: 7, size: 0.07, area: [0, 0, 0.75, 0.6] },
      },
      pa(
        'base',
        tube([
          [-98, -16, 13],
          [-68, -30, 28],
          [-22, -48, 40],
          [20, -78, 36],
          [52, -124, 26],
        ]),
      ),
      lw('M-70 -42Q-62 -28 -68 -14', 0.6),
      ...coat([
        [-40, -62, 10],
        [-10, -80, 10],
        [-60, -44, 9],
      ]),
    ),
    px(
      'flipper',
      'legFN',
      5,
      { surface: 'fur', role: 'hook' },
      ...ribbon([
        [98, -18, 8],
        [116, -22, 11],
        [128, -40, 11],
        [120, -60, 9.5],
        [102, -64, 7.5],
        [92, -54, 6],
        [98, -44, 5.5],
      ]),
      ca('base', 42, -88, 60, -24, 17, 13),
      lw('M50 -70Q56 -52 56 -36', 0.6),
      ...paddle(52, -17, 116, -15, 32, 4),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      sub(lf('base', 46, -162, 34, -176, 13, 3), 0.5),
      ci('base', 64, -146, 32),
      sub(lf('base', 58, -168, 92, -162, 12, -3), 0.5),
      ...muzzle('second', 92, -132, 22, 16, { nose: 'accent', rot: -14 }),
      lw('M40 -128Q48 -116 60 -116', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -152],
      [87, -155],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [64, -146],
  mouth: [110, -126],
  center: [-22, -48],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'long fore flippers whose digits run out into a pale ribbon curling like a breaking wave',
  k: 0.9,
  dx: -4,
  dy: 0,
});

export default {
  provenance: provenance('content/families/rillseal/brief.ts', 'P12', 1),
  arts: growingStages([rillseal], ['riverwhisk', 0, 1, -2, -1, 'm'], ['rillpup', 0, 1, -2, -11, 'xs']),
} satisfies FormArtModule;
