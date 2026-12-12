import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  feathers,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'mossnip';
/** Forest green hide, cream belly and claws, bright fern green, amber eyes. */
const palette = { base: '#2F7D4F', second: '#E6DDB0', accent: '#A6CF4E', extra: '#E0A030' };
type XY = [number, number];
const R = Math.round;

/** A curled fiddlehead fern from (x, y): a tapering spiral stalk with leaflet nubs on its outer side. */
function fiddle(x: number, y: number, s: number, dir: 1 | -1 = 1) {
  const P = (u: number, v: number, r: number): [number, number, number] => [
    R(x + dir * u * s),
    R(y + v * s),
    r * s,
  ];
  const out = [
    pa(
      'accent',
      tube([
        P(0, 0, 0.32),
        P(-0.22, -0.8, 0.3),
        P(0.02, -1.5, 0.27),
        P(0.6, -1.86, 0.24),
        P(1.12, -1.6, 0.22),
        P(1.2, -1.08, 0.2),
        P(0.86, -0.86, 0.19),
      ]),
    ),
    lw(
      `M${R(x + dir * 0.1 * s)} ${R(y - 0.9 * s)}Q${R(x + dir * 0.2 * s)} ${R(y - 1.6 * s)} ${R(x + dir * 0.7 * s)} ${R(y - 1.62 * s)}Q${R(x + dir * 1.0 * s)} ${R(y - 1.5 * s)} ${R(x + dir * 0.96 * s)} ${R(y - 1.16 * s)}`,
      0.6,
    ),
  ];
  for (const [u, v, a] of [
    [-0.42, -0.62, 200],
    [-0.3, -1.3, 215],
    [0.1, -1.95, 260],
  ] as const) {
    const ang = ((dir === 1 ? a : 180 - a) * Math.PI) / 180;
    const bx = x + dir * u * s;
    const by = y + v * s;
    out.push(
      sub(
        lf(
          'accent',
          R(bx + Math.cos(ang) * 4),
          R(by + Math.sin(ang) * 4),
          R(bx + Math.cos(ang) * s * 0.5),
          R(by + Math.sin(ang) * s * 0.5),
          R(s * 0.48),
          3,
        ),
        0.45,
      ),
    );
  }
  return out;
}

/** A raptor leg: haunch, shin, a clawed foot and the raised cream sickle claw. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) => [
  ...limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.6,
    fill: 'base',
    foot: 'paw',
    toes: 3,
    claws: 'second',
    footLen: t * 2,
  }),
  ...claws('second', [[ankle[0] + t * 0.3, -t * 0.8]], t * 1.05, -80, 0.7),
];

/** A raptor head on a neck: wedge skull, a cream jaw, a toothy mouth line and a nostril. */
const head = (x: number, y: number, s: number, neck: XY) => {
  const P = (u: number, v: number) => `${R(x + u * s)} ${R(y + v * s)}`;
  return [
    ca('base', neck[0], neck[1], x - s * 0.3, y + s * 0.2, s * 0.5, s * 0.42),
    pa(
      'base',
      `M${P(-0.7, -0.1)}Q${P(-0.4, -0.7)} ${P(0.3, -0.62)}Q${P(1.2, -0.45)} ${P(1.6, 0)}Q${P(1.6, 0.34)} ${P(1.2, 0.4)}Q${P(0.3, 0.7)} ${P(-0.6, 0.5)}Z`,
    ),
    sub(
      pa(
        'second',
        `M${P(-0.3, 0.3)}Q${P(0.6, 0.24)} ${P(1.5, 0.2)}Q${P(1.4, 0.42)} ${P(0.9, 0.56)}Q${P(0.2, 0.74)} ${P(-0.3, 0.6)}Z`,
      ),
      0.45,
    ),
    ln(`M${P(1.52, 0.18)}L${P(1.2, 0.26)}L${P(1.1, 0.18)}L${P(0.9, 0.3)}L${P(0.8, 0.22)}L${P(0.2, 0.3)}`),
    lw(`M${P(1.4, -0.14)}l3 -2`, 0.6),
  ];
};

/** A small clawed arm from the shoulder to the hand. */
const arm = (a: XY, b: XY, r: number) => [
  ca('base', a[0], a[1], b[0], b[1], r, r * 0.8),
  ...claws(
    'second',
    [
      [b[0] + 2, b[1]],
      [b[0] - 3, b[1] + 3],
    ],
    r * 1.4,
    80,
    0.4,
  ),
];

