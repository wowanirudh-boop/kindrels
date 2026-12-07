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
      ...leg([36, -100], [42, -60], [40, -16], 11, 7),
      ...leg([-54, -102], [-64, -62], [-54, -16], 14, 7),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -76, -124, -92, -150, 14, -3),
      mk(lf('extra', -84, -137, -92, -150, 11, -3)),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.34 } },
      el('base', -10, -116, 68, 38, -4),
      lw('M-60 -110Q-56 -96 -46 -90', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([52, -100], [74, -76], [80, -52], 12, 8, false),
      ...leg([-38, -102], [-50, -60], [-40, -16], 15, 8),
    ),
    pc(
      'neck',
      'body',
      5,
      ca('base', 34, -126, 60, -166, 24, 18),
      sub(tuft('second', [52, -150], [44, -126], 3, 20), 0.45),
    ),
    pc('ear', 'earN', 6, lf('base', 56, -190, 22, -182, 22, 5), mk(lf('second', 52, -188, 28, -184, 11, 3))),
    px('head', 'head', 7, fur, ...head(74, -184, 1.15, 26), lw('M50 -168Q58 -160 70 -160', 0.7)),
    px(
      'horn',
      'crest',
      8,
      { surface: 'stone', role: 'hook' },
      ...horn([66, -206], [56, -240], [24, -244], 20, 2),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [66, -194],
      [94, -188],
    ],
    size: 24,
    iris: 'base',
  },
  head: [76, -184],
  mouth: [108, -164],
  center: [-10, -118],
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a leggy kid with two short back-curving stone horns ringed with strata',
  batch: 'p03',
  k: 0.95,
});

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
      ...leg([46, -122], [52, -72], [48, -16], 13, 9),
      ...leg([-62, -124], [-74, -72], [-62, -16], 17, 9),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -82, -146, -98, -172, 15, -3),
      mk(lf('extra', -90, -159, -98, -172, 13, -3)),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.32 } },
      el('base', -10, -138, 78, 38, -4),
      lw('M-68 -130Q-64 -114 -52 -108', 0.7),
      lw('M30 -150Q40 -132 36 -116', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([62, -124], [68, -72], [66, -16], 14, 9),
      ...leg([-42, -126], [-56, -74], [-46, -16], 18, 9),
    ),
    pc(
      'neck',
      'body',
      5,
      ca('base', 44, -148, 72, -198, 26, 19),
      sub(tuft('second', [64, -186], [56, -158], 3, 22), 0.45),
    ),
    pc('ear', 'earN', 6, lf('base', 70, -222, 36, -214, 22, 5), mk(lf('second', 66, -220, 42, -216, 13, 3))),
    px('head', 'head', 7, fur, ...head(88, -214, 1.1, 32), lw('M66 -198Q74 -190 86 -190', 0.7)),
    px(
      'horn',
      'crest',
      8,
      { surface: 'stone', role: 'hook' },
      ...horn([80, -234], [54, -300], [-30, -268], 26, 4),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [80, -222],
      [106, -216],
    ],
    size: 24,
    iris: 'base',
  },
  head: [90, -214],
  mouth: [120, -192],
  center: [-10, -138],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a lean buck, head high, with long stone horns arcing back, ringed with strata',
  batch: 'p03',
  k: 0.8,
});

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
      po('accent', 20, 0, 30, -46, 62, -70, 104, -64, 124, -34, 128, 0),
      lw('M40 -40L72 -50L100 -44', 0.7),
      lw('M66 -50L60 -20', 0.6),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([52, -150], [74, -110], [70, -80], 15, 10),
      ...leg([-70, -136], [-86, -80], [-72, -16], 20, 10),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -92, -150, -110, -178, 17, -3),
      mk(lf('extra', -101, -164, -110, -178, 14, -3)),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.32 } },
      el('base', -14, -148, 84, 44, -10),
      lw('M-76 -136Q-72 -118 -60 -112', 0.7),
      lw('M30 -170Q42 -150 38 -130', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([66, -150], [92, -112], [96, -80], 16, 11),
      ...leg([-50, -138], [-64, -80], [-52, -16], 21, 11),
    ),
    pc(
      'neck',
      'body',
      5,
      ca('base', 46, -164, 80, -214, 32, 22),
      sub(tuft('second', [74, -200], [66, -168], 3, 26), 0.45),
    ),
    pc('ear', 'earN', 6, lf('base', 80, -240, 44, -234, 24, 5), mk(lf('second', 76, -238, 50, -236, 14, 3))),
    px(
      'head',
      'head',
      7,
      fur,
      ...head(98, -232, 1.15, 40, 20),
      sub(tuft('extra', [112, -204], [110, -168], 3, 24), 0.5),
    ),
    px(
      'horn',
      'crest',
      8,
      { surface: 'stone', role: 'hook' },
      ...horn([88, -254], [30, -350], [-100, -262], 36, 6),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [90, -242],
      [114, -234],
    ],
    size: 25,
    iris: 'base',
  },
  head: [98, -232],
  mouth: [124, -206],
  center: [-14, -148],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'enormous scimitar stone horns ringed with strata sweep back over the body; forehooves up on a crag',
  batch: 'p03',
  k: 0.74,
  dx: -4,
});

export default {
  provenance: provenance('content/families/delfkid/brief.ts', 'p03', 1),
  arts: [delfkid, delfbuck, delfcrag],
} satisfies FormArtModule;
