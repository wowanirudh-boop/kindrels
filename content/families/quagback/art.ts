import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  el,
  form,
  hemBand,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rr,
  spadeClaws,
  strata,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'quagback';
/** Peat brown, lichen-grey skin and stone, heather pink, cotton-grass white. */
const palette = { base: '#6E5038', second: '#A39E88', accent: '#B0569A', extra: '#F3F0E4' };
const r1 = (v: number) => Math.round(v * 10) / 10;

type Dome = { cx: number; yb: number; a: number; b: number };
/** A point on the dome at radius fraction t and angle th (degrees, 0 = front, 90 = top). */
const at = (d: Dome, t: number, th: number) => {
  const r = (th * Math.PI) / 180;
  return `${r1(d.cx + d.a * t * Math.cos(r))} ${r1(d.yb - d.b * t * Math.sin(r))}`;
};
/** An arc along the dome at t from angle th0 to th1, as path segments. */
const arc = (d: Dome, t: number, th0: number, th1: number, n = 4) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) pts.push(at(d, t, th0 + ((th1 - th0) * i) / n));
  return pts;
};

/** A ring of cut-peat scutes between t0 and t1, split into n blocks, each with a spade seam on the curve. */
function scutes(d: Dome, t0: number, t1: number, th0: number, th1: number, n: number, seams = true): Prim[] {
  const out: Prim[] = [];
  const step = (th1 - th0) / n;
  for (let i = 0; i < n; i++) {
    const a0 = th0 + step * i;
    const a1 = a0 + step;
    const o = arc(d, t1, a0, a1);
    const inn = arc(d, t0, a1, a0);
    out.push(sub(pa('base', `M${o.join('L')}L${inn.join('L')}Z`), 0.5));
    if (seams)
      out.push(lw(`M${arc(d, t0 + (t1 - t0) * 0.55, a0 + step * 0.18, a1 - step * 0.18, 3).join('L')}`, 0.6));
  }
  return out;
}

/** The marginal rim: n peat blocks along the shell's lower edge, the ends flaring up. */
function rim(d: Dome, n: number, h: number): Prim[] {
  const out: Prim[] = [];
  const x0 = d.cx - d.a - 6;
  const w = (2 * d.a + 12) / n;
  for (let i = 0; i < n; i++) {
    const u = -1 + (2 * (i + 0.5)) / n;
    const lift = u ** 4 * 16;
    const rot = 4 * u ** 3 * 16 * (u > 0 ? -1 : 1) * 0.9;
    out.push(
      sub(
        rr(
          'base',
          r1(x0 + w * (i + 0.5)),
          r1(d.yb - lift),
          r1(w + 2),
          h,
          5,
          r1(u > 0 ? -Math.abs(rot) : Math.abs(rot)),
        ),
        0.5,
      ),
    );
  }
  return out;
}

/** Heather: a pink tuft; cotton grass: white puffs on short stems. */
const heather = (x: number, y: number, s: number) =>
  sub(tuft('accent', [x, y], [x + 2, y - 22 * s], 4, 26 * s), 0.45);
const cotton = (x: number, y: number, h: number, r = 6.4): Prim[] => [
  ca('second', x, y, x + 2, y - h, r, r),
  sub(tuft('extra', [x + 2, y - h + 4], [x + 4, y - h - 18], 3, 18), 0.4),
];

/** A scaly clawed leg (grey), with a scale seam above the foot. */
const leg = (
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  t: number,
  sh: number,
) => [
  ...limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: sh,
    fill: 'second',
    foot: 'paw',
    footLen: sh * 2.4,
    toes: 2,
    claws: 'base',
    haunch: false,
  }),
  lw(
    `M${r1(ankle[0] - sh * 0.8)} ${r1(ankle[1] - 8)}Q${ankle[0]} ${r1(ankle[1] - 3)} ${r1(ankle[0] + sh * 0.8)} ${r1(ankle[1] - 8)}`,
    0.6,
  ),
];

/** A far-side leg: thigh, shin and a plain foot. */
const farLeg = (
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  t: number,
  sh: number,
) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: sh,
    fill: 'second',
    foot: 'paw',
    footLen: sh * 2.4,
    toes: 0,
    haunch: false,
  });

