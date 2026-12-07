import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  earLeaf,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'oaksprig';
/** Leaf-green hide, dark pine legs, snout and frond blades, bright steel edges, cream calf stripes. */
const palette = { base: '#62A944', second: '#2E4636', accent: '#CFD8E0', extra: '#EDE3B4' };
type XY = [number, number];
type Frond = [XY, XY, number, number];
const r = Math.round;
const hide = { surface: 'matte' } as const;

/**
 * A steel-edged frond: a dark pine leaf blade from `a` to `b` (width w, bend) over a steel blade
 * that shows as a bright bevel along its upper edge, with a midrib seam.
 */
function frond([a, b, w, bend]: Frond, rib = true) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = (b[1] - a[1]) / len;
  const ny = -(b[0] - a[0]) / len;
  const off = w * 0.24;
  const out = [
    lf('accent', a[0], a[1], b[0], b[1], w, bend),
    sub(
      lf(
        'second',
        r(a[0] - nx * off),
        r(a[1] - ny * off),
        r(b[0] - nx * off * 1.4),
        r(b[1] - ny * off * 1.4),
        r(w * 0.72),
        bend,
      ),
      0.45,
    ),
  ];
  if (rib) {
    const mx = (a[0] + b[0]) / 2 + nx * bend * 0.5 - nx * off;
    const my = (a[1] + b[1]) / 2 + ny * bend * 0.5 - ny * off;
    out.push(
      lw(
        `M${a[0]} ${a[1]}Q${r(mx)} ${r(my)} ${r(a[0] + (b[0] - a[0]) * 0.82)} ${r(a[1] + (b[1] - a[1]) * 0.82)}`,
        0.6,
      ),
    );
  }
  return out;
}

/** A sturdy tapir leg: a green haunch over a dark pine shin and a three-toed foot with steel nails. */
const leg = ([hip, knee, ankle, t]: [XY, XY, XY, number], near = true) => {
  const [shin, thigh, ...foot] = limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'second',
    foot: 'paw',
    toes: 3,
    ...(near ? { claws: 'accent' as const } : {}),
    footLen: t * 2.3,
    haunch: false,
  });
  const th = { ...(thigh as ReturnType<typeof el>), fill: 'base' as const };
  return [shin as ReturnType<typeof el>, near ? sub(th, 0.55) : th, ...foot];
};

interface TapirSpec {
  id: string;
  cls: 's' | 'm' | 'l';
  /** Body outline: chest, back, high rounded rump, belly. */
  body: string;
  center: XY;
  /** Head centre, radii and tilt. */
  head: [number, number, number, number, number];
  /** Snout as a tapered capsule (or a curled trunk path). */
  snout: [number, number, number, number, number, number];
  trunk?: string;
  /** Mouth and snout seams (default: from the snout capsule). */
  headLines?: string[];
  /** Skin folds on the body: shoulder and flank. */
  folds?: string[];
  ear: [XY, XY, number];
  legsN: [XY, XY, XY, number][];
  legsF: [XY, XY, XY, number][];
  fronds: Frond[];
  frondsF: Frond[];
  tail: [number, number, number, number, number, number];
  eyes: XY[];
  eye: number;
  stripes?: boolean;
  hook: string;
  k: number;
  dx: number;
}

function tapir(s: TapirSpec) {
  const [hx, hy] = s.head;
  const [sx0, sy0, sx1, sy1, sr0, sr1] = s.snout;
  return form({
    id: s.id,
    family,
    plan: 'quadruped',
    cls: s.cls,
    palette,
    surface: 'matte',
    pieces: [
      px('legsF', 'legFF', 1, hide, ...s.legsF.flatMap((l) => leg(l, false))),
      px('frondsF', 'tail1', 1, { surface: 'metal' }, ...s.frondsF.flatMap((f) => frond(f, false))),
      pc('tail', 'tail1', 2, ca('base', ...s.tail)),
      px(
        'body',
        'body',
        3,
        s.stripes
          ? { ...hide, marking: { kind: 'stripes', fill: 'extra', n: 5, size: 0.1, angle: 8 } }
          : hide,
        pa('base', s.body),
        ...(s.folds ?? []).map((d) => lw(d, 0.7)),
      ),
      px('legs', 'legFN', 4, hide, ...s.legsN.flatMap((l) => leg(l))),
      px('fronds', 'body', 5, { surface: 'metal', role: 'hook' }, ...s.fronds.flatMap((f) => frond(f))),
      px(
        'head',
        'head',
        6,
        hide,
        el('base', ...s.head),
        s.trunk ? sub(pa('second', s.trunk), 0.55) : sub(ca('second', sx0, sy0, sx1, sy1, sr0, sr1), 0.55),
        ...(
          s.headLines ?? [
            `M${r(sx0 - 2)} ${r(sy0 + sr0 * 0.9)}Q${r(sx0 + 8)} ${r(sy0 + sr0 * 1.3)} ${r(sx0 + 18)} ${r(sy0 + sr0 * 0.8)}`,
            `M${r(sx0 + (sx1 - sx0) * 0.45 - 2)} ${r(sy0 + (sy1 - sy0) * 0.45 - sr0 * 0.85)}L${r(sx0 + (sx1 - sx0) * 0.45 + 4)} ${r(sy0 + (sy1 - sy0) * 0.45 + sr0 * 0.8)}`,
          ]
        ).map((d) => lw(d, 0.7)),
      ),
      pc('ear', 'earN', 7, ...earLeaf('base', 'extra', s.ear[0], s.ear[1], s.ear[2], 4)),
    ],
    eyes: { style: 'gentle', at: s.eyes, size: s.eye, iris: 'second', lidFill: 'base' },
    head: [hx, hy],
    mouth: [sx1, sy1 + 4],
    center: s.center,
    motion: motion('breathe', s.cls === 'l' ? 'slam' : 'lunge', 0.4, 0.03),
    anatomy: ['legs', 'tail', 'jaws'],
    hook: s.hook,
    batch: 'P10',
    k: s.k,
    dx: s.dx,
  });
}

