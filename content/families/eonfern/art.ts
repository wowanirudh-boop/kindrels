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
/** Eoncomet: a deeper teal, plain pale-stone plates, an indigo comet streak dotted with pale stars. */
const cometPalette = { base: '#327E6E', second: '#D9D0BC', accent: '#3D3F8C', extra: '#F4EEDA' };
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

const eonfern = form({
  id: 'eonfern',
  family,
  plan: 'theropod',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-16, -58], [-28, -36], [-32, -14], 18, 2.4)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-30, -74, 30],
          [-56, -78, 19],
          [-72, -74, 12],
        ]),
      ),
      ...frond('accent', [-66, -76], 150, 215, 4, 32, 15),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.4 } }, el('base', -6, -70, 46, 40, -10)),
    px(
      'plates',
      'crest',
      4,
      { role: 'feature', surface: 'stone' },
      ...plates('second', [
        [-34, -94, 28, 20],
        [-6, -104, 30, 22],
      ]),
    ),
    pc('legs', 'legBN', 5, ...leg([4, -58], [18, -36], [10, -14], 20, 2.4)),
    pc(
      'arm',
      'armN',
      6,
      ...frond('accent', [28, -76], 115, 165, 3, 30, 14),
      ca('base', 26, -82, 44, -62, 9, 7),
      sub(el('extra', 48, -58, 9, 8), 0.4),
    ),
    px('crest', 'head', 7, { role: 'hook' }, ...crozier([46, -172], [22, -200], 17, 7)),
    pc('head', 'head', 8, ca('base', 16, -88, 34, -118, 24, 20), ...skull(50, -138, 1.5)),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -154],
      [80, -156],
    ],
    size: 28,
    iris: 'second',
  },
  head: [54, -140],
  mouth: [124, -122],
  center: [-6, -70],
  motion: motion('bob', 'lunge', 0.6, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a curled fiddlehead fern crest on the crown',
  k: 0.95,
  dx: -18,
});

const eonsprint = form({
  id: 'eonsprint',
  family,
  plan: 'theropod',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-24, -104], [-50, -66], [-76, -30], 24, 2.3)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-44, -122, 30],
          [-88, -110, 20],
          [-120, -86, 12],
        ]),
      ),
      ...frond('accent', [-114, -90], 150, 225, 5, 44, 17),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.36 } }, el('base', -10, -120, 62, 48, -14)),
    px(
      'plates',
      'crest',
      4,
      { role: 'feature', surface: 'stone' },
      ...plates('second', [
        [-54, -138, 28, 20],
        [-24, -150, 32, 24],
        [8, -160, 30, 22],
      ]),
    ),
    pc('legs', 'legBN', 5, ...leg([-4, -104], [20, -66], [8, -20], 26, 2.3)),
    pc(
      'arm',
      'armN',
      6,
      ...frond('accent', [44, -116], 105, 170, 4, 40, 15),
      ca('base', 40, -120, 60, -98, 9, 7),
      sub(el('extra', 64, -94, 9, 8), 0.4),
    ),
    pc('neck', 'head', 7, ca('base', 26, -138, 70, -172, 26, 18)),
    px('crest', 'crest', 8, { role: 'hook' }, ...crozier([84, -196], [56, -222], 16, 7)),
    pc('head', 'head', 9, ...skull(88, -182, 1.0)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [88, -190],
      [106, -192],
    ],
    size: 24,
    iris: 'second',
  },
  head: [90, -182],
  mouth: [136, -168],
  center: [-10, -122],
  motion: motion('bob', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a tall fiddlehead fern crest on a lean sprinter; three mudstone plates on the back',
  k: 0.78,
  dx: 2,
});

const eonterran = form({
  id: 'eonterran',
  family,
  plan: 'theropod',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legBF', 1, ...leg([-44, -104], [-48, -62], [-50, -26], 40, 1.9)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-60, -124, 46],
          [-104, -90, 30],
          [-132, -46, 17],
        ]),
      ),
      ...frond('accent', [-128, -52], 150, 215, 4, 36, 18),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.36 } }, el('base', -10, -128, 78, 64, -10)),
    px(
      'plates',
      'crest',
      4,
      { role: 'feature', surface: 'stone' },
      ...plates('second', [
        [-72, -150, 40, 30],
        [-36, -176, 48, 38],
        [8, -188, 52, 42],
        [50, -180, 40, 32],
      ]),
    ),
    pc('legs', 'legBN', 5, ...leg([8, -104], [14, -62], [12, -26], 44, 1.9)),
    pc('neck', 'body', 5, ca('base', 40, -148, 84, -150, 36, 30)),
    px('mane', 'head', 6, { role: 'feature' }, ...frond('accent', [66, -160], 170, 290, 6, 66, 26)),
    pc('arm', 'armN', 7, ca('base', 62, -118, 84, -94, 13, 11), sub(el('extra', 88, -88, 11, 10), 0.4)),
    px('crest', 'crest', 8, { role: 'hook' }, ...crozier([92, -180], [70, -214], 19, 8)),
    pc('head', 'head', 9, sub(ca('base', 84, -120, 150, -118, 17, 12), 0.5), ...skull(98, -152, 1.5)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [96, -170],
      [124, -172],
    ],
    size: 28,
    iris: 'second',
  },
  head: [100, -152],
  mouth: [176, -136],
  center: [-10, -128],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a heavy fern-maned stomper with a fiddlehead crest and a row of four mudstone plates',
  k: 0.69,
  dx: -10,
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
      ...streak([78, -214], [-40, -262], 32, 10),
      sub(ci('extra', 80, -214, 16), 0.5),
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
  hook: 'the crozier has unrolled into a long indigo comet streak dotted with pale stars, swept back from the crown',
  k: 0.75,
  dx: 2,
});

export default {
  provenance: provenance('content/families/eonfern/brief.ts', 'p16', 1),
  arts: [eonfern, eonsprint, eonterran, eoncomet],
} satisfies FormArtModule;
