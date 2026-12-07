import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  limb,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rr,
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
    if (seams) out.push(lw(`M${arc(d, t0 + (t1 - t0) * 0.55, a0 + step * 0.18, a1 - step * 0.18, 3).join('L')}`, 0.6));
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
    out.push(sub(rr('base', r1(x0 + w * (i + 0.5)), r1(d.yb - lift), r1(w + 2), h, 5, r1(u > 0 ? -Math.abs(rot) : Math.abs(rot))), 0.5));
  }
  return out;
}

/** Heather: a pink tuft; cotton grass: white puffs on short stems. */
const heather = (x: number, y: number, s: number) =>
  sub(tuft('accent', [x, y], [x + 2, y - 22 * s], 4, 26 * s), 0.45);
const cotton = (x: number, y: number, h: number): Prim[] => [
  ca('second', x, y, x + 2, y - h, 5.6, 5.6),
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
const farLeg = (hip: [number, number], knee: [number, number], ankle: [number, number], t: number, sh: number) =>
  limb({ hip, knee, ankle, thigh: t, shin: sh, fill: 'second', foot: 'paw', footLen: sh * 2.4, toes: 0, haunch: false });

/** Head: a wrinkled neck with a deep fold, a broad head under a heavy brow, a hooked beak and a nostril. */
function head(x: number, y: number, s: number, nx: number, ny: number): Prim[] {
  const P = (dx: number, dy: number) => `${r1(x + dx * s)} ${r1(y + dy * s)}`;
  return [
    ca('second', nx, ny, r1(x - 14 * s), r1(y + 8 * s), r1(19 * s), r1(17 * s)),
    lw(`M${r1(nx + 2)} ${r1(ny - 16 * s)}Q${r1(nx + 12 * s)} ${r1(ny)} ${r1(nx + 2)} ${r1(ny + 16 * s)}`, 0.9),
    lw(`M${r1(nx + 16 * s)} ${r1(ny - 18 * s)}Q${r1(nx + 24 * s)} ${r1(ny - 6 * s)} ${r1(nx + 20 * s)} ${r1(ny + 8 * s)}`, 0.6),
    el('second', x, y, r1(30 * s), r1(24 * s), -6),
    sub(el('second', r1(x + 4 * s), r1(y - 14 * s), r1(22 * s), r1(9 * s), -10), 0.5),
    sub(pa('base', `M${P(14, -10)}Q${P(36, -14)} ${P(40, 4)}Q${P(40, 16)} ${P(32, 18)}Q${P(30, 8)} ${P(14, 10)}Z`), 0.5),
    lw(`M${P(29, -4)}Q${P(31, -2)} ${P(33, -4)}`, 1.2),
    lw(`M${P(6, 12)}Q${P(18, 6)} ${P(31, 13)}`, 0.8),
    lw(`M${P(-22, 4)}Q${P(-14, 10)} ${P(-6, 6)}`, 0.6),
  ];
}

const legsPiece = {
  surface: 'matte',
  marking: { kind: 'spots', fill: 'base', n: 5, size: 0.12, seed: 4 },
} as const;

const d1: Dome = { cx: -10, yb: -40, a: 92, b: 82 };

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
    pc('tail', 'tail1', 2, po('second', -90, -40, -112, -18, -84, -24)),
    px('head', 'head', 2, { surface: 'matte' }, ...head(92, -66, 1.1, 56, -48)),
    px(
      'legs',
      'legFN',
      3,
      legsPiece,
      ...leg([60, -44], [66, -28], [64, -14], 16, 12),
      ...leg([-40, -44], [-44, -28], [-40, -14], 16, 12),
    ),
    px(
      'shell',
      'body',
      4,
      { surface: 'matte', role: 'hook' },
      pa('base', `M${at(d1, 1.04, 180)}L${arc(d1, 1.04, 180, 0, 8).join('L')}Z`),
      ...scutes(d1, 0.66, 1.03, 160, 20, 4),
      ...scutes(d1, 0.2, 0.66, 165, 15, 3),
      ...rim(d1, 7, 20),
    ),
    px(
      'tufts',
      'crest',
      5,
      { surface: 'fur' },
      heather(-40, -114, 0.95),
      heather(14, -118, 0.8),
      heather(56, -92, 0.7),
      ...cotton(-14, -118, 20),
      ...cotton(-74, -86, 14),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [92, -68],
      [108, -69],
    ],
    size: 19,
    iris: 'base',
    lidFill: 'second',
  },
  head: [92, -66],
  mouth: [126, -56],
  center: [-10, -72],
  dx: -4,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'legs', 'claws', 'beak', 'tail'],
  hook: 'a domed tortoise shell whose scutes are cut peat blocks, topped with heather and cotton grass',
});

