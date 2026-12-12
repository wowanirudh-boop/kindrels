import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'chillcurl';
/** Deep frost blue, white ice plates, pale ice-cyan legs, crevasse navy. */
const palette = { base: '#3D68A8', second: '#EAF6FF', accent: '#8FE3F0', extra: '#22396A' } as const;
type XY = [number, number];
type Pt = [number, number, number];
const r = Math.round;

/** A body ring: centre, radius, travel angle (tail to head, degrees) and dorsal unit normal. */
interface Ring {
  x: number;
  y: number;
  rad: number;
  deg: number;
  dorsal: XY;
}

/** Rings every `step` units of arc along a polyline of [x, y, radius] points (tail to head). */
function rings(pts: Pt[], step: number): Ring[] {
  const out: Ring[] = [];
  let carry = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, y0, r0] = pts[i] as Pt;
    const [x1, y1, r1] = pts[i + 1] as Pt;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const tx = (x1 - x0) / len;
    const ty = (y1 - y0) / len;
    let d = carry;
    while (d < len) {
      const f = d / len;
      const rad = r0 + (r1 - r0) * f;
      out.push({
        x: x0 + (x1 - x0) * f,
        y: y0 + (y1 - y0) * f,
        rad,
        deg: (Math.atan2(ty, tx) * 180) / Math.PI,
        dorsal: [ty, -tx],
      });
      d += step * rad;
    }
    carry = d - len;
  }
  return out;
}

/** A clockwise spiral (screen) of `turns` around (cx, cy) from radius R0 to R1, ending at angle 0. */
function spiral(
  cx: number,
  cy: number,
  R0: number,
  R1: number,
  turns: number,
  rad0: number,
  rad1: number,
  n: number,
): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const a = -2 * Math.PI * turns * (1 - s);
    const R = R0 + (R1 - R0) * s;
    out.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, rad0 + (rad1 - rad0) * s]);
  }
  return out;
}

/** A flat hexagonal ice plate. */
function hex(x: number, y: number, s: number): Prim {
  const d: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    d.push(r(x + Math.cos(a) * s), r(y + Math.sin(a) * s * 0.92));
  }
  return sub(po('second', ...d), 0.45);
}

const seg = (g: Ring, k: number): Prim => el('base', r(g.x), r(g.y), r(g.rad * 0.8), r(g.rad), r(g.deg + k));
const plate = (g: Ring, out = 0.72, size = 0.56): Prim =>
  hex(r(g.x + g.dorsal[0] * g.rad * out), r(g.y + g.dorsal[1] * g.rad * out), r(g.rad * size));
/** A walking leg from the underside of a ring down to the ground. */
const walk = (g: Ring, fill: 'accent' | 'extra', dx: number, w: number): Prim[] =>
  jointLeg(
    fill,
    [
      [r(g.x + dx), r(g.y + g.rad * 0.55)],
      [r(g.x + dx + 12), r(Math.min(g.y + g.rad + 6, -14))],
      [r(g.x + dx + 6), -3],
    ],
    w,
  );
/** A dangling leg under a raised ring, reaching forward. */
const dangle = (g: Ring, fill: 'accent' | 'extra', w: number): Prim[] => {
  const vx = -g.dorsal[0];
  const vy = -g.dorsal[1];
  const hx = g.x + vx * g.rad * 0.6;
  const hy = g.y + vy * g.rad * 0.6;
  return jointLeg(
    fill,
    [
      [r(hx), r(hy)],
      [r(hx + vx * 18 + 6), r(hy + vy * 18)],
      [r(hx + vx * 22 + 18), r(hy + vy * 22 + 10)],
    ],
    w,
  );
};

/** The head: a rounded capsule with clubbed antennae and small mandibles. */
function head(x: number, y: number, s: number, tilt: number): Prim[] {
  return [
    ca('accent', x + 4 * s, y - 16 * s, x + 16 * s, y - 36 * s, 5.5, 5),
    sub(ci('accent', r(x + 19 * s), r(y - 38 * s), r(8 * s)), 0.45),
    el('base', x, y, r(28 * s), r(24 * s), tilt),
    sub(el('extra', r(x + 14 * s), r(y + 12 * s), r(14 * s), r(9 * s), tilt), 0.45),
    lw(
      `M${r(x + 4 * s)} ${r(y + 14 * s)}Q${r(x + 16 * s)} ${r(y + 20 * s)} ${r(x + 26 * s)} ${r(y + 10 * s)}`,
      0.7,
    ),
  ];
}

