import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  dustKick,
  earLeaf,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  strata,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'rubbun';
/** Sandy tan fur, cream belly and muzzle, slate stone plates and tail banner, pink inner ears. */
const palette = { base: '#C9A26E', second: '#F3E4C8', accent: '#6C625A', extra: '#E49C8A' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const rd = (v: number) => Math.round(v * 10) / 10;

/**
 * A jerboa hind leg: a big haunch, a shin, then a long foot from the ankle to the toe tip (radius
 * `r`), with toe seams and `plates` flat-bottomed stone slabs riding on top of the foot.
 */
function hind(
  hip: XY,
  knee: XY,
  ankle: XY,
  toe: XY,
  t: number,
  r: number,
  plates: number,
  greave = false,
): ReturnType<typeof ca>[] {
  const out = limb({ hip, knee, ankle, thigh: t, shin: t * 0.48, fill: 'base', foot: 'none' });
  if (greave) {
    const g = (f: number): number[] => [
      rd(knee[0] + (ankle[0] - knee[0]) * f),
      rd(knee[1] + (ankle[1] - knee[1]) * f),
    ];
    out.push(sub(ca('accent', ...g(0.3), ...g(0.85), t * 0.5, t * 0.42), 0.5));
  }
  out.push(sub(ca('base', ankle[0], ankle[1], toe[0], toe[1], r, r * 0.9), 0.5));
  const L = Math.hypot(toe[0] - ankle[0], toe[1] - ankle[1]);
  const u: XY = [(toe[0] - ankle[0]) / L, (toe[1] - ankle[1]) / L];
  let n: XY = [u[1], -u[0]];
  if (n[1] > 0) n = [-n[0], -n[1]];
  const P = (a: number, h: number): number[] => [
    rd(ankle[0] + u[0] * L * a + n[0] * h),
    rd(ankle[1] + u[1] * L * a + n[1] * h),
  ];
  for (let i = 0; i < plates; i++) {
    const a0 = 1.02 - (i + 1) * 0.3;
    const a1 = a0 + 0.34;
    out.push(
      sub(
        po(
          'accent',
          ...P(a0, -r * 0.2),
          ...P(a1, -r * 0.2),
          ...P(a1 - 0.05, r * 1.25),
          ...P(a0 + 0.04, r * 1.25),
        ),
        0.5,
      ),
    );
  }
  out.push(lw(`M${P(0.9, r * 0.9).join(' ')}L${P(0.97, -r * 0.6).join(' ')}`, 0.7));
  return out;
}

/** The long tail ending in a slate banner with a cream tip, flared into a tuft. */
function tail(pts: [number, number, number][], tip: XY, to: XY, w: number) {
  const at = (f: number): XY => [rd(tip[0] + (to[0] - tip[0]) * f), rd(tip[1] + (to[1] - tip[1]) * f)];
  const past = at(1.12);
  return [
    pa('base', tube(pts)),
    sub(lf('accent', tip[0], tip[1], ...at(0.92), w, 0), 0.45),
    sub(tuft('second', at(0.6), past, 3, w * 0.62), 0.45),
    lw(`M${at(0.12).join(' ')}L${at(0.55).join(' ')}`, 0.6),
  ];
}

/** Terra cue for a body ellipse (cx, rx): slate rock strata banding the back, like its stone plates. */
const earth = (cx: number, rx: number, bands: number[], thick: number) =>
  strata('accent', cx - rx, cx + rx, bands, thick, 5);

/** Terra cue: a dust kick on the ground at a pushing-off or stamping foot. */
const dust = (at: XY, r: number, dir: 1 | -1) => dustKick('second', at, r, dir, 3);

/** A short foreleg held at the chest, with a small paw. */
const arm = (a: XY, b: XY, r: number) => [
  ca('base', a[0], a[1], b[0], b[1], r, r * 0.85),
  sub(el('second', b[0] + r * 0.4, b[1] + r * 0.3, r * 1.05, r * 0.8), 0.5),
];

/** A big round-tipped ear with a pink inner ear and a seam. */
const ear = (b: XY, t: XY, w: number, bend: number) => [
  ...earLeaf('base', 'extra', b, t, w, bend),
  lw(
    `M${rd(b[0] + (t[0] - b[0]) * 0.3)} ${rd(b[1] + (t[1] - b[1]) * 0.3)}L${rd(b[0] + (t[0] - b[0]) * 0.75)} ${rd(b[1] + (t[1] - b[1]) * 0.75)}`,
    0.6,
  ),
];

const rubbun = form({
  id: 'rubbun',
  family,
  plan: 'hopper',
  batch: 'P12',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'body',
      0,
      { ...fur, role: 'hook' },
      ...tail(
        [
          [-34, -48, 7],
          [-76, -36, 6.5],
          [-104, -62, 6],
          [-106, -104, 6],
        ],
        [-106, -102],
        [-98, -158],
        26,
      ),
    ),
    pc('earF', 'head', 1, ...ear([30, -156], [46, -214], 52, 8)),
    pc('legsF', 'legBF', 2, ...hind([-36, -58], [-16, -36], [-42, -9], [20, -9], 20, 8, 1)),
    pc('armF', 'legFF', 3, ...arm([28, -96], [36, -76], 6.5)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.38 } },
      el('base', -8, -76, 40, 48, -12),
      ...earth(-8, 40, [-104], 11),
    ),
    pc('legs', 'legBN', 5, ...hind([-20, -56], [6, -34], [-22, -9], [44, -9], 23, 9, 1)),
    pc('arm', 'legFN', 6, ...arm([38, -94], [48, -74], 7)),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 22, -128, 38),
      sub(tuft('base', [-8, -118], [-22, -104], 3, 24), 0.45),
      sub(tuft('second', [26, -98], [22, -84], 3, 22), 0.45),
      ...muzzle('second', 54, -116, 18, 14, { nose: 'extra', rot: -8 }),
    ),
    pc('ear', 'head', 8, ...ear([8, -152], [-20, -212], 54, -8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -134],
      [52, -136],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [24, -130],
  mouth: [64, -110],
  center: [-8, -76],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a long tail ending in a slate-and-cream banner tuft; stone toe caps on its long feet',
});