const oaksprig = tapir({
  id: 'oaksprig',
  cls: 's',
  body: 'M58 -54C72 -82 62 -112 32 -116C2 -120 -20 -126 -46 -130C-84 -134 -102 -106 -98 -80C-94 -56 -78 -46 -56 -44L40 -42Z',
  center: [-14, -86],
  head: [72, -94, 38, 32, 18],
  snout: [98, -82, 128, -62, 15, 11],
  ear: [[56, -116], [48, -144], 22],
  legsN: [
    [[40, -62], [44, -36], [44, -16], 16],
    [[-52, -66], [-60, -38], [-56, -16], 18],
  ],
  legsF: [
    [[24, -62], [26, -36], [26, -16], 14],
    [[-70, -66], [-76, -38], [-72, -16], 15],
  ],
  fronds: [
    [[-14, -120], [-74, -172], 28, -6],
    [[-10, -122], [-36, -196], 28, -4],
    [[-6, -120], [10, -180], 24, 4],
  ],
  frondsF: [],
  tail: [-84, -100, -96, -90, 7, 5.5],
  eyes: [
    [76, -104],
    [94, -102],
  ],
  eye: 21,
  stripes: true,
  hook: 'a single sprig of three steel-edged leaflets on the back of a striped calf',
  k: 0.96,
  dx: -10,
});

const oakshear = tapir({
  id: 'oakshear',
  cls: 'm',
  body: 'M66 -70C82 -100 70 -134 38 -138C6 -142 -24 -146 -52 -150C-96 -154 -114 -122 -110 -94C-106 -70 -90 -60 -66 -58L48 -56Z',
  center: [-18, -104],
  head: [82, -112, 40, 32, 24],
  snout: [108, -98, 142, -72, 16, 11],
  ear: [[64, -136], [56, -164], 22],
  legsN: [
    [[46, -80], [50, -44], [50, -16], 15],
    [[-64, -86], [-72, -46], [-66, -16], 19],
  ],
  legsF: [
    [[28, -80], [30, -44], [30, -16], 13],
    [[-82, -86], [-90, -46], [-84, -16], 15],
  ],
  fronds: [
    [[22, -134], [36, -188], 24, 6],
    [[4, -138], [-2, -208], 28, 4],
    [[-18, -144], [-48, -214], 30, -2],
    [[-40, -148], [-90, -202], 28, -6],
    [[-62, -148], [-118, -178], 24, -6],
  ],
  frondsF: [
    [[-8, -140], [18, -200], 22, 4],
    [[-30, -146], [-70, -210], 24, -4],
  ],
  tail: [-104, -114, -116, -102, 7.5, 6.5],
  eyes: [
    [86, -122],
    [104, -120],
  ],
  eye: 21,
  folds: ['M36 -118Q26 -96 32 -74', 'M-50 -128Q-30 -104 -40 -80'],
  hook: 'a fan of five steel-edged frond blades along the spine',
  k: 0.86,
  dx: -12,
});

const oakglaive = tapir({
  id: 'oakglaive',
  cls: 'l',
  body: 'M70 -64C88 -100 78 -142 40 -150C4 -156 -30 -160 -60 -162C-108 -164 -126 -128 -120 -94C-116 -66 -96 -54 -70 -52L52 -50Z',
  center: [-22, -106],
  head: [88, -90, 42, 34, 34],
  snout: [110, -78, 140, -40, 16, 11],
  trunk:
    'M104 -98Q128 -90 138 -66Q148 -44 140 -32Q130 -22 120 -30Q116 -38 126 -42Q132 -46 128 -56Q120 -72 104 -70Q96 -84 104 -98Z',
  ear: [[70, -118], [60, -142], 23],
  headLines: ['M98 -64Q108 -56 118 -62', 'M126 -84L136 -78', 'M138 -58L148 -56'],
  folds: ['M40 -120Q30 -96 36 -70', 'M-56 -136Q-36 -110 -44 -80', 'M-20 -62Q0 -56 20 -60'],
  legsN: [
    [[50, -74], [54, -42], [54, -16], 19],
    [[-70, -84], [-78, -44], [-72, -16], 22],
  ],
  legsF: [
    [[30, -74], [32, -42], [32, -16], 16],
    [[-92, -84], [-98, -44], [-92, -16], 18],
  ],
  fronds: [
    [[30, -140], [52, -194], 24, 6],
    [[14, -148], [18, -222], 28, 4],
    [[-6, -154], [-20, -242], 32, 2],
    [[-28, -158], [-62, -240], 32, -2],
    [[-50, -160], [-100, -224], 30, -4],
    [[-72, -158], [-128, -196], 26, -6],
    [[-92, -150], [-142, -158], 22, -6],
  ],
  frondsF: [
    [[4, -152], [0, -228], 24, 3],
    [[-40, -158], [-84, -234], 26, -3],
  ],
  tail: [-112, -118, -124, -104, 8, 7],
  eyes: [
    [94, -102],
    [113, -98],
  ],
  eye: 23,
  hook: 'a great crest of seven steel-edged blade fronds over a heavy, low-headed tapir',
  k: 0.8,
  dx: -2,
});

export default {
  provenance: provenance('content/families/oaksprig/brief.ts', 'P10', 1),
  arts: [oaksprig, oakshear, oakglaive],
} satisfies FormArtModule;
