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

/** A course of cut peat blocks: `n` rounded blocks between x0 and x1, each with a spade-cut seam. */
function course(x0: number, x1: number, y: number, h: number, n: number, cuts = true): Prim[] {
  const w = (x1 - x0) / n;
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const cx = x0 + w * (i + 0.5);
    out.push(sub(rr('base', r1(cx), r1(y + (i % 2) * 1.5), r1(w + 2), h, 5, i % 2 ? 3 : -2), 0.5));
    if (cuts && i % 2 === 0)
      out.push(lw(`M${r1(cx - w * 0.28)} ${r1(y - h * 0.18)}L${r1(cx + w * 0.22)} ${r1(y - h * 0.18)}`, 0.6));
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
    toes: 3,
    claws: 'base',
    haunch: false,
  }),
  lw(
    `M${r1(ankle[0] - sh * 0.8)} ${r1(ankle[1] - 8)}Q${ankle[0]} ${r1(ankle[1] - 3)} ${r1(ankle[0] + sh * 0.8)} ${r1(ankle[1] - 8)}`,
    0.6,
  ),
];

/** Head: a neck, a round head and a hooked peat-dark beak with a mouth seam. */
function head(x: number, y: number, s: number, nx: number, ny: number): Prim[] {
  return [
    ca('second', nx, ny, x - 8 * s, y + 6 * s, 15 * s, 14 * s),
    el('second', x, y, 24 * s, 20 * s, -8),
    sub(
      pa(
        'base',
        `M${r1(x + 10 * s)} ${r1(y - 12 * s)}Q${r1(x + 34 * s)} ${r1(y - 12 * s)} ${r1(x + 36 * s)} ${r1(y + 6 * s)}Q${r1(x + 34 * s)} ${r1(y + 14 * s)} ${r1(x + 28 * s)} ${r1(y + 14 * s)}Q${r1(x + 22 * s)} ${r1(y + 6 * s)} ${r1(x + 10 * s)} ${r1(y + 8 * s)}Z`,
      ),
      0.5,
    ),
    lw(
      `M${r1(x + 4 * s)} ${r1(y + 9 * s)}Q${r1(x + 16 * s)} ${r1(y + 4 * s)} ${r1(x + 28 * s)} ${r1(y + 8 * s)}`,
      0.7,
    ),
  ];
}

const legsPiece = {
  surface: 'matte',
  marking: { kind: 'spots', fill: 'base', n: 5, size: 0.12, seed: 4 },
} as const;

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
      ...leg([42, -42], [46, -26], [46, -14], 14, 11),
      ...leg([-58, -42], [-62, -26], [-60, -14], 14, 11),
    ),
    pc('tail', 'tail1', 2, po('second', -88, -34, -104, -14, -82, -18)),
    px('head', 'head', 2, { surface: 'matte' }, ...head(84, -76, 1.25, 52, -46)),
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
      ...course(-98, 78, -48, 32, 4),
      ...course(-78, 58, -80, 32, 3),
      ...course(-54, 34, -112, 32, 2),
    ),
    px(
      'tufts',
      'crest',
      5,
      { surface: 'fur' },
      heather(-36, -126, 1),
      heather(12, -126, 0.85),
      heather(48, -94, 0.7),
      ...cotton(-12, -124, 22),
      ...cotton(-66, -94, 16),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [86, -80],
      [104, -82],
    ],
    size: 20,
    iris: 'base',
    lidFill: 'second',
  },
  head: [84, -76],
  mouth: [124, -68],
  center: [-10, -78],
  dx: -4,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'legs', 'claws', 'beak', 'tail'],
  hook: 'a stepped shell of cut peat blocks topped with heather and cotton grass',
});

/** A standing stone: a tall grey slab, slightly leaning, with a weathering seam. */
const stone = (x: number, y: number, w: number, h: number, rot: number): Prim[] => [
  rr('second', x, y, w, h, 5, rot),
  lw(`M${r1(x - w * 0.2)} ${r1(y - h * 0.3)}L${r1(x + w * 0.1)} ${r1(y + h * 0.1)}`, 0.6),
];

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
      ...leg([48, -44], [52, -28], [52, -16], 18, 14),
      ...leg([-62, -44], [-68, -28], [-66, -16], 18, 14),
    ),
    pc('tail', 'tail1', 2, po('second', -96, -36, -122, -18, -92, -20)),
    px(
      'stones',
      'crest',
      2,
      { surface: 'stone', role: 'feature' },
      ...stone(-46, -164, 28, 54, -8),
      ...stone(-2, -178, 32, 66, 2),
      ...stone(40, -158, 26, 46, 10),
    ),
    px('head', 'head', 3, { surface: 'matte' }, ...head(100, -78, 1.15, 64, -50)),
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
      pa('base', 'M-96 -70C-96 -124 -50 -150 -4 -150C46 -150 84 -120 84 -70Z'),
      ...course(-104, 92, -48, 32, 5),
      lw('M-56 -112Q-14 -126 36 -114', 0.8),
      lw('M-86 -84Q-30 -98 14 -92', 0.7),
      lw('M30 -96Q56 -98 78 -86', 0.7),
    ),
    px(
      'tufts',
      'crest',
      6,
      { surface: 'fur' },
      heather(-74, -98, 0.9),
      heather(62, -100, 0.9),
      heather(-24, -142, 0.8),
      ...cotton(18, -144, 16),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [104, -82],
      [122, -84],
    ],
    size: 22,
    iris: 'base',
    lidFill: 'second',
  },
  head: [100, -78],
  mouth: [136, -70],
  center: [-10, -90],
  k: 0.9,
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['shell', 'legs', 'claws', 'beak', 'tail'],
  hook: 'a barrow of peat and turf on a peat-block rim, crowned with standing stones',
});

export default {
  provenance: provenance('content/families/quagback/brief.ts', 'P07', 1),
  arts: [quagback, quagbarrow],
} satisfies FormArtModule;
