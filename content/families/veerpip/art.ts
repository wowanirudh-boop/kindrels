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
        hip: [-36, -56],
        knee: [-52, -34],
        ankle: [-44, -12],
        thigh: 13,
        shin: 8,
        fill: 'base',
        foot: 'sole',
        footLen: 30,
      }),
    ),
    px('wingF', 'wingF', 1, fur, ...wing([-4, -88], [-34, -124], [-106, -132], [-56, -70], 0.12, 10, false)),
    px(
      'body',
      'body',
      2,
      { ...fur, belly: { fill: 'second', depth: 0.38 } },
      el('base', -16, -66, 44, 38, -16),
      sub(tuft('base', [-54, -78], [-78, -82], 3, 24), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      3,
      ...limb({
        hip: [-26, -50],
        knee: [-36, -28],
        ankle: [-26, -12],
        thigh: 14,
        shin: 9,
        fill: 'base',
        foot: 'sole',
        footLen: 32,
        claws: 'extra',
      }),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...fur, role: 'feature' },
      ...wing([12, -90], [-10, -132], [-88, -148], [-34, -60], 0.12, 11),
    ),
    pc('neck', 'head', 5, ca('base', 10, -84, 36, -116, 19, 15)),
    px(
      'crest',
      'crest',
      5,
      { surface: 'stone', role: 'hook' },
      ...crest([12, -112], [46, -150], [-58, -176], 2),
    ),
    px('head', 'head', 6, fur, ...head(44, -126, 1, 76)),
  ],
  eyes: {
    style: 'round',
    at: [
      [38, -132],
      [56, -134],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [44, -126],
  mouth: [96, -120],
  center: [-16, -66],
  motion: motion('bob', 'swoop', 0.55, 0.04),
  anatomy: ['legs', 'wings', 'jaws', 'claws'],
  hook: 'a stubby two-slab slate crest on the skull of a fuzzy terracotta pterosaur chick',
  batch: 'p15',
  k: 1,
  dx: -2,
  dy: -2,
});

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
      ...wing([-18, -112], [-30, -172], [-112, -222], [-70, -96], 0.26, 11, false, 0.1),
    ),
    pc(
      'legs',
      'legBN',
      2,
      ...limb({
        hip: [-46, -96],
        knee: [-70, -80],
        ankle: [-90, -70],
        thigh: 12,
        shin: 8,
        fill: 'base',
        foot: 'none',
        haunch: false,
      }),
      ...claws(
        'extra',
        [
          [-94, -68],
          [-90, -62],
        ],
        14,
        150,
        -0.3,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.38 } },
      el('base', -12, -108, 46, 30, -22),
      sub(tuft('base', [-52, -98], [-74, -92], 3, 22), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...fur, role: 'feature' },
      ...wing([4, -118], [8, -182], [-70, -240], [-44, -92], 0.28, 12, true, 0.1),
    ),
    pc('neck', 'head', 5, ca('base', 14, -122, 42, -144, 19, 15)),
    px(
      'crest',
      'crest',
      5,
      { surface: 'stone', role: 'hook' },
      ...crest([22, -138], [56, -180], [-64, -212], 3),
    ),
    px('head', 'head', 6, fur, ...head(54, -152, 1.04, 82)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [48, -158],
      [66, -160],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [54, -152],
  mouth: [106, -146],
  center: [-12, -108],
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['wings', 'jaws', 'floating', 'claws'],
  hook: 'a three-slab slate crest sweeping back from the skull, wings raised in a beat',
  batch: 'p15',
  k: 0.92,
  dx: -2,
  dy: 4,
});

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
      ...wing([-14, -122], [-34, -184], [-122, -214], [-72, -102], 0.26, 12, false, 0.1),
    ),
    pc(
      'legs',
      'legBN',
      2,
      ...limb({
        hip: [-50, -100],
        knee: [-76, -86],
        ankle: [-98, -80],
        thigh: 14,
        shin: 10,
        fill: 'base',
        foot: 'none',
        haunch: false,
      }),
      ...claws(
        'extra',
        [
          [-102, -78],
          [-98, -72],
        ],
        15,
        160,
        -0.3,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.38 } },
      el('base', -14, -112, 58, 40, -14),
      sub(tuft('base', [-58, -106], [-84, -102], 3, 26), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...fur, role: 'feature' },
      ...wing([6, -114], [-30, -146], [-130, -140], [-62, -96], 0.24, 11, true, 0.1),
    ),
    pc('neck', 'head', 5, ca('base', 14, -122, 50, -150, 22, 17)),
    px(
      'crest',
      'crest',
      5,
      { surface: 'stone', role: 'hook' },
      ...crest([28, -142], [66, -188], [-50, -262], 4),
    ),
    px('head', 'head', 6, fur, ...head(62, -158, 1.08, 84)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [58, -162],
      [76, -164],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [62, -158],
  mouth: [118, -150],
  center: [-14, -112],
  motion: motion('hover', 'swoop', 0.4, 0.035),
  anatomy: ['wings', 'jaws', 'floating', 'claws'],
  hook: 'a tall spire crest of stacked slate slabs towering over a gliding pterosaur',
  batch: 'p15',
  k: 0.82,
  dx: -2,
});

export default {
  provenance: provenance('content/families/veerpip/brief.ts', 'p15', 1),
  arts: [veerpip, veercrag, veerspire],
} satisfies FormArtModule;
