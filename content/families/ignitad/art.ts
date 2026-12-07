import type { AnatomyTag, ArtPiece, FormArtModule, MotionProfile, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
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
} from '../../art/plans/kit';

const family = 'ignitad';
/** Magenta-pink skin, cream belly, flame-orange gills, a violet eye-spot. */
const palette = { base: '#D9548A', second: '#FBE3D4', accent: '#FF7A2F', extra: '#7B4FC9' };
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
 * A sprawling newt leg: the upper limb angles out to a bent elbow (or knee), the forearm reaches
 * to a hand planted wide on the ground (gy), fingers spread flat. `dir` 1 points the hand forward.
 */
function leg(
  s: XY,
  e: XY,
  w: XY,
  r: number,
  o: { dir?: 1 | -1; gy?: number; n?: number; fr?: number } = {},
): Prim[] {
  const dir = o.dir ?? 1;
  const gy = o.gy ?? 0;
  const n = o.n ?? 4;
  const fr = o.fr ?? 5.5;
  const hx = w[0] + dir * 5;
  const out: Prim[] = [
    ca('base', s[0], s[1], e[0], e[1], r, r * 0.85),
    sub(ca('base', e[0], e[1], w[0], w[1], r * 0.8, r * 0.7), 0.5),
    sub(ci('base', e[0], e[1], r * 0.9), 0.45),
    sub(el('base', hx, gy - 7, r * 1.1, 7), 0.5),
  ];
  for (let i = 0; i < n; i++) {
    const a = ((-70 + (i * 140) / Math.max(1, n - 1)) * Math.PI) / 180;
    const len = 13 + r * 0.5;
    const fy = gy - fr - 0.5;
    out.push(
      sub(
        ca(
          'base',
          hx,
          fy,
          Math.round(hx + dir * Math.cos(a) * len),
          Math.round(fy - Math.abs(Math.sin(a)) * 5),
          fr,
          fr,
        ),
        0.4,
      ),
    );
  }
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
        marking: {
          kind: n.glow ? 'dapples' : 'spots',
          fill: 'extra',
          n: n.spots,
          size: 0.12,
          seed: n.spots,
          area: [0.1, 0, 0.85, 0.55],
        },
      },
      el('base', bx, by, brx, bry, brot),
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
      mk(el('extra', n.spot[0], n.spot[1], 13, 8, hrot)),
      mk(el(n.core, n.spot[0] + 1, n.spot[1], 7, 7, hrot)),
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
    eyes: { style: n.glow ? 'glow' : 'gentle', at: n.eyes, size: n.eye, iris: n.glow ? 'accent' : 'extra' },
    head: [hx, hy],
    mouth: [hx + hrx * 0.9, hy + hry * 0.4],
    center: [bx, by],
    motion: n.motion,
    anatomy: n.anatomy,
    hook: n.hook,
    batch: 'p04',
    k: n.k,
    dx: n.dx,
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
  dx: 6,
});

const ignisage = newt({
  id: 'ignisage',
  cls: 's',
  body: [-18, -52, 64, 26, -6],
  neck: [30, -62, 56, -80, 24, 26],
  head: [70, -86, 44, 30, -8],
  spot: [66, -110],
  core: 'second',
  mouth: 'M112 -82Q98 -66 72 -66',
  eyes: [
    [84, -94],
    [104, -98],
  ],
  eye: 22,
  crest: crest(
    'M-96 -60C-82 -88 -60 -74 -46 -90C-30 -102 -14 -80 2 -94C16 -104 26 -86 40 -86L30 -62L-90 -52Z',
    ['M-62 -68L-58 -82', 'M-30 -74L-26 -92', 'M2 -76L4 -90'],
  ),
  tail: [
    pa('base', 'M-62 -68C-96 -90 -122 -84 -128 -58C-124 -36 -118 -22 -104 -10C-100 -26 -84 -40 -60 -36Z'),
    lw('M-74 -52Q-108 -58 -114 -30', 0.8),
  ],
  gillsF: fronds([
    [58, -106, 62, -162, 26, 4],
    [52, -104, 32, -158, 26, 4],
    [48, -100, 12, -146, 24, 4],
  ]),
  gillsN: fronds([
    [44, -100, 24, -162, 24, 8],
    [38, -92, -22, -136, 24, 6],
    [36, -80, -36, -90, 24, 2],
  ]),
  legsF: [
    ...leg([12, -54], [0, -36], [28, -14], 9, { gy: -6, n: 2 }),
    ...leg([-62, -52], [-44, -36], [-80, -14], 9, { gy: -6, n: 2, dir: -1 }),
  ],
  legsN: [
    ...leg([28, -46], [16, -26], [50, -8], 10.5),
    ...leg([-50, -44], [-28, -26], [-64, -8], 11, { dir: -1 }),
  ],
  grooves: [-52, -46, 4, 18, 18],
  spots: 5,
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
  hook: 'three long flame fronds either side of the head',
  motion: motion('breathe', 'lunge', 0.32, 0.025),
  k: 0.97,
  dx: 6,
});

