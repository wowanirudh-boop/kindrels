import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  limb,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'veerpip';
/** Terracotta fuzz, pale sandstone membranes and belly, slate-blue layered rock crest, ivory teeth. */
const palette = { base: '#C8764E', second: '#F1D6BC', accent: '#5F6F86', extra: '#FFF3DE' };
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];
const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;
const lerp = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/**
 * A membrane wing: the arm (shoulder to wrist) and the long fourth finger (wrist to tip, bowed by
 * `bend` across its length) form a curved leading edge; the membrane runs back from the tip to the
 * hip in three scallops (`bow` sets their depth), with finger claws at the wrist and fibre struts.
 */
function wing(s: XY, w: XY, t: XY, h: XY, bow: number, arm: number, near = true, bend = 0) {
  const len = Math.hypot(t[0] - w[0], t[1] - w[1]);
  const mid: XY = [
    (w[0] + t[0]) / 2 + ((t[1] - w[1]) / len) * bend * len,
    (w[1] + t[1]) / 2 - ((t[0] - w[0]) / len) * bend * len,
  ];
  const ctrl: XY = [2 * mid[0] - (w[0] + t[0]) / 2, 2 * mid[1] - (w[1] + t[1]) / 2];
  const m1 = lerp(t, h, 0.36);
  const m2 = lerp(t, h, 0.7);
  const c = lerp(s, w, 0.6);
  const pull = (p: XY): XY => [p[0] + (c[0] - p[0]) * bow, p[1] + (c[1] - p[1]) * bow];
  const out = [
    pa(
      'second',
      `M${P(s)}L${P(w)}Q${P(ctrl)} ${P(t)}Q${P(pull(lerp(t, m1, 0.5)))} ${P(m1)}Q${P(pull(lerp(m1, m2, 0.5)))} ${P(m2)}Q${P(pull(lerp(m2, h, 0.5)))} ${P(h)}Z`,
    ),
    ca('base', s[0], s[1], w[0], w[1], arm, arm * 0.75),
    sub(
      pa(
        'base',
        tube([
          [...w, arm * 0.6],
          [...mid, arm * 0.46],
          [...t, 6.5],
        ]),
      ),
      0.45,
    ),
  ];
  if (near) {
    out.push(lw(`M${P(w)}Q${P(lerp(mid, m1, 0.4))} ${P(lerp(m1, w, 0.06))}`, 0.6));
    out.push(lw(`M${P(w)}L${P(lerp(m2, w, 0.08))}`, 0.6));
    out.push(...claws('extra', [w], 13, w[0] > s[0] ? -20 : -160, w[0] > s[0] ? 0.3 : -0.3));
  }
  return out;
}

/** A long skull drawn out into a toothy beak, jaws slightly apart, ivory teeth and cheek fuzz. */
function head(x: number, y: number, s: number, len: number) {
  const q = (dx: number, dy: number): XY => [x + dx * s, y + dy * s];
  return [
    el('base', x, y, r(28 * s), r(21 * s), -8),
    sub(
      pa(
        'base',
        `M${P(q(8, -16))}Q${P(q(len * 0.5, -14))} ${P(q(len, 0))}Q${P(q(len * 0.5, 0))} ${P(q(12, 8))}Z`,
      ),
      0.55,
    ),
    sub(
      pa(
        'base',
        `M${P(q(10, 10))}Q${P(q(len * 0.5, 8))} ${P(q(len * 0.88, 9))}Q${P(q(len * 0.5, 21))} ${P(q(8, 23))}Z`,
      ),
      0.55,
    ),
    sub(po('extra', ...q(len * 0.42, -4), ...q(len * 0.42 + 12, -3), ...q(len * 0.42 + 5, 9)), 0.4),
    sub(po('extra', ...q(len * 0.66, -2), ...q(len * 0.66 + 11, -1), ...q(len * 0.66 + 4, 10)), 0.4),
    sub(tuft('base', q(-14, 12), q(-30, 26), 3, 26 * s), 0.45),
  ];
}

/**
 * The rock crest: a blade from the back of the skull (a, b) to a tip, cut into `n` stacked slabs;
 * each slab juts a little past the one above at the back edge, so the strata step like a cliff.
 */
