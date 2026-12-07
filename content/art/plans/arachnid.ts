/**
 * The arachnid plan (T23c-arach). Blind review B1 found the old plan's stilt-leg arch made
 * about 17 families one shape at icon size. The fix, as plan rules every arachnid form follows:
 * - legs are bent: the knee sits above the body line and the shin splays outward, never
 *   straight down; feet land well away from the hips, so the gaps between legs read;
 * - the body splits clearly into a head-thorax in front (head, eyes, fangs facing forward)
 *   and an abdomen behind, joined by a visible waist;
 * - near legs carry a light band below the knee, so dark palettes keep their joints;
 * - at most eight legs are drawn: four near legs in full, far legs as shorter shapes behind.
 * The helpers below are plain prims (no plan parameter), so each family keeps its own posture.
 */
import type { PaletteSlot, Prim } from '../../../src/contracts/art';
import { ca, claws, el, lw, motion, pc, px, sub } from './kit';
import { planFrom } from './yard';

type S = PaletteSlot;
export type XY = [number, number];
const rd = (v: number) => Math.round(v * 10) / 10;

/**
 * A bent arachnid leg: one capsule per segment through `pts` (hip, knee, …, foot), radius `r` at
 * the hip tapering to 0.64 r at the foot (never below 5.2: the 10-unit minimum), so each joint is
 * a sharp bend. With `band`, a pale ring sits at the start of segment `at` (default 1, just below
 * the knee): the light leg banding. With `claw`, the foot ends in a small tarsal pad.
 */
export function aLeg(fill: S, pts: XY[], r: number, o: { band?: S; at?: number; claw?: S } = {}): Prim[] {
  const { band, at = 1, claw } = o;
  const out: Prim[] = [];
  const n = pts.length - 1;
  const rad = (i: number) => rd(Math.max(5.2, r * (1 - (0.36 * i) / n)));
  for (let i = 0; i < n; i++) {
    const a = pts[i] as XY;
    const b = pts[i + 1] as XY;
    const seg = ca(fill, a[0], a[1], b[0], b[1], rad(i), rad(i + 1));
    // Each later segment overlaps the one before, so every joint shows as a sharp bend with a seam.
    out.push(i === 0 ? seg : sub(seg, 0.45));
    if (band && i === at) {
      const u = 0.12;
      const v = 0.42;
      const rr = rad(i) + 0.8;
      out.push(
        sub(
          ca(
            band,
            rd(a[0] + (b[0] - a[0]) * u),
            rd(a[1] + (b[1] - a[1]) * u),
            rd(a[0] + (b[0] - a[0]) * v),
            rd(a[1] + (b[1] - a[1]) * v),
            rr,
            rd(rr * 0.94),
          ),
          0.45,
        ),
      );
    }
  }
  if (claw) {
    // A small tarsal pad, nudged towards the way the leg reaches.
    const f = pts[n] as XY;
    const p = pts[n - 1] as XY;
    const dir = f[0] >= p[0] ? 1 : -1;
    out.push(sub(el(claw, rd(f[0] + dir * 5), rd(f[1] - 2), 8, 5.4, dir * 10), 0.45));
  }
  return out;
}

/** A pair of chelicerae hanging forward-down from (x, y), each tipped with a curved fang. */
export function fangs(fill: S, fang: S, x: number, y: number, s = 1, reach = 22): Prim[] {
  return [
    ca(fill, x - 6 * s, y, x - 2 * s, y + reach * s, 8 * s, 7 * s),
    sub(ca(fill, x + 6 * s, y - 2 * s, x + 10 * s, y + (reach - 2) * s, 8 * s, 7 * s), 0.5),
    ...claws(fang, [[x + 6 * s, y + (reach + 4) * s]], 12 * s, 160, 0.45),
  ];
}

/** A head-thorax: carapace oval with a raised head cap at the front and a fine groove. */
export function carapace(
  fill: S,
  x: number,
  y: number,
  rx: number,
  ry: number,
  tilt = -6,
  cap = fill,
): Prim[] {
  return [
    el(fill, x, y, rx, ry, tilt),
    sub(el(cap, rd(x + rx * 0.5), rd(y - ry * 0.25), rd(rx * 0.56), rd(ry * 0.8), tilt), 0.5),
    lw(
      `M${rd(x - rx * 0.7)} ${rd(y - ry * 0.3)}Q${rd(x - rx * 0.1)} ${rd(y + ry * 0.05)} ${rd(x + rx * 0.2)} ${rd(y - ry * 0.75)}`,
      0.55,
    ),
  ];
}

/** The grey reference: wide splayed legs, carapace forward, abdomen behind on a waist. */
export const plan = planFrom({
  id: 'arachnid',
  summary:
    'Eight bent legs splayed wide, knees above the body line; a head-thorax with fangs in front and an abdomen behind on a waist.',
  cls: 's',
  motion: motion('breathe', 'pounce', 0.55, 0.025),
  baseAnatomy: ['legs', 'jaws', 'stinger'],
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [44, -54],
          [70, -116],
          [96, -62],
          [102, -12],
        ],
        5.6,
        { claw: 'base' },
      ),
      ...aLeg(
        'base',
        [
          [34, -52],
          [46, -110],
          [74, -56],
          [84, -12],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [16, -52],
          [6, -108],
          [-18, -56],
          [-24, -12],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [8, -54],
          [-20, -118],
          [-62, -62],
          [-76, -12],
        ],
        5.6,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 2, size: 0.14, angle: -30 } },
      el('base', -38, -97, 40, 34, -26),
    ),
    pc('body', 'body', 3, ...carapace('base', 24, -54, 28, 20), ...fangs('base', 'accent', 46, -42)),
    pc(
      'legs',
      'legBN',
      4,
      ...aLeg(
        'base',
        [
          [8, -48],
          [-30, -112],
          [-68, -54],
          [-80, -6],
        ],
        6.6,
        { band: 'second', claw: 'base' },
      ),
      ...aLeg(
        'base',
        [
          [16, -44],
          [-6, -100],
          [-40, -48],
          [-50, -6],
        ],
        6.6,
        { band: 'second', claw: 'base' },
      ),
    ),
    pc(
      'legsN',
      'legFN',
      5,
      ...aLeg(
        'base',
        [
          [30, -44],
          [36, -100],
          [58, -48],
          [64, -6],
        ],
        6.6,
        { band: 'second', claw: 'base' },
      ),
      ...aLeg(
        'base',
        [
          [40, -48],
          [60, -110],
          [88, -50],
          [94, -6],
        ],
        6.6,
        { band: 'second', claw: 'base' },
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [44, -62],
      [56, -60],
    ],
    size: 18,
  },
  head: [46, -58],
  mouth: [58, -30],
  center: [-10, -60],
});
