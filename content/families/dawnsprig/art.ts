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

const dawnsprig = form({
  id: 'dawnsprig',
  family,
  plan: 'wader',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-26, -92], [-38, -52], [-30, -8], 6.2, false)),
    px(
      'tail',
      'tail1',
      2,
      leafy,
      ...blade([-60, -132], [-118, -150], 22, -6),
      ...blade([-60, -126], [-116, -108], 22, 6, true),
      ...blade([-56, -122], [-98, -80], 20, 6, true),
    ),
    px(
      'body',
      'body',
      3,
      { ...plume, belly: { fill: 'base', depth: 0.3 } },
      el('base', -12, -128, 56, 40, -10),
      sub(tuft('base', [10, -96], [16, -76], 3, 26), 0.45),
    ),
    pc('legs', 'legFN', 4, ...leg([-4, -94], [-14, -54], [0, -8], 6.4)),
    px('wing', 'wingN', 5, plume, ...wing([14, -142], [-74, -112], 34)),
    px(
      'neck',
      'head',
      2,
      plume,
      pa(
        'base',
        tube([
          [12, -132, 18],
          [28, -150, 16],
          [40, -172, 14],
          [40, -192, 15],
        ]),
      ),
    ),
    px(
      'crest',
      'crest',
      7,
      { ...leafy, role: 'hook' },
      ...blade([36, -214], [6, -252], 22, -6),
      ...blade([40, -214], [68, -254], 22, 6),
      ...blade([34, -212], [-6, -230], 16, -4, true),
    ),
    px('head', 'head', 8, plume, ...head(46, -200, 26, 46)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [47, -206],
      [62, -207],
    ],
    size: 21,
  },
  head: [46, -200],
  mouth: [100, -190],
  center: [-12, -128],
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a young crane with a crest of green rice-seedling blades behind its red crown',
  k: 0.9,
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
    pc('legsF', 'legFF', 1, ...leg([-32, -138], [-46, -78], [-34, -8], 6.8, false)),
    px(
      'tail',
      'tail1',
      2,
      leafy,
      ...ear([-68, -160], [-124, -150], 20, -10, [-134, -118]),
      ...ear([-66, -152], [-112, -104], 20, 8, [-114, -72]),
    ),
    px(
      'neck',
      'head',
      2,
      plume,
      pa(
        'base',
        tube([
          [-2, -168, 17],
          [22, -186, 14],
          [38, -210, 11],
          [30, -236, 11],
          [42, -252, 13],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      plume,
      el('base', -20, -160, 62, 37, -14),
      sub(tuft('base', [-2, -132], [4, -112], 3, 24), 0.45),
    ),
    pc('legs', 'legFN', 4, ...leg([-8, -140], [-20, -80], [-2, -8], 6.8)),
    px(
      'wing',
      'wingN',
      5,
      { ...leafy, role: 'feature' },
      lf('base', 8, -174, -70, -142, 36, -6),
      ...feathers('accent', [-24, -160], 166, 182, 4, 70, 18, { shrink: 0.2 }),
      sub(lf('accent', 2, -168, -54, -148, 20, -4), 0.45),
    ),
    px(
      'crest',
      'crest',
      7,
      { ...leafy, role: 'hook' },
      ...ear([38, -272], [-34, -284], 18, -16, [-56, -258]),
      ...ear([42, -276], [-12, -298], 18, -14, [-38, -284]),
      ...blade([48, -276], [66, -298], 16, 4, true),
    ),
    px('head', 'head', 8, plume, ...head(50, -256, 25, 54)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [51, -263],
      [66, -264],
    ],
    size: 24,
  },
  head: [50, -256],
  mouth: [110, -244],
  center: [-20, -160],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a tall crane trailing sweeping rice-ear plumes from its crown, with green layered wing panels',
  k: 0.78,
  dx: 10,
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dawnsprig/brief.ts', 'p03', 1),
  arts: [dawnsprig, dawnstilt],
} satisfies FormArtModule;
