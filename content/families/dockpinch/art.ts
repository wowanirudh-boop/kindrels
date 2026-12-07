import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'dockpinch';
/** Steel-blue shell, dark navy legs and claw tips, copper seams and rivets, a pale underside. */
const palette = { base: '#5C8FA8', second: '#2E4A5C', accent: '#C47A44', extra: '#DCE6EA' };
const steel = { surface: 'metal' } as const;
type XY = [number, number];

/** Round copper rivet heads along a line. */
const rivets = (pts: XY[], r = 6) => pts.map(([x, y]) => sub(ci('accent', x, y, r), 0.4));

/** A walking leg: three jointed segments ending in a pointed dactyl. */
function walk(pts: XY[], r: number, fill: 'base' | 'second' = 'second') {
  const [h, k, f] = pts as [XY, XY, XY];
  const dx = (f[0] - k[0]) * 0.32;
  const foot: XY = [f[0] + dx, -2];
  const ank: XY = [k[0] + (foot[0] - k[0]) * 0.62, k[1] + (foot[1] - k[1]) * 0.62];
  return [
    ...jointLeg(fill, [h, k, ank], r, { knees: true }),
    sub(lf(fill, ank[0], ank[1] - 4, foot[0], foot[1], r * 1.6, dx > 0 ? -3 : 3), 0.45),
  ];
}

/** A swimming paddle on the last leg: the leg and a flat oval paddle. */
const paddle = (hip: XY, knee: XY, tip: XY, r: number) => [
  ...jointLeg('second', [hip, knee], r),
  sub(lf('second', knee[0], knee[1], tip[0], tip[1], r * 3, 4), 0.45),
  lw(
    `M${knee[0]} ${knee[1]}L${Math.round((knee[0] + tip[0] * 2) / 3)} ${Math.round((knee[1] + tip[1] * 2) / 3)}`,
    0.6,
  ),
];

/**
 * The crushing claw: merus from the shoulder to the wrist, a big palm (with a copper band and
 * rivets), a fixed finger below and the hinged dactyl above, both with dark tips and tooth knobs.
 */
function crusher(sh: XY, wr: XY, c: XY, s: number) {
  const [x, y] = c;
  return [
    ca('base', sh[0], sh[1], wr[0], wr[1], s * 0.38, s * 0.34),
    sub(ci('base', wr[0], wr[1], s * 0.4), 0.45),
    el('base', x, y, s, s * 0.7, -10),
    sub(rr2(x - s * 0.3, y, s * 0.36, s * 1.2, -14), 0.45),
    ...rivets([
      [x - s * 0.36, y - s * 0.42],
      [x - s * 0.22, y + s * 0.38],
    ]),
    lf('base', x + s * 0.5, y + s * 0.3, x + s * 1.6, y + s * 0.1, s * 0.6, 4),
    sub(lf('second', x + s * 1.15, y + s * 0.18, x + s * 1.62, y + s * 0.1, s * 0.42, 2), 0.4),
    lf('base', x + s * 0.4, y - s * 0.4, x + s * 1.55, y - s * 0.46, s * 0.56, -10),
    sub(lf('second', x + s * 1.1, y - s * 0.5, x + s * 1.56, y - s * 0.46, s * 0.42, -2), 0.4),
    lw(
      `M${Math.round(x + s * 0.8)} ${Math.round(y - s * 0.22)}l${Math.round(s * 0.12)} ${Math.round(s * 0.14)}`,
      0.7,
    ),
    lw(
      `M${Math.round(x + s * 1.05)} ${Math.round(y - s * 0.24)}l${Math.round(s * 0.12)} ${Math.round(s * 0.14)}`,
      0.7,
    ),
  ];
}

/** A copper seam band (rotated rounded rectangle) across the claw palm. */
const rr2 = (cx: number, cy: number, w: number, h: number, rot: number) => ({
  k: 'rrect' as const,
  d: [cx, cy, w, h, w * 0.4, rot],
  fill: 'accent' as const,
});

/** A small far-side claw: arm and a little chela. */
const nipper = (sh: XY, c: XY, s: number) => [
  ca('base', sh[0], sh[1], c[0], c[1], s * 0.34, s * 0.3),
  el('base', c[0], c[1], s * 0.7, s * 0.5, -20),
  lf('base', c[0] + s * 0.3, c[1] - s * 0.2, c[0] + s * 1.3, c[1] - s * 0.5, s * 0.46, -4),
  lf('second', c[0] + s * 0.4, c[1] + s * 0.1, c[0] + s * 1.25, c[1] - s * 0.1, s * 0.46, 4),
];

/** Eye stalks rising from the shell front. */
const stalks = (a: XY, b: XY, h: number) => [
  ca('base', a[0], a[1], a[0] + 4, a[1] - h, 6, 6),
  ca('base', b[0], b[1], b[0] + 4, b[1] - h, 6, 6),
];

