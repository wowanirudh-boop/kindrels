import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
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

const family = 'forgling';
/** Charcoal hair plumage, cobalt neck skin, a forged brass casque and dagger claw, red wattles. */
const palette = { base: '#474B5C', second: '#3E95D8', accent: '#D2A54A', extra: '#D63B3B' };
/** The chick has pale steel stripes instead of the blue neck skin. */
const chick = { base: '#474B5C', second: '#C3C9D4', accent: '#D2A54A', extra: '#3E95D8' };
const hair = { surface: 'fur' } as const;
const metal = { surface: 'metal' } as const;
type XY = [number, number];
const r = Math.round;

/** A cassowary leg: drumstick, scaly shank, three long toes and the dagger claw on the inner toe. */
function leg(hip: XY, knee: XY, ankle: XY, t: number, dagger = true): Prim[] {
  const out = limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.66,
    fill: 'base',
    foot: 'sole',
    toes: 3,
    claws: 'accent',
    footLen: t * 2.4,
  });
  if (dagger) out.push(...claws('accent', [[ankle[0] + t * 0.6, -14]], t * 1.3, -6, 0.2));
  return out;
}

/** Scute seams down a shank. */
const scutes = (x: number, y0: number, n: number, w: number) =>
  Array.from({ length: n }, (_, i) => lw(`M${x - w} ${y0 + i * 11}L${x + w} ${y0 + i * 11 - 3}`, 0.6));

/**
 * The casque: a blade-thin helmet rising from the bill base and the crown, raked back by `lean`,
 * with straight forged edges, a bevelled top and a bevel seam. It sits behind the skull.
 */
const casque = (x: number, y: number, s: number, h: number, lean: number): Prim[] => [
  po(
    'accent',
    x + 16 * s,
    y - 8 * s,
    x + 10 * s + lean * 0.85,
    y - h * 0.86,
    x + 2 * s + lean,
    y - h,
    x - 10 * s + lean,
    y - h * 0.94,
    x - 20 * s + lean * 0.3,
    y - h * 0.4,
    x - 18 * s,
    y,
  ),
  lw(`M${r(x + 2 * s)} ${r(y - 12 * s)}L${r(x + lean * 0.9)} ${r(y - h * 0.9)}`, 0.7),
];

/** Head: a bare-skinned skull and a dark, slightly hooked bill with a gape seam. */
const head = (x: number, y: number, s: number, skin: 'base' | 'second'): Prim[] => [
  ci(skin, x, y, 21 * s),
  pa(
    'base',
    `M${r(x + 8 * s)} ${r(y - 14 * s)}Q${r(x + 36 * s)} ${r(y - 10 * s)} ${r(x + 50 * s)} ${r(y + 6 * s)}Q${r(x + 32 * s)} ${r(y + 9 * s)} ${r(x + 8 * s)} ${r(y + 9 * s)}Z`,
  ),
  lw(`M${r(x + 12 * s)} ${r(y + 1 * s)}L${r(x + 44 * s)} ${r(y + 5 * s)}`, 0.7),
];

/** Two red wattles hanging from the throat. */
const wattles = (x: number, y: number, l: number): Prim[] => [
  lf('extra', x, y, x - 4, y + l, 15, 3),
  sub(lf('extra', x + 9, y, x + 8, y + l * 0.8, 14, -3), 0.45),
];

/** Hair-like plumage: a fringe of drooping locks, and hair strokes across the body. */
const shag = (x: number, y: number, tx: number, ty: number, n: number, w: number) =>
  sub(tuft('base', [x, y], [tx, ty], n, w), 0.45);
/** The wing quill cluster: bare shafts splaying back from the flank, past the plumage. */
const quills = (x: number, y: number, l: number) =>
  [0, 1, 2, 3].map((i) => sub(lf('base', x, y + i * 5, x - l - i * 4, y + 4 + i * 16, 12, 3), 0.5));
/**
 * Layered hair-feather mantle over the back and rump: an outer row of drooping tufts on the back
 * line (serrating the silhouette) and an inner row lower down, each tuft hanging back and down.
 */
function mantle(cx: number, cy: number, rx: number, ry: number, rot: number, n: number) {
  const out: Prim[] = [];
  const t0 = (rot * Math.PI) / 180;
  for (const [k, f, a0, a1, m] of [
    [0, 1, -150, -40, n],
    [1, 0.62, -160, -60, n - 1],
  ] as const) {
    for (let i = 0; i < m; i++) {
      const a = ((a0 + ((a1 - a0) * i) / (m - 1)) * Math.PI) / 180;
      const [ex, ey] = [rx * f * Math.cos(a), ry * f * Math.sin(a)];
      const x = cx + ex * Math.cos(t0) - ey * Math.sin(t0);
      const y = cy + ex * Math.sin(t0) + ey * Math.cos(t0);
      out.push(shag(r(x + 10), r(y - 2), r(x - 22), r(y + 16 + k * 6), 3, k ? 30 : 34));
    }
  }
  return out;
}
const hairs = (pts: number[]) => {
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i += 2) {
    const [x = 0, y = 0] = [pts[i], pts[i + 1]];
    out.push(lw(`M${x} ${y}Q${x - 6} ${y + 10} ${x - 16} ${y + 16}`, 0.6));
  }
  return out;
};

