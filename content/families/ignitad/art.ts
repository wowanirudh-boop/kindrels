import type { AnatomyTag, ArtPiece, FormArtModule, MotionProfile, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  hemBand,
  hollowEyes,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  wispTrail,
} from '../../art/plans/kit';

const family = 'ignitad';
/** Ember-rose skin, warm cream belly, flame-orange gills, a violet eye-spot. */
const palette = { base: '#E2475E', second: '#FFE6C4', accent: '#FF7A2F', extra: '#7B4FC9' };
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
type E = [number, number, number, number, number];

/** A flame frond: a teardrop gill tongue with a side flicker, curling at the tip, and a hot core. */
function frond(r: XY, t: XY, w: number, bend: number, fill: S = 'accent', core: S = 'second'): Prim[] {
  const L = Math.hypot(t[0] - r[0], t[1] - r[1]);
  const ux = (t[0] - r[0]) / L;
  const uy = (t[1] - r[1]) / L;
  const b = bend / 10;
  const P = (u: number, v: number) =>
    `${Math.round(r[0] + ux * u * L - uy * v * w)} ${Math.round(r[1] + uy * u * L + ux * v * w)}`;
  const d = `M${P(0, -0.45)}Q${P(0.3, -0.72 + b * 0.2)} ${P(0.55, -0.34 + b * 0.3)}L${P(0.7, -0.66 + b * 0.4)}Q${P(0.76, -0.2 + b * 0.5)} ${P(1, b * 0.7)}Q${P(0.62, 0.62 + b * 0.3)} ${P(0, 0.45)}Z`;
  const x2 = r[0] + ux * L * 0.7 - uy * w * b * 0.2;
  const y2 = r[1] + uy * L * 0.7 + ux * w * b * 0.2;
  return [
    pa(fill, d),
    sub(lf(core, r[0] + ux * L * 0.14, r[1] + uy * L * 0.14, x2, y2, Math.max(14, w * 0.5), bend * 0.4), 0.4),
  ];
}
const fronds = (f: [number, number, number, number, number, number][], fill?: S, core?: S) =>
  f.flatMap(([a, b, c, d, w, bend]) => frond([a, b], [c, d], w, bend, fill, core));

/**
 * A newt limb: one smooth tapering tube from the shoulder (or hip) through the elbow (or knee) to
 * the wrist, then a flat palm with `n` splayed fingers resting on the line `gy`. `dir` 1 points
 * the hand forward. `up` turns the hand upright (raised hands): fingers fan upwards instead.
 */
function leg(
  s: XY,
  e: XY,
  w: XY,
  r: number,
  o: { dir?: 1 | -1; gy?: number; n?: number; fr?: number; up?: boolean } = {},
): Prim[] {
  const dir = o.dir ?? 1;
  const gy = o.gy ?? 0;
  const n = o.n ?? 4;
  const fr = o.fr ?? 5.5;
  const out: Prim[] = [
    pa(
      'base',
      tube([
        [s[0], s[1], r],
        [e[0], e[1], r * 0.82],
        [w[0], w[1], r * 0.62],
      ]),
    ),
  ];
  if (o.up) {
    for (let i = 0; i < n; i++) {
      const a = ((-90 + dir * (-35 + (i * 70) / Math.max(1, n - 1))) * Math.PI) / 180;
      const len = 12 + r * 0.6;
      out.push(
        sub(ca('base', w[0], w[1], Math.round(w[0] + Math.cos(a) * len), Math.round(w[1] + Math.sin(a) * len), fr, fr * 0.9), 0.4),
      );
    }
    out.push(sub(el('base', w[0], w[1] - 2, r * 0.8, r * 0.75), 0.45));
    return out;
  }
  const hx = w[0] + dir * 5;
  for (let i = 0; i < n; i++) {
    const a = ((-70 + (i * 140) / Math.max(1, n - 1)) * Math.PI) / 180;
    const len = 13 + r * 0.5;
    const fy = gy - fr - 0.5;
    out.push(
      sub(
        ca('base', hx, fy, Math.round(hx + dir * Math.cos(a) * len), Math.round(fy - Math.abs(Math.sin(a)) * 5), fr, fr),
        0.4,
      ),
    );
  }
  out.push(sub(el('base', hx, gy - 7, r * 1.05, 7), 0.45));
  return out;
}

