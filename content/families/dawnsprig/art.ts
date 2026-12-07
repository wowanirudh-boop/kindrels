import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'dawnsprig';
/** White plumage, wet slate-teal legs and bill, rice-green blades, a red crown. */
const palette = { base: '#EAF2DF', second: '#2F5560', accent: '#6DBA4A', extra: '#D8413A' };
const plume = { surface: 'fur' } as const;
const leafy = { surface: 'glossy' } as const;
const rd = Math.round;
type XY = [number, number];

/** A rice blade with a midrib seam. */
const blade = (a: XY, b: XY, w: number, bend = 0, inner = false) => {
  const l = lf('accent', a[0], a[1], b[0], b[1], w, bend);
  return [
    inner ? sub(l, 0.45) : l,
    lw(
      `M${a[0]} ${a[1]}Q${rd((a[0] + b[0]) / 2 + bend * 0.5)} ${rd((a[1] + b[1]) / 2)} ${rd(a[0] + (b[0] - a[0]) * 0.8)} ${rd(a[1] + (b[1] - a[1]) * 0.8)}`,
      0.55,
    ),
  ];
};

/** A stilt leg: feathered thigh, a slate tibia, the backward heel joint, tarsus and three toes. */
const leg = (hip: XY, heel: XY, foot: XY, r: number, thigh = true) => {
  const out = [
    ca('second', hip[0], hip[1], heel[0], heel[1], r, r),
    sub(ca('second', heel[0], heel[1], foot[0], foot[1] - 4, r, r), 0.45),
    sub(lf('second', foot[0] - 4, -7, foot[0] + 34, -7, 13, 1), 0.45),
    sub(lf('second', foot[0], -8, foot[0] + 24, -14, 13, -1), 0.45),
    sub(lf('second', foot[0] + 2, -7, foot[0] - 18, -7, 13, 0), 0.45),
  ];
  if (thigh) out.unshift(el('base', hip[0], hip[1] - 4, r * 2.1, r * 2.6, 10));
  return out;
};

/** A folded white wing: a covert leaf with three primaries trailing past it. */
const wing = (r0: XY, t: XY, w: number) => {
  const a = (Math.atan2(t[1] - r0[1], t[0] - r0[0]) * 180) / Math.PI;
  const len = Math.hypot(t[0] - r0[0], t[1] - r0[1]);
  return [
    lf('base', r0[0], r0[1], t[0] * 0.85 + r0[0] * 0.15, t[1] * 0.85 + r0[1] * 0.15, w, -6),
    ...feathers(
      'base',
      [r0[0] + (t[0] - r0[0]) * 0.4, r0[1] + (t[1] - r0[1]) * 0.4],
      a - 4,
      a + 8,
      3,
      len * 0.62,
      w * 0.45,
    ),
  ];
};

/** The crane head: a white skull, a red crown, a slate bill with a gape seam. */
const head = (x: number, y: number, r: number, bill: number) => [
  ci('base', x, y, r),
  sub(el('extra', x - r * 0.05, y - r * 0.62, r * 0.62, r * 0.38, -8), 0.45),
  lf('second', x + r * 0.6, y + r * 0.15, x + r * 0.6 + bill, y + r * 0.45, r * 0.62, -2),
  lw(`M${rd(x + r * 0.75)} ${rd(y + r * 0.32)}L${rd(x + r * 0.6 + bill * 0.8)} ${rd(y + r * 0.44)}`, 0.7),
];

/** A tucked stilt leg for a crouching chick: the heel folded low, tarsus forward to the toes. */
const crouchLeg = (hip: XY, heel: XY, foot: XY, r: number, thigh = true) => leg(hip, heel, foot, r, thigh);

/**
 * A lifted dance leg: the tibia swung forward to a raised heel, the tarsus hanging back down and
 * the three toes curled under (no ground contact).
 */
const liftLeg = (hip: XY, heel: XY, foot: XY, r: number) => [
  el('base', hip[0], hip[1] - 4, r * 2.1, r * 2.6, -20),
  ca('second', hip[0], hip[1], heel[0], heel[1], r, r),
  sub(ca('second', heel[0], heel[1], foot[0], foot[1], r, r * 0.9), 0.45),
  sub(lf('second', foot[0] - 2, foot[1], foot[0] + 22, foot[1] + 12, 12, 4), 0.45),
  sub(lf('second', foot[0], foot[1], foot[0] + 6, foot[1] + 24, 12, -3), 0.45),
];

/**
 * A display wing thrown open and raised up and back: a broad white wing from the shoulder, its
 * trailing edge scalloped into secondaries, and green rice-leaf primaries fanning from the wrist.
 * `sh` is the shoulder; the wing is drawn for a shoulder at the origin and shifted there.
 */
