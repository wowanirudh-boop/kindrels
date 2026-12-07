import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'frostbur';
/** Sage fur, frost-white muzzle and lichen tips, ice-blue crystals and claws, dark nose and pads. */
const palette = { base: '#8FB39A', second: '#EAF4F2', accent: '#8CCFE6', extra: '#3E4A45' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A plantigrade bear leg with a broad paw and ice-crystal claws. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, haunch = true) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'paw', toes: 3, claws: 'accent', haunch });

/** Hanging lichen tassels: each [x, y, length] hangs down and a little back from its root. */
const tassels = (at: [number, number, number][], spread: number) =>
  at.map(([x, y, l]) => sub(tuft('second', [x, y], [x - l * 0.2, y + l], 3, spread), 0.45));

/** A faceted ice crystal from (x, y), `len` long and `w` wide, pointing `a` degrees (-90 = up). */
function crystal(x: number, y: number, len: number, w: number, a: number) {
  const c = Math.cos((a * Math.PI) / 180);
  const s = Math.sin((a * Math.PI) / 180);
  const P = (u: number, v: number) => [r1(x + c * u - s * v), r1(y + s * u + c * v)];
  return [
    sub(
      po(
        'accent',
        ...P(0, -w / 2),
        ...P(len * 0.72, -w / 2),
        ...P(len, 0),
        ...P(len * 0.72, w / 2),
        ...P(0, w / 2),
      ),
      0.5,
    ),
    lw(`M${P(2, 0).join(' ')}L${P(len * 0.8, 0).join(' ')}`, 0.6),
  ];
}

/** A round bear head: ears, frost spectacle rings, a frost muzzle with a dark nose, cheek ruff. */
const head = (x: number, y: number, r: number) => [
  ci('base', x, y, r),
  mk(
    pa(
      'second',
      `M${x + r * 0.05} ${y - r * 0.12}C${x + r * 0.1} ${y - r * 0.6} ${x + r * 0.75} ${y - r * 0.62} ${x + r * 1.05} ${y - r * 0.3}L${x + r * 1.1} ${y + r * 0.3}L${x + r * 0.3} ${y + r * 0.3}C${x + r * 0.08} ${y + r * 0.18} ${x + r * 0.02} ${y + r * 0.04} ${x + r * 0.05} ${y - r * 0.12}Z`,
    ),
  ),
  ...muzzle('second', x + r * 0.72, y + r * 0.34, r * 0.5, r * 0.36, { nose: 'extra', rot: 8 }),
  sub(tuft('base', [x - r * 0.55, y + r * 0.6], [x - r * 0.95, y + r * 1.05], 3, r * 0.8), 0.45),
];

/** Small round ears on the crown. */
const ears = (x: number, y: number, r: number) => [
  ci('base', x - r * 0.55, y - r * 0.82, Math.max(14, r * 0.3)),
  mk(ci('extra', x - r * 0.52, y - r * 0.78, Math.max(8, r * 0.16))),
];

const frostbur = form({
  id: 'frostbur',
  family,
  plan: 'heavy',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -62], [38, -36], [36, -14], 14, 13, false),
      ...leg([-58, -60], [-66, -34], [-58, -14], 16, 13, false),
    ),
    pc('tail', 'tail1', 2, sub(tuft('base', [-80, -92], [-100, -100], 3, 18), 0.45)),
    px('body', 'body', 3, { ...fur, belly: { fill: 'second', depth: 0.22 } }, el('base', -12, -80, 72, 54)),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...leg([48, -66], [56, -38], [54, -14], 18, 14),
      ...leg([-42, -64], [-50, -36], [-42, -14], 22, 14),
    ),
    px(
      'lichen',
      'crest',
      5,
      { ...fur, role: 'hook' },
      ...crystal(-14, -128, 30, 13, -104),
      ...crystal(10, -130, 26, 12, -74),
      ...tassels(
        [
          [-46, -116, 34],
          [-28, -126, 50],
          [-8, -132, 40],
          [12, -132, 54],
          [32, -126, 38],
        ],
        17,
      ),
    ),
    pc('ear', 'earN', 6, ...ears(66, -104, 44)),
    px('head', 'head', 7, fur, ...head(66, -104, 44)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [78, -116],
      [100, -116],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [66, -102],
  mouth: [104, -84],
  center: [-12, -80],
  motion: motion('breathe', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a small tuft of frosted lichen tassels on the shoulders',
  batch: 'p04',
  k: 1,
  dx: 2,
});