const ignaugur = newt({
  id: 'ignaugur',
  cls: 'm',
  body: [-30, -48, 82, 28, -3],
  neck: [30, -56, 60, -84, 26, 24],
  head: [84, -96, 42, 28, -10],
  spot: [80, -120],
  core: 'accent',
  mouth: 'M124 -94Q110 -78 86 -78',
  eyes: [
    [98, -104],
    [116, -108],
  ],
  eye: 25,
  crest: crest(
    'M40 -78C30 -94 18 -82 6 -92C-8 -102 -20 -84 -36 -94C-50 -102 -62 -84 -78 -90C-92 -96 -104 -78 -118 -80C-130 -82 -140 -68 -154 -70C-160 -70 -166 -66 -170 -62L-150 -50L-100 -60L-20 -70Z',
    ['M-14 -78L-12 -90', 'M-62 -76L-60 -88', 'M-112 -68L-112 -80'],
  ),
  tail: [
    pa(
      'base',
      tube([
        [-96, -46, 22],
        [-126, -40, 16],
        [-154, -38, 12],
        [-172, -50, 9],
      ]),
    ),
    lw('M-104 -38Q-136 -32 -160 -40', 0.8),
  ],
  gillsF: fronds([
    [76, -116, 100, -200, 24, -6],
    [68, -114, 62, -212, 24, 4],
  ]),
  gillsN: fronds([
    [60, -110, 30, -204, 26, 8],
    [54, -102, -14, -180, 26, 6],
    [52, -92, -44, -140, 24, 4],
    [54, -80, -48, -92, 24, 0],
  ]),
  legsF: [
    ...leg([14, -54], [2, -34], [30, -14], 12, { gy: -6, n: 2, fr: 7 }),
    ...leg([-96, -52], [-76, -36], [-110, -14], 12, { gy: -6, n: 2, dir: -1, fr: 7 }),
  ],
  legsN: [
    ...leg([30, -44], [18, -24], [54, -12], 14, { fr: 7 }),
    ...leg([-80, -42], [-56, -24], [-92, -12], 15, { dir: -1, fr: 7 }),
  ],
  grooves: [-70, -44, 3, 26, 22],
  spots: 6,
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
  hook: 'a big crown of flame fronds around the head with a glowing brow eye-spot',
  motion: motion('breathe', 'strike', 0.28, 0.02),
  k: 0.76,
  dx: 10,
});

/** Ignilorn: the drowned branch. Pale translucent body, deep-blue veil gills, lilac wisps; it hovers. */
const lorn = { base: '#B2C6C9', second: '#E8F6F4', accent: '#3C6FB0', extra: '#8E7FD6' };
const ignilorn = newt({
  id: 'ignilorn',
  cls: 'm',
  pal: lorn,
  body: [-14, -88, 58, 26, -12],
  neck: [30, -98, 58, -118, 24, 24],
  head: [82, -126, 42, 28, -10],
  spot: [76, -150],
  core: 'second',
  mouth: 'M122 -120Q108 -104 84 -106',
  eyes: [
    [96, -132],
    [116, -136],
  ],
  eye: 24,
  glow: true,
  tail: [
    ...fronds(
      [
        [-48, -84, -136, -118, 26, -6],
        [-50, -76, -140, -76, 26, -2],
        [-46, -68, -118, -32, 24, 4],
      ],
      'base',
      'second',
    ),
    ...fronds([[-60, -80, -112, -56, 20, 2]], 'extra', 'second'),
  ],
  crest: crest(
    'M-56 -98C-44 -122 -26 -104 -12 -120C2 -132 16 -114 30 -118L26 -96L-50 -84Z',
    ['M-36 -104L-32 -116', 'M0 -110L4 -124'],
    'extra',
  ),
  gillsF: fronds(
    [
      [64, -142, 4, -194, 20, -12],
      [60, -138, -30, -168, 20, -10],
    ],
    'extra',
    'second',
  ),
  gillsN: [
    ...fronds(
      [
        [50, -136, -30, -180, 20, -14],
        [46, -126, -60, -140, 20, -12],
      ],
      'accent',
      'second',
    ),
    ...fronds([[46, -114, -44, -100, 20, -10]], 'extra', 'second'),
  ],
  legsF: leg([18, -92], [8, -70], [32, -50], 9, { gy: -44, n: 3, fr: 6 }),
  legsN: leg([32, -84], [20, -62], [52, -40], 10.5, { gy: -34, fr: 6 }),
  grooves: [-46, -84, 3, 20, 20],
  spots: 4,
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins', 'floating'],
  hook: 'long trailing veil gills; the hind half frays into veil wisps',
  motion: motion('hover', 'swoop', 0.3, 0.03),
  k: 0.88,
  dx: 4,
});

export default {
  provenance: provenance('content/families/ignitad/brief.ts', 'p04', 1),
  arts: [ignitad, ignisage, ignaugur, ignilorn],
} satisfies FormArtModule;
