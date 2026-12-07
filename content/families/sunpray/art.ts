import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  scarBrow,
  sub,
  wraps,
} from '../../art/plans/kit';

const family = 'sunpray';
/** Pale gold chitin, deep olive wings and bands, white-gold glow, fighting red. */
const palette = { base: '#F2E6A0', second: '#56692A', accent: '#FFFBE6', extra: '#C8402F' };
const r = Math.round;
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';

/** A radial star: n points between radii ro and ri around (cx, cy), the first point at `rot` degrees. */
function star(fill: S, cx: number, cy: number, ro: number, ri: number, n: number, rot = -90) {
  const pts: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rr = i % 2 ? ri : ro;
    pts.push(r(cx + Math.cos(a) * rr), r(cy + Math.sin(a) * rr));
  }
  return po(fill, ...pts);
}

/** A lamp-filament bulb at the tibia hook: a white-gold glow with a looped filament inside. */
const lamp = (x: number, y: number, s: number): Prim[] => [
  sub(el('accent', x, y, 9 * s, 11 * s), 0.45),
  lw(
    `M${r(x - 4 * s)} ${r(y + 7 * s)}L${r(x - 4 * s)} ${r(y)}Q${r(x)} ${r(y - 7 * s)} ${r(x + 4 * s)} ${r(y)}L${r(x + 4 * s)} ${r(y + 7 * s)}`,
    0.5,
  ),
];

/** Spines along the inner (lower front) edge of a segment from a to b, pointing `deg`. */
const spines = (a: XY, b: XY, n: number, off: number, deg: number, len = 10): Prim[] => {
  const pts: XY[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.7) / (n + 0.4);
    pts.push([r(a[0] + (b[0] - a[0]) * t + off), r(a[1] + (b[1] - a[1]) * t + 4)]);
  }
  return claws('second', pts, len, deg, 0.15);
};

/**
 * A raptorial foreleg folded in the praying pose: the coxa hangs from the prothorax, the spined
 * femur rises forward to the knee, and the tibia folds back down along it to the hook.
 */
function praying(fill: S, sh: XY, cox: XY, knee: XY, hook: XY, t: number, sp = true): Prim[] {
  return [
    ca(fill, sh[0], sh[1], cox[0], cox[1], t * 0.8, t * 0.75),
    sub(ca(fill, cox[0], cox[1], knee[0], knee[1], t, t * 0.75), 0.45),
    ...(sp ? spines(cox, knee, 3, 6, 70) : []),
    // Fighting cue: the striking femur bound in two red wraps.
    ...(sp ? wraps('extra', cox, knee, t, { n: 2, from: 0.3, to: 0.72, band: 12 }) : []),
    sub(ca(fill, knee[0], knee[1], hook[0], hook[1], t * 0.68, t * 0.55), 0.45),
  ];
}

/** A triangular mantid head: eye corners wide at the top, narrowing to the mouthparts. */
const head = (x: number, y: number, w: number, h: number, eye: XY, br = 15): Prim[] => [
  po('base', x - w / 2, y - 4, x - w * 0.1, y - h * 0.32, x + w / 2, y - 6, x + w * 0.06, y + h * 0.62),
  sub(po('second', x - 6, y + h * 0.3, x + 10, y + h * 0.3, x + w * 0.06, y + h * 0.62), 0.45),
  // Fighting cue: a heavy scarred brow ridge frowning over the near eye.
  ...scarBrow('second', eye, br),
];

const legs = (k: number, fill: S, a: XY, b: XY): Prim[] => [
  ...jointLeg(fill, [a, [a[0] - 26 * k, a[1] + 26 * k], [a[0] - 44 * k, -6]], 6.5 * k),
  ...jointLeg(fill, [b, [b[0] + 24 * k, b[1] + 28 * k], [b[0] + 40 * k, -6]], 6.5 * k),
];

