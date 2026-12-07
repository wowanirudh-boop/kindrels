import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  earLeaf,
  form,
  lf,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  rr,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'raggard';
const palette = { base: '#C7BCEA', second: '#F5F2FF', accent: '#5B5FC7', extra: '#5EB6EC' };
const wisp = { surface: 'fur' } as const;

/** A wispy ghost paw reaching forward: a tapered leaf with a pale tip. */
const paw = (x1: number, y1: number, x2: number, y2: number, w: number) => [
  lf('base', x1, y1, x2, y2, w, 4),
  sub(lf('second', x1 + (x2 - x1) * 0.55, y1 + (y2 - y1) * 0.55, x2, y2, w * 0.6, 2), 0.4),
];

/** A ghost-stoat head: skull, pale muzzle with an indigo nose, a white cheek ruff. */
const head = (x: number, y: number, r: number) => [
  ci('base', x, y, r),
  sub(tuft('second', [x - r * 0.1, y + r * 0.55], [x - r * 0.45, y + r * 1.05], 4, r * 0.95), 0.4),
  ...muzzle('second', x + r * 0.78, y + r * 0.3, r * 0.5, r * 0.36, { nose: 'accent', rot: -6 }),
];

/** The ghost body: a rearing weasel tube from the neck to the hip, a pale belly and a wisp below. */
const body = (pts: [number, number, number][], belly: string, wispD: string) =>
  px('body', 'body', 2, wisp, pa('base', tube(pts)), sub(pa('second', belly), 0.4), pa('base', wispD));

/** The pennant tail: waves back from the hip, a forked end, a tattered lower hem. */
const BANNER =
  'M-2 -131C-19 -158 -37 -169 -58 -147C-75 -128 -90 -128 -104 -158L-120 -180L-110 -139L-126 -112C-112 -107 -102 -90 -96 -77L-88 -96L-78 -69L-69 -90L-58 -72L-48 -96L-37 -85L-27 -104L-14 -80L-3 -90Z';
const STRIPE =
  'M-5 -115C-24 -136 -40 -150 -59 -128C-78 -107 -93 -112 -114 -144L-115 -126C-94 -93 -78 -90 -59 -109C-40 -131 -24 -117 -6 -98Z';
const tail = (extra: Prim[]) =>
  px(
    'tail',
    'tail1',
    1,
    { role: 'hook' },
    pa('base', BANNER),
    mk(pa('accent', STRIPE)),
    mk(pa('second', 'M-2 -134L-13 -144L-16 -85L-5 -90Z')),
    lw('M-32 -158Q-37 -126 -32 -96', 0.6),
    lw('M-64 -139Q-70 -109 -67 -85', 0.6),
    lw('M-93 -134Q-98 -112 -94 -90', 0.6),
    ...extra,
  );

const raggard = form({
  id: 'raggard',
  family,
  plan: 'floater',
  cls: 's',
  palette,
  pieces: [
    pc('earF', 'earF', 1, lf('base', 58, -212, 44, -246, 22, -4)),
    tail([]),
    body(
      [
        [64, -176, 24],
        [50, -144, 28],
        [26, -116, 30],
        [-4, -108, 24],
      ],
      'M56 -146C50 -118 30 -96 8 -88C24 -104 38 -122 44 -150Z',
      'M10 -88C6 -66 -8 -54 -28 -46C-14 -62 -12 -76 -14 -92Z',
    ),
    px('paws', 'armN', 4, wisp, ...paw(54, -134, 98, -118, 21), ...paw(46, -120, 84, -94, 21)),
    px('head', 'head', 5, wisp, ...head(74, -188, 36)),
    px('ear', 'earN', 6, { role: 'feature' }, ...earLeaf('base', 'second', [80, -216], [92, -254], 26, 4)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [68, -196],
      [94, -198],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [74, -188],
  mouth: [106, -168],
  center: [-10, -130],
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['floating', 'noLegs'],
  hook: 'a rearing ghost stoat whose tail is a tattered striped pennant waving behind it, forked at the end',
  batch: 'pilot-b',
  k: 0.94,
  dx: 8,
  dy: 6,
});

const pennantom = form({
  id: 'pennantom',
  family,
  plan: 'floater',
  cls: 'm',
  palette,
  pieces: [
    pc('earF', 'earF', 1, lf('base', 62, -222, 44, -256, 22, -4)),
    tail([lf('extra', -112, -150, -146, -184, 18, -6), lf('extra', -120, -100, -156, -84, 18, 6)]),
    px(
      'mane',
      'body',
      2,
      { role: 'feature' },
      pa(
        'base',
        'M64 -212C44 -226 14 -230 -22 -222C-6 -212 -8 -200 -20 -190L0 -188L-8 -170L14 -174L12 -154L30 -164L36 -146L48 -164Z',
      ),
      mk(pa('accent', 'M52 -212C30 -220 6 -222 -14 -218L-10 -208C10 -208 30 -204 46 -198Z')),
      lw('M4 -214Q0 -198 -10 -186', 0.6),
      lw('M28 -212Q24 -190 16 -172', 0.6),
    ),
    body(
      [
        [70, -186, 24],
        [54, -150, 28],
        [28, -118, 30],
        [-4, -108, 24],
      ],
      'M64 -154C58 -118 34 -94 6 -88C14 -110 32 -130 40 -158Z',
      'M10 -88C6 -64 -10 -50 -32 -42C-16 -60 -14 -76 -16 -92Z',
    ),
    px('paws', 'armN', 4, wisp, ...paw(60, -140, 104, -124, 20), ...paw(52, -126, 92, -100, 20)),
    px('head', 'head', 5, wisp, ...head(80, -200, 34)),
    px('ear', 'earN', 6, wisp, ...earLeaf('base', 'second', [72, -226], [44, -258], 24, -6)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [74, -208],
      [98, -210],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [80, -200],
  mouth: [110, -182],
  center: [-10, -150],
  motion: motion('hover', 'swoop', 0.35, 0.05),
  anatomy: ['floating', 'noLegs'],
  hook: 'a ghost marten whose pennant tail ends in a swallow fork with sky-blue streamers, and whose mane lifts into a swept cloth crest',
  batch: 'pilot-b',
  k: 0.84,
  dx: 10,
  dy: -4,
});

export default {
  provenance: provenance('content/families/raggard/brief.ts', 'pilot-b', 5),
  arts: [raggard, pennantom],
} satisfies FormArtModule;