/** A standing stone: a tall grey slab, slightly leaning, with a weathering seam. */
const stone = (x: number, y: number, w: number, h: number, rot: number): Prim[] => [
  rr('second', x, y, w, h, 5, rot),
  lw(`M${r1(x - w * 0.2)} ${r1(y - h * 0.3)}L${r1(x + w * 0.1)} ${r1(y + h * 0.1)}`, 0.6),
];

/** Low lichen-spotted rim stones: rounded grey boulders bedded along the barrow's foot. */
const low = (x: number, y: number, rx: number, ry: number, rot: number) => sub(el('second', x, y, rx, ry, rot), 0.5);

/** Turf over the barrow's edge: a heather fringe hanging in pointed tufts over the rim. */
function turf(x0: number, x1: number, y: number, n: number): Prim {
  const st = (x1 - x0) / n;
  let dd = `M${x0} ${y + 6}Q${x0 + 6} ${y - 10} ${x0 + 20} ${y - 12}L${x1 - 20} ${y - 12}Q${x1 - 6} ${y - 10} ${x1} ${y + 6}`;
  for (let i = n - 1; i >= 0; i--) {
    const x = x0 + i * st;
    dd += `Q${r1(x + st * 0.8)} ${y + 4} ${r1(x + st * 0.5)} ${y + 12}Q${r1(x + st * 0.25)} ${y + 2} ${r1(x)} ${y + 6}`;
  }
  return sub(pa('accent', `${dd}Z`), 0.45);
}

const d2: Dome = { cx: -6, yb: -46, a: 102, b: 122 };

const quagbarrow = form({
  id: 'quagbarrow',
  family,
  batch: 'P07',
  plan: 'shelled',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...farLeg([48, -46], [52, -30], [52, -16], 17, 14),
      ...farLeg([-64, -46], [-70, -30], [-68, -16], 17, 14),
    ),
    pc('tail', 'tail1', 2, po('second', -96, -44, -122, -20, -90, -26)),
    px(
      'stones',
      'crest',
      2,
      { surface: 'stone', role: 'feature' },
      ...stone(-42, -178, 30, 58, -8),
      ...stone(-2, -192, 34, 68, 2),
      ...stone(40, -172, 28, 50, 10),
    ),
    px('head', 'head', 3, { surface: 'matte' }, ...head(104, -70, 1.2, 66, -52)),
    px(
      'legs',
      'legFN',
      4,
      legsPiece,
      ...leg([66, -48], [74, -30], [72, -16], 20, 15),
      ...leg([-42, -48], [-48, -30], [-44, -16], 20, 15),
    ),
    px(
      'shell',
      'body',
      5,
      { surface: 'matte', role: 'hook' },
      pa('base', `M${at(d2, 1, 180)}L${arc(d2, 1, 180, 0, 10).join('L')}Z`),
      lw(`M${arc(d2, 0.86, 150, 40, 5).join('L')}`, 0.8),
      lw(`M${arc(d2, 0.7, 165, 95, 4).join('L')}`, 0.7),
      lw(`M${arc(d2, 0.68, 80, 20, 4).join('L')}`, 0.7),
      lw(`M${arc(d2, 0.5, 150, 60, 4).join('L')}`, 0.6),
      lw(`M${arc(d2, 0.36, 120, 30, 3).join('L')}`, 0.6),
      ...rim(d2, 7, 22),
      turf(-100, 88, -64, 9),
    ),
    px(
      'rimstones',
      'legBN',
      6,
      { surface: 'stone', marking: { kind: 'spots', fill: 'extra', n: 6, size: 0.18, seed: 3 } },
      low(-92, -14, 18, 13, -10),
      low(-8, -12, 16, 11, 0),
      low(94, -14, 16, 12, 12),
    ),
    px(
      'tufts',
      'crest',
      7,
      { surface: 'fur' },
      heather(-70, -134, 0.9),
      heather(64, -126, 0.8),
      ...cotton(-30, -162, 16),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [104, -72],
      [122, -73],
    ],
    size: 22,
    iris: 'base',
    lidFill: 'second',
  },
  head: [104, -70],
  mouth: [146, -58],
  center: [-10, -100],
  k: 0.88,
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['shell', 'legs', 'claws', 'beak', 'tail'],
  hook: 'a turfed barrow with earth strata on a peat-block rim, crowned with standing stones',
});

export default {
  provenance: provenance('content/families/quagback/brief.ts', 'P07', 1),
  arts: [quagback, quagbarrow],
} satisfies FormArtModule;