function crest(a: XY, b: XY, tip: XY, n: number) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    const jut = 4 + (n - i) * 3;
    const a0 = lerp(a, tip, t0);
    const b0 = lerp(b, tip, t0);
    const a1 = lerp(a, tip, t1);
    const b1 = lerp(b, tip, t1);
    const pts =
      i === n - 1
        ? [a0, tip, [tip[0] + 9, tip[1] + 7] as XY, b0]
        : [a0, a1, b1, [b0[0] - jut, b0[1] + 2] as XY];
    out.push(sub(po('accent', ...pts.flatMap((p) => [r(p[0]), r(p[1])])), 0.5));
  }
  return out;
}

/**
 * A folded wing on a walking pterosaur: the arm is the front leg (shoulder, elbow, wrist on the
 * ground with small hand claws), and the long wing finger folds back up from the wrist to a tip
 * above the back, with the furled membrane a narrow sail between finger and body.
 */
function folded(s: XY, e: XY, w: XY, tip: XY, back: XY, arm: number, near = true) {
  const mid = lerp(w, tip, 0.45);
  const out = [
    ...(near
      ? [
          pa(
            'second',
            `M${P(w)}Q${P([mid[0] - 6, mid[1] + 4])} ${P(tip)}Q${P(lerp(tip, back, 0.5))} ${P(back)}Z`,
          ),
        ]
      : []),
    sub(
      pa(
        'base',
        tube([
          [...w, arm * 0.62],
          [...mid, arm * 0.5],
          [...tip, 6.5],
        ]),
      ),
      0.45,
    ),
    ca('base', s[0], s[1], e[0], e[1], arm, arm * 0.85),
    ca('base', e[0], e[1], w[0], w[1], arm * 0.85, arm * 0.72),
  ];
  if (near) {
    out.push(lw(`M${P(lerp(w, tip, 0.2))}Q${P(lerp(mid, back, 0.35))} ${P(lerp(tip, back, 0.4))}`, 0.6));
    out.push(
      ...claws(
        'extra',
        [
          [w[0] + 4, w[1] + 2],
          [w[0] + 10, w[1] + 4],
        ],
        12,
        10,
        0.3,
      ),
    );
  }
  return out;
}

/**
 * Veerpip: a chick walking on all fours, as pterosaurs did on the ground: the wings fold into
 * front legs with the long finger furled up over the back, the body low and level, the neck up.
 */
const veerpip = form({
  id: 'veerpip',
  family,
  plan: 'chiropter',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-44, -60],
        knee: [-58, -34],
        ankle: [-50, -12],
        thigh: 13,
        shin: 8,
        fill: 'base',
        foot: 'sole',
        footLen: 28,
      }),
    ),
    px('wingF', 'wingF', 1, fur, ...folded([4, -76], [12, -48], [8, -14], [-58, -104], [-40, -58], 9, false)),
    px(
      'body',
      'body',
      2,
      { ...fur, belly: { fill: 'second', depth: 0.4 } },
      el('base', -14, -62, 42, 30, -10),
      sub(tuft('base', [-48, -70], [-72, -72], 3, 22), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...limb({
        hip: [-30, -54],
        knee: [-20, -30],
        ankle: [-34, -12],
        thigh: 14,
        shin: 9,
        fill: 'base',
        foot: 'sole',
        footLen: 30,
        claws: 'extra',
      }),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...fur, role: 'feature' },
      ...folded([16, -72], [30, -46], [26, -14], [-40, -112], [-26, -50], 10),
    ),
    pc('neck', 'head', 5, ca('base', 16, -76, 40, -106, 18, 14)),
    px(
      'crest',
      'crest',
      5,
      { surface: 'stone', role: 'hook' },
      ...crest([20, -102], [54, -138], [-26, -156], 2),
    ),
    px('head', 'head', 6, fur, ...head(52, -116, 0.95, 72)),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -122],
      [64, -124],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [52, -116],
  mouth: [100, -110],
  center: [-14, -62],
  motion: motion('bob', 'swoop', 0.55, 0.04),
  anatomy: ['legs', 'wings', 'jaws', 'claws'],
  hook: 'a stubby two-slab slate crest on the skull of a fuzzy terracotta pterosaur chick walking on its folded wings',
  batch: 'p15',
  k: 1.12,
  dx: -24,
  dy: -2,
});

