import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, feathers, form, lf, lw, mk, motion, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'bitternook';
/** Slate cap and back, white face and belly, red eyes and legs, dusk-plum plumes. */
const palette = { base: '#3B4252', second: '#E6E9EF', accent: '#D9343F', extra: '#6A5C8C' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A heron leg: shank to the heel joint, tarsus to the foot, and three toes with a seam. */
const leg = (hip: XY, heel: XY, foot: XY, inner = true) => {
  const out = [
    ca('accent', hip[0], hip[1], heel[0], heel[1], 6.5, 6),
    sub(ca('accent', heel[0], heel[1], foot[0], foot[1], 6, 5.5), 0.45),
    sub(lf('accent', foot[0] - 4, -6, foot[0] + 34, -6, 11, 0), 0.45),
    sub(lf('accent', foot[0] + 2, -6, foot[0] - 22, -6, 10, 0), 0.45),
  ];
  if (inner) out.push(lw(`M${foot[0] + 6} -9L${foot[0] + 24} -4`, 0.6));
  return out;
};

/**
 * A folded wing: a covert blade from the shoulder back over the body, plum-tipped primaries
 * fanning past it, and a layer of coverts as a sub-part.
 */
const wing = (sx: number, sy: number, tx: number, ty: number, w: number) => {
  const a = (Math.atan2(ty - sy, tx - sx) * 180) / Math.PI;
  const len = Math.hypot(tx - sx, ty - sy);
  const mx = r1(sx + (tx - sx) * 0.5);
  const my = r1(sy + (ty - sy) * 0.5);
  return [
    ...feathers('extra', [mx, my], a - 8, a + 6, 3, len * 0.66, w * 0.42),
    lf('base', sx, sy, r1(sx + (tx - sx) * 0.82), r1(sy + (ty - sy) * 0.82), w, 6),
    sub(
      lf('base', sx - 4, sy + 6, r1(sx + (tx - sx) * 0.45), r1(sy + (ty - sy) * 0.45 + 6), w * 0.7, 4),
      0.5,
    ),
    lw(
      `M${r1(sx - 10)} ${r1(sy + 14)}Q${r1(mx + 8)} ${r1(my + 4)} ${r1(sx + (tx - sx) * 0.6)} ${r1(sy + (ty - sy) * 0.6 + 12)}`,
      0.6,
    ),
  ];
};

/** Nape plumes: long white crescents trailing back from the cap. */
const plumes = (root: XY, tips: XY[]) =>
  tips.map(([x, y], i) => lf('second', root[0], root[1] + i * 5, x, y, 11, -8 + i * 2));

/** The head: a white face under a slate cap, a thick dagger bill with a seam. */
const head = (x: number, y: number, r: number) => [
  ci('second', x, y, r),
  mk(el('base', x - 6, y - r * 0.5, r * 1.06, r * 0.66, -8)),
];
const bill = (x: number, y: number, len: number, w: number) => [
  lf('base', x, y, x + len, y + len * 0.26, w, 2),
  lw(`M${x + 2} ${r1(y + w * 0.12)}L${r1(x + len * 0.86)} ${r1(y + len * 0.23)}`, 0.8),
  sub(el('base', x + 2, y, 8, 7), 0.4),
];

const bitternook = form({
  id: 'bitternook',
  family,
  batch: 'P01',
  plan: 'wader',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-14, -64], [-20, -36], [-14, -8], false)),
    px('tail', 'tail1', 2, {}, ...feathers('base', [-62, -104], 160, 186, 3, 40, 20)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.46 } },
      el('base', -8, -102, 62, 44, -12),
    ),
    pc('legs', 'legFN', 4, ...leg([8, -66], [16, -38], [10, -8])),
    px('wing', 'wingN', 5, { surface: 'fur' }, ...wing(36, -126, -88, -92, 46)),
    px(
      'plumes',
      'crest',
      6,
      { role: 'hook' },
      ...plumes(
        [34, -164],
        [
          [-46, -152],
          [-30, -126],
        ],
      ),
    ),
    px('head', 'head', 7, { surface: 'fur' }, ...head(56, -140, 34)),
    pc('bill', 'jaw', 8, ...bill(82, -138, 46, 19)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [64, -146],
      [80, -147],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [56, -140],
  mouth: [120, -126],
  center: [-8, -102],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a hunched slate night heron with two long white nape plumes and a stern red eye',
});

const bitternight = form({
  id: 'bitternight',
  family,
  batch: 'P01',
  plan: 'wader',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-12, -94], [-22, -50], [-16, -8], false)),
    px(
      'cloakF',
      'wingF',
      2,
      { surface: 'fur', role: 'feature' },
      ...feathers('extra', [-8, -172], 104, 158, 5, 136, 30, { shrink: 0.12, bend: 6 }),
    ),
    px('tail', 'tail1', 2, {}, ...feathers('base', [-36, -104], 118, 150, 3, 40, 18)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.5 } },
      el('base', -2, -134, 50, 32, -66),
    ),
    pc('legs', 'legFN', 4, ...leg([8, -96], [16, -50], [10, -8])),
    px(
      'cloak',
      'wingN',
      5,
      { surface: 'fur' },
      ...feathers('base', [-2, -174], 98, 146, 5, 118, 30, { shrink: 0.14, bend: 5 }),
      lf('base', 14, -176, -40, -112, 36, 8),
      lw('M8 -170Q-12 -146 -30 -118', 0.6),
    ),
    px(
      'neck',
      'head',
      6,
      { surface: 'fur', belly: { fill: 'second', depth: 0.55 } },
      ca('base', 10, -160, 26, -196, 20, 18),
    ),
    px(
      'plumes',
      'crest',
      7,
      { role: 'hook' },
      ...plumes(
        [26, -222],
        [
          [-56, -218],
          [-50, -192],
          [-34, -168],
        ],
      ),
    ),
    px('head', 'head', 8, { surface: 'fur' }, ...head(40, -204, 25)),
    pc('bill', 'jaw', 9, ...bill(58, -200, 48, 18)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [47, -209],
      [60, -210],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [40, -204],
  mouth: [104, -188],
  center: [-2, -134],
  motion: motion('bob', 'strike', 0.3, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a tall upright night heron with three long white nape plumes, wrapped to the knees in a cloak of long slate and dusk-plum plumes',
});

export default {
  provenance: provenance('content/families/bitternook/brief.ts', 'P01', 1),
  arts: growingStages([bitternook, bitternight], ['bitterden', 0, 1, -9, 0, 'm']),
} satisfies FormArtModule;
