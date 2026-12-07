import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  scaleRows,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'yewcurl';
const palette = { base: '#5E9E4A', second: '#7A5232', accent: '#B8D878', extra: '#C0703A' };
const leafy = { surface: 'glossy' } as const;
type P = [number, number, number];
type XY = [number, number];
const r = Math.round;

/** A fiddlehead: a rachis tube rolled into a crozier, its back fuzzed with rusty scale hairs. */
const crozier = (pts: P[], fill: 'base' | 'accent', hair?: [XY, XY, number]): Prim[] => [
  pa(fill, tube(pts)),
  ...(hair ? [sub(tuft('extra', hair[0], hair[1], 3, hair[2]), 0.45)] : []),
];

/**
 * A pinnate frond: a rachis tube through `pts` with paired leaflets (pinnae) at the inner points,
 * angled towards the tip and shrinking along it; `skip` drops leaflets on one side (0 none, 1 or -1).
 */
function frond(pts: P[], len: number, w: number, skip: 0 | 1 | -1 = 0): Prim[] {
  const out: Prim[] = [pa('base', tube(pts))];
  const n = pts.length;
  for (let i = 1; i < n - 1; i++) {
    const a = pts[i - 1] as P;
    const b = pts[i + 1] as P;
    const p = pts[i] as P;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ux = (b[0] - a[0]) / l;
    const uy = (b[1] - a[1]) / l;
    const s = len * (1 - (0.45 * (i - 1)) / Math.max(1, n - 2));
    for (const side of [1, -1] as const) {
      if (side === skip) continue;
      const tx = p[0] + (-uy * side + ux * 0.55) * s;
      const ty = p[1] + (ux * side + uy * 0.55) * s;
      out.push(sub(lf('base', p[0], p[1], r(tx), r(ty), w, side * 3), 0.45));
    }
  }
  return out;
}

/** Rootlet toes splayed on the ground at x. */
const rootlets = (x: number, s: number): Prim[] => [
  sub(lf('second', x, -11, x + s, -6, 13, 2), 0.45),
  sub(lf('second', x, -11, x - s * 0.8, -6, 13, -2), 0.45),
];

/** A jointed root leg: thigh, a shin with a fine seam at the knee, rootlet toes. */
const rootLeg = (hip: XY, knee: XY, foot: number, t: number): Prim[] => [
  ca('second', hip[0], hip[1], knee[0], knee[1], t, t * 0.85),
  sub(ca('second', knee[0], knee[1], foot, -10, t * 0.85, t * 0.65), 0.45),
  ...rootlets(foot, t * 2.1),
];

