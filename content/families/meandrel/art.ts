import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ci, el, form, lf, ln, lw, mk, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'meandrel';
/** River-dolphin pink, pale blush belly, river teal (water cue), olive river weed. */
const palette = { base: '#E88AA4', second: '#FBE2E4', accent: '#2C8C8E', extra: '#7C9A3A' };
type P3 = [number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** The body's centre line: fluke stock low at the back, arching down then up into a raised neck. */
const SPINE: P3[] = [
  [-108, -138, 8],
  [-96, -104, 13],
  [-66, -74, 22],
  [-26, -58, 32],
  [16, -62, 35],
  [50, -84, 30],
  [66, -118, 25],
  [74, -150, 23],
];

/** A meander wave following the spine: `n` half-waves of amplitude `amp`, offset `off` towards the back. */
function wave(n: number, amp: number, off: number, w: number) {
  const pts: P3[] = [];
  const seg = SPINE.length - 1;
  for (let i = 0; i <= n; i++) {
    const u = 1 + ((seg - 1.4) * i) / n;
    const j = Math.min(seg - 1, Math.floor(u));
    const f = u - j;
    const a = SPINE[j] as P3;
    const b = SPINE[j + 1] as P3;
    const [x, y] = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, ny] = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    const o = off + (i % 2 ? amp : -amp);
    pts.push([r1(x + nx * o), r1(y + ny * o), w]);
  }
  return mk(pa('accent', tube(pts)));
}

/** A long tapered river-weed streamer from (x, y) flowing to (tx, ty). */
const weed = (x: number, y: number, tx: number, ty: number, bend: number) =>
  sub(
    pa(
      'extra',
      tube([
        [x, y, 8],
        [r1(x + (tx - x) * 0.35), r1(y + (ty - y) * 0.35 + bend), 7.5],
        [r1(x + (tx - x) * 0.7), r1(y + (ty - y) * 0.7 + bend * 1.2), 7],
        [tx, ty, 6.8],
      ]),
    ),
    0.45,
  );

/** A broad paddle flipper swept back from its root, with three finger ridges. */
const fan = () => [
  pa('base', 'M28 -66C6 -54 -30 -38 -54 -14C-44 -4 -20 -12 -2 -28C10 -38 20 -46 30 -50Z'),
  lw('M22 -58Q-8 -42 -46 -16', 0.6),
  lw('M22 -54Q-4 -36 -30 -14', 0.6),
  lw('M24 -62Q-12 -48 -50 -22', 0.6),
];

const meandrel = form({
  id: 'meandrel',
  legacyOffset: true,
  family,
  plan: 'swimmer',
  cls: 'xl',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'fluke',
      'tail2',
      1,
      { marking: { kind: 'dapples', fill: 'second', n: 5, size: 0.1, seed: 2 } },
      pa(
        'base',
        'M-104 -132C-126 -140 -140 -160 -142 -188C-128 -176 -116 -170 -104 -168C-102 -182 -94 -196 -78 -206C-82 -180 -88 -156 -98 -134Z',
      ),
      lw('M-106 -140L-132 -176', 0.6),
      lw('M-100 -142L-86 -192', 0.6),
    ),
    px('flipperF', 'wingF', 1, {}, lf('base', 40, -70, 70, -28, 30, 6), weed(66, -32, 92, -12, -4)),
    px(
      'mane',
      'crest',
      2,
      {},
      weed(74, -190, 2, -196, 10),
      weed(70, -180, -6, -164, 10),
      weed(62, -150, 20, -110, 6),
    ),
    px(
      'ridge',
      'tail1',
      2,
      {},
      pa('base', 'M-80 -84Q-70 -98 -58 -90Q-48 -102 -36 -92Q-24 -104 -12 -94Q0 -104 10 -94L12 -84Z'),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.32 } },
      pa('base', tube(SPINE)),
      wave(9, 7, 6, 7.5),
      mk(ci('accent', -52, -58, 10)),
      lw('M-52 -58c3 0 3 -4 0 -4s-6 3 -6 4s4 7 9 6', 1),
      lw('M84 -118Q90 -130 90 -146', 0.6),
      lw('M76 -102Q86 -112 88 -126', 0.6),
      lw('M-96 -116Q-86 -110 -84 -96', 0.6),
      lw('M-90 -126Q-80 -116 -76 -104', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      {
        role: 'hook',
        marking: { kind: 'dapples', fill: 'second', n: 4, size: 0.13, seed: 4, area: [0, 0, 0.4, 0.8] },
      },
      el('base', 84, -170, 30, 25, -22),
      sub(
        pa(
          'base',
          'M96 -186C120 -192 142 -198 162 -204C166 -200 164 -194 158 -192C138 -184 118 -176 102 -170Z',
        ),
        0.5,
      ),
      sub(
        pa(
          'base',
          'M100 -166C118 -168 138 -170 156 -172C160 -164 156 -158 148 -158C130 -156 114 -152 102 -150Z',
        ),
        0.5,
      ),
      lw('M108 -176L113 -170L117 -178L122 -172L126 -180L131 -174L135 -182L140 -176', 0.8),
      lw('M110 -160L114 -166L118 -159L123 -165L127 -158L132 -164L136 -157', 0.8),
      lw('M126 -194L132 -196', 0.7),
      ln('M100 -170Q104 -168 106 -166'),
      lw('M70 -192Q80 -198 92 -196', 0.6),
    ),
    px('flipper', 'wingN', 5, {}, ...fan(), weed(-40, -18, -96, -16, 6), weed(-24, -24, -76, -40, 6)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [86, -170],
      [98, -174],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [86, -172],
  mouth: [150, -176],
  center: [0, -80],
  motion: motion('swim', 'lunge', 0.3, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a long narrow toothed beak under a bulging melon, and a teal meander wave along the whole body',
  batch: 'P09',
  k: 0.76,
  dx: -4,
  dy: -2,
});

export default {
  provenance: provenance('content/families/meandrel/brief.ts', 'P09', 1),
  arts: growingStages([meandrel], ['bendfin', 0, 1, -4, 3, 'm'], ['meanderling', 0, 1, -4, 3, 'xs']),
} satisfies FormArtModule;
