import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
  tubeBelly,
} from '../../art/plans/kit';

const family = 'scaldwade';
/**
 * Orange-coral head, neck and body, a pale steam-peach throat stripe and belly, gold flame tips and
 * bill, and a grey heron's ash-grey wings, tail and legs that set it apart from all-red birds.
 */
const palette = { base: '#F0803C', second: '#8592AA', accent: '#FFD447', extra: '#F8DCC8' };
const batch = 'art2-d';
const plume = { surface: 'fur' } as const;
const R = (v: number) => Math.round(v);
type XY = [number, number];

/** A teardrop flame tip: round where it meets the plume at (x, y), pointing `ang` degrees for `len`. */
function flame(x: number, y: number, ang: number, len: number, w: number) {
  const a = (ang * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const P = (u: number, v: number) => `${R(x + dx * u - dy * v)} ${R(y + dy * u + dx * v)}`;
  return sub(
    pa(
      'accent',
      `M${P(len, 0)}Q${P(len * 0.3, w * 1.25)} ${P(0, w)}Q${P(-w * 1.1, w * 0.9)} ${P(-w, 0)}Q${P(-w * 1.1, -w * 0.9)} ${P(0, -w)}Q${P(len * 0.3, -w * 1.25)} ${P(len, 0)}Z`,
    ),
    0.45,
  );
}

/** A long trailing plume along `pts` ([x, y, radius]), ending in a flame tip. */
function plumeTip(pts: [number, number, number][], flen: number, fw = 8) {
  const [x, y] = pts[pts.length - 1] as [number, number, number];
  const [x0, y0] = pts[pts.length - 2] as [number, number, number];
  const ang = (Math.atan2(y - y0, x - x0) * 180) / Math.PI;
  return [sub(pa('base', tube(pts)), 0.45), flame(x, y, ang, flen, fw)];
}

/**
 * A heron leg: a short feathered coral thigh, a bare ash-grey shin to the backward-bending ankle,
 * a long tarsus and long toes. `toe` is the toe direction in degrees (0 = flat forward on the
 * ground; a lifted foot lets its toes hang, about 60–80).
 */
function stilt(hip: XY, ankle: XY, foot: XY, r: number, toe = 0) {
  const [fx, fy] = foot;
  const k: XY = [R(hip[0] + (ankle[0] - hip[0]) * 0.35), R(hip[1] + (ankle[1] - hip[1]) * 0.35)];
  const a = (toe * Math.PI) / 180;
  const T = (len: number, da = 0): XY => [R(fx + Math.cos(a + da) * len), R(fy + Math.sin(a + da) * len)];
  const front = T(34);
  const mid = T(26, toe ? 0.25 : 0.04);
  const hind = T(-20);
  return [
    ca('second', k[0], k[1], ankle[0], ankle[1], r, r),
    ca('base', hip[0], hip[1], k[0], k[1], r * 1.5, r * 1.05),
    ca('second', ankle[0], ankle[1], fx, fy, r, r),
    sub(ci('second', ankle[0], ankle[1], r * 1.25), 0.45),
    lf('second', fx, fy - (toe ? 0 : 3), front[0], front[1] + (toe ? 0 : 1), r * 2.05),
    sub(lf('second', fx, fy - (toe ? 0 : 4), mid[0], mid[1] + (toe ? 0 : 3), r * 2.05), 0.45),
    lf('second', fx, fy - (toe ? 0 : 3), hind[0], hind[1] + (toe ? 0 : 1), r * 2.05),
  ];
}

/** The neck with its pale throat stripe. */
const neck = (pts: [number, number, number][]) => [
  pa('base', tube(pts)),
  pa('extra', tube(tubeBelly(pts, 0.42).band)),
];

/** Head and dagger bill, the bill pointing `tilt` units down at its tip. */
const headBill = (x: number, y: number, len: number, tilt = 7) => [
  el('base', x, y, 15, 12, -8),
  lf('accent', x + 8, y - 2, x + len, y + tilt, 12),
  lw(`M${x + 12} ${y + 1}L${x + len - 6} ${y + tilt - 1}`, 0.7),
];

/**
 * Scaldwade: a young heron at rest in a hot pool, hunched on one stilt leg with the other drawn
 * up under its belly, the neck sunk into its shoulders so the head sits on the chest. A compact,
 * upright, egg-shaped bird; two flame-tipped nape plumes trail down its back.
 */
const scaldwade = form({
  id: 'scaldwade',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  pieces: [
    px('tail', 'tail1', 2, plume, ...feathers('second', [-46, -104], 112, 136, 3, 44, 18)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'extra', depth: 0.22 } },
      el('base', -6, -140, 46, 58, 22),
      ...feathers('base', [28, -170], 70, 104, 3, 42, 14, { shrink: 0.2 }),
    ),
    pc('legs', 'legFN', 4, ...stilt([-2, -100], [-12, -56], [-2, -5], 5.8)),
    px(
      'wing',
      'wingN',
      5,
      plume,
      lf('second', 20, -178, -44, -94, 40, -8),
      ...feathers('second', [-26, -112], 104, 124, 3, 40, 13),
      lw('M10 -166Q-12 -134 -30 -108', 0.6),
    ),
    px(
      'crest',
      'crest',
      6,
      { surface: 'fur', role: 'hook' },
      ...plumeTip(
        [
          [34, -214, 6.5],
          [4, -220, 6],
          [-30, -204, 5.6],
          [-58, -172, 5.4],
          [-70, -140, 5.2],
        ],
        22,
        9,
      ),
      ...plumeTip(
        [
          [30, -206, 6.5],
          [6, -200, 6],
          [-20, -180, 5.6],
          [-38, -150, 5.2],
        ],
        20,
        8,
      ),
    ),
    px(
      'head',
      'head',
      7,
      plume,
      ...neck([
        [22, -172, 20],
        [34, -190, 16],
        [42, -204, 13],
      ]),
      ...headBill(46, -206, 62, 16),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [44, -210],
      [54, -211],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [46, -206],
  mouth: [106, -192],
  center: [-6, -140],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'two flame-tipped coral nape plumes trailing down the back of a hunched one-legged heron',
  batch,
  k: 1.03,
  dx: -14,
  dy: -2,
});

/**
 * Scaldcrest: the hunt display. The body levels out, the neck stretches up in a full S, one foot
 * is lifted mid-stride and the near wing is raised and fanned like a fire screen over the back,
 * its primaries spread; flame-tipped aigrettes stream back over the tail.
 */
const scaldcrest = form({
  id: 'scaldcrest',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...stilt([-10, -122], [-26, -70], [-14, -5], 6)),
    px('tail', 'tail1', 2, plume, ...feathers('second', [-62, -128], 160, 186, 3, 46, 18)),
    px(
      'aigrettes',
      'tail1',
      2,
      { surface: 'fur', role: 'feature' },
      ...plumeTip(
        [
          [-24, -150, 6],
          [-62, -146, 5.5],
          [-96, -130, 5.6],
        ],
        18,
      ),
      ...plumeTip(
        [
          [-20, -142, 6],
          [-56, -122, 5.5],
          [-84, -96, 5.6],
        ],
        16,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'extra', depth: 0.12 } },
      el('base', -12, -140, 64, 30, -10),
      ...feathers('base', [36, -150], 70, 96, 3, 40, 13, { shrink: 0.2 }),
    ),
    pc('legs', 'legFN', 4, ...stilt([12, -122], [40, -98], [50, -58], 6, 78)),
    px(
      'wing',
      'wingN',
      5,
      plume,
      ca('base', 12, -154, -34, -198, 14, 11),
      ...feathers('second', [-34, -198], 188, 232, 5, 66, 16, { shrink: 0.3, bend: 2 }),
      ...feathers('second', [-8, -174], 170, 196, 3, 56, 15, { shrink: 0.15 }),
      lw('M8 -158Q-14 -180 -32 -196', 0.6),
    ),
    px(
      'crest',
      'crest',
      6,
      { surface: 'fur', role: 'hook' },
      ...plumeTip(
        [
          [76, -252, 6.5],
          [60, -260, 6],
          [42, -258, 5.6],
        ],
        20,
        9,
      ),
      ...plumeTip(
        [
          [72, -246, 6.5],
          [56, -248, 6],
          [42, -240, 5.6],
        ],
        18,
        8,
      ),
    ),
    px(
      'head',
      'head',
      7,
      plume,
      ...neck([
        [32, -150, 15],
        [64, -174, 10.5],
        [54, -206, 8.5],
        [68, -234, 8],
        [82, -242, 10],
      ]),
      ...headBill(84, -242, 62, 4),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -246],
      [92, -247],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [84, -242],
  mouth: [150, -238],
  center: [-12, -140],
  motion: motion('bob', 'strike', 0.3, 0.02),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'three flame-tipped nape plumes, a raised fanned wing and flame-tipped aigrettes over the tail',
  batch,
  k: 0.85,
  dx: -10,
  dy: -2,
});

export default {
  provenance: provenance('content/families/scaldwade/brief.ts', batch, 2),
  arts: growingStages([scaldwade, scaldcrest], ['scaldstride', 0, 0.8889, 0, 0, 'm']),
} satisfies FormArtModule;