/** Stage 1: a big-headed hatchling sitting up on folded legs, its tail curled round on the ground. */
const mossnip = form({
  id: 'mossnip',
  legacyOffset: true,
  family,
  batch: 'P09',
  plan: 'theropod',
  cls: 's',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, {}, ...leg([-22, -62], [10, -44], [-6, -16], 18)),
    px(
      'tail',
      'tail1',
      2,
      {},
      ...feathers('accent', [-80, -26], 150, 226, 4, 36, 14, { shrink: 0.2, line: 0.45 }),
      pa(
        'base',
        tube([
          [-30, -74, 28],
          [-58, -48, 20],
          [-80, -26, 12],
        ]),
      ),
      lw('M-46 -82Q-60 -68 -70 -48', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -2, -86, 52, 58, -16),
      sub(tuft('accent', [-26, -124], [-40, -140], 3, 34), 0.45),
      sub(tuft('accent', [-40, -98], [-58, -108], 3, 26), 0.45),
    ),
    px('legs', 'legBN', 4, {}, ...leg([-10, -60], [26, -42], [10, -16], 21)),
    px('arm', 'armN', 5, {}, ...arm([28, -104], [44, -82], 7)),
    px('crest', 'head', 6, { role: 'hook' }, ...fiddle(30, -172, 26)),
    px('head', 'head', 7, {}, ...head(52, -158, 40, [16, -120])),
  ],
  eyes: {
    style: 'round',
    at: [
      [48, -170],
      [70, -171],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [52, -158],
  mouth: [106, -150],
  center: [-4, -86],
  k: 0.92,
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a small raptor with a curled fiddlehead fern crest, fern fronds on its tail and a sickle claw',
});

/** A cream horn swept back from `a` to the tip `b`, notched like a fern stalk, with two growth rings. */
const horn = (a: XY, b: XY, w: number) => {
  const nx = -(b[1] - a[1]);
  const ny = b[0] - a[0];
  const L = Math.hypot(nx, ny) || 1;
  const o: XY = [(nx / L) * w, (ny / L) * w];
  const at = (t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const [m1, m2] = [at(0.35), at(0.65)];
  return [
    pa(
      'second',
      `M${R(a[0] + o[0])} ${R(a[1] + o[1])}Q${R(at(0.5)[0] + o[0] * 0.6)} ${R(at(0.5)[1] - w * 0.9)} ${b[0]} ${b[1]}Q${R(at(0.55)[0] - o[0] * 0.3)} ${R(at(0.55)[1] + w * 0.6)} ${R(a[0] - o[0])} ${R(a[1] - o[1])}Z`,
    ),
    lw(`M${R(m1[0] + o[0] * 0.7)} ${R(m1[1] - w * 0.7)}L${R(m1[0] - o[0] * 0.5)} ${R(m1[1] + w * 0.3)}`, 0.6),
    lw(`M${R(m2[0] + o[0] * 0.4)} ${R(m2[1] - w * 0.5)}L${R(m2[0] - o[0] * 0.3)} ${R(m2[1] + w * 0.2)}`, 0.6),
  ];
};

/** Stage 2: a long, level sprinting raptor, head thrust forward and the leaf-blade tail held out straight. */
const mosstalon = form({
  id: 'mosstalon',
  legacyOffset: true,
  family,
  batch: 'P09',
  plan: 'theropod',
  cls: 'l',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, {}, ...leg([-30, -112], [-30, -70], [-74, -50], 24)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'feature' },
      lf('accent', -120, -146, -172, -170, 34, -6),
      lw('M-120 -146Q-144 -160 -162 -166', 0.6),
      lw('M-138 -158L-144 -172', 0.6),
      lw('M-152 -162L-154 -150', 0.6),
      pa(
        'base',
        tube([
          [-44, -128, 36],
          [-86, -138, 22],
          [-124, -146, 11],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.32 } },
      el('base', -6, -120, 72, 48, 6),
      sub(tuft('accent', [-46, -156], [-60, -178], 4, 40), 0.45),
      sub(tuft('accent', [-8, -162], [-16, -188], 4, 42), 0.45),
      sub(tuft('accent', [30, -158], [22, -186], 4, 40), 0.45),
    ),
    px('legs', 'legBN', 4, {}, ...leg([8, -108], [48, -70], [34, -22], 27)),
    px('arm', 'armN', 5, {}, ...arm([54, -118], [94, -104], 9)),
    px('crest', 'head', 6, { role: 'hook' }, ...fiddle(74, -172, 31)),
    px('horns', 'head', 7, {}, ...horn([108, -170], [4, -168], 11), ...horn([120, -176], [34, -206], 10)),
    px('head', 'head', 8, {}, ...head(100, -152, 42, [48, -126])),
  ],
  eyes: {
    style: 'keen',
    at: [
      [96, -164],
      [120, -165],
    ],
    size: 27,
    iris: 'extra',
  },
  head: [100, -152],
  mouth: [160, -142],
  center: [-6, -120],
  k: 0.7,
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'the fiddlehead crest, now between two swept-back fern horns, with a moss mane and a leaf-blade tail',
});

export default {
  provenance: provenance('content/families/mossnip/brief.ts', 'P09', 1),
  arts: growingStages([mossnip, mosstalon], ['mossbite', 2, 1, -1, 0, 'm']),
} satisfies FormArtModule;
