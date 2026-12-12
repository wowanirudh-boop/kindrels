import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  glowRim,
  jointLeg,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  rayFrill,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'illumite';
/** Deep indigo plates, lilac legs and underside, gold lantern pores, a warm amber halo. */
const palette = { base: '#3B3570', second: '#8A86C2', accent: '#FFE27A', extra: '#FFB347' };
const shell = { surface: 'chitin' } as const;
type P = [number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Direction (radians) of the spine at point i. */
const dirAt = (sp: P[], i: number) => {
  const a = sp[Math.max(0, i - 1)] as P;
  const b = sp[Math.min(sp.length - 1, i + 1)] as P;
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
};
/** A point offset from spine point i by `u` along the spine and `v` towards the back (up). */
const at = (sp: P[], i: number, u: number, v: number): [number, number] => {
  const [x, y] = sp[i] as P;
  const a = dirAt(sp, i);
  return [r1(x + Math.cos(a) * u + Math.sin(a) * v), r1(y + Math.sin(a) * u - Math.cos(a) * v)];
};

const pt = (q: [number, number]) => `${q[0]} ${q[1]}`;
const half = (sp: P[], i: number) => {
  const next = sp[Math.min(sp.length - 1, i + 1)] as P;
  const prev = sp[Math.max(0, i - 1)] as P;
  return Math.hypot(next[0] - prev[0], next[1] - prev[1]) / 4;
};

/**
 * The body: a tube through the spine, then a tergite plate per segment drawn tail first, so each
 * plate's bulging rear edge overlaps the plate behind it with a seam; the lilac underside shows below.
 */
function body(sp: P[]): Prim[] {
  const out: Prim[] = [pa('base', tube(sp))];
  sp.forEach(([, , r], i) => {
    if (i === 0) return;
    const L = half(sp, i);
    const d = `M${pt(at(sp, i, -L * 1.1, -r * 0.32))}Q${pt(at(sp, i, -L * 1.7, r * 0.4))} ${pt(at(sp, i, -L * 1.1, r * 1.06))}L${pt(at(sp, i, L * 1.05, r * 1.08))}L${pt(at(sp, i, L * 1.05, -r * 0.32))}Z`;
    out.push(sub(pa('base', d), 0.55));
  });
  return out;
}

/** Lantern pores in two rows: one on the ridge of each plate, bulging over the back, one low on the side. */
const pores = (sp: P[], from: number, to: number, big = 7.5, lowEvery = 1): Prim[] => {
  const out: Prim[] = [];
  for (let i = from; i <= to; i++) {
    const r = (sp[i] as P)[2];
    const L = half(sp, i);
    out.push(sub(ci('accent', ...at(sp, i, L * 0.1, r * 1.02), big), 0.45));
    if ((i - from) % lowEvery === 0)
      out.push(sub(ci('accent', ...at(sp, i, L * 0.1, r * 0.2), r1(Math.max(7.5, r * 0.3))), 0.45));
  }
  return out;
};

/**
 * Millipede walking legs under segments from..to: thin jointed legs splayed out to the ground (near
 * legs with a knee seam and a foot hook, far legs a plain pair of segments set back).
 */
const legs = (sp: P[], from: number, to: number, near: boolean, th = 7.5): Prim[] => {
  const out: Prim[] = [];
  for (let i = from; i <= to; i++) {
    const [x, y, r] = sp[i] as P;
    const d = near ? 0 : 8;
    const top: [number, number] = [x + d, y + r * 0.62];
    const knee: [number, number] = [x + d + (near ? 10 : 6), r1((top[1] + 0) / 2 + 2)];
    const rr = near ? th : th - 0.5;
    const foot: [number, number] = [x + d + (near ? 15 : 10), r1(-rr * 0.8)];
    out.push(...jointLeg('second', [top, knee, foot], rr));
  }
  return out;
};

/** A raised head: a domed head plate, a collar, lilac mandibles and a short mouth palp. */
const head = (x: number, y: number, r: number) => [
  el('base', x, y, r * 1.1, r * 0.92, -24),
  // Light: a gold lit crown along the head plate.
  glowRim('accent', x, y, r * 1.1, r * 0.92, Math.max(8, r * 0.26), 200, 315),
  sub(el('base', x - r * 0.7, y + r * 0.22, r * 0.42, r * 0.86, -24), 0.5),
  ...claws(
    'second',
    [
      [x + r * 0.78, y + r * 0.5],
      [x + r * 0.52, y + r * 0.72],
    ],
    r * 0.5,
    60,
    0.5,
  ),
  sub(ca('second', x + r * 0.3, y + r * 0.72, x + r * 0.42, y + r * 1.18, 7.5, 7), 0.45),
  lw(
    `M${r1(x + r * 1.0)} ${r1(y + r * 0.2)}Q${r1(x + r * 0.62)} ${r1(y + r * 0.5)} ${r1(x + r * 0.2)} ${r1(y + r * 0.56)}`,
    0.7,
  ),
];

/**
 * Light: a radiant ray frill of skin fanned behind the head (centre `c`, from radius `r0` out to
 * `r1`, between angles a0 and a1), amber with a gold inner fan, so the head sits in a burst of light.
 */
const frill = (c: [number, number], r0: number, r1v: number, a0: number, a1: number, n: number) =>
  rayFrill('extra', c, r0, r1v, a0, a1, n);
/** The lantern organ on the tail tip: an amber bulb with a gold core, ringed by a burst of rays. */
const lantern = (x: number, y: number, rx: number, ry: number, tilt: number, rays = 0): Prim[] => [
  ...(rays ? [rayFrill('extra', [x, y], Math.min(rx, ry) * 0.9, Math.max(rx, ry) * 1.75, 0, 360, rays)] : []),
  el('extra', x, y, rx, ry, tilt),
  sub(el('accent', r1(x - rx * 0.08), r1(y - ry * 0.12), r1(rx * 0.66), r1(ry * 0.66), tilt), 0.4),
];

/** A segmented antenna through `pts`, each joint a seam, ending in a small glowing tip. */
const antenna = (pts: [number, number][]) => {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i] as [number, number];
    const [bx, by] = pts[i + 1] as [number, number];
    const c = ca('second', ax, ay, bx, by, 6, 5.5);
    out.push(i ? sub(c, 0.45) : c);
  }
  const [tx, ty] = pts[pts.length - 1] as [number, number];
  out.push(sub(ci('accent', tx, ty, 6.5), 0.45));
  return out;
};

