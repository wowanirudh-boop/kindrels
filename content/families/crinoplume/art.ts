import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'crinoplume';
/** Night-indigo cup and arm cores, pale pinnules, arm tips and face, pale gold star dots, dusk-blue plates. */
const palette = { base: '#5F59C2', second: '#E4DDF4', accent: '#F3E2A0', extra: '#2E2A72' };
const rd = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** A five-pointed star-stone plate (outer radius R, inner r), turned by `rot` degrees. */
function star(c: XY, R: number, r: number, rot: number, fill: 'second' | 'accent' = 'second'): Prim {
  const d: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = ((rot - 90 + i * 36) * Math.PI) / 180;
    const rr = i % 2 ? r : R;
    d.push(rd(c[0] + Math.cos(a) * rr), rd(c[1] + Math.sin(a) * rr));
  }
  return po(fill, ...d);
}

/**
 * A feathery arm along the polyline `pts`: a core of half-width w (tapering to 0.6 w) fringed with
 * pinnule teeth `h` long every `step` units on both sides. From `pale` of its length to the tip the
 * arm turns star-stone pale, so the arm ends read against dark ground; a star dot caps the tip.
 */
function arm(pts: XY[], w: number, h: number, step = 12, pale = 0.6): Prim[] {
  const L: string[] = [];
  const R: string[] = [];
  const L2: string[] = [];
  const R2: string[] = [];
  let total = 0;
  const seg: number[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i] as XY;
    const b = pts[i + 1] as XY;
    seg.push(Math.hypot(b[0] - a[0], b[1] - a[1]));
    total += seg[i] as number;
  }
  const n = Math.max(3, Math.round(total / step));
  for (let k = 0; k <= n * 2; k++) {
    let d = (total * k) / (n * 2);
    let i = 0;
    while (i < seg.length - 1 && d > (seg[i] as number)) d -= seg[i++] as number;
    const a = pts[i] as XY;
    const b = pts[i + 1] as XY;
    const t = Math.min(1, d / (seg[i] as number));
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    const len = seg[i] as number;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const f = k / (n * 2);
    const core = w * (1 - 0.3 * f);
    const ww = core + (k % 2 && k < n * 2 ? h * (1 - 0.35 * f) : 0);
    const l = `${rd(x + nx * ww)} ${rd(y + ny * ww)}`;
    const r = `${rd(x - nx * ww)} ${rd(y - ny * ww)}`;
    L.push(l);
    R.push(r);
    if (f >= pale - 1e-6) {
      L2.push(l);
      R2.push(r);
    }
  }
  const end = pts[pts.length - 1] as XY;
  return [
    pa('base', `M${L.join('L')}L${R.reverse().join('L')}Z`),
    sub(pa('second', `M${L2.join('L')}L${R2.reverse().join('L')}Z`), 0.4),
    sub(ci('accent', end[0], end[1], 7.5), 0.45),
  ];
}

/** Arm centre lines, rooted on the cup rim (its oral side faces up and back). */
const ARM: Record<'up' | 'upF' | 'backF' | 'down' | 'low', XY[]> = {
  up: [
    [66, -184],
    [70, -220],
    [52, -250],
    [20, -262],
    [-8, -254],
    [-16, -236],
  ],
  upF: [
    [40, -176],
    [14, -214],
    [-26, -234],
    [-66, -232],
    [-92, -214],
    [-96, -196],
  ],
  backF: [
    [22, -162],
    [-24, -160],
    [-68, -150],
    [-104, -130],
    [-118, -106],
    [-110, -92],
  ],
  down: [
    [12, -152],
    [-14, -120],
    [-44, -96],
    [-78, -82],
    [-104, -80],
    [-114, -94],
  ],
  low: [
    [14, -136],
    [2, -100],
    [-8, -64],
    [-26, -36],
    [-52, -26],
    [-64, -38],
  ],
};

/**
 * Mid-swim: a free-swimming feather star with no stalk. The near and far upper arms are lifted in
 * the recovery stroke and curl back over the cup; the lower pair sweep down and back in the power
 * stroke; one arm reaches forward under the face.
 */
const crinoplume = form({
  id: 'crinoplume',
  family,
  batch: 'p16',
  plan: 'tentacled',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    px('armsF', 'armF', 1, { surface: 'chitin' }, ...arm(ARM.upF, 9, 13, 10), ...arm(ARM.backF, 9, 13, 10)),
    px(
      'calyx',
      'body',
      3,
      {
        surface: 'chitin',
        role: 'feature',
        marking: { kind: 'spots', fill: 'accent', n: 5, size: 0.08, seed: 3 },
      },
      pa('base', 'M10 -152C8 -110 50 -84 94 -94C122 -110 114 -162 80 -190Z'),
      sub(po('extra', 14, -138, 32, -128, 34, -106, 20, -100, 12, -116), 0.5),
      sub(star([50, -100], 15, 8, 12), 0.5),
      sub(el('extra', 45, -171, 40, 10, -30), 0.5),
    ),
    px(
      'face',
      'head',
      4,
      { surface: 'matte' },
      sub(el('second', 74, -134, 36, 29, -8), 0.5),
      lw('M72 -114Q79 -111 86 -116', 0.8),
    ),
    px(
      'armsDown',
      'tail2',
      5,
      { surface: 'chitin' },
      ...arm(ARM.down, 9, 13, 10),
      ...arm(ARM.low, 9, 13, 10),
    ),
    px(
      'armUp',
      'armN',
      6,
      {
        surface: 'chitin',
        role: 'hook',
        marking: { kind: 'spots', fill: 'accent', n: 6, size: 0.05, seed: 7 },
      },
      ...arm(ARM.up, 9, 13, 10),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [60, -138],
      [89, -142],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [74, -134],
  mouth: [79, -114],
  center: [50, -140],
  motion: motion('swim', 'strike', 0.35, 0.04),
  anatomy: ['shell', 'tentacles', 'floating'],
  hook: 'a free-swimming feather star mid-stroke: pale-tipped feathery arms sweeping round a plated cup with a big face',
  k: 0.8,
  dx: 8,
  dy: 0,
});

export default {
  provenance: provenance('content/families/crinoplume/brief.ts', 'p16', 3),
  arts: growingStages([crinoplume], ['silkplume', 0, 1, 0, 11, 'm'], ['crinlet', 14, 1, 0, 11, 'xs']),
} satisfies FormArtModule;
