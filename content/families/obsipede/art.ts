import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lf,
  motion,
  pa,
  pc,
  provenance,
  px,
  rr,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'obsipede';
/** Red basalt plates, charcoal legs and underside, molten orange seams, pale yellow embers. */
const palette = { base: '#C8392E', second: '#3B2F35', accent: '#FFB23A', extra: '#FFE58A' };
type XY = [number, number];
type P3 = [number, number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/** The body's centre line, tail to neck: [x, y, radius]. */
const spine: P3[] = [
  [-112, -44, 13],
  [-86, -56, 18],
  [-52, -52, 20],
  [-18, -50, 21],
  [14, -56, 21],
  [42, -72, 20],
  [60, -96, 18],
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

/** Legs from the underside at fractions `ts` of the spine, each knee out and down to a foot. */
function legs(ts: number[], fill: 'second', rad: number, reach: number, hook: boolean): Prim[] {
  return ts.flatMap((t, i) => {
    const [x, y, s] = at(t);
    const d = i % 2 ? reach : -reach;
    const hip: XY = [r(x), r(y + s * 0.5)];
    const knee: XY = [r(x + d), r(y + s + 8)];
    const foot: XY = [r(x + d * 1.8), -6];
    return jointLeg(fill, [hip, knee, foot], rad, hook ? { hook: 'accent' } : {});
  });
}

/** Wavy heat-shimmer antenna: a thin glowing tube through a few points. */
const antenna = (pts: P3[]) => sub(pa('accent', tube(pts)), 0.45);

const obsipede = form({
  id: 'obsipede',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette,
  surface: 'stone',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...legs([0.12, 0.3, 0.48, 0.66], 'second', 6, 9, false),
      ca('second', -106, -44, -140, -26, 6, 5),
    ),
    px(
      'core',
      'body',
      2,
      { surface: 'gel', role: 'hook' },
      pa('accent', tube(spine)),
      ...flames(7),
    ),
    px('plates', 'body', 3, { surface: 'stone', belly: { fill: 'second', depth: 0.22 } }, ...plates(7)),
    pc(
      'legs',
      'legFN',
      4,
      ...legs([0.2, 0.38, 0.56, 0.74], 'second', 6.5, 10, true),
      ca('second', -110, -40, -142, -8, 6.5, 5.5),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'stone' },
      antenna([
        [72, -126, 5.5],
        [70, -146, 5.5],
        [84, -160, 5.5],
        [80, -180, 5.5],
      ]),
      antenna([
        [88, -122, 5.5],
        [102, -136, 5.5],
        [100, -152, 5.5],
        [116, -166, 5.5],
      ]),
      ca('base', 50, -86, 62, -112, 18, 17),
      el('base', 80, -114, 30, 22, -24),
      sub(el('base', 72, -126, 18, 10, -24), 0.45),
      lw('M58 -100L72 -92', 0.6),
      ...claws(
        'extra',
        [
          [98, -102],
          [92, -94],
        ],
        20,
        70,
        0.5,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [84, -118],
      [98, -114],
    ],
    size: 18,
  },
  head: [80, -114],
  mouth: [104, -94],
  center: [-10, -54],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'glowing molten seams between the basalt plates, flickering up in flame tips',
  k: 0.92,
  dx: 6,
});

export default {
  provenance: provenance('content/families/obsipede/brief.ts', 'P10', 1),
  arts: [obsipede],
} satisfies FormArtModule;
