import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'dipotter';
/** Lake-blue fur, pale ice-blue blaze and muzzle, navy webs, glacier-blue inner ears. */
const palette = { base: '#3D74C2', second: '#CFE6F5', accent: '#1E3A6B', extra: '#8FC3E8' };
const fur = { surface: 'fur' } as const;
type P = [number, number, number];
type XY = [number, number];

/** A forepaw: haunch, shin and a dark webbed paw with four toes and pale claws. */
const paw = (hip: XY, knee: XY, ankle: XY, t: number, len: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.75,
    fill: 'base',
    foot: 'paw',
    footFill: 'accent',
    footLen: len,
    toes: 4,
    claws: 'second',
  });

/** A folded hind leg with a long webbed foot pointing back, clawed, beside the tail root. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number, len: number) =>
  px(
    'hind',
    'tail1',
    4,
    fur,
    ...limb({
      hip,
      knee,
      ankle,
      thigh: t,
      shin: t * 0.9,
      fill: 'base',
      foot: 'paw',
      footFill: 'accent',
      footLen: len,
      toes: 4,
      claws: 'second',
      dir: -1,
    }),
  );

/** The body: one tube from the otter tail tip to the neck, with fur-flow lines along the back. */
const body = (pts: P[], flow: string[], sh: number[], hp: number[], blaze?: Prim) =>
  px(
    'body',
    'body',
    3,
    { ...fur, belly: { fill: 'second', depth: 0.24 } },
    pa('base', tube(pts)),
    ...(blaze ? [mk(blaze)] : []),
    sub(el('base', sh[0] ?? 0, sh[1] ?? 0, sh[2] ?? 20, sh[3] ?? 20, sh[4] ?? 0), 0.45),
    sub(el('base', hp[0] ?? 0, hp[1] ?? 0, hp[2] ?? 20, hp[3] ?? 20, hp[4] ?? 0), 0.45),
    ...flow.map((d) => lw(d, 0.6)),
  );

/** Small round ears set back on the sides of the head, with glacier-blue insides. */
const ears = (cx: number, cy: number, r: number) =>
  px(
    'ears',
    'earN',
    4,
    fur,
    ci('base', cx + r * 0.2, cy - r * 0.76, r * 0.27),
    ci('base', cx - r * 0.6, cy - r * 0.62, r * 0.3),
    sub(ci('extra', cx - r * 0.58, cy - r * 0.6, r * 0.22), 0.4),
  );

/** The otter head: broad flat skull, cheek fluff, a long pale muzzle with a navy nose; no whiskers. */
const head = (cx: number, cy: number, r: number) =>
  px(
    'head',
    'head',
    6,
    fur,
    el('base', cx + r * 0.08, cy, r * 1.16, r * 0.8, -4),
    sub(tuft('base', [cx - r * 0.6, cy + r * 0.4], [cx - r * 0.85, cy + r * 0.95], 3, r * 0.8), 0.45),
    sub(el('second', cx + r * 0.52, cy + r * 0.6, r * 0.46, r * 0.34, -6), 0.45),
    ...muzzle('second', cx + r * 0.9, cy + r * 0.24, r * 0.6, r * 0.38, { rot: -6 }),
    sub(el('accent', cx + r * 1.32, cy + r * 0.08, Math.max(11, r * 0.22), Math.max(8, r * 0.16)), 0.4),
  );

const flow = (...d: string[]) => d;

