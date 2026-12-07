import type { FormArtModule } from '../../../src/contracts/art';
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
    pc('legsF', 'legFF', 1, ...leg([-14, -88], [-22, -46], [-14, -8], false)),
    px('tail', 'tail1', 2, {}, ...feathers('base', [-60, -126], 158, 182, 3, 42, 20)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.46 } },
      el('base', -6, -128, 58, 44, -16),
    ),
    px(
      'cloak',
      'wingF',
      4,
      { surface: 'fur', role: 'feature' },
      ...feathers('extra', [12, -158], 112, 168, 5, 116, 32, { shrink: 0.12, bend: 6 }),
      ...feathers('base', [10, -158], 118, 164, 4, 76, 30, { shrink: 0.1, bend: 5 }),
    ),
    pc('legs', 'legFN', 5, ...leg([10, -90], [18, -46], [10, -8])),
    px('wing', 'wingN', 6, { surface: 'fur' }, ...wing(36, -150, -80, -118, 42)),
    px(
      'plumes',
      'crest',
      7,
      { role: 'hook' },
      ...plumes(
        [34, -212],
        [
          [-58, -202],
          [-48, -176],
          [-30, -150],
        ],
      ),
    ),
    px(
      'head',
      'head',
      8,
      { surface: 'fur' },
      ca('second', 26, -150, 44, -176, 22, 20),
      ...head(56, -190, 32),
    ),
    pc('bill', 'jaw', 9, ...bill(80, -188, 44, 18)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [64, -196],
      [79, -197],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [56, -190],
  mouth: [116, -176],
  center: [-6, -128],
  motion: motion('bob', 'strike', 0.3, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a tall night heron with three long white nape plumes, cloaked in long dusk-plum plumes',
});

export default {
  provenance: provenance('content/families/bitternook/brief.ts', 'P01', 1),
  arts: [bitternook, bitternight],
} satisfies FormArtModule;
