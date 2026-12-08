import type { AnatomyTag, ArtPiece, FormArtModule, MotionProfile, Prim } from '../../../src/contracts/art';
import {
  ca,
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
    sub(lf(core, r[0] + ux * L * 0.14, r[1] + uy * L * 0.14, x2, y2, Math.max(15, w * 0.5), bend * 0.4), 0.4),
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
        sub(
          ca(
            'base',
            w[0],
            w[1],
            Math.round(w[0] + Math.cos(a) * len),
            Math.round(w[1] + Math.sin(a) * len),
            fr,
            fr,
          ),
          0.4,
        ),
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
  out.push(sub(el('base', hx, gy - 7, r * 1.05, 8), 0.45));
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
      mk(el(n.core, n.spot[0] + 1, n.spot[1], 9.5, 8, hrot)),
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

/** Stage 2: a long low high-walk stalk, head raised on a neck, the fronds streaming up and back. */
const ignisage = newt({
  id: 'ignisage',
  cls: 's',
  body: [-14, -60, 74, 27, -3],
  neck: [36, -70, 70, -100, 25, 23],
  head: [94, -112, 44, 30, -8],
  spot: [88, -136],
  core: 'second',
  mouth: 'M136 -106Q122 -90 96 -92',
  eyes: [
    [108, -120],
    [128, -123],
  ],
  eye: 25,
  crest: crest(
    'M-78 -66C-72 -92 -58 -84 -50 -100C-40 -116 -26 -96 -14 -110C-2 -124 12 -102 24 -112C34 -118 42 -104 48 -96L40 -70L-74 -56Z',
    ['M-50 -84L-48 -96', 'M-14 -90L-12 -104', 'M22 -90L24 -104'],
  ),
  tail: [
    pa(
      'base',
      tube([
        [-70, -58, 21],
        [-108, -42, 16],
        [-136, -36, 12],
        [-156, -48, 9],
        [-160, -70, 7],
      ]),
    ),
    pa('base', 'M-112 -54Q-138 -70 -156 -66Q-176 -84 -164 -98Q-150 -80 -134 -52Z'),
    lw('M-84 -52Q-120 -38 -152 -50', 0.8),
  ],
  gillsF: fronds([
    [82, -132, 74, -192, 26, 6],
    [74, -130, 34, -184, 26, 6],
  ]),
  gillsN: fronds([
    [64, -128, 10, -168, 27, 8],
    [58, -116, -6, -132, 25, 6],
    [58, -102, 0, -90, 23, -2],
  ]),
  legsF: [
    ...leg([26, -60], [48, -42], [52, -10], 9, { gy: -6, n: 3, fr: 7 }),
    ...leg([-60, -60], [-46, -40], [-26, -12], 9, { gy: -6, n: 3, fr: 7 }),
  ],
  legsN: [
    ...leg([40, -52], [70, -36], [84, -8], 11, { fr: 7 }),
    ...leg([-50, -48], [-80, -32], [-100, -8], 11.5, { dir: -1, fr: 7 }),
  ],
  grooves: [-50, -60, 4, 18, 18],
  spots: 5,
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
  hook: 'three long flame fronds either side of a raised head; a flame-edged crest fin on the back',
  motion: motion('breathe', 'lunge', 0.32, 0.025),
  k: 0.75,
  dx: 4,
  dy: 0,
});

/** Stage 3: the seer sits upright in a meditation pose, hands pressed together, under a sunburst crown of flames. */
const ignaugur = newt({
  id: 'ignaugur',
  cls: 'm',
  body: [-4, -100, 50, 72, -4],
  neck: [6, -158, 20, -182, 30, 27],
  head: [40, -200, 44, 31, -4],
  spot: [34, -224],
  core: 'accent',
  mouth: 'M82 -196Q68 -180 44 -180',
  eyes: [
    [54, -208],
    [74, -211],
  ],
  eye: 26,
  crest: crest(
    'M-30 -168C-60 -168 -52 -146 -72 -134C-90 -120 -66 -106 -82 -90C-96 -74 -74 -62 -80 -44L-36 -46L-20 -150Z',
    ['M-52 -150L-40 -148', 'M-68 -116L-52 -114', 'M-70 -78L-52 -78'],
  ),
  tail: [
    pa(
      'base',
      tube([
        [-34, -36, 22],
        [-80, -20, 17],
        [-120, -16, 13],
        [-146, -30, 10],
        [-140, -54, 7],
      ]),
    ),
    lw('M-48 -28Q-98 -12 -138 -26', 0.8),
  ],
  gillsF: fronds([
    [50, -224, 104, -290, 24, -6],
    [42, -228, 62, -318, 24, 2],
  ]),
  gillsN: fronds([
    [28, -226, 14, -322, 25, 6],
    [20, -220, -36, -300, 25, 6],
    [16, -210, -72, -258, 24, 4],
    [16, -196, -86, -202, 23, 2],
  ]),
  legsF: [
    ...leg([20, -150], [46, -114], [70, -146], 11, { n: 3, fr: 7.5, up: true }),
    ...leg([-34, -54], [30, -34], [-20, -14], 15, { gy: -4, n: 3, fr: 7.5, dir: -1 }),
  ],
  legsN: [
    ...leg([28, -138], [56, -104], [78, -140], 13, { n: 4, fr: 7.5, up: true }),
    ...leg([-18, -50], [54, -24], [6, -10], 18, { fr: 8, dir: -1 }),
  ],
  grooves: [-20, -96, 0, 0, 0],
  spots: 6,
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
  hook: 'a sunburst crown of flame fronds around the head with a glowing brow eye-spot',
  motion: motion('breathe', 'strike', 0.28, 0.02),
  k: 0.7,
  dx: 20,
  dy: -1,
});

/**
 * Ignilorn: the drowned branch. The same ember-rose newt, paled and veiled: it rears up in the
 * water at a steep slant, forelimbs spread, the flame fronds flared wide; its hind half and tail
 * dissolve into a trail of veil wisps.
 */
const lorn = { base: '#E8687A', second: '#FDEBE6', accent: '#FF8F52', extra: '#8F7EDB' };
const ignilorn = newt({
  id: 'ignilorn',
  cls: 'm',
  pal: lorn,
  body: [0, -130, 64, 30, -48],
  neck: [32, -180, 50, -206, 25, 24],
  head: [70, -220, 42, 29, -10],
  spot: [62, -244],
  core: 'second',
  mouth: 'M110 -218Q98 -200 72 -202',
  eyes: [
    [84, -228],
    [104, -233],
  ],
  eye: 26,
  glow: true,
  hem: hemBand('second', -80, 60, -104, 60, { n: 3, h: 12 }),
  tail: [
    // The tail dissolves into a broad veil of smoke with a scalloped, curling trailing edge.
    pa(
      'extra',
      'M-50 -124C-96 -126 -134 -104 -156 -70Q-176 -38 -154 -20Q-142 -40 -128 -40Q-124 -12 -98 -8Q-94 -32 -80 -34Q-70 -6 -44 -14Q-46 -40 -16 -64Z',
    ),
    pa(
      'base',
      tube([
        [-36, -96, 24],
        [-74, -92, 18],
        [-106, -74, 12],
        [-124, -52, 6],
      ]),
    ),
    lw('M-136 -66Q-118 -50 -112 -28', 0.7),
    lw('M-100 -50Q-88 -36 -86 -20', 0.7),
  ],
  crest: crest(
    'M-26 -96C-44 -120 -30 -138 -24 -156C-18 -178 -2 -184 4 -200C10 -214 22 -214 30 -222L36 -190L-8 -100Z',
    ['M-28 -128L-16 -130', 'M-12 -168L0 -166', 'M10 -200L22 -196'],
    'extra',
  ),
  gillsF: fronds([
    [64, -246, 96, -318, 22, -4],
    [56, -248, 20, -316, 22, 4],
  ]),
  gillsN: fronds([
    [46, -244, -22, -292, 24, 8],
    [42, -232, -54, -244, 23, 6],
    [42, -218, -52, -188, 22, 2],
  ]),
  legsF: leg([22, -160], [54, -150], [70, -176], 11, { n: 3, fr: 7.5, up: true }),
  legsN: leg([34, -150], [72, -134], [100, -156], 12.5, { n: 4, fr: 7.5, up: true }),
  grooves: [-40, -112, 0, 0, 0],
  spots: 4,
  anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins', 'floating'],
  hook: 'flame fronds flared wide around a rearing veiled newt whose hind half frays into wisps',
  motion: motion('hover', 'swoop', 0.3, 0.03),
  k: 0.7,
  dx: 26,
  dy: -14,
});

export default {
  provenance: provenance('content/families/ignitad/brief.ts', 'p04', 1),
  arts: [ignitad, ignisage, ignaugur, ignilorn],
} satisfies FormArtModule;