const spreadWing = (sh: XY, f = 1, prim = 4) => {
  const P = (x: number, y: number) => `${rd(sh[0] + x * f)} ${rd(sh[1] + y * f)}`;
  const wr: XY = [rd(sh[0] - 50 * f), rd(sh[1] - 64 * f)];
  return [
    ...feathers('accent', wr, -176, -138, prim, 62 * f, 20, { shrink: 0.2, bend: -4 }),
    pa(
      'base',
      `M${P(0, 0)}Q${P(-12, -52)} ${P(-44, -66)}Q${P(-74, -78)} ${P(-104, -72)}L${P(-92, -58)}L${P(-104, -44)}L${P(-88, -36)}L${P(-96, -20)}L${P(-78, -18)}L${P(-80, -2)}L${P(-60, -4)}L${P(-56, 10)}Q${P(-28, 14)} ${P(0, 0)}Z`,
    ),
    lw(`M${P(-8, -6)}Q${P(-30, -40)} ${P(-70, -50)}`, 0.6),
    lw(`M${P(-30, 4)}Q${P(-48, -14)} ${P(-80, -22)}`, 0.5),
  ];
};

const dawnsprig = form({
  id: 'dawnsprig',
  family,
  plan: 'wader',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...crouchLeg([-22, -66], [-36, -36], [-24, -8], 6.4, false)),
    px(
      'tail',
      'tail1',
      2,
      leafy,
      ...blade([-62, -106], [-104, -120], 18, -6),
      ...blade([-60, -98], [-100, -84], 18, 6, true),
    ),
    px(
      'body',
      'body',
      3,
      { ...plume, belly: { fill: 'base', depth: 0.3 } },
      el('base', -8, -100, 60, 48, -6),
      sub(tuft('base', [18, -70], [22, -54], 3, 26), 0.45),
      sub(tuft('base', [-60, -96], [-78, -80], 3, 22), 0.45),
    ),
    pc('legs', 'legFN', 4, ...crouchLeg([2, -66], [-10, -36], [6, -8], 6.6)),
    px('wing', 'wingN', 5, plume, ...wing([16, -118], [-70, -96], 36)),
    px(
      'neck',
      'head',
      2,
      plume,
      pa(
        'base',
        tube([
          [18, -116, 22],
          [32, -132, 20],
          [44, -146, 20],
        ]),
      ),
    ),
    px(
      'crest',
      'crest',
      7,
      { ...leafy, role: 'hook' },
      ...blade([44, -178], [24, -212], 18, -5),
      ...blade([50, -178], [72, -210], 18, 5),
      ...blade([40, -176], [12, -190], 14, -3, true),
    ),
    px('head', 'head', 8, plume, ...head(52, -152, 31, 34)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [54, -158],
      [70, -159],
    ],
    size: 24,
  },
  head: [52, -152],
  mouth: [92, -142],
  center: [-8, -100],
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a downy crane chick, neck tucked, with a crest of green rice-seedling blades behind its red crown',
  k: 1,
  batch: 'p03',
});

/** A drooping rice ear: an arched stalk blade ending in a grain head with husk seams. */
const ear = (a: XY, b: XY, w: number, bend: number, tip: XY) => [
  ...blade(a, b, w, bend),
  sub(lf('accent', b[0] + (a[0] < b[0] ? -4 : 4), b[1], tip[0], tip[1], 16, 3), 0.45),
  lw(`M${rd((b[0] * 2 + tip[0]) / 3 - 2)} ${rd((b[1] * 2 + tip[1]) / 3)}l6 2`, 0.55),
  lw(`M${rd((b[0] + tip[0] * 2) / 3 - 1)} ${rd((b[1] + tip[1] * 2) / 3)}l5 2`, 0.55),
];

const dawnstilt = form({
  id: 'dawnstilt',
  legacyOffset: true,
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  pieces: [
    px('wingF', 'wingF', 1, leafy, ...spreadWing([8, -142], 0.95, 3)),
    pc('legsF', 'legFF', 1, ...leg([-22, -110], [-34, -58], [-20, -8], 6, false)),
    px(
      'tail',
      'tail1',
      2,
      leafy,
      ...feathers('base', [-56, -114], 150, 184, 3, 46, 22, { bend: 4 }),
      ...ear([-58, -122], [-98, -132], 14, -8, [-112, -112]),
    ),
    px(
      'neck',
      'head',
      2,
      plume,
      pa(
        'base',
        tube([
          [6, -126, 14],
          [20, -150, 10],
          [26, -174, 9],
          [22, -192, 9],
          [28, -204, 10],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      plume,
      el('base', -16, -118, 46, 30, -22),
      sub(tuft('base', [6, -102], [14, -84], 3, 22), 0.45),
    ),
    pc('legs', 'legFN', 4, ...liftLeg([-6, -106], [26, -80], [14, -48], 6)),
    px('wing', 'wingN', 5, { ...leafy, role: 'feature' }, ...spreadWing([-2, -124], 1.12)),
    px(
      'crest',
      'crest',
      7,
      { ...leafy, role: 'hook' },
      ...blade([28, -218], [-24, -230], 16, -8),
      ...ear([30, -222], [2, -240], 14, -6, [-16, -236]),
    ),
    px('head', 'head', 8, plume, ...head(34, -206, 19, 46), sub(el('extra', 30, -219, 15, 8, -8), 0.45)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [35, -211],
      [48, -212],
    ],
    size: 21,
  },
  head: [34, -206],
  mouth: [82, -196],
  center: [-16, -118],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a tall dancing crane, one leg raised and its leaf-feathered wings thrown open, rice-ear plumes trailing from its red crown',
  k: 0.95,
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dawnsprig/brief.ts', 'p03', 1),
  arts: [dawnsprig, dawnstilt],
} satisfies FormArtModule;