const dipotter = form({
  id: 'dipotter',
  family,
  plan: 'pinniped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('pawF', 'legFF', 2, ...paw([34, -62], [24, -34], [50, -12], 14, 34)),
    body(
      [
        [-138, -7, 6],
        [-112, -13, 12],
        [-84, -24, 24],
        [-48, -40, 38],
        [-6, -50, 44],
        [30, -62, 38],
        [50, -86, 30],
      ],
      flow(
        'M-74 -56Q-36 -80 6 -82',
        'M-104 -24Q-80 -36 -60 -44',
        'M-20 -74Q4 -78 22 -70',
        'M-96 -18Q-70 -20 -50 -30',
      ),
      [30, -72, 26, 20, -30],
      [-56, -42, 28, 20, -15],
    ),
    hind([-70, -34], [-80, -22], [-92, -11], 11, 36),
    ears(78, -112, 40),
    px('paw', 'legFN', 5, { ...fur, role: 'hook' }, ...paw([54, -68], [42, -36], [70, -12], 14, 42)),
    head(78, -112, 40),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [78, -124],
      [100, -126],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [78, -112],
  mouth: [118, -96],
  center: [-14, -52],
  motion: motion('breathe', 'slam', 0.4, 0.035),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a round otter pup on big clawed webbed forepaws',
  batch: 'p03',
  k: 0.84,
  dx: 2,
});

const diptarn = form({
  id: 'diptarn',
  family,
  plan: 'pinniped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('pawF', 'legFF', 2, ...paw([30, -80], [22, -44], [56, -12], 14, 36)),
    body(
      [
        [-164, -7, 6],
        [-134, -13, 12],
        [-100, -22, 20],
        [-56, -34, 32],
        [-6, -46, 38],
        [36, -74, 36],
        [56, -116, 30],
        [62, -142, 26],
      ],
      flow(
        'M-90 -44Q-46 -62 -2 -70',
        'M-130 -20Q-110 -28 -92 -36',
        'M14 -84Q30 -100 40 -124',
        'M-120 -14Q-100 -16 -80 -24',
      ),
      [36, -90, 26, 22, -55],
      [-70, -36, 30, 18, -12],
      lf('second', 40, -40, 74, -150, 34, -6),
    ),
    hind([-88, -30], [-98, -20], [-110, -10], 13, 38),
    ears(82, -160, 32),
    px('paw', 'legFN', 5, { ...fur, role: 'hook' }, ...paw([52, -92], [44, -48], [80, -12], 15, 44)),
    head(82, -160, 32),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [82, -170],
      [100, -172],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [82, -160],
  mouth: [116, -146],
  center: [-14, -60],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a sleek otter-seal raised on clawed webbed forepaws, with an ice-blue chest blaze',
  batch: 'p03',
  k: 0.76,
  dx: 6,
});

const dipmoraine = form({
  id: 'dipmoraine',
  family,
  plan: 'pinniped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('pawF', 'legFF', 2, ...paw([30, -92], [20, -50], [56, -14], 17, 42)),
    body(
      [
        [-162, -8, 7],
        [-130, -16, 14],
        [-94, -28, 26],
        [-54, -44, 42],
        [0, -58, 52],
        [42, -84, 50],
        [62, -126, 40],
        [70, -152, 34],
      ],
      flow(
        'M-80 -70Q-36 -100 10 -104',
        'M-126 -24Q-104 -36 -84 -46',
        'M-40 -98Q-14 -110 10 -112',
        'M-118 -16Q-96 -18 -74 -28',
      ),
      [34, -100, 32, 28, -45],
      [-64, -48, 36, 24, -12],
    ),
    px(
      'ruff',
      'body',
      4,
      { ...fur, role: 'feature' },
      tuft('second', [56, -150], [24, -96], 4, 50),
      sub(tuft('second', [64, -146], [60, -78], 5, 56), 0.45),
      sub(tuft('second', [80, -140], [100, -84], 4, 44), 0.45),
    ),
    hind([-86, -40], [-98, -26], [-112, -13], 14, 44),
    ears(88, -180, 36),
    px('paw', 'legFN', 5, { ...fur, role: 'hook' }, ...paw([56, -106], [46, -56], [90, -14], 19, 52)),
    head(88, -180, 36),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [88, -192],
      [110, -194],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [88, -180],
  mouth: [126, -164],
  center: [-14, -70],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a big otter-seal on clawed webbed forepaws, with a thick ruff of wet ice-blue fur',
  batch: 'p03',
  k: 0.74,
  dx: 6,
});

export default {
  provenance: provenance('content/families/dipotter/brief.ts', 'p03', 1),
  arts: [dipotter, diptarn, dipmoraine],
} satisfies FormArtModule;
