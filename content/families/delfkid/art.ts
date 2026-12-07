import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'delfkid';
/** Tan short coat, cream belly and muzzle, grey stone horns, dark flint hooves. */
const palette = { base: '#A88E6E', second: '#EADFCB', accent: '#8C8E96', extra: '#323844' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A leg: haunch, shin with a dark front stripe, and a flint hoof. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, haunch = true) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'hoof', footFill: 'extra', haunch });

/**
 * A stone horn along a quadratic centre line b → c → t, `w` wide at the base, tapering to a point,
 * with strata ring seams across it.
 */
function horn(b: XY, c: XY, t: XY, w: number, rings: number) {
  const P = (u: number): XY => [
    (1 - u) ** 2 * b[0] + 2 * u * (1 - u) * c[0] + u * u * t[0],
    (1 - u) ** 2 * b[1] + 2 * u * (1 - u) * c[1] + u * u * t[1],
  ];
  const N = (u: number): XY => {
    const a = P(Math.max(0, u - 0.01));
    const z = P(Math.min(1, u + 0.01));
    const l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1;
    return [-(z[1] - a[1]) / l, (z[0] - a[0]) / l];
  };
  const hw = (u: number) => (u >= 1 ? 0.5 : Math.max(6, (w / 2) * (1 - u) ** 0.6));
  const left: number[] = [];
  const right: number[] = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const p = P(u);
    const n = N(u);
    left.push(r1(p[0] + n[0] * hw(u)), r1(p[1] + n[1] * hw(u)));
    right.unshift(r1(p[1] - n[1] * hw(u)), r1(p[0] - n[0] * hw(u)));
  }
  for (let i = 0; i < right.length; i += 2)
    [right[i], right[i + 1]] = [right[i + 1] as number, right[i] as number];
  const out = [po('accent', ...left, ...right)];
  for (let k = 1; k <= rings; k++) {
    const u = (k / (rings + 1)) * 0.85;
    const p = P(u);
    const n = N(u);
    const h = hw(u) * 0.45;
    out.push(
      lw(`M${r1(p[0] + n[0] * h)} ${r1(p[1] + n[1] * h)}L${r1(p[0] - n[0] * h)} ${r1(p[1] - n[1] * h)}`, 0.8),
    );
  }
  return out;
}

/** A goat head: a long skull with a cream muzzle angled down, a nose and a mouth seam. */
const head = (x: number, y: number, s: number, rot: number, mry = 13 * s) => [
  el('base', x, y, 30 * s, 21 * s, rot),
  ...muzzle('second', r1(x + 26 * s), r1(y + 12 * s), r1(17 * s), r1(mry), { nose: 'extra', rot: rot + 10 }),
];

/** Stage 1: a frisky kid bucking in play: forehooves planted, rump and hind legs kicked up. */
const delfkid = form({
  id: 'delfkid',
  family,
  plan: 'ungulate',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([22, -86], [14, -52], [20, -16], 12, 8),
      ...leg([-36, -122], [-58, -96], [-90, -118], 14, 8),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -56, -132, -62, -164, 15, 4),
      mk(lf('extra', -59, -148, -62, -164, 12, 4)),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.34 } },
      el('base', -6, -104, 58, 34, 18),
      lw('M-46 -112Q-40 -98 -30 -94', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([36, -84], [44, -50], [40, -16], 13, 8),
      ...leg([-44, -116], [-70, -102], [-100, -132], 15, 8),
    ),
    pc(
      'neck',
      'body',
      5,
      ca('base', 34, -94, 52, -122, 22, 18),
      sub(tuft('second', [48, -106], [46, -86], 3, 18), 0.45),
    ),
    pc('ear', 'earN', 6, lf('base', 58, -146, 18, -138, 26, 6), mk(lf('second', 54, -145, 24, -139, 13, 4))),
    px('head', 'head', 7, fur, ...head(72, -132, 1.25, 28), lw('M46 -116Q54 -108 66 -108', 0.7)),
    px(
      'horn',
      'crest',
      8,
      { surface: 'stone', role: 'hook' },
      ...horn([64, -154], [62, -170], [52, -176], 16, 1),
      ...horn([80, -152], [80, -168], [70, -176], 14, 0),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [64, -142],
      [94, -136],
    ],
    size: 25,
    iris: 'base',
  },
  head: [74, -132],
  mouth: [108, -110],
  center: [-6, -104],
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a frisky big-headed kid bucking up its hind legs, two tiny ringed stone horn nubs',
  batch: 'p03',
  k: 0.92,
  dx: 4,
});