interface PedeOpts {
  id: string;
  cls: 's' | 'l';
  path: Pt[];
  step: number;
  /** Rings hidden inside the coil get no plate and no leg. */
  inner: number;
  /** Rings resting on the ground (they get walking legs); raised rings dangle legs if `dangles`. */
  ground: (g: Ring) => boolean;
  dangles: boolean;
  headAt: [number, number, number, number];
  mandibles: Prim[];
  eyes: XY[];
  eye: number;
  legW: number;
  k: number;
  dx?: number;
  dy?: number;
  hook: string;
}

function pede(o: PedeOpts) {
  const gs = rings(o.path, o.step);
  const outer = gs.slice(o.inner);
  const legs = (fill: 'accent' | 'extra', dx: number) =>
    outer.flatMap((g) =>
      o.ground(g) ? walk(g, fill, dx, o.legW) : o.dangles ? dangle(g, fill, o.legW) : [],
    );
  const [hx, hy, hs, ht] = o.headAt;
  return form({
    id: o.id,
    family,
    plan: 'myriapod',
    cls: o.cls,
    surface: 'chitin',
    palette,
    batch: 'P02',
    pieces: [
      pc('legsF', 'legBF', 1, ...legs('extra', 10)),
      px(
        'body',
        'body',
        2,
        { surface: 'chitin' },
        ...gs.map((g, i) => (i ? sub(seg(g, 0), 0.5) : seg(g, 0))),
      ),
      px('plates', 'crest', 3, { role: 'hook', surface: 'glossy' }, ...outer.map((g) => plate(g))),
      pc('legs', 'legFN', 4, ...legs('accent', 0)),
      px('head', 'head', 5, { surface: 'glossy' }, ...head(hx, hy, hs, ht), ...o.mandibles),
    ],
    eyes: { style: 'bead', at: o.eyes, size: o.eye },
    head: [hx, hy],
    mouth: [hx + 24 * hs, hy + 14 * hs],
    center: [0, -60],
    k: o.k,
    dx: o.dx,
    dy: o.dy,
    motion: motion('slither', 'strike', 0.6, 0.025),
    anatomy: ['legs', 'jaws'],
    hook: o.hook,
  });
}

const chillcurl = pede({
  id: 'chillcurl',
  cls: 's',
  path: [
    ...spiral(-72, -96, 8, 44, 1.15, 9, 22, 14),
    [-26, -66, 23],
    [-6, -44, 24],
    [30, -40, 24],
    [62, -48, 23],
  ],
  step: 1.15,
  inner: 3,
  ground: (g) => g.y > -56 && g.x > -40,
  dangles: false,
  headAt: [84, -66, 1, -10],
  mandibles: claws(
    'accent',
    [
      [104, -54],
      [96, -50],
    ],
    12,
    110,
    -0.4,
  ),
  eyes: [
    [80, -74],
    [96, -76],
  ],
  eye: 19,
  legW: 5,
  k: 1,
  dx: 6,
  dy: -2,
  hook: 'a frost-blue millipede rolled into a wheel at the rear, a white hex ice plate on every ring',
});

const chillipede = pede({
  id: 'chillipede',
  cls: 'l',
  path: [
    [-86, -26, 19],
    [-58, -32, 27],
    [-28, -36, 31],
    [0, -40, 31],
    [28, -64, 34],
    [46, -100, 33],
    [56, -130, 30],
    [68, -148, 27],
  ],
  step: 1.45,
  inner: 0,
  ground: (g) => g.y > -56,
  dangles: true,
  headAt: [92, -160, 1.3, -14],
  mandibles: [
    sub(lf('accent', 118, -140, 136, -106, 15, 6), 0.45),
    sub(lf('accent', 106, -136, 116, -102, 14, 6), 0.45),
  ],
  eyes: [
    [88, -172],
    [110, -176],
  ],
  eye: 24,
  legW: 5.6,
  k: 1,
  dx: -8,
  dy: -2.5,
  hook: 'a long frost-blue millipede rearing its front high, a white hex ice plate on every ring',
});

export default {
  provenance: provenance('content/families/chillcurl/brief.ts', 'P02', 1),
  arts: growingStages([chillcurl, chillipede], ['chillcoil', 0, 1, -1, 0, 'm']),
} satisfies FormArtModule;