const sunpray = form({
  id: 'sunpray',
  family,
  plan: 'mantid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(1, 'second', [-20, -80], [0, -82])),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 4, size: 0.13, angle: 74 } },
      el('base', -54, -76, 58, 22, 14),
      sub(el('base', -96, -62, 22, 14, 14), 0.45),
    ),
    pc('wing', 'wingF', 3, lf('second', -8, -96, -112, -70, 30, 6), lw('M-14 -94L-100 -74', 0.6)),
    pc('armF', 'armF', 3, ...praying('second', [24, -144], [38, -120], [62, -156], [50, -122], 10, false)),
    px(
      'crest',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      star('base', 26, -200, 44, 21, 7, -100),
      sub(star('accent', 26, -200, 26, 13, 7, -100), 0.4),
    ),
    pc(
      'body',
      'body',
      5,
      ca('base', -14, -80, 8, -88, 16, 14),
      sub(ca('base', 6, -88, 30, -164, 11, 8), 0.45),
      lw('M10 -110Q18 -112 22 -118', 0.6),
    ),
    pc('legs', 'legFN', 6, ...legs(1, 'base', [-8, -80], [8, -84])),
    px('head', 'head', 7, {}, ...head(42, -180, 62, 50, [62, -180])),
    px(
      'arm',
      'armN',
      8,
      { role: 'feature' },
      ...praying('base', [30, -142], [46, -116], [74, -158], [58, -116], 13),
      ...lamp(58, -106, 1.25),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [20, -184],
      [62, -186],
    ],
    size: 21,
    iris: 'extra',
  },
  head: [42, -180],
  mouth: [44, -152],
  center: [-14, -100],
  k: 0.95,
  motion: motion('sway', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'a radial star-point crest behind a triangular head; folded praying forelegs with glowing lamp-filament hooks',
  batch: 'P13',
});

const sunsabre = form({
  id: 'sunsabre',
  family,
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc('legsF', 'legBF', 1, ...legs(1.2, 'second', [-30, -96], [-6, -98])),
    px(
      'armF',
      'armF',
      2,
      {},
      ca('second', 12, -170, -6, -196, 10, 9),
      ...wraps('extra', [12, -170], [-6, -196], 10, { n: 1, from: 0.5, to: 0.5, band: 13 }),
      sub(ca('second', -6, -196, -40, -228, 8, 6.5), 0.45),
      ...spines([-6, -196], [-40, -228], 2, -4, 120),
      sub(star('accent', -44, -232, 17, 7, 4, -90), 0.4),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 4, size: 0.13, angle: 74 } },
      el('base', -64, -96, 60, 24, 22),
      sub(el('base', -104, -76, 24, 15, 22), 0.45),
    ),
    pc('wing', 'wingF', 3, lf('second', -18, -116, -122, -84, 32, 6), lw('M-24 -114L-110 -88', 0.6)),
    px(
      'crest',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      star('base', 22, -216, 46, 21, 8, -100),
      sub(star('accent', 22, -216, 28, 13, 8, -100), 0.4),
    ),
    pc(
      'body',
      'body',
      5,
      ca('base', -24, -98, 0, -106, 18, 16),
      sub(ca('base', -2, -106, 26, -180, 12, 9), 0.45),
      lw('M2 -128Q10 -130 14 -136', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...jointLeg(
        'base',
        [
          [-16, -98],
          [-52, -66],
          [-84, -6],
        ],
        8,
      ),
      ...jointLeg(
        'base',
        [
          [2, -102],
          [44, -78],
          [70, -6],
        ],
        8,
      ),
    ),
    px('head', 'head', 7, {}, ...head(40, -196, 64, 50, [61, -194], 17)),
    px(
      'arm',
      'armN',
      8,
      { role: 'feature' },
      ca('base', 26, -160, 38, -138, 10, 9),
      sub(ca('base', 38, -138, 76, -150, 12, 10), 0.45),
      ...spines([38, -138], [76, -150], 3, 0, 80),
      // Fighting cue: the sabre femur bound in red wraps.
      ...wraps('extra', [38, -138], [76, -150], 12, { n: 2, from: 0.3, to: 0.8, band: 13 }),
      sub(ca('base', 76, -150, 132, -170, 9, 6.5), 0.45),
      sub(star('accent', 136, -171, 22, 8, 4, -90), 0.4),
      lw('M84 -152L124 -166', 0.55),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [17, -200],
      [61, -202],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [40, -196],
  mouth: [42, -168],
  center: [-24, -120],
  k: 0.84,
  dx: -8,
  motion: motion('sway', 'strike', 0.5, 0.02),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'a radial star crest; a spined sabre foreleg thrust forward en garde with a star flare at the tip',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/sunpray/brief.ts', 'P13', 1),
  arts: [sunpray, sunsabre],
} satisfies FormArtModule;
