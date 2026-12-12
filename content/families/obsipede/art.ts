import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, claws, form, lf, motion, pa, pc, provenance, px, rr, sub, tube } from '../../art/plans/kit';

const family = 'obsipede';
/** Red basalt plates, charcoal legs and underside, molten orange seams, pale yellow embers. */
const palette = { base: '#C8392E', second: '#3B2F35', accent: '#FFB23A', extra: '#FFE58A' };
type XY = [number, number];
type P3 = [number, number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/** The body's centre line, tail to neck: [x, y, radius]. */
const spine: P3[] = [
  [-108, -62, 15],
  [-82, -76, 20],
  [-48, -76, 23],
  [-14, -74, 23],
  [18, -78, 22],
  [44, -92, 21],
  [60, -108, 19],
];

/** A point and the tangent angle (degrees) at fraction t along the spine polyline. */
function at(t: number): [number, number, number, number] {
  const segs = spine.length - 1;
  const f = Math.min(segs - 0.001, t * segs);
  const i = Math.floor(f);
  const u = f - i;
  const a = spine[i] as P3;
  const b = spine[i + 1] as P3;
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, ang];
}

/** Basalt plates along the body, each a little shorter than its segment so the seams glow. */
function plates(n: number): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const [x, y, rad, ang] = at((i + 0.5) / n);
    out.push(sub(rr('base', r(x), r(y - 2), 19, r(rad * 2 + 6), 8, r(ang)), 0.5));
  }
  return out;
}

/** Flame tips flickering up from the seams between plates, pointing away from the back. */
function flames(n: number): Prim[] {
  const out: Prim[] = [];
  for (let i = 1; i < n; i++) {
    const [x, y, rad, ang] = at(i / n);
    const a = ((ang - 90) * Math.PI) / 180;
    const len = rad + 14 + (i % 2) * 6;
    out.push(lf('accent', r(x), r(y), r(x + Math.cos(a) * len - 4), r(y + Math.sin(a) * len), 12, -3));
  }
  return out;
}

/**
 * Legs rooted at the lower edge of plates `from`..`to`: femur out and down, tibia to the ankle,
 * tarsus to the ground. Front legs splay forward, rear legs back (`flip` reverses for the far
 * side); `rings` adds a glowing joint ring at each knee.
 */
function legs(n: number, ts: number[], rad: number, reach: number, flip: number, rings: boolean): Prim[] {
  return ts.flatMap((t) => {
    const [x, y, s] = at(t);
    const d = (t < 0.5 ? -reach : reach) * flip;
    const hip: XY = [r(x), r(y + s - 4)];
    const knee: XY = [r(x + d), r(y + s + 10)];
    const ankle: XY = [r(x + d * 1.7), -16];
    const foot: XY = [r(x + d * 2.3), -6];
    const seg = (a: XY, b: XY, w: number) => ca('second', a[0], a[1], b[0], b[1], w, w * 0.92);
    const parts = [seg(hip, knee, rad), seg(knee, ankle, rad * 0.92), seg(ankle, foot, rad * 0.92)];
    if (!rings) return parts.slice(0, n);
    return [
      parts[0] as Prim,
      sub(parts[1] as Prim, 0.45),
      sub(parts[2] as Prim, 0.45),
      sub(ci('accent', knee[0], knee[1], rad * 0.85), 0.4),
    ];
  });
}

/** A segmented antenna: capsules through the points, each joint a fine seam. */
const antenna = (pts: XY[], seams = true): Prim[] =>
  pts.slice(1).map((q, i) => {
    const p = pts[i] as XY;
    const c = ca('extra', p[0], p[1], q[0], q[1], 7.2 - i * 0.3, 7 - i * 0.3);
    return seams ? sub(c, 0.45) : c;
  });

const obsipede = form({
  id: 'obsipede',
  family,
  batch: 'P10',
  plan: 'myriapod',
  cls: 'm',
  palette,
  surface: 'stone',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs(3, [0.14, 0.36, 0.6, 0.84], 7, 10, -1, false),
      ...antenna(
        [
          [102, -128],
          [92, -158],
          [62, -178],
          [26, -182],
        ],
        false,
      ),
    ),
    px('core', 'body', 2, { surface: 'gel', role: 'hook' }, pa('accent', tube(spine)), ...flames(5)),
    px('plates', 'body', 3, { surface: 'stone', belly: { fill: 'second', depth: 0.22 } }, ...plates(7)),
    pc(
      'legs',
      'legFN',
      4,
      ...legs(3, [0.04, 0.2, 0.36, 0.52, 0.68, 0.84], 7, 13, 1, true),
      ca('second', -108, -60, -142, -10, 7.5, 6.5),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'stone' },
      ca('base', 52, -100, 64, -114, 18, 16),
      pa(
        'accent',
        'M50 -130C70 -144 108 -140 120 -120C124 -110 118 -98 106 -96L62 -98C48 -102 42 -120 50 -130Z',
      ),
      sub(
        pa(
          'base',
          'M54 -124C72 -136 104 -132 114 -118C116 -110 112 -104 104 -103L64 -104C54 -106 50 -118 54 -124Z',
        ),
        0.5,
      ),
      ...antenna([
        [92, -130],
        [76, -156],
        [44, -168],
        [8, -164],
      ]),
      ...claws('extra', [[104, -100]], 24, 60, 0.8),
      ...claws('extra', [[94, -96]], 20, 30, 0.9),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [86, -118],
      [102, -116],
    ],
    size: 21,
  },
  head: [84, -116],
  mouth: [108, -92],
  center: [-10, -54],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'glowing molten seams between the basalt plates, flickering up in flame tips',
  k: 0.86,
  dx: 8,
});

export default {
  provenance: provenance('content/families/obsipede/brief.ts', 'P10', 1),
  arts: growingStages([obsipede], ['glasspede', 0, 1, 4, 0, 'm'], ['obsichip', 0, 1, 4, -8, 'xs']),
} satisfies FormArtModule;
