import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'fodderpip';
/** Dove-lilac fur, cream belly and muzzle, hay gold, pink nose and inner ears. */
const palette = { base: '#A9A3C2', second: '#F1E6D0', accent: '#D9B44A', extra: '#D98A9A' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** A long hind leg folded under an oval haunch, ending in a long foot on a cream sole. */
const hind = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, len: number) => {
  const cx = ankle[0] + len * 0.32;
  const fx = cx + len / 2;
  return [
    ...limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'none' }),
    sub(el('base', cx, -11, len / 2, 11), 0.5),
    mk(el('second', cx + 4, -2, len * 0.4, 6)),
    lw(`M${fx - 9} -20Q${fx - 6} -12 ${fx - 9} -4`, 0.7),
    lw(`M${fx - 19} -21Q${fx - 16} -12 ${fx - 19} -4`, 0.7),
  ];
};

/** A short foreleg with a round cream paw and toe seams. */
const fore = (hip: XY, ankle: XY, r: number) =>
  limb({
    hip,
    knee: [(hip[0] + ankle[0]) / 2, (hip[1] + ankle[1]) / 2],
    ankle,
    thigh: r,
    shin: r * 0.85,
    fill: 'base',
    foot: 'paw',
    footFill: 'second',
    footLen: r * 2.6,
    toes: 3,
    haunch: false,
  });

/** A hay stalk with a seed head. */
const stalk = (x1: number, y1: number, x2: number, y2: number, w = 12) =>
  sub(lf('accent', x1, y1, x2, y2, w, 0), 0.45);

/** A round ear with a pink inner ear. */
const roundEar = (cx: number, cy: number, rx: number, ry: number, rot: number, inner = true) => [
  el('base', cx, cy, rx, ry, rot),
  ...(inner ? [mk(el('extra', cx + 3, cy + 3, rx * 0.62, ry * 0.66, rot))] : []),
];

const fodderpip = form({
  id: 'fodderpip',
  family,
  plan: 'hopper',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...roundEar(2, -172, 26, 30, -34, false)),
    pc('legsF', 'legBF', 1, sub(el('base', -10, -11, 30, 11), 0.5)),
    pc('armF', 'legFF', 2, ...fore([40, -62], [46, -16], 11)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -30, -72, 80, 62, -6),
      sub(tuft('base', [-100, -78], [-120, -68], 3, 30), 0.45),
      lw('M-60 -124Q-36 -136 -10 -132', 0.6),
    ),
    pc('legs', 'legBN', 4, ...hind([-62, -70], [-24, -40], [-58, -16], 22, 12, 76)),
    pc('arm', 'legFN', 5, ...fore([56, -62], [66, -14], 12)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 40, -124, 48),
      sub(tuft('base', [10, -166], [16, -184], 3, 26), 0.45),
    ),
    px(
      'cheeks',
      'jaw',
      7,
      { ...fur, role: 'hook' },
      stalk(88, -96, 134, -88),
      stalk(84, -92, 124, -56),
      stalk(88, -100, 130, -120),
      stalk(80, -88, 102, -50),
      sub(lf('accent', 122, -116, 142, -128, 13, 0), 0.4),
      sub(lf('accent', 126, -89, 146, -87, 13, 0), 0.4),
      el('base', 58, -98, 40, 34, -14),
      lw('M34 -74Q56 -64 82 -76', 0.6),
      lw('M44 -96Q50 -88 60 -86', 0.6),
      ...muzzle('second', 86, -112, 18, 14, { nose: 'extra', rot: -6 }),
    ),
    pc('ear', 'earN', 8, ...roundEar(16, -166, 27, 32, -12)),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -136],
      [76, -138],
    ],
    size: 24,
  },
  head: [40, -124],
  mouth: [100, -104],
  center: [-30, -72],
  k: 0.89,
  dx: -8,
  motion: motion('breathe', 'pounce', 0.55, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'round cheeks stuffed with hay, stalks poking out of the mouth',
});

/** Hay mane: a shaggy ruff over the shoulders, falling down the back and over the chest. */
const mane = (x: number, y: number) => [
  tuft('accent', [x - 20, y - 16], [x - 74, y + 44], 5, 60),
  sub(tuft('accent', [x - 2, y - 12], [x - 16, y + 66], 5, 62), 0.5),
  sub(tuft('accent', [x + 24, y - 6], [x + 34, y + 60], 4, 44), 0.5),
  lw(`M${x - 36} ${y + 12}Q${x - 44} ${y + 26} ${x - 52} ${y + 36}`, 0.6),
  lw(`M${x - 6} ${y + 22}Q${x - 10} ${y + 40} ${x - 12} ${y + 54}`, 0.6),
  lw(`M${x + 22} ${y + 22}Q${x + 26} ${y + 36} ${x + 28} ${y + 48}`, 0.6),
];

const fodderbuck = form({
  id: 'fodderbuck',
  family,
  plan: 'hopper',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...roundEar(-10, -226, 16, 44, 18, false)),
    pc('legsF', 'legBF', 1, sub(el('base', 10, -11, 40, 11), 0.5)),
    pc('armF', 'legFF', 2, ...fore([26, -116], [56, -92], 11)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.34 } },
      el('base', -16, -88, 62, 82, 12),
      sub(tuft('base', [-74, -40], [-100, -26], 3, 26), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hind([-44, -62], [4, -36], [-34, -16], 26, 14, 96)),
    px('mane', 'crest', 5, { ...fur, role: 'hook' }, ...mane(6, -150)),
    pc('arm', 'legFN', 6, ...fore([36, -110], [66, -86], 11)),
    px(
      'head',
      'head',
      7,
      fur,
      el('base', 22, -172, 38, 34, -6),
      sub(el('base', 44, -150, 24, 18, -10), 0.5),
      ...muzzle('second', 60, -160, 18, 14, { nose: 'extra', rot: -10 }),
    ),
    px('ear', 'earN', 8, { role: 'feature' }, ...roundEar(6, -222, 17, 46, 8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [26, -182],
      [48, -184],
    ],
    size: 22,
  },
  head: [22, -172],
  mouth: [72, -150],
  center: [-16, -90],
  k: 0.88,
  dx: 4,
  motion: motion('sway', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'sits up tall with a shaggy hay-gold mane ruff over the shoulders and long ears',
});

export default {
  provenance: provenance('content/families/fodderpip/brief.ts', 'p04', 1),
  arts: growingStages([fodderpip, fodderbuck], ['foddersprout', 4, 1, -3, 0, 'm']),
} satisfies FormArtModule;
