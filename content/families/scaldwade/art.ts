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
  tubeBelly,
} from '../../art/plans/kit';

const family = 'scaldwade';
/** Coral plumage, pale steam-peach throat and legs, gold flame tips and bill. */
const palette = { base: '#E8664A', second: '#F8DCC8', accent: '#FFB43A' };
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
 * A heron leg: a short feathered coral thigh, a bare pale shin to the backward-bending ankle,
 * a long tarsus and three long forward toes with a hind toe.
 */
function stilt(hip: XY, ankle: XY, foot: XY, r: number) {
  const [fx, fy] = foot;
  const k: XY = [R(hip[0] + (ankle[0] - hip[0]) * 0.35), R(hip[1] + (ankle[1] - hip[1]) * 0.35)];
  return [
    ca('second', k[0], k[1], ankle[0], ankle[1], r, r),
    ca('base', hip[0], hip[1], k[0], k[1], r * 1.5, r * 1.05),
    ca('second', ankle[0], ankle[1], fx, fy, r, r),
    sub(ci('second', ankle[0], ankle[1], r * 1.25), 0.45),
    lf('second', fx - 4, fy - 3, fx + 34, fy + 1, r * 2.05),
    sub(lf('second', fx - 3, fy - 4, fx + 24, fy + 3, r * 2.05), 0.45),
    lf('second', fx + 2, fy - 3, fx - 20, fy + 1, r * 2.05),
  ];
}

/** The S-curved neck with its pale throat stripe. */
const neck = (pts: [number, number, number][]) => [
  pa('base', tube(pts)),
  pa('second', tube(tubeBelly(pts, 0.42).band)),
];

/** Head and dagger bill. */
const headBill = (x: number, y: number, len: number) => [
  el('base', x, y, 15, 12, -8),
  lf('accent', x + 8, y - 2, x + len, y + 7, 11),
  lw(`M${x + 12} ${y + 1}L${x + len - 6} ${y + 6}`, 0.7),
];

const neckLow: [number, number, number][] = [
  [20, -150, 15],
  [46, -170, 10.5],
  [30, -196, 8.5],
  [42, -218, 8],
  [54, -224, 10],
];

const scaldwade = form({
  id: 'scaldwade',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...stilt([-22, -118], [-36, -64], [-26, -5], 5.3)),
    px('tail', 'tail1', 2, plume, ...feathers('base', [-58, -112], 140, 168, 3, 50, 18)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.3 } },
      el('base', -16, -132, 62, 31, -26),
      ...feathers('base', [22, -144], 96, 116, 3, 44, 13),
    ),
    pc('legs', 'legFN', 4, ...stilt([-4, -116], [-16, -62], [-2, -5], 5.3)),
    px(
      'wing',
      'wingN',
      5,
      plume,
      lf('base', 20, -152, -78, -100, 38, 6),
      ...feathers('base', [-40, -118], 150, 166, 3, 44, 12),
      lw('M10 -146Q-22 -128 -52 -112', 0.6),
    ),
    px(
      'crest',
      'crest',
      6,
      { surface: 'fur', role: 'hook' },
      ...plumeTip(
        [
          [48, -234, 6],
          [10, -238, 5.5],
          [-30, -230, 5.3],
        ],
        20,
      ),
      ...plumeTip(
        [
          [46, -228, 6],
          [14, -222, 5.5],
          [-18, -208, 5.3],
        ],
        18,
      ),
    ),
    px('head', 'head', 7, plume, ...neck(neckLow), ...headBill(58, -226, 58)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [56, -230],
      [66, -231],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [58, -226],
  mouth: [118, -220],
  center: [-18, -130],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'two long trailing coral nape plumes, each ending in a gold teardrop flame tip',
  batch: 'P13',
  k: 0.98,
});

const neckTall: [number, number, number][] = [
  [22, -164, 15],
  [50, -186, 10.5],
  [34, -212, 8.5],
  [44, -234, 8],
  [58, -240, 10],
];

const scaldcrest = form({
  id: 'scaldcrest',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...stilt([-24, -132], [-42, -74], [-34, -5], 5.6)),
    px('tail', 'tail1', 2, plume, ...feathers('base', [-62, -124], 138, 164, 3, 50, 18)),
    px(
      'aigrettes',
      'tail1',
      2,
      { surface: 'fur', role: 'feature' },
      ...plumeTip(
        [
          [-20, -156, 6],
          [-62, -146, 5.5],
          [-100, -122, 5.6],
        ],
        18,
      ),
      ...plumeTip(
        [
          [-14, -150, 6],
          [-52, -128, 5.5],
          [-82, -96, 5.6],
        ],
        16,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.3 } },
      el('base', -16, -144, 64, 32, -30),
      ...feathers('base', [24, -158], 96, 116, 3, 46, 13),
    ),
    pc('legs', 'legFN', 4, ...stilt([-2, -128], [8, -78], [26, -26], 5.6)),
    px(
      'wing',
      'wingN',
      5,
      plume,
      lf('base', 22, -166, -78, -114, 38, 6),
      ...feathers('base', [-42, -130], 148, 164, 3, 44, 12),
      lw('M12 -160Q-22 -140 -52 -124', 0.6),
    ),
    px(
      'crest',
      'crest',
      6,
      { surface: 'fur', role: 'hook' },
      ...plumeTip(
        [
          [52, -248, 6],
          [10, -254, 5.5],
          [-40, -246, 5.6],
        ],
        20,
      ),
      ...plumeTip(
        [
          [50, -242, 6],
          [14, -238, 5.5],
          [-30, -222, 5.6],
        ],
        20,
      ),
      ...plumeTip(
        [
          [48, -236, 6],
          [20, -222, 5.5],
          [-10, -198, 5.6],
        ],
        18,
      ),
    ),
    px('head', 'head', 7, plume, ...neck(neckTall), ...headBill(62, -242, 72)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -246],
      [70, -247],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [62, -242],
  mouth: [128, -236],
  center: [-18, -142],
  motion: motion('bob', 'strike', 0.3, 0.02),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'three long trailing nape plumes with flame tips, and flame-tipped aigrettes over the tail',
  batch: 'P13',
  k: 0.92,
  dx: -8,
});

export default {
  provenance: provenance('content/families/scaldwade/brief.ts', 'P13', 1),
  arts: [scaldwade, scaldcrest],
} satisfies FormArtModule;