/** Costal grooves: short vertical skin folds along the flank. */
const grooves = (x: number, y: number, n: number, step: number, h: number): Prim[] =>
  Array.from({ length: n }, (_, i) =>
    lw(`M${x + i * step} ${y - h / 2}Q${x + i * step + 3} ${y} ${x + i * step} ${y + h / 2}`, 0.6),
  );

/** A dorsal crest fin: a wavy membrane over the back with fin rays. */
const crest = (d: string, rays: string[], fill: S = 'base'): Prim[] => [
  pa(fill, d),
  ...rays.map((r) => lw(r, 0.6)),
];

interface Newt {
  id: string;
  cls: 'xs' | 's' | 'm';
  pal?: typeof palette;
  body: E;
  neck?: number[];
  head: E;
  spot: XY;
  core: S;
  mouth: string;
  eyes: XY[];
  eye: number;
  glow?: boolean;
  /** Ghost cue: a pale faded hem over the lower body (a marking clipped to the body). */
  hem?: Prim;
  tail: Prim[];
  crest?: Prim[];
  gillsN: Prim[];
  gillsF: Prim[];
  legsN: Prim[];
  legsF: Prim[];
  grooves: number[];
  spots: number;
  anatomy: AnatomyTag[];
  hook: string;
  motion: MotionProfile;
  k?: number;
  dx?: number;
  dy?: number;
}

function newt(n: Newt) {
  const [bx, by, brx, bry, brot] = n.body;
  const [hx, hy, hrx, hry, hrot] = n.head;
  const [gx, gy, gn, gs, gh] = n.grooves as [number, number, number, number, number];
  const pieces: ArtPiece[] = [
    px('gillsF', 'earF', 1, { role: 'feature' }, ...n.gillsF),
    pc('legsF', 'legFF', 1, ...n.legsF),
    ...(n.crest ? [px('crest', 'crest', 2, { role: 'feature' }, ...n.crest)] : []),
    pc('tail', 'tail1', 2, ...n.tail),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.32 },
        ...(n.hem
          ? {}
          : {
              marking: {
                kind: n.glow ? 'dapples' : 'spots',
                fill: 'extra',
                n: n.spots,
                size: 0.12,
                seed: n.spots,
                area: [0.1, 0, 0.85, 0.55],
              },
            }),
      },
      el('base', bx, by, brx, bry, brot),
      ...(n.hem ? [n.hem] : []),
      ...grooves(gx, gy, gn, gs, gh),
    ),
    pc('legs', 'legFN', 4, ...n.legsN),
    px(
      'head',
      'head',
      5,
      { belly: { fill: 'second', depth: 0.3 } },
      ...(n.neck ? [ca('base', ...(n.neck as [number, number, number, number, number, number]))] : []),
      el('base', hx, hy, hrx, hry, hrot),
      mk(el('extra', n.spot[0], n.spot[1], 16, 11, hrot)),
      mk(el(n.core, n.spot[0] + 1, n.spot[1], 9.5, 7, hrot)),
      mk(el('extra', n.spot[0] + 1, n.spot[1], 4, 4, hrot)),
      ln(n.mouth),
    ),
    px('gills', 'earN', 6, { role: 'hook' }, ...n.gillsN),
  ];
  return form({
    id: n.id,
    family,
    plan: 'saurian',
    cls: n.cls,
    palette: n.pal ?? palette,
    surface: 'glossy',
    pieces,
    eyes: n.glow
      ? hollowEyes({ style: 'glow', at: n.eyes, size: n.eye }, 'accent')
      : { style: 'gentle', at: n.eyes, size: n.eye, iris: 'extra' },
    head: [hx, hy],
    mouth: [hx + hrx * 0.9, hy + hry * 0.4],
    center: [bx, by],
    motion: n.motion,
    anatomy: n.anatomy,
    hook: n.hook,
    batch: 'p04',
    k: n.k,
    dx: n.dx,
    dy: n.dy,
  });
}

