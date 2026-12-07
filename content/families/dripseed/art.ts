import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'dripseed';
const leafy = { surface: 'glossy' } as const;
const palette = { base: '#4FA04A', second: '#CDEB8B', accent: '#2A9BC4', extra: '#8A5A3A' };
const r = (v: number) => Math.round(v);

/** A leaf with a midrib seam. */
const leaf = (x1: number, y1: number, x2: number, y2: number, w: number, bend = 0) => [
  lf('second', x1, y1, x2, y2, w, bend),
  lw(
    `M${x1} ${y1}Q${r((x1 + x2) / 2 + bend * 0.6)} ${r((y1 + y2) / 2)} ${r(x1 + (x2 - x1) * 0.85)} ${r(y1 + (y2 - y1) * 0.85)}`,
    0.6,
  ),
];

/** Rootlet toes splayed on the ground at (x, 0). */
const rootlets = (x: number, s: number) => [
  sub(lf('extra', x, -11, x + s, -7, 13.5, 2), 0.45),
  sub(lf('extra', x, -11, x - s * 0.8, -7, 13.5, -2), 0.45),
  sub(lf('extra', x + 2, -13, x + s * 0.35, -7, 13.5, 0), 0.45),
];

/** A jointed root leg: woody thigh, a shin with a fine seam at the knee, rootlet toes. */
const rootLeg = (hip: [number, number], knee: [number, number], foot: number, t: number) => [
  ca('extra', hip[0], hip[1], knee[0], knee[1], t, t * 0.85),
  sub(ca('extra', knee[0], knee[1], foot, -10, t * 0.85, t * 0.6), 0.45),
  ...rootlets(foot, t * 2),
];

/** A woody arching root from the body (x1, y1) to the ground at x2, bowed by `bend`, with rootlets. */
function arch(x1: number, y1: number, x2: number, w1: number, w2: number, bend: number) {
  const y2 = -6;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  const cx = (x1 + x2) / 2 + nx * bend;
  const cy = (y1 + y2) / 2 + ny * bend;
  return [
    pa(
      'extra',
      `M${r(x1 + (nx * w1) / 2)} ${r(y1 + (ny * w1) / 2)}Q${r(cx + (nx * (w1 + w2)) / 4)} ${r(cy + (ny * (w1 + w2)) / 4)} ${r(x2 + (nx * w2) / 2)} ${y2}L${r(x2 - (nx * w2) / 2)} ${y2}Q${r(cx - (nx * (w1 + w2)) / 4)} ${r(cy - (ny * (w1 + w2)) / 4)} ${r(x1 - (nx * w1) / 2)} ${r(y1 - (ny * w1) / 2)}Z`,
    ),
    ...rootlets(x2, w2 * 1.6),
  ];
}

const dripseed = form({
  id: 'dripseed',
  family,
  plan: 'plant',
  cls: 'xs',
  palette,
  pieces: [
    px(
      'leaves',
      'crest',
      1,
      { ...leafy, role: 'feature' },
      ...leaf(36, -190, 72, -238, 30, 10),
      ...leaf(26, -188, -16, -224, 24, -6),
    ),
    px(
      'tip',
      'tail1',
      1,
      { surface: 'glossy', role: 'hook' },
      pa('extra', 'M-40 -86C-70 -78 -96 -52 -110 -22C-80 -34 -58 -46 -34 -56Z'),
      lw('M-44 -72Q-70 -56 -96 -32', 0.6),
    ),
    pc('legsF', 'legFF', 1, ...rootLeg([-20, -50], [-36, -30], -30, 10)),
    px(
      'body',
      'body',
      2,
      leafy,
      el('base', -6, -78, 54, 52, -10),
      mk(el('second', 14, -56, 34, 30, -10)),
      lw('M-40 -110Q-48 -80 -36 -50', 0.6),
    ),
    pc('legs', 'legFN', 3, ...rootLeg([12, -46], [24, -28], 22, 11)),
    px('arm', 'armN', 4, leafy, lf('second', 30, -84, 66, -66, 20, 4), lw('M34 -82L58 -70', 0.6)),
    px(
      'head',
      'head',
      5,
      leafy,
      ci('base', 38, -140, 50),
      sub(el('base', 38, -186, 20, 9), 0.45),
      ln('M50 -112Q60 -104 70 -112'),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [28, -146],
      [58, -148],
    ],
    size: 30,
  },
  head: [38, -140],
  mouth: [60, -108],
  center: [0, -90],
  motion: motion('sway', 'strike', 0.5, 0.04),
  anatomy: ['roots', 'legs', 'tail', 'hands'],
  hook: 'a seedling sprite: a leafy-headed pod creature on two root legs, its brown propagule tip as a tail',
});