const frostmantle = form({
  id: 'frostmantle',
  family,
  plan: 'heavy',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([36, -84], [48, -48], [46, -16], 18, 16, false),
      ...leg([-76, -78], [-88, -44], [-76, -16], 20, 16, false),
    ),
    pc('tail', 'tail1', 2, sub(tuft('base', [-96, -96], [-118, -104], 3, 18), 0.45)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        'M-100 -80C-104 -130 -60 -150 -10 -152C30 -162 62 -142 76 -110L70 -64C30 -48 -50 -46 -84 -56C-98 -62 -100 -70 -100 -80Z',
      ),
      lw('M-56 -118Q-46 -98 -52 -76', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...leg([56, -88], [68, -50], [66, -16], 22, 17),
      ...leg([-58, -82], [-70, -46], [-58, -16], 26, 17),
    ),
    px(
      'mantle',
      'crest',
      5,
      { ...fur, role: 'hook' },
      ...crystal(-14, -150, 26, 12, -106),
      ...crystal(12, -156, 32, 13, -88),
      ...crystal(38, -150, 24, 11, -66),
      ...tassels(
        [
          [-64, -126, 40],
          [-44, -140, 62],
          [-22, -148, 48],
          [0, -152, 68],
          [22, -152, 50],
          [44, -146, 64],
          [62, -132, 42],
        ],
        18,
      ),
    ),
    pc('ear', 'earN', 6, ...ears(96, -96, 36)),
    px('head', 'head', 7, fur, ...head(96, -96, 36)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [104, -105],
      [124, -105],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [96, -96],
  mouth: [130, -80],
  center: [-12, -100],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a mantle of long frosted lichen tassels over the shoulder hump',
  batch: 'p04',
  k: 0.9,
  dx: -4,
});

const frostbruin = form({
  id: 'frostbruin',
  family,
  plan: 'heavy',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([40, -92], [54, -52], [52, -18], 22, 20, false),
      ...leg([-84, -88], [-98, -50], [-84, -18], 24, 20, false),
    ),
    pc('tail', 'tail1', 2, sub(tuft('base', [-106, -104], [-128, -112], 3, 20), 0.45)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.2 } },
      pa(
        'base',
        'M-110 -90C-116 -150 -70 -180 -14 -182C40 -186 78 -150 88 -112L82 -70C40 -50 -56 -50 -96 -62C-108 -70 -110 -80 -110 -90Z',
      ),
      lw('M-62 -140Q-50 -112 -58 -84', 0.7),
      lw('M44 -150Q56 -128 50 -104', 0.7),
    ),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...leg([62, -96], [76, -56], [74, -18], 26, 22),
      ...leg([-64, -92], [-78, -52], [-64, -18], 30, 22),
    ),
    px(
      'forest',
      'crest',
      5,
      { ...fur, role: 'hook' },
      ...crystal(-46, -178, 40, 15, -112),
      ...crystal(-12, -188, 58, 18, -94),
      ...crystal(22, -184, 46, 16, -74),
      sub(
        pa('base', 'M-80 -160C-70 -196 -20 -204 10 -200C44 -198 72 -178 76 -150C40 -164 -40 -168 -80 -160Z'),
        0.5,
      ),
      ...tassels(
        [
          [-76, -158, 48],
          [-54, -172, 70],
          [-30, -182, 54],
          [-6, -186, 76],
          [18, -186, 56],
          [42, -178, 72],
          [64, -162, 50],
        ],
        20,
      ),
    ),
    pc('ear', 'earN', 6, ...ears(108, -92, 36)),
    px('head', 'head', 7, fur, ...head(108, -92, 36)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [116, -101],
      [136, -101],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [108, -92],
  mouth: [142, -76],
  center: [-12, -110],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a frosted lichen forest of tassels and tall ice crystals on the hump',
  batch: 'p04',
  k: 0.82,
  dx: -6,
});

export default {
  provenance: provenance('content/families/frostbur/brief.ts', 'p04', 1),
  arts: [frostbur, frostmantle, frostbruin],
} satisfies FormArtModule;