/** Head: a wrinkled neck with a deep fold, a broad head under a heavy brow, a hooked beak and a nostril. */
function head(x: number, y: number, s: number, nx: number, ny: number): Prim[] {
  const P = (dx: number, dy: number) => `${r1(x + dx * s)} ${r1(y + dy * s)}`;
  return [
    ca('second', nx, ny, r1(x - 14 * s), r1(y + 8 * s), r1(19 * s), r1(17 * s)),
    lw(
      `M${r1(nx + 2)} ${r1(ny - 16 * s)}Q${r1(nx + 12 * s)} ${r1(ny)} ${r1(nx + 2)} ${r1(ny + 16 * s)}`,
      0.9,
    ),
    lw(
      `M${r1(nx + 16 * s)} ${r1(ny - 18 * s)}Q${r1(nx + 24 * s)} ${r1(ny - 6 * s)} ${r1(nx + 20 * s)} ${r1(ny + 8 * s)}`,
      0.6,
    ),
    el('second', x, y, r1(30 * s), r1(24 * s), -6),
    sub(el('second', r1(x + 4 * s), r1(y - 14 * s), r1(22 * s), r1(9 * s), -10), 0.5),
    sub(
      pa(
        'base',
        `M${P(14, -10)}Q${P(36, -14)} ${P(40, 4)}Q${P(40, 16)} ${P(32, 18)}Q${P(30, 8)} ${P(14, 10)}Z`,
      ),
      0.5,
    ),
    lw(`M${P(29, -4)}Q${P(31, -2)} ${P(33, -4)}`, 1.2),
    lw(`M${P(6, 12)}Q${P(18, 6)} ${P(31, 13)}`, 0.8),
    lw(`M${P(-22, 4)}Q${P(-14, 10)} ${P(-6, 6)}`, 0.6),
  ];
}

/** Terra cue: the grey legs are caked to the knee in peat, a jagged crust (replaces lichen spots). */
const legsPiece = { surface: 'matte' } as const;
const mud = (x0: number, x1: number, y: number, h: number) =>
  hemBand('base', x0, x1, y, 40, { n: 8, h, jag: true });

const d1: Dome = { cx: -14, yb: -40, a: 82, b: 68 };

const quagback = form({
  id: 'quagback',
  family,
  batch: 'P07',
  plan: 'shelled',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...farLeg([40, -42], [44, -26], [44, -14], 13, 11),
      ...farLeg([-60, -42], [-64, -26], [-62, -14], 13, 11),
    ),
    pc('tail', 'tail1', 2, po('second', -82, -40, -100, -18, -76, -24)),
    px('head', 'head', 2, { surface: 'matte' }, ...head(84, -66, 1.2, 50, -46)),
    px(
      'legs',
      'legFN',
      3,
      legsPiece,
      ...leg([60, -44], [66, -28], [64, -14], 16, 12),
      ...leg([-40, -44], [-44, -28], [-40, -14], 16, 12),
      mud(-64, 96, -26, 8),
      ...spadeClaws('extra', [76, -12], 24, { n: 2, angle: 8 }),
    ),
    px(
      'shell',
      'body',
      4,
      { surface: 'matte', role: 'hook' },
      pa('base', `M${at(d1, 1.04, 180)}L${arc(d1, 1.04, 180, 0, 8).join('L')}Z`),
      ...scutes(d1, 0.66, 1.03, 160, 20, 4),
      ...scutes(d1, 0.2, 0.66, 165, 15, 3),
      // A grey stone stratum laid over the peat scutes (a sub-part, so it reads above their seams).
      ...strata('second', -88, 60, [-66], 12).map((q) => sub({ ...q, mark: false }, 0.5)),
      ...rim(d1, 7, 20),
    ),
    px(
      'tufts',
      'crest',
      5,
      { surface: 'fur' },
      heather(-42, -98, 0.95),
      heather(12, -102, 0.8),
      heather(50, -82, 0.7),
      ...cotton(-16, -102, 28),
      ...cotton(-72, -76, 18),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [86, -70],
      [100, -71],
    ],
    size: 19,
    iris: 'base',
    lidFill: 'second',
  },
  head: [84, -66],
  mouth: [122, -54],
  center: [-10, -72],
  dx: -4,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'legs', 'claws', 'beak', 'tail'],
  hook: 'a domed tortoise shell whose scutes are cut peat blocks, topped with heather and cotton grass',
});

/** A cut peat block standing on end (one of the stook on the crown), with a spade seam. */
const peat = (x: number, y: number, w: number, h: number, rot: number): Prim[] => [
  sub(rr('base', x, y, w, h, 4, rot), 0.5),
  lw(`M${r1(x - w * 0.3)} ${r1(y - h * 0.18)}L${r1(x + w * 0.3)} ${r1(y - h * 0.1)}`, 0.6),
];