/** Stage 1: a short, low crawler; six plates, the head just lifted, a small lantern on the tail. */
const sp1: P[] = [
  [-104, -58, 12],
  [-100, -44, 16],
  [-80, -46, 21],
  [-54, -48, 23],
  [-26, -48, 24],
  [2, -48, 24],
  [28, -50, 23],
  [50, -58, 22],
  [64, -72, 20],
];

const illumite = form({
  id: 'illumite',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(sp1, 3, 6, false)),
    px('frill', 'head', 2, { surface: 'gel' }, frill([80, -92], 26, 66, 110, 290, 6)),
    px('lantern', 'body', 2, { surface: 'gel' }, ...lantern(-110, -72, 15, 18, -20)),
    px('body', 'body', 3, { ...shell, belly: { fill: 'second', depth: 0.32 } }, ...body(sp1)),
    px('pores', 'body', 4, { surface: 'gel', role: 'hook' }, ...pores(sp1, 2, 7)),
    pc('legs', 'legFN', 5, ...legs(sp1, 2, 7, true)),
    px(
      'feelers',
      'earN',
      5,
      { role: 'feature' },
      ...antenna([
        [82, -118],
        [92, -146],
      ]),
      ...antenna([
        [98, -114],
        [124, -126],
      ]),
    ),
    px('head', 'head', 6, shell, ...head(84, -92, 28)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [88, -101],
      [106, -99],
    ],
    size: 21,
  },
  head: [84, -92],
  mouth: [108, -74],
  center: [-10, -48],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'glowing lantern pores on every indigo tergite plate',
  batch: 'p04',
  k: 0.92,
  dx: 2,
});

/**
 * Stage 2: longer, the front third reared straight up, the tail curled up over the back to hold a
 * big lantern in a burst of rays, the head in a sun halo of glowing palps.
 */
const sp2: P[] = [
  [-120, -170, 13],
  [-134, -134, 17],
  [-128, -94, 22],
  [-106, -60, 26],
  [-72, -48, 28],
  [-36, -48, 30],
  [-4, -54, 30],
  [18, -80, 30],
  [28, -116, 28],
  [32, -152, 26],
  [36, -190, 24],
];

/** The halo: a sun burst of rays behind the head, tipped with glowing palp ends. */
const halo = (x: number, y: number, n: number, len: number) => {
  const out: Prim[] = [frill([x, y], 34, len, -200, 40, n)];
  const step = 240 / n;
  for (const i of [1, 3, 5]) {
    const a = ((-200 + step * (i + 0.5)) * Math.PI) / 180;
    out.push(sub(ci('accent', r1(x + Math.cos(a) * (len - 8)), r1(y + Math.sin(a) * (len - 8)), 9), 0.45));
  }
  return out;
};

const illumipede = form({
  id: 'illumipede',
  family,
  plan: 'myriapod',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(sp2, 4, 6, false, 9)),
    px('halo', 'crest', 2, { surface: 'gel', role: 'feature' }, ...halo(48, -218, 7, 84)),
    px('lantern', 'body', 2, { surface: 'gel' }, ...lantern(-112, -194, 24, 28, 15, 7)),
    px('body', 'body', 3, { ...shell, belly: { fill: 'second', depth: 0.32 } }, ...body(sp2)),
    px('pores', 'body', 4, { surface: 'gel', role: 'hook' }, ...pores(sp2, 2, 9, 9.5, 2)),
    pc(
      'legs',
      'legFN',
      5,
      ...legs(sp2, 3, 6, true, 9),
      ...jointLeg(
        'second',
        [
          [42, -104],
          [62, -100],
          [70, -88],
        ],
        9,
      ),
      ...jointLeg(
        'second',
        [
          [50, -142],
          [70, -140],
          [78, -128],
        ],
        9,
      ),
    ),
    px('head', 'head', 6, shell, ...head(48, -218, 32)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [54, -228],
      [76, -226],
    ],
    size: 24,
  },
  head: [48, -218],
  mouth: [76, -198],
  center: [-30, -80],
  motion: motion('slither', 'strike', 0.5, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'glowing lantern pores on every plate; the front third rears up under a halo of glowing palps',
  batch: 'p04',
  k: 0.76,
  dx: 10,
});

export default {
  provenance: provenance('content/families/illumite/brief.ts', 'p04', 1),
  arts: growingStages([illumite, illumipede], ['illusheen', 16, 1, -4, -1, 'm']),
} satisfies FormArtModule;