/**
 * Veercrag: hanging in an updraft on the upstroke. The body is upright, the legs dangle with
 * their claws open, and both wings are raised high behind it in a deep V.
 */
const veercrag = form({
  id: 'veercrag',
  family,
  plan: 'chiropter',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      fur,
      ...wing([-2, -150], [-14, -212], [-78, -246], [-40, -104], 0.1, 11, false, 0.08),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-20, -92],
        knee: [-30, -74],
        ankle: [-30, -54],
        thigh: 11,
        shin: 8,
        fill: 'base',
        foot: 'none',
        haunch: false,
      }),
      ...claws('extra', [[-30, -50]], 14, 100, 0.3),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.4 } },
      el('base', -8, -126, 38, 52, 14),
      sub(tuft('base', [-30, -96], [-44, -80], 3, 20), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...limb({
        hip: [-6, -88],
        knee: [-12, -68],
        ankle: [-6, -50],
        thigh: 12,
        shin: 8,
        fill: 'base',
        foot: 'none',
        haunch: false,
      }),
      ...claws(
        'extra',
        [
          [-6, -46],
          [0, -48],
        ],
        14,
        80,
        0.3,
      ),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...fur, role: 'feature' },
      ...wing([6, -150], [-30, -198], [-108, -204], [-44, -92], 0.08, 12, true, 0.08),
    ),
    pc('neck', 'head', 5, ca('base', 14, -160, 38, -178, 18, 14)),
    px(
      'crest',
      'crest',
      5,
      { surface: 'stone', role: 'hook' },
      ...crest([22, -174], [56, -210], [-36, -236], 3),
    ),
    px('head', 'head', 6, fur, ...head(52, -186, 1.06, 72)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [46, -192],
      [64, -194],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [52, -186],
  mouth: [104, -180],
  center: [-6, -128],
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['wings', 'jaws', 'floating', 'claws'],
  hook: 'a three-slab slate crest sweeping back from the skull of an upright pterosaur, both wings raised high in a beat',
  batch: 'p15',
  k: 0.92,
  dx: 2,
});

/**
 * Veerspire: a banking glider. The body is level and long, the legs trail straight back, the
 * far wing rises behind and the near wing sweeps low, so the span reads as a wide arrowhead;
 * the crest stands up as a tall spire of slate.
 */
const veerspire = form({
  id: 'veerspire',
  family,
  plan: 'chiropter',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      fur,
      ...wing([-10, -116], [-30, -162], [-120, -182], [-70, -104], 0.1, 12, false, 0.08),
    ),
    pc(
      'legs',
      'legBN',
      2,
      ...limb({
        hip: [-46, -98],
        knee: [-72, -92],
        ankle: [-98, -96],
        thigh: 14,
        shin: 10,
        fill: 'base',
        foot: 'none',
        haunch: false,
      }),
      ...claws(
        'extra',
        [
          [-102, -94],
          [-98, -88],
        ],
        15,
        170,
        -0.3,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.38 } },
      el('base', -4, -100, 62, 38, -4),
      sub(tuft('base', [-52, -110], [-80, -114], 3, 24), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...fur, role: 'feature' },
      ...wing([8, -98], [-10, -62], [-116, -52], [-70, -96], 0.1, 12, true, -0.08),
    ),
    pc('neck', 'head', 5, ca('base', 36, -110, 66, -124, 24, 19)),
    px(
      'crest',
      'crest',
      5,
      { surface: 'stone', role: 'hook' },
      ...crest([50, -134], [84, -150], [22, -234], 4),
    ),
    px('head', 'head', 6, fur, ...head(78, -128, 1.2, 66)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [74, -134],
      [92, -136],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [78, -130],
  mouth: [130, -122],
  center: [-6, -102],
  motion: motion('hover', 'swoop', 0.4, 0.035),
  anatomy: ['wings', 'jaws', 'floating', 'claws'],
  hook: 'a tall spire crest of stacked slate slabs standing up from a banking pterosaur glider',
  batch: 'p15',
  k: 0.8,
  dx: -14,
});

export default {
  provenance: provenance('content/families/veerpip/brief.ts', 'p15', 2),
  arts: [veerpip, veercrag, veerspire],
} satisfies FormArtModule;
