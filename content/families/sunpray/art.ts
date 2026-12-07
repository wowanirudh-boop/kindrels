import type { FormArtModule, Prim } from '../../../src/contracts/art';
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
  // Fighting cue: a heavy scarred brow ridge frowning over the near eye.
  ...scarBrow('second', eye, br),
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
 * Stage 1: a young mantis (nymph) crouched with its abdomen curled up over its back and only
 * small wing pads; it holds its thick spined forelegs raised in a guard before its face, a
 * lamp bulb glowing at each hook, the star crest behind its head.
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
            [-6, -66],
            [-52, -112],
            [-84, -26],
          ],
          [
            [8, -68],
            [48, -112],
            [70, -26],
          ],
        ],
        8,
      ),
    ),
    pc(
      'armF',
      'armF',
      2,
      ...raptor('second', [34, -124], [44, -98], [70, -138], [58, -104], 12, false),
      ...lamp(56, -96, 1),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 3, size: 0.16, angle: 50 } },
      // The nymph's abdomen curls up over its back.
      pa(
        'base',
        tube([
          [-4, -66, 23],
          [-38, -70, 23],
          [-62, -90, 19],
          [-66, -118, 15],
          [-54, -136, 11],
        ]),
      ),
    ),
    pc('wing', 'wingF', 3, lf('second', -4, -84, -50, -88, 24, 4), lw('M-8 -84L-44 -87', 0.6)),
    px(
      'crest',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      star('base', 34, -170, 40, 19, 7, -100),
      sub(star('accent', 34, -170, 24, 12, 7, -100), 0.4),
    ),
    px(
      'body',
      'body',
      5,
      {},
      ca('base', -10, -66, 14, -72, 20, 18),
      sub(ca('base', 10, -74, 36, -134, 15, 12), 0.45),
      glowRim('accent', 22, -104, 16, 34, 7, 200, 290),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...walk(
        'second',
        [
          [
            [-12, -62],
            [-62, -108],
            [-100, -26],
          ],
          [
            [4, -64],
            [40, -110],
            [58, -26],
          ],
        ],
        9,
      ),
    ),
    px('head', 'head', 7, {}, ...head(50, -152, 60, 50, [70, -152], 15)),
    px(
      'arm',
      'armN',
      8,
      { role: 'feature' },
      ...raptor('base', [36, -118], [52, -94], [84, -136], [70, -98], 15),
      ...lamp(68, -88, 1.25),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [30, -156],
      [70, -158],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [50, -152],
  mouth: [54, -124],
  center: [-14, -90],
  k: 1.06,
  dx: 4,
  dy: 18,
  motion: motion('sway', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'a crouched mantis nymph, abdomen curled over its back, thick spined forelegs raised in a guard with glowing lamp-filament hooks; a star-point crest behind its triangular head',
  batch,
});

/**
 * Stage 2: an adult lunging en garde: long body thrust low and forward on long straddled legs,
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
    px('wingFan', 'wingF', 1, { role: 'feature', surface: 'matte' }, ...fan([-34, -118], 92, 186, 300, 5)),
    pc(
      'legsF',
      'legBF',
      1,
      ...walk(
        'second',
        [
          [
            [-30, -86],
            [-84, -124],
            [-120, -7],
          ],
          [
            [-4, -88],
            [42, -122],
            [70, -7],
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
      ca('second', 40, -150, 28, -176, 12, 11),
      ...wraps('extra', [40, -150], [28, -176], 12, { n: 1, from: 0.5, to: 0.5, band: 13 }),
      sub(ca('second', 28, -176, -6, -212, 11, 9), 0.45),
      sub(ca('second', -6, -212, 10, -232, 9, 7), 0.45),
      sub(star('accent', 12, -236, 18, 8, 4, -90), 0.4),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 3, size: 0.17, angle: 74 } },
      el('base', -74, -82, 64, 24, 12),
      sub(el('base', -122, -70, 24, 15, 12), 0.45),
    ),
    pc('wing', 'wingN', 3, lf('second', -20, -100, -124, -86, 30, 4), lw('M-26 -99L-112 -88', 0.6)),
    px(
      'crest',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      star('base', 54, -180, 48, 22, 8, -100),
      sub(star('accent', 54, -180, 30, 14, 8, -100), 0.4),
    ),
    px(
      'body',
      'body',
      5,
      {},
      ca('base', -30, -86, -2, -96, 21, 19),
      sub(ca('base', -4, -98, 46, -148, 16, 13), 0.45),
      glowRim('accent', 20, -122, 18, 40, 7, 200, 290),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...walk(
        'second',
        [
          [
            [-24, -82],
            [-74, -118],
            [-104, -7],
          ],
          [
            [-2, -86],
            [56, -118],
            [92, -7],
          ],
        ],
        10,
      ),
    ),
    px('head', 'head', 7, {}, ...head(68, -168, 62, 50, [88, -168], 19)),
    px(
      'arm',
      'armN',
      8,
      { role: 'feature' },
      // The near foreleg thrust forward as a sabre.
      ca('base', 46, -142, 58, -118, 13, 12),
      sub(ca('base', 58, -118, 104, -132, 16, 13), 0.45),
      ...spines([58, -118], [104, -132], 3, 80),
      ...wraps('extra', [58, -118], [104, -132], 16, { n: 2, from: 0.3, to: 0.8, band: 13 }),
      sub(ca('base', 104, -132, 160, -150, 11, 7), 0.45),
      lw('M112 -134L152 -147', 0.55),
      sub(star('accent', 164, -152, 22, 9, 4, -90), 0.4),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [46, -172],
      [88, -174],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [68, -168],
  mouth: [72, -140],
  center: [-30, -110],
  k: 0.72,
  dx: -14,
  motion: motion('sway', 'strike', 0.5, 0.02),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'lunging en garde with wings fanned up in a sunburst display: a spined sabre foreleg thrust out with a star flare at the tip, the other raised behind a star crest',
  batch,
});

export default {
  provenance: provenance('content/families/sunpray/brief.ts', batch, 1),
  arts: [sunpray, sunsabre],
} satisfies FormArtModule;
