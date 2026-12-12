import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'hopleaf';
/** Leaf green, pale yellow underside, lime vein light, red-brown shins and mandibles. */
const palette = { base: '#6DA34D', second: '#E6DC8C', accent: '#B7DB5C', extra: '#A8432C' };

/** A leaf wing case with a midrib and two pairs of side veins. */
function leafWing(fill: 'base' | 'accent', a: XY, b: XY, w: number, bend: number) {
  const P = (t: number, off = 0): string => {
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    return `${Math.round(x)} ${Math.round(y + off)}`;
  };
  return [
    lf(fill, a[0], a[1], b[0], b[1], w, bend),
    lw(`M${P(0.04)}Q${P(0.5, bend * 0.6)} ${P(0.94)}`, 0.7),
    lw(`M${P(0.3, bend * 0.4)}L${P(0.46, -w * 0.36)}`, 0.55),
    lw(`M${P(0.58, bend * 0.5)}L${P(0.74, -w * 0.3)}`, 0.55),
  ];
}

/** A folded jumping leg: a fat chevron-striped thigh, a spined shin back to the ground, a sole. */
function hindLeg(fill: 'base', hip: XY, knee: XY, ankle: XY, t: number) {
  const mx = (hip[0] + knee[0]) / 2;
  const my = (hip[1] + knee[1]) / 2;
  const len = Math.hypot(knee[0] - hip[0], knee[1] - hip[1]);
  const ang = (Math.atan2(knee[1] - hip[1], knee[0] - hip[0]) * 180) / Math.PI;
  const u: XY = [(knee[0] - hip[0]) / len, (knee[1] - hip[1]) / len];
  const ch = (f: number) => {
    const cx = hip[0] + u[0] * len * f;
    const cy = hip[1] + u[1] * len * f;
    return lw(
      `M${Math.round(cx - u[1] * t * 0.7)} ${Math.round(cy + u[0] * t * 0.7)}L${Math.round(cx + u[0] * 10)} ${Math.round(cy + u[1] * 10)}L${Math.round(cx + u[1] * t * 0.7)} ${Math.round(cy - u[0] * t * 0.7)}`,
      0.6,
    );
  };
  return [
    ca('extra', knee[0], knee[1], ankle[0], ankle[1], 8, 7),
    ...claws(
      'second',
      [
        [knee[0] + (ankle[0] - knee[0]) * 0.4, knee[1] + (ankle[1] - knee[1]) * 0.4],
        [knee[0] + (ankle[0] - knee[0]) * 0.7, knee[1] + (ankle[1] - knee[1]) * 0.7],
      ],
      12,
      200,
      -0.2,
    ),
    sub(lf('extra', ankle[0] - 6, -7, ankle[0] + 40, -7, 14, 2), 0.5),
    ca(fill, hip[0], hip[1], knee[0], knee[1], t, Math.round(t * 0.55)),
    mk(el('second', mx - u[1] * t * 0.6, my + u[0] * t * 0.6, len / 2, t * 0.32, ang)),
    ch(0.3),
    ch(0.5),
    ch(0.7),
  ];
}

const hopleaf = form({
  id: 'hopleaf',
  family,
  plan: 'hopper',
  cls: 'm',
  surface: 'glossy',
  batch: 'P06',
  palette,
  pieces: [
    pc('legBF', 'legBF', 1, ...hindLeg('base', [24, -70], [-84, -122], [16, -12], 22)),
    pc(
      'legsF',
      'legFF',
      2,
      ...jointLeg(
        'base',
        [
          [64, -66],
          [86, -40],
          [94, -8],
        ],
        8,
        { hook: 'extra', knees: true },
      ),
    ),
    px('wingF', 'body', 3, { role: 'hook' }, ...leafWing('accent', [40, -108], [-124, -152], 40, -10)),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.35 } },
      pa(
        'base',
        tube([
          [30, -76, 30],
          [-20, -70, 26],
          [-70, -60, 20],
          [-112, -46, 13],
        ]),
      ),
      lw('M-20 -96L-16 -46', 0.6),
      lw('M-54 -84L-50 -42', 0.6),
      lw('M-84 -70L-80 -36', 0.6),
    ),
    px('wing', 'body', 5, { role: 'feature' }, ...leafWing('base', [44, -100], [-134, -126], 44, -14)),
    pc(
      'legs',
      'legFN',
      6,
      ...jointLeg(
        'base',
        [
          [72, -62],
          [96, -36],
          [104, -8],
        ],
        8,
        { hook: 'extra', knees: true },
      ),
      ...jointLeg(
        'base',
        [
          [36, -56],
          [48, -32],
          [40, -8],
        ],
        8,
        { hook: 'extra', knees: true },
      ),
    ),
    px(
      'head',
      'head',
      7,
      {},
      ca('base', 90, -128, 112, -164, 7, 6),
      sub(ca('base', 112, -164, 136, -196, 7, 6), 0.45),
      el('base', 46, -92, 30, 26, -10),
      ln('M24 -110Q46 -116 64 -108'),
      el('base', 82, -94, 30, 42, 18),
      ...claws(
        'extra',
        [
          [100, -60],
          [94, -56],
        ],
        14,
        100,
        0.3,
      ),
    ),
    pc('legBN', 'legBN', 8, ...hindLeg('base', [14, -62], [-98, -114], [2, -12], 25)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [94, -112],
      [80, -116],
    ],
    size: 26,
    iris: 'base',
  },
  head: [84, -94],
  mouth: [100, -62],
  center: [-10, -76],
  k: 0.84,
  dx: 2,
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'two veined leaf wing cases along its back',
});

export default {
  provenance: provenance('content/families/hopleaf/brief.ts', 'P06', 1),
  arts: growingStages([hopleaf], ['springfrond', 1, 1, -5, -1, 'm'], ['hopseed', 14, 1, -5, -1, 'xs']),
} satisfies FormArtModule;