/** Stage 2: a lean buck rearing up on its hind legs, forehooves tucked, long horns swept back. */
const delfbuck = form({
  id: 'delfbuck',
  family,
  plan: 'ungulate',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-18, -112], [10, -64], [-12, -16], 18, 11),
      ...leg([40, -196], [80, -204], [96, -172], 14, 10),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -54, -108, -86, -116, 20, 3),
      mk(lf('extra', -70, -112, -86, -116, 17, 3)),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.32 } },
      el('base', 2, -150, 78, 46, -52),
      lw('M-30 -118Q-16 -110 -8 -98', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([-34, -108], [-6, -60], [-36, -16], 22, 12),
      ...leg([46, -184], [88, -174], [84, -132], 15, 10),
    ),
    pc(
      'neck',
      'body',
      5,
      ca('base', 44, -200, 62, -248, 28, 21),
      sub(tuft('second', [60, -230], [58, -202], 3, 22), 0.45),
    ),
    pc('ear', 'earN', 6, lf('base', 66, -270, 28, -268, 28, 5), mk(lf('second', 62, -269, 34, -268, 16, 3))),
    px('head', 'head', 7, fur, ...head(84, -264, 1.15, 36, 22), lw('M62 -246Q70 -238 82 -238', 0.7)),
    px(
      'horn',
      'crest',
      8,
      { surface: 'stone', role: 'hook' },
      ...horn([74, -284], [40, -350], [-56, -318], 28, 4),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [74, -274],
      [102, -266],
    ],
    size: 27,
    iris: 'base',
  },
  head: [86, -264],
  mouth: [114, -240],
  center: [4, -150],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a lean buck rearing up on its hind legs, long stone horns swept back and ringed with strata',
  batch: 'p03',
  k: 0.7,
  dx: -4,
});

/** Stage 3: a heavy bearded climber perched with all four hooves gathered on a crag, huge horns. */
const delfcrag = form({
  id: 'delfcrag',
  family,
  plan: 'ungulate',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'crag',
      'root',
      0,
      { surface: 'stone' },
      po('second', -64, 0, -58, -52, -34, -82, 44, -86, 62, -54, 72, 0),
      lw('M-40 -56L-6 -66L30 -60', 0.7),
      lw('M-6 -66L-12 -24', 0.6),
      lw('M40 -34L58 -10', 0.6),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...limb({
        hip: [24, -156],
        knee: [20, -122],
        ankle: [16, -92],
        thigh: 16,
        shin: 11,
        fill: 'base',
        foot: 'hoof',
        footFill: 'extra',
        ground: -84,
      }),
      ...limb({
        hip: [-40, -158],
        knee: [-14, -126],
        ankle: [-6, -92],
        thigh: 20,
        shin: 11,
        fill: 'base',
        foot: 'hoof',
        footFill: 'extra',
        ground: -84,
      }),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -76, -186, -96, -210, 22, -3),
      mk(lf('extra', -86, -198, -96, -210, 18, -3)),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -8, -176, 74, 46, -8),
      sub(tuft('base', [-30, -138], [-36, -110], 5, 70), 0.45),
      lw('M-64 -168Q-60 -150 -48 -144', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...limb({
        hip: [36, -152],
        knee: [36, -118],
        ankle: [28, -92],
        thigh: 17,
        shin: 12,
        fill: 'base',
        foot: 'hoof',
        footFill: 'extra',
        ground: -84,
      }),
      ...limb({
        hip: [-56, -156],
        knee: [-28, -124],
        ankle: [-22, -92],
        thigh: 23,
        shin: 12,
        fill: 'base',
        foot: 'hoof',
        footFill: 'extra',
        ground: -84,
      }),
    ),
    pc(
      'neck',
      'body',
      5,
      ca('base', 32, -186, 64, -232, 36, 26),
      sub(tuft('base', [36, -170], [44, -136], 4, 40), 0.45),
    ),
    pc('ear', 'earN', 6, lf('base', 72, -262, 32, -258, 30, 5), mk(lf('second', 68, -261, 38, -259, 18, 3))),
    px(
      'head',
      'head',
      7,
      fur,
      ...head(90, -252, 1.2, 44, 24),
      sub(tuft('extra', [96, -228], [94, -176], 4, 34), 0.5),
    ),
    px(
      'horn',
      'crest',
      8,
      { surface: 'stone', role: 'hook' },
      ...horn([80, -276], [10, -376], [-118, -262], 44, 7),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [80, -264],
      [106, -256],
    ],
    size: 29,
    iris: 'base',
    lid: 0.2,
  },
  head: [92, -252],
  mouth: [118, -226],
  center: [-8, -176],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a heavy bearded ibex perched on a crag, all four hooves gathered, enormous scimitar stone horns sweeping back',
  batch: 'p03',
  k: 0.64,
  dx: 2,
});

export default {
  provenance: provenance('content/families/delfkid/brief.ts', 'p03', 2),
  arts: [delfkid, delfbuck, delfcrag],
} satisfies FormArtModule;
