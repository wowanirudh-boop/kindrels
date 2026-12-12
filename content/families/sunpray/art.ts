import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  glowRim,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rayMarks,
  scarBrow,
  sub,
  tube,
  wraps,
} from '../../art/plans/kit';

const family = 'sunpray';
const batch = 'art2-d';
/** Pale gold chitin, deep olive wings and bands, white-gold glow, fighting red. */
const palette = { base: '#F2E6A0', second: '#56692A', accent: '#FFFBE6', extra: '#C8402F' };
const r = (v: number) => Math.round(v * 10) / 10;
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
  sub(el('accent', x, y, r(10 * s), r(12 * s)), 0.45),
  lw(
    `M${r(x - 4 * s)} ${r(y + 7 * s)}L${r(x - 4 * s)} ${r(y)}Q${r(x)} ${r(y - 7 * s)} ${r(x + 4 * s)} ${r(y)}L${r(x + 4 * s)} ${r(y + 7 * s)}`,
    0.5,
  ),
];

/** Spines along the inner edge of a segment from a to b, pointing `deg`. */
const spines = (a: XY, b: XY, n: number, deg: number, len = 13): Prim[] => {
  const pts: XY[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.7) / (n + 0.4);
    pts.push([r(a[0] + (b[0] - a[0]) * t), r(a[1] + (b[1] - a[1]) * t + 6)]);
  }
  return claws('second', pts, len, deg, 0.15);
};

/**
 * A raptorial foreleg: the coxa hangs from the prothorax, the thick spined femur rises to the
 * knee (bound in red wraps: the Fighting cue), and the tibia folds or strikes from there.
 */
function raptor(fill: S, sh: XY, cox: XY, knee: XY, hook: XY, t: number, wrapped = true): Prim[] {
  return [
    ca(fill, sh[0], sh[1], cox[0], cox[1], t * 0.85, t * 0.8),
    sub(ca(fill, cox[0], cox[1], knee[0], knee[1], t, t * 0.85), 0.45),
    ...(wrapped ? spines(cox, knee, 3, 75) : []),
    ...(wrapped ? wraps('extra', cox, knee, t, { n: 2, from: 0.3, to: 0.72, band: 13 }) : []),
    sub(ca(fill, knee[0], knee[1], hook[0], hook[1], t * 0.75, t * 0.62), 0.45),
  ];
}

/** A triangular mantid head: eye corners wide at the top, narrowing to the mouthparts. */
const head = (x: number, y: number, w: number, h: number, eye: XY, br: number): Prim[] => [
  po('base', x - w / 2, y - 4, x - w * 0.1, y - h * 0.34, x + w / 2, y - 6, x + w * 0.08, y + h * 0.62),
  sub(po('second', x - 6, y + h * 0.3, x + 11, y + h * 0.3, x + w * 0.08, y + h * 0.62), 0.45),
  // Fighting cue: a heavy scarred brow ridge over the near eye, in the head's own pale chitin so
  // it reads as a battle-scarred ridge rather than a dark frown.
  ...scarBrow('base', eye, br),
];

/**
 * A fanned hindwing, as a mantis spreads it in its threat display: a scalloped half-disc of
 * `n` lobes round `c` from angle a0 to a1, radius R; olive, with pale gold sun rays (Light cue).
 */
function fan(c: XY, R: number, a0: number, a1: number, n: number): Prim[] {
  const P = (a: number, rr: number) =>
    `${r(c[0] + Math.cos((a * Math.PI) / 180) * rr)} ${r(c[1] + Math.sin((a * Math.PI) / 180) * rr)}`;
  const step = (a1 - a0) / n;
  let d = `M${r(c[0])} ${r(c[1])}L${P(a0, R * 0.9)}`;
  for (let i = 0; i < n; i++)
    d += `Q${P(a0 + step * (i + 0.5), R * 1.12)} ${P(a0 + step * (i + 1), R * 0.9)}`;
  return [
    pa('second', `${d}Z`),
    ...rayMarks('base', c, R * 0.2, R * 0.95, a0 + step * 0.5, a1 - step * 0.5, Math.min(5, n), R * 0.2),
  ];
}

/** Walking legs, thick and jointed: femur up to a high knee, tibia down to the foot. */
const walk = (fill: S, legs: [XY, XY, XY][], w: number): Prim[] =>
  legs.flatMap(([a, k, f]) => jointLeg(fill, [a, k, f], w));

/**
 * Stage 1: a young mantis (nymph) crouched low with its plump abdomen curled up over its back
 * and only small wing pads; short walking legs tucked under the body; it holds its thick spined
 * forelegs raised in a guard before its face, a lamp bulb glowing at each hook, the star crest
 * behind its head.
 */