const ignitad = newt({
  id: 'ignitad',
  cls: 'xs',
  body: [-22, -38, 50, 24, -2],
  head: [52, -64, 54, 42, -4],
  spot: [50, -96],
  core: 'second',
  mouth: 'M104 -56Q88 -40 60 -42',
  eyes: [
    [70, -72],
    [94, -74],
  ],
  eye: 27,
  tail: [
    pa('base', 'M-58 -50C-86 -66 -112 -64 -124 -46C-110 -30 -86 -24 -60 -28Z'),
    lw('M-70 -40Q-96 -44 -116 -46', 0.8),
  ],
  gillsF: fronds([
    [44, -100, 42, -144, 24, 4],
    [38, -98, 14, -140, 24, 4],
  ]),
  gillsN: fronds([
    [22, -90, -8, -134, 26, 6],
    [14, -80, -34, -104, 26, 4],
    [14, -68, -34, -64, 24, -4],
  ]),
  legsF: [
    ...leg([4, -40], [-4, -26], [20, -14], 8, { gy: -6, n: 3 }),
    ...leg([-60, -38], [-46, -26], [-74, -14], 8, { gy: -6, n: 3, dir: -1 }),
  ],
  legsN: [
    ...leg([18, -32], [8, -18], [38, -8], 9.5),
    ...leg([-48, -30], [-30, -18], [-58, -8], 10, { dir: -1 }),
  ],
  grooves: [-50, -38, 3, 16, 16],
  spots: 3,
  anatomy: ['legs', 'tail', 'jaws', 'hands'],
  hook: 'three short flame frills either side of a big round head',
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  k: 1,
  dx: 8,
  dy: 0,
});

/** Stage 2: up on long legs in mid stride, the paddle tail raised, the fronds streaming back. */
const ignisage = newt({
  id: 'ignisage',
  cls: 's',
  body: [-20, -84, 64, 27, -6],
  neck: [28, -92, 54, -108, 24, 24],
  head: [80, -114, 44, 30, -6],
  spot: [76, -138],
  core: 'second',
  mouth: 'M122 -110Q108 -94 82 -94',
  eyes: [
    [94, -122],
    [114, -125],
  ],
  eye: 23,
  crest: crest(
    'M-74 -96C-62 -122 -44 -108 -30 -124C-14 -136 2 -114 18 -128C30 -136 40 -120 50 -118L36 -94L-70 -84Z',
    ['M-46 -104L-42 -116', 'M-14 -110L-10 -124', 'M18 -110L20 -122'],
  ),
  tail: [
    pa(
      'base',
      tube([
        [-64, -92, 20],
        [-100, -108, 16],
        [-122, -136, 13],
        [-124, -170, 11],
        [-112, -190, 6],
      ]),
    ),
    pa('base', 'M-104 -112Q-150 -128 -142 -176Q-134 -196 -112 -192Q-128 -160 -104 -132Z'),
    lw('M-80 -100Q-112 -116 -122 -160', 0.8),
  ],
  gillsF: fronds([
    [68, -132, 52, -190, 26, 4],
    [62, -130, 22, -182, 26, 4],
  ]),
  gillsN: fronds([
    [54, -128, 4, -172, 26, 8],
    [48, -116, -14, -140, 24, 6],
    [46, -102, -14, -96, 24, 2],
  ]),
  legsF: [
    ...leg([14, -82], [16, -50], [6, -16], 9, { gy: -6, n: 3, dir: -1, fr: 6 }),
    ...leg([-58, -82], [-50, -50], [-30, -16], 9, { gy: -6, n: 3, fr: 6 }),
  ],
  legsN: [
    ...leg([30, -76], [42, -46], [64, -10], 11, { fr: 6 }),
    ...leg([-50, -74], [-70, -46], [-92, -10], 11.5, { dir: -1, fr: 6 }),
  ],
  grooves: [-54, -80, 4, 18, 18],
  spots: 5,
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
  hook: 'three long flame fronds either side of the head',
  motion: motion('breathe', 'lunge', 0.32, 0.025),
  k: 0.863,
  dx: 8,
  dy: 0,
});