const yewcurl = form({
  id: 'yewcurl',
  family,
  plan: 'plant',
  cls: 'xs',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...rootLeg([-20, -40], [-30, -24], -30, 11)),
    pc(
      'armF',
      'armF',
      1,
      pa(
        'base',
        tube([
          [-30, -84, 8],
          [-54, -76, 7],
          [-62, -90, 6],
          [-54, -100, 5],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      2,
      { ...leafy, belly: { fill: 'accent', depth: 0.3 } },
      el('base', 2, -84, 44, 54),
      lw('M-30 -118Q-40 -84 -28 -50', 0.6),
      ln('M28 -70Q38 -62 48 -70'),
    ),
    pc('legs', 'legFN', 3, ...rootLeg([14, -38], [24, -22], 22, 12)),
    px(
      'arm',
      'armN',
      4,
      leafy,
      pa(
        'base',
        tube([
          [30, -78, 9],
          [56, -66, 8],
          [68, -80, 7],
          [60, -94, 6],
          [50, -88, 5],
        ]),
      ),
    ),
    px(
      'coil',
      'crest',
      1,
      { ...leafy, role: 'hook' },
      ...crozier(
        [
          [-10, -110, 18],
          [-24, -150, 18],
          [-6, -188, 17],
          [36, -196, 16],
          [66, -170, 14],
          [60, -136, 12],
          [34, -128, 11],
          [22, -150, 10],
          [38, -164, 8],
        ],
        'base',
        [[-32, -158], [-56, -168], 30],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [14, -96],
      [40, -98],
    ],
    size: 28,
  },
  head: [20, -96],
  mouth: [38, -68],
  center: [0, -84],
  k: 1.08,
  dx: 4,
  motion: motion('sway', 'strike', 0.5, 0.04),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a curled fiddlehead rolled over the top of a little fern sprite, fuzzed with rusty scale hairs',
});

const yewfrond = form({
  id: 'yewfrond',
  family,
  plan: 'plant',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...rootLeg([-18, -60], [-34, -32], -36, 11)),
    px(
      'armF',
      'armF',
      1,
      leafy,
      ...frond(
        [
          [-24, -112, 7],
          [-50, -116, 6],
          [-76, -108, 6],
          [-98, -90, 5],
          [-112, -68, 5],
        ],
        32,
        15,
        1,
      ),
    ),
    px(
      'body',
      'body',
      2,
      { ...leafy, belly: { fill: 'second', depth: 0.28 } },
      el('base', 0, -112, 40, 66),
      lw('M-28 -150Q-38 -112 -26 -64', 0.6),
      ln('M24 -100Q34 -92 44 -100'),
    ),
    pc('legs', 'legFN', 3, ...rootLeg([14, -58], [30, -30], 28, 12)),
    px(
      'coil',
      'crest',
      1,
      { ...leafy, role: 'hook' },
      ...frond(
        [
          [-10, -170, 14],
          [-24, -200, 13],
          [-48, -224, 12],
          [-78, -230, 12],
          [-102, -218, 11],
        ],
        32,
        15,
      ),
      ...crozier(
        [
          [-100, -220, 11],
          [-118, -196, 10],
          [-104, -174, 9],
          [-88, -186, 8],
        ],
        'base',
      ),
      ...crozier(
        [
          [12, -166, 13],
          [30, -200, 12],
          [56, -204, 11],
          [64, -182, 10],
          [50, -170, 8],
        ],
        'accent',
        [[18, -196], [4, -216], 24],
      ),
    ),
    px(
      'arm',
      'armN',
      5,
      { ...leafy, role: 'feature' },
      ...frond(
        [
          [24, -112, 8],
          [50, -114, 7],
          [78, -104, 6],
          [100, -84, 6],
          [114, -60, 5],
        ],
        34,
        15,
        -1,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [10, -126],
      [34, -128],
    ],
    size: 26,
  },
  head: [16, -126],
  mouth: [34, -96],
  center: [0, -112],
  k: 0.93,
  motion: motion('sway', 'strike', 0.4, 0.035),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a young fern walking on roots: its fiddlehead has unrolled into an arching frond with a curl still at the tip, and pinnate frond arms',
});

const yewtower = form({
  id: 'yewtower',
  family,
  plan: 'plant',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'rootsF',
      'legBF',
      1,
      ...rootLeg([-20, -56], [-50, -32], -62, 13),
      ...rootLeg([20, -56], [46, -30], 56, 12),
    ),
    px(
      'crownF',
      'armF',
      1,
      leafy,
      ...frond(
        [
          [-6, -196, 9],
          [-24, -226, 8],
          [-52, -246, 8],
          [-84, -246, 7],
        ],
        30,
        15,
      ),
    ),
    px(
      'trunk',
      'body',
      2,
      { surface: 'fur' },
      ca('second', 0, -52, 0, -156, 34, 30),
      ...scaleRows('second', 0, -104, 32, 50, 4, 22, { to: 'down', rim: 4 }),
    ),
    pc('roots', 'legFN', 3, ...rootLeg([0, -54], [8, -28], 2, 14)),
    px(
      'crown',
      'crest',
      4,
      { ...leafy, role: 'feature' },
      ...frond(
        [
          [-24, -184, 10],
          [-52, -206, 9],
          [-84, -208, 8],
          [-110, -192, 7],
          [-124, -164, 6],
        ],
        40,
        18,
        1,
      ),
      ...frond(
        [
          [24, -184, 10],
          [52, -206, 9],
          [84, -208, 8],
          [110, -192, 7],
          [124, -164, 6],
        ],
        40,
        18,
        -1,
      ),
    ),
    px(
      'head',
      'head',
      5,
      { ...leafy, belly: { fill: 'accent', depth: 0.3 } },
      el('base', 2, -168, 46, 36),
      ln('M18 -150Q28 -144 38 -150'),
    ),
    px(
      'coil',
      'tail1',
      3,
      { ...leafy, role: 'hook' },
      ...crozier(
        [
          [10, -196, 13],
          [20, -226, 12],
          [44, -246, 11],
          [70, -238, 10],
          [72, -214, 9],
          [56, -208, 7],
        ],
        'accent',
        [[12, -222], [-4, -238], 22],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [0, -174],
      [24, -176],
    ],
    size: 25,
  },
  head: [2, -168],
  mouth: [28, -148],
  center: [0, -120],
  k: 0.88,
  motion: motion('sway', 'slam', 0.3, 0.03),
  anatomy: ['roots', 'legs'],
  hook: 'a walking tree-fern: a shaggy brown trunk on root feet under a crown of arching fronds, a new fiddlehead curling up from the centre',
});

export default {
  provenance: provenance('content/families/yewcurl/brief.ts', 'p15', 1),
  arts: [yewcurl, yewfrond, yewtower],
} satisfies FormArtModule;