const forgling = form({
  id: 'forgling',
  family,
  plan: 'theropod',
  cls: 's',
  palette: chick,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-30, -74], [-44, -44], [-30, -14], 17, false)),
    px(
      'body',
      'body',
      2,
      { ...hair, marking: { kind: 'stripes', fill: 'second', n: 4, size: 0.12, angle: 84 } },
      el('base', -14, -100, 64, 54, -8),
      shag(-70, -104, -104, -84, 3, 34),
      shag(-20, -52, -24, -36, 3, 40),
    ),
    pc('legs', 'legBN', 3, ...leg([-4, -72], [-18, -42], [-2, -14], 19), ...scutes(-6, -40, 2, 7)),
    px('casque', 'crest', 4, { ...metal, role: 'hook' }, ...casque(52, -172, 1.1, 54, -6)),
    px(
      'head',
      'head',
      5,
      { ...hair, marking: { kind: 'stripes', fill: 'second', n: 2, size: 0.14, angle: 84 } },
      ca('base', 20, -124, 40, -150, 25, 20),
      ...head(52, -162, 1.25, 'base'),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -170],
      [72, -172],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [52, -162],
  mouth: [112, -156],
  center: [-14, -100],
  dy: -1.5,
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'beak', 'claws'],
  hook: 'a stripy black chick with a small bevelled brass casque rising from its bill',
});

const forgestrut = form({
  id: 'forgestrut',
  family,
  plan: 'theropod',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-36, -98], [-50, -58], [-32, -14], 20, false)),
    px(
      'neck',
      'body',
      2,
      { surface: 'matte' },
      pa(
        'second',
        tube([
          [14, -128, 28],
          [34, -170, 19],
          [52, -204, 15],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      hair,
      el('base', -30, -120, 78, 50, -12),
      shag(-66, -100, -88, -48, 5, 60),
      shag(-90, -122, -124, -104, 3, 34),
      shag(-20, -82, -24, -60, 3, 36),
      shag(24, -136, 36, -118, 3, 30),
      ...hairs([-60, -128, -28, -120, 4, -124]),
    ),
    px(
      'mantle',
      'body',
      3,
      { surface: 'glossy' },
      ...mantle(-30, -120, 78, 50, -12, 4),
      ...quills(-28, -116, 58),
    ),
    pc('legs', 'legBN', 4, ...leg([-10, -96], [-26, -56], [-6, -14], 23), ...scutes(-12, -50, 3, 8)),
    px('casque', 'crest', 5, { ...metal, role: 'hook' }, ...casque(58, -212, 1, 66, -12)),
    px('head', 'head', 6, { surface: 'matte' }, ...wattles(62, -196, 30), ...head(58, -212, 1, 'second')),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -218],
      [74, -219],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [58, -212],
  mouth: [106, -206],
  center: [-26, -122],
  k: 0.86,
  dx: 4,
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'beak', 'claws'],
  hook: 'a tall raked brass casque over a cobalt neck with red wattles',
});

const forgewyrm = form({
  id: 'forgewyrm',
  family,
  plan: 'theropod',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-34, -100], [-52, -60], [-34, -14], 22, false)),
    px(
      'tail',
      'tail1',
      1,
      { surface: 'glossy' },
      pa(
        'base',
        tube([
          [-70, -118, 24],
          [-108, -100, 16],
          [-130, -70, 10],
          [-126, -44, 6],
        ]),
      ),
      ...[0, 1, 2].map((i) =>
        sub(
          po(
            'accent',
            -94 - i * 16,
            -124 + i * 18,
            -112 - i * 14,
            -140 + i * 24,
            -108 - i * 16,
            -114 + i * 18,
          ),
          0.45,
        ),
      ),
    ),
    px(
      'neck',
      'body',
      2,
      { surface: 'matte' },
      pa(
        'second',
        tube([
          [24, -130, 26],
          [56, -150, 18],
          [80, -162, 15],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      hair,
      el('base', -24, -122, 74, 50, -4),
      shag(-60, -98, -74, -60, 4, 48),
      shag(-6, -80, -10, -58, 3, 38),
      shag(36, -138, 50, -122, 3, 30),
      ...hairs([-60, -126, -24, -124]),
    ),
    px(
      'mantle',
      'body',
      3,
      { surface: 'glossy' },
      ...mantle(-24, -122, 74, 50, -4, 5),
      ...quills(-22, -118, 62),
    ),
    pc('legs', 'legBN', 4, ...leg([-6, -98], [-24, -58], [-4, -14], 25), ...scutes(-14, -48, 3, 9)),
    px(
      'casque',
      'crest',
      5,
      { ...metal, role: 'hook' },
      ...casque(90, -166, 1.15, 74, -36),
      sub(lf('accent', 66, -212, 26, -226, 18, -4), 0.5),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'matte', role: 'feature' },
      ...wattles(84, -150, 30),
      ...head(90, -166, 1.05, 'second'),
      po('second', 104, -154, 114, -150, 108, -140),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [94, -173],
      [107, -174],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [90, -166],
  mouth: [142, -160],
  center: [-24, -122],
  k: 0.84,
  dx: -2,
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'beak', 'claws', 'tail'],
  hook: 'a huge forged casque raked back into an anvil horn, levelled forward in a charge',
});

export default {
  provenance: provenance('content/families/forgling/brief.ts', 'pilot-b', 1),
  arts: [forgling, forgestrut, forgewyrm],
} satisfies FormArtModule;