/** Turf over the barrow's edge: a heather fringe hanging in pointed tufts over the rim. */
function turf(x0: number, x1: number, y: number, n: number): Prim {
  const st = (x1 - x0) / n;
  let dd = `M${x0} ${y + 6}Q${x0 + 6} ${y - 10} ${x0 + 20} ${y - 12}L${x1 - 20} ${y - 12}Q${x1 - 6} ${y - 10} ${x1} ${y + 6}`;
  for (let i = n - 1; i >= 0; i--) {
    const x = x0 + i * st;
    dd += `Q${r1(x + st * 0.8)} ${y + 4} ${r1(x + st * 0.5)} ${y + 12}Q${r1(x + st * 0.25)} ${y + 2} ${r1(x)} ${y + 6}`;
  }
  return sub(pa('base', `${dd}Z`), 0.45);
}

/** A heather blanket over the crown of the mound: a pink cap with a scalloped lower edge. */
function blanket(d: Dome, t: number, th0: number, th1: number, n: number): Prim {
  const top = arc(d, 1.05, th0, th1, 8);
  let dd = `M${top.join('L')}`;
  const lo = arc(d, t, th1, th0, n);
  for (let i = 0; i < lo.length; i++) {
    const [x, y] = (lo[i] as string).split(' ').map(Number) as [number, number];
    dd += i === 0 ? `L${x} ${y}` : `Q${r1(x + (i % 2 ? 0 : 6))} ${r1(y + 12)} ${x} ${y}`;
  }
  return mk(pa('accent', `${dd}Z`));
}

const d2: Dome = { cx: -10, yb: -74, a: 100, b: 124 };

const quagbarrow = form({
  id: 'quagbarrow',
  family,
  batch: 'ART2-C',
  plan: 'shelled',
  cls: 'l',
  palette,
  pieces: [
    // Raised high on straight pillar legs: the barrow walks.
    pc(
      'legsF',
      'legFF',
      1,
      ...farLeg([46, -78], [48, -46], [48, -16], 19, 16),
      ...farLeg([-72, -78], [-74, -46], [-72, -16], 19, 16),
    ),
    pc('tail', 'tail1', 2, po('second', -104, -80, -120, -56, -96, -60)),
    px(
      'stook',
      'crest',
      2,
      { surface: 'matte', role: 'feature' },
      ...peat(-30, -206, 24, 50, 18),
      ...peat(10, -206, 24, 50, -18),
      ...peat(-10, -214, 24, 56, 0),
    ),
    px(
      'head',
      'head',
      3,
      { surface: 'matte' },
      // A long wrinkled neck reaching forward and up, the head under a heavy horned brow crest.
      ...head(136, -134, 1.4, 66, -100),
      sub(
        pa('base', 'M100 -148Q118 -174 158 -164Q166 -160 162 -154Q140 -152 124 -146Q108 -142 100 -148Z'),
        0.5,
      ),
      lw('M76 -112Q84 -100 78 -88', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      legsPiece,
      ...leg([64, -80], [68, -48], [68, -16], 22, 18),
      ...leg([-50, -80], [-52, -48], [-50, -16], 22, 18),
      mud(-74, 100, -42, 10),
      ...spadeClaws('extra', [86, -15], 34, { n: 2, angle: 8 }),
    ),
    px(
      'shell',
      'body',
      5,
      { surface: 'matte', role: 'hook' },
      pa('base', `M${at(d2, 1, 180)}L${arc(d2, 1, 180, 0, 10).join('L')}Z`),
      blanket(d2, 0.74, 140, 40, 6),
      lw(`M${arc(d2, 0.86, 168, 150, 2).join('L')}`, 0.8),
      lw(`M${arc(d2, 0.86, 30, 12, 2).join('L')}`, 0.8),
      ...strata('second', -110, 92, [-112], 13, 5),
      ...rim(d2, 7, 22),
      turf(-106, 90, -94, 9),
    ),
    px(
      'tufts',
      'crest',
      7,
      { surface: 'fur' },
      heather(-74, -154, 0.9),
      heather(56, -150, 0.8),
      ...cotton(-50, -178, 20, 7),
      ...cotton(40, -176, 16, 7),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [138, -140],
      [155, -141],
    ],
    size: 25,
    iris: 'base',
    lidFill: 'second',
  },
  head: [136, -134],
  mouth: [182, -120],
  center: [-10, -120],
  k: 0.74,
  dx: -16,
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['shell', 'legs', 'claws', 'beak', 'tail'],
  hook: 'a walking bog barrow on straight pillar legs: a heather-blanketed peat mound with earth strata, a peat stook on its crown and a long neck under a heavy brow hood',
});

export default {
  provenance: provenance('content/families/quagback/brief.ts', 'ART2-C', 1),
  arts: growingStages([quagback, quagbarrow], ['quagplate', 18, 0.9254, 1, 0, 'm']),
} satisfies FormArtModule;
