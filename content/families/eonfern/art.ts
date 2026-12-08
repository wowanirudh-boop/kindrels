import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'eonfern';
/** Fern teal-green hide, ochre mudstone plates and belly, young-fern lime crozier, cream claws. */
const palette = { base: '#3F8A6A', second: '#C99A58', accent: '#A8D45A', extra: '#F2E6C8' };
/**
 * Eoncomet: the line's own fern teal hide and ochre belly and plates; the crozier and the comet streak
 * it unrolls into are night indigo dotted with pale stars.
 */
const cometPalette = { base: '#3F8A6A', second: '#C99A58', accent: '#3D3F8C', extra: '#F4EEDA' };
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * The fiddlehead crest: a stalk rising from the crown (`at`) to a coiled crozier knob (`knob`,
 * radius `r`), with a spiral seam on the knob and young pinnae along the stalk.
 */
function crozier(at: XY, knob: XY, r: number, w: number) {
  const mid: XY = [(at[0] + knob[0]) / 2 + w * 0.6, (at[1] + knob[1]) / 2];
  const P = (t: number, a: number): string => {
    const rr = r * 0.85 * t;
    return `${r1(knob[0] + Math.cos(a) * rr)} ${r1(knob[1] + Math.sin(a) * rr)}`;
  };
  let spiral = `M${P(1, 0.3)}`;
  for (let i = 1; i <= 7; i++) spiral += `L${P(1 - i * 0.12, 0.3 - i * 1.05)}`;
  return [
    pa(
      'accent',
      tube([
        [at[0], at[1], w],
        [mid[0], mid[1], w * 0.9],
        [knob[0] + r * 0.4, knob[1] + r * 0.6, w * 0.85],
      ]),
    ),
    sub(
      lf(
        'accent',
        r1(mid[0]),
        r1(mid[1]),
        r1(mid[0] + w * 2.6),
        r1(mid[1] - w * 0.6),
        Math.max(15, w * 1.6),
        2,
      ),
      0.45,
    ),
    sub(
      lf(
        'accent',
        r1(mid[0]),
        r1(mid[1] + w),
        r1(mid[0] - w * 2.4),
        r1(mid[1] + w * 0.4),
        Math.max(15, w * 1.5),
        -2,
      ),
      0.45,
    ),
    ci('accent', knob[0], knob[1], r),
    lw(spiral, 0.8),
  ];
}

/** Mudstone plates: flat-bottomed mounds along the back, each with a strata seam. */
function plates(fill: S, list: [number, number, number, number][]) {
  const out = [];
  for (const [x, y, w, h] of list) {
    out.push(
      sub(
        pa(
          fill,
          `M${r1(x - w / 2)} ${y}Q${r1(x - w / 2)} ${r1(y - h)} ${x} ${r1(y - h)}Q${r1(x + w / 2)} ${r1(y - h)} ${r1(x + w / 2)} ${y}Z`,
        ),
        0.5,
      ),
    );
    out.push(lw(`M${r1(x - w * 0.34)} ${r1(y - h * 0.42)}L${r1(x + w * 0.34)} ${r1(y - h * 0.42)}`, 0.6));
  }
  return out;
}

/** A frond: a pinnate fern leaf (leaflets fanning back along a midrib) as layered sub-parts. */
const frond = (fill: S, root: XY, a0: number, a1: number, n: number, len: number, w: number) =>
  feathers(fill, root, a0, a1, n, len, w, { shrink: 0.25, bend: 3, line: 0.45 });

/** A runner's leg: thigh, shin and a three-toed clawed foot. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, foot = 2.6) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.6,
    fill: 'base',
    foot: 'paw',
    footLen: t * foot,
    toes: 3,
    claws: 'extra',
  });

/** The head: skull, a long snout with a nostril and jaw line. */
function skull(cx: number, cy: number, s: number, fill: S = 'base', nose: S = 'base') {
  const P = (x: number, y: number): [number, number] => [r1(cx + x * s), r1(cy + y * s)];
  return [
    el(fill, ...P(0, 0), r1(30 * s), r1(22 * s), -6),
    sub(ca(fill, ...P(10, 2), ...P(46, 6), r1(16 * s), r1(11 * s)), 0.5),
    sub(el(nose, ...P(42, -2), r1(8 * s), r1(7 * s)), 0.4),
    sub(lf('second', ...P(8, 17), ...P(50, 13), r1(13 * s), 2), 0.45),
    lw(`M${P(56, 8).join(' ')}Q${P(30, 16).join(' ')} ${P(4, 10).join(' ')}`, 0.9),
  ];
}