const rubspring = form({
  id: 'rubspring',
  family,
  plan: 'hopper',
  batch: 'P12',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'body',
      0,
      { ...fur, role: 'hook' },
      ...tail(
        [
          [-40, -100, 8],
          [-88, -112, 7.5],
          [-124, -122, 7],
          [-140, -140, 7],
        ],
        [-138, -138],
        [-170, -180],
        30,
      ),
    ),
    pc('earF', 'head', 1, ...ear([60, -176], [18, -222], 46, 6)),
    pc('legsF', 'legBF', 2, ...hind([-44, -92], [-12, -64], [-52, -48], [-90, -9], 27, 9, 2)),
    pc('armF', 'legFF', 3, ...arm([46, -120], [68, -108], 8.5)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.36 } },
      el('base', 2, -106, 64, 46, -22),
      lw('M-26 -128Q-14 -122 -4 -130', 0.6),
      lw('M2 -142Q14 -136 24 -144', 0.6),
      ...earth(2, 64, [-136, -112], 13),
    ),
    pc('legs', 'legBN', 5, ...hind([-28, -88], [6, -60], [-34, -46], [-66, -9], 30, 10, 2)),
    pc('dust', 'legBN', 0, ...dust([-96, -4], 22, -1)),
    pc('arm', 'legFN', 6, ...arm([54, -114], [78, -100], 8)),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 60, -150, 38),
      sub(tuft('second', [56, -122], [48, -104], 3, 22), 0.45),
      ...muzzle('second', 88, -140, 18, 14, { nose: 'extra', rot: -16 }),
    ),
    pc('ear', 'head', 8, ...ear([42, -172], [-14, -204], 50, -6)),
  ],
  eyes: {
    style: 'round',
    at: [
      [68, -158],
      [84, -162],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [60, -152],
  mouth: [98, -134],
  center: [0, -106],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'mid-bound, the banner tail streaming behind; two stone plates on each long foot',
  k: 0.8,
  dx: 22,
});

const rubblejack = form({
  id: 'rubblejack',
  family,
  plan: 'hopper',
  batch: 'P12',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'body',
      0,
      { ...fur, role: 'hook' },
      ...tail(
        [
          [-40, -66, 10],
          [-84, -36, 9],
          [-116, -14, 8.5],
          [-146, -16, 8],
        ],
        [-144, -18],
        [-156, -78],
        34,
      ),
    ),
    pc('earF', 'head', 1, ...ear([46, -206], [58, -280], 44, 8)),
    pc('dust', 'legBF', 0, ...dust([46, -4], 18, 1)),
    pc('legsF', 'legBF', 2, ...hind([-30, -80], [-4, -48], [-36, -11], [44, -11], 32, 11, 3, true)),
    pc('armF', 'legFF', 3, ...arm([36, -140], [56, -118], 9)),
    px(
      'body',
      'body',
      4,
      { ...fur, belly: { fill: 'second', depth: 0.4 } },
      el('base', -6, -110, 58, 66, -8),
      lw('M-40 -110Q-30 -104 -22 -112', 0.6),
      lw('M-36 -150Q-26 -144 -18 -152', 0.6),
      ...earth(-6, 58, [-156, -128], 13),
    ),
    pc('legs', 'legBN', 5, ...hind([-12, -86], [34, -106], [22, -68], [70, -46], 34, 12, 3, true)),
    pc('arm', 'legFN', 6, ...arm([46, -134], [66, -108], 10)),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 36, -180, 38),
      sub(tuft('base', [8, -160], [-8, -146], 4, 34), 0.45),
      sub(tuft('second', [40, -150], [40, -126], 4, 40), 0.45),
      ...muzzle('second', 70, -168, 20, 15, { nose: 'extra', rot: -10 }),
    ),
    pc('ear', 'head', 8, ...ear([24, -208], [2, -282], 46, -6)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [48, -188],
      [66, -190],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [38, -182],
  mouth: [80, -160],
  center: [-4, -110],
  motion: motion('breathe', 'slam', 0.45, 0.035),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a tall spring-hare stamping one stone-plated foot, the banner tail propped on the ground',
  k: 0.84,
  dx: 28,
});

export default {
  provenance: provenance('content/families/rubbun/brief.ts', 'P12', 1),
  arts: [rubbun, rubspring, rubblejack],
} satisfies FormArtModule;