/** Stage 3: the seer sits up on its haunches, hands raised, under a tall crown of flame fronds. */
const ignaugur = newt({
  id: 'ignaugur',
  cls: 'm',
  body: [-14, -98, 72, 42, -72],
  neck: [10, -150, 30, -180, 28, 25],
  head: [54, -196, 44, 30, -6],
  spot: [48, -220],
  core: 'accent',
  mouth: 'M96 -192Q82 -176 58 -176',
  eyes: [
    [68, -204],
    [88, -208],
  ],
  eye: 26,
  crest: crest(
    'M-24 -170C-62 -168 -56 -146 -76 -132C-94 -116 -72 -102 -88 -86C-100 -70 -80 -58 -86 -40L-40 -50L-24 -150Z',
    ['M-56 -150L-44 -148', 'M-72 -114L-56 -112', 'M-74 -76L-56 -76'],
  ),
  tail: [
    pa(
      'base',
      tube([
        [-40, -40, 22],
        [-84, -24, 17],
        [-122, -18, 13],
        [-150, -30, 10],
        [-150, -54, 7],
      ]),
    ),
    lw('M-52 -30Q-100 -14 -142 -26', 0.8),
  ],
  gillsF: fronds([
    [60, -222, 104, -306, 27, -6],
    [50, -224, 50, -322, 27, 4],
  ]),
  gillsN: fronds([
    [36, -216, 2, -310, 28, 8],
    [30, -206, -50, -272, 28, 6],
    [28, -194, -70, -214, 27, 4],
    [30, -180, -60, -156, 27, 0],
  ]),
  legsF: [
    ...leg([4, -138], [26, -110], [52, -146], 11, { gy: -136, n: 3, fr: 8 }),
    ...leg([-30, -52], [10, -42], [-6, -12], 14, { gy: -4, n: 3, fr: 8 }),
  ],
  legsN: [
    ...leg([14, -128], [42, -104], [74, -132], 13, { gy: -122, n: 4, fr: 8 }),
    ...leg([-20, -54], [28, -40], [12, -10], 17, { fr: 8 }),
  ],
  grooves: [-20, -96, 0, 0, 0],
  spots: 6,
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
  hook: 'a big crown of flame fronds around the head with a glowing brow eye-spot',
  motion: motion('breathe', 'strike', 0.28, 0.02),
  k: 0.716,
  dx: 20,
  dy: -1,
});

/** Ignilorn: the drowned branch. Pale translucent body, deep-blue veil gills, lilac wisps; it hovers. */
const lorn = { base: '#B2C6C9', second: '#E8F6F4', accent: '#3C6FB0', extra: '#8E7FD6' };
/** It rises at a slant, forelimbs hanging; the hind half dissolves into a wisp trail. */
const ignilorn = newt({
  id: 'ignilorn',
  cls: 'm',
  pal: lorn,
  body: [-14, -120, 60, 27, -28],
  neck: [30, -142, 52, -170, 24, 24],
  head: [78, -184, 42, 28, -14],
  spot: [70, -208],
  core: 'second',
  mouth: 'M118 -186Q106 -166 80 -166',
  eyes: [
    [92, -192],
    [112, -198],
  ],
  eye: 25,
  glow: true,
  hem: hemBand('extra', -80, 50, -116, 50, { n: 3, h: 10 }),
  tail: [
    wispTrail('accent', [-30, -140], [-24, -100], 104, { angle: 128, lobes: 2, curl: 0.8 }),
    wispTrail('base', [-40, -150], [-22, -96], 132, { angle: 168, lobes: 3, curl: 0.7 }),
  ],
  crest: crest(
    'M-54 -112C-48 -140 -28 -128 -18 -148C-6 -164 12 -150 24 -160L28 -136L-46 -100Z',
    ['M-34 -128L-28 -140', 'M0 -144L6 -156'],
    'extra',
  ),
  gillsF: fronds(
    [
      [60, -200, -30, -258, 20, -12],
      [56, -196, -62, -220, 20, -10],
    ],
    'extra',
    'second',
  ),
  gillsN: [
    ...fronds(
      [
        [46, -194, -76, -236, 22, -14],
        [42, -184, -96, -182, 22, -12],
      ],
      'accent',
      'second',
    ),
    ...fronds([[42, -172, -80, -134, 20, -10]], 'extra', 'second'),
  ],
  legsF: leg([18, -124], [16, -98], [30, -76], 9, { gy: -70, n: 3, fr: 6.5 }),
  legsN: leg([34, -132], [36, -102], [54, -80], 10.5, { gy: -74, fr: 6.5 }),
  grooves: [-40, -112, 0, 0, 0],
  spots: 4,
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins', 'floating'],
  hook: 'long trailing veil gills; the hind half frays into veil wisps',
  motion: motion('hover', 'swoop', 0.3, 0.03),
  k: 0.791,
  dx: 17,
  dy: 32,
});

export default {
  provenance: provenance('content/families/ignitad/brief.ts', 'p04', 1),
  arts: [ignitad, ignisage, ignaugur, ignilorn],
} satisfies FormArtModule;