const sunpray = form({
  id: 'sunpray',
  family,
  plan: 'mantid',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...walk(
        'second',
        [
          [
            [-8, -50],
            [-32, -62],
            [-48, -8],
          ],
          [
            [14, -52],
            [38, -62],
            [52, -8],
          ],
        ],
        8,
      ),
    ),
    pc(
      'armF',
      'armF',
      2,
      ...raptor('second', [34, -112], [46, -88], [72, -128], [60, -94], 13, false),
      ...lamp(58, -86, 1),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 3, size: 0.15, angle: 50 } },
      // The nymph's plump abdomen curls up over its back.
      pa(
        'base',
        tube([
          [-4, -52, 28],
          [-40, -56, 28],
          [-66, -74, 24],
          [-76, -96, 19],
          [-70, -116, 14],
        ]),
      ),
    ),
    pc('wing', 'wingF', 3, lf('second', -8, -70, -54, -76, 26, 4), lw('M-12 -70L-48 -75', 0.6)),
    px(
      'crest',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      star('base', 34, -158, 40, 19, 7, -100),
      sub(star('accent', 34, -158, 24, 12, 7, -100), 0.4),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...walk(
        'base',
        [
          [
            [-16, -46],
            [-42, -58],
            [-60, -8],
          ],
          [
            [6, -48],
            [30, -58],
            [42, -8],
          ],
        ],
        9,
      ),
    ),
    px(
      'body',
      'body',
      6,
      {},
      ca('base', -12, -54, 16, -60, 25, 23),
      sub(ca('base', 12, -64, 38, -122, 19, 15), 0.45),
      glowRim('accent', 24, -94, 19, 32, 8, 200, 290),
    ),
    px('head', 'head', 7, {}, ...head(52, -140, 62, 50, [72, -140], 15)),
    px(
      'arm',
      'armN',
      8,
      { role: 'feature' },
      ...raptor('base', [38, -106], [54, -82], [88, -126], [74, -86], 17),
      ...lamp(72, -76, 1.3),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [32, -144],
      [72, -146],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [52, -140],
  mouth: [56, -112],
  center: [-14, -76],
  k: 1.2,
  dx: 2,
  motion: motion('sway', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'a crouched mantis nymph, plump abdomen curled over its back, thick spined forelegs raised in a guard with glowing lamp-filament hooks; a star-point crest behind its triangular head',
  batch,
});

/**
 * Stage 2: an adult lunging en garde: a long heavy body thrust forward on short braced legs,
 * the near foreleg grown into a sabre thrust out with a star flare at the tip, the far foreleg
 * raised high behind the head, and both full wings fanned up in a sunburst display.
 */
const sunsabre = form({
  id: 'sunsabre',
  family,
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    px('wingFan', 'wingF', 1, { role: 'feature', surface: 'matte' }, ...fan([-34, -100], 82, 186, 300, 5)),
    pc(
      'legsF',
      'legBF',
      1,
      ...walk(
        'second',
        [
          [
            [-34, -66],
            [-70, -84],
            [-98, -8],
          ],
          [
            [-6, -70],
            [30, -88],
            [54, -8],
          ],
        ],
        9,
      ),
    ),
    px(
      'armF',
      'armF',
      2,
      {},
      // The far foreleg raised high behind the head, as a fencer's back arm.
      ca('second', 40, -136, 28, -162, 13, 12),
      ...wraps('extra', [40, -136], [28, -162], 13, { n: 1, from: 0.5, to: 0.5, band: 13 }),
      sub(ca('second', 28, -162, -6, -198, 12, 10), 0.45),
      sub(ca('second', -6, -198, 10, -218, 10, 8), 0.45),
      sub(star('accent', 12, -222, 18, 8, 4, -90), 0.4),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 3, size: 0.15, angle: 74 } },
      el('base', -74, -66, 70, 32, 10),
      sub(el('base', -128, -54, 28, 19, 10), 0.45),
    ),
    pc('wing', 'wingN', 3, lf('second', -20, -86, -118, -80, 28, 4), lw('M-26 -85L-108 -81', 0.6)),
    px(
      'crest',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      star('base', 54, -166, 48, 22, 8, -100),
      sub(star('accent', 54, -166, 30, 14, 8, -100), 0.4),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...walk(
        'base',
        [
          [
            [-26, -62],
            [-58, -80],
            [-80, -8],
          ],
          [
            [0, -66],
            [42, -82],
            [68, -8],
          ],
        ],
        10.5,
      ),
    ),
    px(
      'body',
      'body',
      6,
      {},
      ca('base', -30, -70, 0, -80, 27, 24),
      sub(ca('base', 0, -84, 50, -132, 20, 16), 0.45),
      glowRim('accent', 24, -108, 20, 38, 8, 200, 290),
    ),
    px('head', 'head', 7, {}, ...head(68, -154, 62, 50, [88, -154], 19)),
    px(
      'arm',
      'armN',
      8,
      { role: 'feature' },
      // The near foreleg thrust forward as a sabre.
      ca('base', 46, -128, 58, -104, 15, 14),
      sub(ca('base', 58, -104, 106, -118, 18, 14), 0.45),
      ...spines([58, -104], [106, -118], 3, 80),
      ...wraps('extra', [58, -104], [106, -118], 18, { n: 2, from: 0.3, to: 0.8, band: 13 }),
      sub(ca('base', 106, -118, 160, -136, 12, 8), 0.45),
      lw('M114 -120L152 -133', 0.55),
      sub(star('accent', 164, -138, 22, 9, 4, -90), 0.4),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [46, -158],
      [88, -160],
    ],
    size: 27,
    iris: 'extra',
  },
  head: [68, -154],
  mouth: [72, -126],
  center: [-30, -90],
  k: 0.7,
  dx: -10,
  motion: motion('sway', 'strike', 0.5, 0.02),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'lunging en garde with wings fanned up in a sunburst display: a spined sabre foreleg thrust out with a star flare at the tip, the other raised behind a star crest',
  batch,
});

export default {
  provenance: provenance('content/families/sunpray/brief.ts', batch, 1),
  arts: growingStages([sunpray, sunsabre], ['sunflare', 12, 1, -6, 0, 'm']),
} satisfies FormArtModule;