/**
 * Eonfern: a hatchling squatting upright on folded legs, the body a tall pear, the tail resting on
 * the ground behind and a big head on a short neck: a chick that has not yet learned to run.
 */
const eonfern = form({
  id: 'eonfern',
  family,
  plan: 'theropod',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-14, -50], [10, -40], [-6, -14], 18, 2.2)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-30, -36, 24],
          [-62, -18, 15],
          [-86, -14, 10],
        ]),
      ),
      ...frond('accent', [-82, -16], 160, 205, 3, 28, 14),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.4 } }, el('base', -6, -74, 40, 52, 14)),
    px(
      'plates',
      'crest',
      4,
      { role: 'feature', surface: 'stone' },
      ...plates('second', [
        [-40, -98, 24, 18],
        [-22, -120, 26, 20],
      ]),
    ),
    pc('legs', 'legBN', 5, ...leg([6, -46], [34, -36], [16, -14], 22, 2.2)),
    pc(
      'arm',
      'armN',
      6,
      ...frond('accent', [30, -86], 130, 175, 3, 26, 13),
      ca('base', 24, -90, 40, -72, 9, 7),
      sub(el('extra', 44, -68, 9, 8), 0.4),
    ),
    px('crest', 'head', 7, { role: 'hook' }, ...crozier([24, -184], [4, -210], 17, 7)),
    pc('head', 'head', 8, ca('base', -2, -112, 16, -140, 24, 21), ...skull(32, -152, 1.55)),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -170],
      [64, -172],
    ],
    size: 29,
    iris: 'second',
  },
  head: [34, -152],
  mouth: [116, -136],
  center: [-6, -74],
  motion: motion('bob', 'lunge', 0.6, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a curled fiddlehead fern crest on the crown of a squatting chick',
  k: 1,
  dx: -14,
});

/**
 * Eonsprint: a level sprinter in full stride. Body and stiff tail make one horizontal line, the
 * near leg reaches forward while the far leg pushes off behind, the neck thrusts the head
 * forward and the frond arms sweep back.
 */
const eonsprint = form({
  id: 'eonsprint',
  family,
  plan: 'theropod',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-22, -102],
        knee: [-12, -64],
        ankle: [-50, -30],
        thigh: 24,
        shin: 14,
        fill: 'base',
        foot: 'paw',
        footLen: 36,
        toes: 3,
        claws: 'extra',
      }),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-50, -116, 32],
          [-92, -120, 20],
          [-120, -124, 11],
        ]),
      ),
      ...frond('accent', [-116, -124], 165, 205, 4, 38, 17),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.38 } }, el('base', -8, -112, 60, 40, -6)),
    px(
      'plates',
      'crest',
      4,
      { role: 'feature', surface: 'stone' },
      ...plates('second', [
        [-44, -140, 28, 20],
        [-14, -148, 32, 24],
        [18, -146, 28, 20],
      ]),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...limb({
        hip: [2, -100],
        knee: [44, -84],
        ankle: [58, -48],
        thigh: 26,
        shin: 15,
        fill: 'base',
        foot: 'paw',
        footLen: 38,
        toes: 3,
        claws: 'extra',
        ground: -26,
      }),
    ),
    pc('neck', 'head', 6, ca('base', 32, -122, 76, -140, 24, 17)),
    pc(
      'arm',
      'armN',
      7,
      ...frond('accent', [44, -112], 160, 205, 4, 38, 15),
      ca('base', 44, -116, 62, -100, 9, 7),
      sub(el('extra', 66, -96, 9, 8), 0.4),
    ),
    px('crest', 'crest', 8, { role: 'hook' }, ...crozier([92, -164], [70, -190], 16, 7)),
    pc('head', 'head', 9, ...skull(98, -150, 1.0)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [98, -158],
      [116, -160],
    ],
    size: 24,
    iris: 'second',
  },
  head: [100, -150],
  mouth: [146, -136],
  center: [-8, -114],
  motion: motion('bob', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a fiddlehead fern crest on a level sprinter in full stride; three mudstone plates on the back',
  k: 0.77,
  dx: -4,
});

/**
 * Eonterran: a front-heavy stomper. The back arches into a high hump of four plates, the head
 * hangs low and forward like a charging bull, fronds sweep back from the forearms, the legs are short columns
 * set wide and the heavy tail drags on the ground.
 */
