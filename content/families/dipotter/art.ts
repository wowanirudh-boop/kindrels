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
  po,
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

/** Stage 1: a round, chubby pup with a big head, propped on stubby clawed webbed paws. */
const dipotter = form({
  id: 'dipotter',
  family,
  plan: 'pinniped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('pawF', 'legFF', 2, ...paw([30, -58], [22, -32], [44, -12], 15, 32)),
    body(
      [
        [-98, -9, 7],
        [-82, -15, 14],
        [-60, -30, 32],
        [-28, -50, 50],
        [6, -58, 50],
        [30, -72, 40],
        [44, -92, 30],
      ],
      flow('M-60 -66Q-30 -92 6 -96', 'M-84 -22Q-70 -32 -54 -40', 'M-74 -16Q-56 -18 -40 -28'),
      [26, -74, 28, 22, -30],
      [-40, -46, 32, 24, -15],
    ),
    hind([-54, -30], [-64, -20], [-76, -10], 12, 32),
    ears(72, -104, 44),
    px('paw', 'legFN', 5, { ...fur, role: 'hook' }, ...paw([48, -62], [40, -34], [62, -12], 16, 38)),
    head(72, -104, 44),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [72, -118],
      [96, -120],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [72, -104],
  mouth: [116, -88],
  center: [-14, -52],
  motion: motion('breathe', 'slam', 0.4, 0.035),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a round otter pup with a big head on stubby clawed webbed forepaws',
  batch: 'p03',
  k: 0.9,
  dx: -8,
});

/** Stage 2: stands upright on its hind feet like a sentinel, propped on its tail, forepaws up. */
const diptarn = form({
  id: 'diptarn',
  family,
  plan: 'pinniped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('pawF', 'legFF', 2, ...paw([16, -150], [40, -136], [48, -116], 13, 30)),
    px(
      'hindF',
      'legBF',
      2,
      fur,
      ...limb({
        hip: [-30, -46],
        knee: [-4, -30],
        ankle: [-18, -12],
        thigh: 16,
        shin: 13,
        fill: 'base',
        foot: 'paw',
        footFill: 'accent',
        footLen: 40,
        toes: 4,
      }),
    ),
    body(
      [
        [-124, -7, 6],
        [-96, -13, 12],
        [-62, -21, 20],
        [-30, -36, 34],
        [-12, -84, 40],
        [0, -134, 34],
        [10, -176, 26],
      ],
      flow('M-30 -110Q-34 -80 -40 -52', 'M-100 -16Q-80 -20 -62 -26', 'M-18 -160Q-24 -140 -26 -118'),
      [4, -146, 24, 30, -80],
      [-24, -48, 34, 26, -40],
      lf('second', 14, -56, 24, -176, 34, -4),
    ),
    px(
      'hind',
      'legBN',
      4,
      fur,
      ...limb({
        hip: [-16, -50],
        knee: [12, -32],
        ankle: [0, -12],
        thigh: 18,
        shin: 15,
        fill: 'base',
        foot: 'paw',
        footFill: 'accent',
        footLen: 46,
        toes: 4,
      }),
    ),
    ears(22, -196, 38),
    px('paw', 'legFN', 5, { ...fur, role: 'hook' }, ...paw([24, -144], [52, -126], [62, -104], 15, 36)),
    head(22, -196, 38),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [22, -210],
      [44, -212],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [22, -196],
  mouth: [60, -184],
  center: [-14, -90],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a sleek otter-seal standing upright on its hind feet, clawed webbed forepaws held up over an ice-blue chest blaze',
  batch: 'p03',
  k: 0.94,
  dx: 14,
});

/** Stage 3: a huge, heavy otter-seal lying in wait, head up, its humped back crusted with moraine stones. */
const dipmoraine = form({
  id: 'dipmoraine',
  family,
  plan: 'pinniped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('pawF', 'legFF', 2, ...paw([70, -70], [96, -40], [114, -14], 17, 44)),
    body(
      [
        [-150, -8, 7],
        [-128, -16, 16],
        [-96, -32, 36],
        [-50, -56, 58],
        [0, -72, 68],
        [48, -76, 58],
        [80, -88, 44],
        [96, -104, 34],
      ],
      flow('M-120 -30Q-100 -46 -80 -58', 'M-112 -20Q-92 -22 -72 -32', 'M-20 -80Q10 -96 40 -94'),
      [62, -84, 34, 30, -20],
      [-74, -46, 38, 28, -16],
    ),
    px(
      'crust',
      'body',
      3,
      { surface: 'stone', role: 'feature' },
      po('accent', -98, -80, -92, -100, -72, -104, -62, -90, -72, -76),
      po('accent', -58, -112, -48, -134, -22, -140, -10, -122, -26, -108),
      po('accent', -6, -134, 6, -158, 32, -154, 38, -134, 18, -126),
      po('accent', 40, -126, 54, -144, 76, -134, 76, -114, 56, -112),
      lw('M-36 -136L-30 -116', 0.6),
      lw('M18 -154L20 -132', 0.6),
    ),
    px(
      'ruff',
      'body',
      4,
      { ...fur, role: 'feature' },
      tuft('second', [88, -120], [66, -70], 4, 50),
      sub(tuft('second', [100, -114], [102, -62], 4, 42), 0.45),
    ),
    hind([-96, -36], [-108, -24], [-122, -11], 15, 44),
    ears(126, -124, 40),
    px('paw', 'legFN', 5, { ...fur, role: 'hook' }, ...paw([84, -66], [108, -36], [134, -14], 19, 52)),
    head(126, -124, 40),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [126, -136],
      [150, -138],
    ],
    size: 29,
    iris: 'accent',
    lid: 0.25,
  },
  head: [126, -124],
  mouth: [168, -110],
  center: [-10, -70],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'claws'],
  hook: 'a huge otter-seal lying in wait on clawed webbed forepaws, its humped back crusted with moraine stones, a ruff of wet ice-blue fur',
  batch: 'p03',
  k: 0.66,
  dx: -6,
});

export default {
  provenance: provenance('content/families/dipotter/brief.ts', 'p03', 2),
  arts: [dipotter, diptarn, dipmoraine],
} satisfies FormArtModule;