const dockpinch = form({
  id: 'dockpinch',
  legacyOffset: true,
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...walk(
        [
          [-46, -78],
          [-90, -96],
          [-108, -8],
        ],
        7.5,
      ),
      ...walk(
        [
          [20, -76],
          [60, -92],
          [74, -8],
        ],
        7.5,
      ),
    ),
    pc('eyes', 'head', 2, ...stalks([6, -116], [28, -116], 47)),
    px(
      'body',
      'body',
      3,
      { ...steel, belly: { fill: 'extra', depth: 0.3 } },
      pa('base', 'M-78 -72L-68 -106Q-40 -124 -4 -124Q36 -124 60 -108L72 -76Q60 -50 -4 -48Q-66 -50 -78 -72Z'),
      sub(ca('accent', -12, -122, -16, -54, 6, 6), 0.45),
      ...rivets([
        [-13, -106],
        [-14, -88],
        [-15, -70],
      ]),
      lw('M-56 -106L-48 -62', 0.7),
      lw('M34 -112L42 -62', 0.7),
    ),
    pc('clawF', 'armF', 1, ...nipper([30, -96], [44, -128], 26)),
    pc(
      'legs',
      'legBN',
      5,
      ...paddle([-50, -62], [-90, -74], [-122, -50], 7.5),
      ...walk(
        [
          [-30, -58],
          [-64, -72],
          [-78, -7],
        ],
        8,
      ),
      ...walk(
        [
          [-8, -56],
          [-30, -70],
          [-38, -7],
        ],
        8,
      ),
      ...walk(
        [
          [14, -56],
          [36, -70],
          [46, -7],
        ],
        8,
      ),
    ),
    px(
      'claw',
      'armN',
      6,
      { surface: 'metal', role: 'hook' },
      ...crusher([34, -68], [50, -84], [70, -104], 36),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [10, -152],
      [32, -152],
    ],
    size: 22,
  },
  head: [32, -120],
  mouth: [60, -64],
  center: [-4, -86],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'one oversized crushing claw with a copper-banded, riveted palm',
  k: 0.88,
  dx: -2,
  batch: 'p03',
});

/** A barnacle bolt: a squat cone with a copper cap ring. */
const bolt = (x: number, y: number, s: number) => [
  sub(po('second', x - s, y, x - s * 0.55, y - s * 1.3, x + s * 0.55, y - s * 1.3, x + s, y), 0.5),
  sub(el('accent', x, y - s * 1.3, s * 0.62, Math.max(6, s * 0.42)), 0.4),
];

const dockrivet = form({
  id: 'dockrivet',
  legacyOffset: true,
  family,
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...walk(
        [
          [-52, -86],
          [-96, -104],
          [-112, -8],
        ],
        8,
      ),
      ...walk(
        [
          [24, -84],
          [64, -100],
          [78, -8],
        ],
        8,
      ),
    ),
    pc('eyes', 'head', 2, ...stalks([2, -150], [24, -150], 44)),
    px(
      'body',
      'body',
      3,
      { ...steel, belly: { fill: 'extra', depth: 0.22 } },
      pa('base', 'M-84 -76L-78 -126Q-46 -160 -2 -162Q44 -160 68 -132L80 -84Q64 -54 -2 -52Q-68 -54 -84 -76Z'),
      sub(po('base', -78, -118, -46, -148, -2, -154, 44, -148, 72, -120, 76, -102, -82, -98), 0.45),
      sub(ca('accent', -84, -100, 78, -104, 6, 6), 0.45),
      ...rivets([
        [-56, -116],
        [-26, -126],
        [6, -128],
        [38, -122],
        [-50, -84],
        [-16, -80],
        [18, -80],
        [50, -86],
      ]),
      lw('M-18 -156L-12 -60', 0.7),
      lw('M36 -148L44 -62', 0.7),
      ...bolt(-42, -148, 13),
      ...bolt(-8, -156, 15),
      ...bolt(24, -152, 12),
    ),
    pc('clawF', 'armF', 1, ...nipper([36, -110], [48, -146], 28)),
    pc(
      'legs',
      'legBN',
      5,
      ...paddle([-56, -64], [-96, -76], [-128, -52], 8),
      ...walk(
        [
          [-34, -60],
          [-70, -74],
          [-84, -7],
        ],
        8.5,
      ),
      ...walk(
        [
          [-10, -58],
          [-32, -72],
          [-42, -7],
        ],
        8.5,
      ),
      ...walk(
        [
          [12, -58],
          [36, -72],
          [46, -7],
        ],
        8.5,
      ),
    ),
    px(
      'claw',
      'armN',
      6,
      { surface: 'metal', role: 'hook' },
      ...crusher([34, -72], [50, -92], [70, -116], 42),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [6, -182],
      [28, -182],
    ],
    size: 23,
  },
  head: [34, -146],
  mouth: [64, -70],
  center: [-2, -100],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a hull-plated crab with rivet rows and bolt heads, raising one huge riveted crushing claw',
  k: 0.86,
  dx: -2,
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dockpinch/brief.ts', 'p03', 1),
  arts: [dockpinch, dockrivet],
} satisfies FormArtModule;