const eonterran = form({
  id: 'eonterran',
  family,
  plan: 'theropod',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-50, -96], [-56, -60], [-60, -26], 40, 1.9)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-70, -118, 44],
          [-110, -64, 28],
          [-130, -18, 15],
        ]),
      ),
      ...frond('accent', [-128, -20], 165, 200, 3, 30, 16),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.34 } }, el('base', -8, -122, 82, 62, 8)),
    px(
      'plates',
      'crest',
      4,
      { role: 'feature', surface: 'stone' },
      ...plates('second', [
        [-64, -158, 40, 30],
        [-28, -180, 48, 38],
        [14, -184, 52, 42],
        [54, -164, 40, 32],
      ]),
    ),
    pc('legs', 'legBN', 5, ...leg([24, -92], [32, -58], [34, -26], 46, 1.9)),
    pc('neck', 'body', 5, ca('base', 54, -126, 100, -104, 38, 30)),
    px(
      'arm',
      'armN',
      7,
      { role: 'feature' },
      ...frond('accent', [86, -92], 150, 200, 4, 44, 19),
      ca('base', 84, -84, 100, -62, 13, 11),
      sub(el('extra', 104, -56, 11, 10), 0.4),
    ),
    px('crest', 'crest', 8, { role: 'hook' }, ...crozier([124, -126], [112, -168], 22, 11)),
    pc('head', 'head', 9, sub(ca('base', 106, -72, 170, -74, 16, 11), 0.5), ...skull(120, -98, 1.45)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [122, -114],
      [148, -116],
    ],
    size: 28,
    iris: 'second',
  },
  head: [122, -98],
  mouth: [196, -84],
  center: [-8, -122],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a hump-backed stomper with its head held low, a fiddlehead crest, frond forearms and four mudstone plates',
  k: 0.66,
  dx: -16,
});

/** The comet streak: a long swept plume from the crown, indigo with pale star dots. */
const streak = (root: XY, tip: XY, w: number, bend: number) => [
  lf('accent', root[0], root[1], tip[0], tip[1], w, bend),
  sub(
    lf(
      'accent',
      root[0],
      root[1] + 2,
      r1(root[0] + (tip[0] - root[0]) * 0.6),
      r1(root[1] + (tip[1] - root[1]) * 0.6 + w * 0.45),
      w * 0.6,
      bend * 0.6,
    ),
    0.45,
  ),
];

/**
 * Eoncomet: the same fern-teal runner with the ochre belly and plates, standing tall; its fiddlehead
 * crozier, now night indigo, is still curled on the crown and trails a long comet streak of stars.
 */
const eoncomet = form({
  id: 'eoncomet',
  family,
  plan: 'theropod',
  cls: 'l',
  palette: cometPalette,
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-24, -104], [-36, -62], [-44, -22], 27, 2.3)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-44, -128, 32],
          [-88, -142, 21],
          [-116, -164, 13],
        ]),
      ),
      lf('accent', -108, -158, -158, -190, 32, -8),
      mk(ci('extra', -136, -176, 8)),
      mk(ci('extra', -120, -164, 7)),
      mk(ci('extra', -150, -186, 7)),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.36 } }, el('base', -10, -124, 62, 46, -12)),
    px(
      'plates',
      'crest',
      4,
      { role: 'feature', surface: 'stone' },
      ...plates('second', [
        [-52, -146, 28, 20],
        [-22, -158, 32, 24],
        [10, -166, 30, 22],
      ]),
    ),
    pc('legs', 'legBN', 5, ...leg([-2, -104], [18, -64], [12, -22], 29, 2.3)),
    pc('arm', 'armN', 6, ca('base', 42, -124, 62, -102, 9, 7), sub(el('extra', 66, -98, 9, 8), 0.4)),
    pc('neck', 'head', 7, ca('base', 28, -142, 66, -188, 26, 18)),
    px(
      'comet',
      'crest',
      8,
      { role: 'hook', marking: { kind: 'spots', fill: 'extra', n: 7, size: 0.12, seed: 5 } },
      ...streak([60, -250], [-50, -262], 30, 10),
      ...crozier([98, -214], [84, -256], 23, 9),
    ),
    pc('head', 'head', 9, ...skull(88, -198, 1.05)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [88, -206],
      [108, -208],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [90, -198],
  mouth: [138, -182],
  center: [-10, -126],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'the fiddlehead crozier on the crown, now night indigo, trails a long comet streak dotted with pale stars',
  k: 0.75,
  dx: 2,
});

export default {
  provenance: provenance('content/families/eonfern/brief.ts', 'p16', 2),
  arts: [eonfern, eonsprint, eonterran, eoncomet],
} satisfies FormArtModule;