const stiltsprout = form({
  id: 'stiltsprout',
  family,
  plan: 'plant',
  cls: 'm',
  palette,
  pieces: [
    px('rootsF', 'legBF', 1, { role: 'hook' }, ...rootLeg([6, -116], [10, -66], 8, 9)),
    px(
      'leaves',
      'crest',
      1,
      leafy,
      ...leaf(36, -222, 86, -246, 30, 10),
      ...leaf(28, -222, -18, -246, 26, -8),
    ),
    px('neck', 'body', 2, leafy, ca('base', 10, -170, 30, -200, 13, 10)),
    px(
      'body',
      'body',
      2,
      { ...leafy, belly: { fill: 'accent', depth: 0.22 } },
      el('base', 0, -142, 42, 40, -6),
      lw('M-30 -168Q-38 -140 -26 -112', 0.6),
    ),
    px(
      'roots',
      'legFN',
      3,
      { role: 'hook' },
      ...rootLeg([-16, -112], [-40, -66], -48, 10),
      ...rootLeg([22, -112], [48, -66], 58, 10),
    ),
    px('wing', 'armN', 4, leafy, ...leaf(14, -156, -40, -112, 30, -6)),
    px(
      'head',
      'head',
      5,
      leafy,
      ci('base', 38, -206, 30),
      sub(tuft('second', [26, -186], [6, -178], 3, 18), 0.4),
      ln('M50 -188Q58 -183 66 -189'),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [32, -212],
      [54, -214],
    ],
    size: 22,
  },
  head: [38, -206],
  mouth: [58, -186],
  center: [0, -142],
  k: 0.95,
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a stilt-walking sprout: a pod body high on three jointed stilt roots, wet to the waterline',
});

const mangrovern = form({
  id: 'mangrovern',
  family,
  plan: 'plant',
  cls: 'l',
  palette,
  pieces: [
    px(
      'rootsF',
      'legBF',
      1,
      { role: 'hook' },
      ...arch(-30, -80, -86, 30, 14, 18),
      ...arch(30, -80, 86, 30, 14, -18),
    ),
    px(
      'canopy',
      'crest',
      1,
      { ...leafy, role: 'feature' },
      lf('second', -10, -136, -120, -158, 46, -12),
      ...feathers('second', [-6, -140], -150, -40, 4, 96, 46, { shrink: 0.1, bend: 0 }),
      lw('M-14 -140Q-60 -150 -104 -156', 0.6),
    ),
    px(
      'body',
      'body',
      2,
      { belly: { fill: 'accent', depth: 0.26 } },
      el('base', -6, -110, 80, 50),
      lw('M-50 -146Q-58 -116 -50 -76', 0.7),
      lw('M-20 -156Q-26 -120 -18 -66', 0.7),
      lw('M14 -152Q10 -120 16 -68', 0.7),
    ),
    px(
      'head',
      'head',
      3,
      leafy,
      el('base', 76, -112, 40, 34),
      sub(po('extra', 46, -132, 76, -146, 112, -132, 104, -122, 76, -130, 52, -122), 0.45),
      sub(tuft('second', [80, -84], [76, -60], 4, 40), 0.4),
      ln('M88 -96Q100 -90 112 -98'),
    ),
    px(
      'roots',
      'legFN',
      4,
      { role: 'hook' },
      ...arch(-50, -78, -134, 36, 16, 38),
      ...arch(0, -66, -14, 26, 12, 6),
      ...arch(40, -80, 128, 36, 16, -38),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [68, -116],
      [94, -118],
    ],
    size: 24,
  },
  head: [78, -112],
  mouth: [100, -94],
  center: [0, -110],
  k: 0.76,
  motion: motion('sway', 'slam', 0.3, 0.03),
  anatomy: ['roots', 'legs'],
  hook: 'a walking mangrove: a broad low trunk under a spreading leaf crown, on a wide fan of arching roots',
});

export default {
  provenance: provenance('content/families/dripseed/brief.ts', 'pilot-a-v3', 3),
  arts: [dripseed, stiltsprout, mangrovern],
} satisfies FormArtModule;
