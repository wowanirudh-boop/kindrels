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
      ...leg([16, -44], [22, -28], [20, -13], 14, 13, false),
      ...leg([-52, -42], [-58, -27], [-52, -13], 15, 13, false),
    ),
    pc('tail', 'tail1', 2, sub(tuft('base', [-70, -78], [-88, -86], 3, 16), 0.45)),
    px('body', 'body', 3, { ...fur, belly: { fill: 'second', depth: 0.24 } }, el('base', -18, -64, 56, 50)),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...leg([30, -46], [36, -29], [34, -13], 17, 14),
      ...leg([-38, -44], [-44, -28], [-38, -13], 20, 14),
    ),
    px(
      'lichen',
      'crest',
      5,
      { ...fur, role: 'hook' },
      ...crystal(-40, -106, 30, 13, -112),
      ...crystal(-18, -110, 26, 12, -82),
      ...tassels(
        [
          [-56, -94, 32],
          [-38, -106, 40],
          [-18, -110, 34],
        ],
        17,
      ),
    ),
    pc('ear', 'earN', 6, ...ears(50, -108, 56)),
    px('head', 'head', 7, fur, ...head(50, -108, 56)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [62, -122],
      [90, -122],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [50, -108],
  mouth: [94, -84],
  center: [-18, -64],
  motion: motion('breathe', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a small cap of frosted lichen tassels on the shoulders',
  batch: 'p04',
  k: 1.06,
  dx: -4,
});

const frostshawl = form({
  id: 'frostshawl',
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

/*
 * Frostbruin: a massive bear braced in a low charge, front legs planted wide ahead, head dropped
 * below the shoulder line; the hump carries a towering fan of big ice crystals over a frosted
 * lichen forest, and a ruff of smaller crystals bristles down the nape.
 */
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
      ...leg([40, -96], [62, -58], [74, -18], 22, 20, false),
      ...leg([-84, -88], [-100, -52], [-92, -18], 24, 20, false),
    ),
    pc('tail', 'tail1', 2, sub(tuft('base', [-108, -106], [-130, -114], 3, 20), 0.45)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.2 } },
      pa(
        'base',
        'M-112 -92C-118 -146 -80 -176 -30 -186C20 -194 70 -170 90 -128L96 -84C60 -56 -56 -52 -98 -64C-110 -72 -112 -82 -112 -92Z',
      ),
      lw('M-64 -142Q-52 -114 -60 -86', 0.7),
    ),
    px(
      'crystals',
      'crest',
      2,
      { role: 'hook', surface: 'glossy' },
      ...crystal(-56, -168, 88, 26, -118),
      ...crystal(-22, -180, 108, 30, -96),
      ...crystal(14, -178, 96, 28, -74),
      ...crystal(46, -160, 74, 24, -52),
      ...crystal(70, -132, 52, 20, -30),
    ),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ...leg([62, -100], [90, -60], [104, -18], 26, 22),
      ...leg([-64, -92], [-80, -52], [-70, -18], 30, 22),
    ),
    px(
      'forest',
      'crest',
      5,
      { ...fur, role: 'feature' },
      sub(
        pa('base', 'M-84 -150C-72 -190 -20 -200 12 -196C46 -192 76 -170 84 -134C44 -150 -40 -158 -84 -150Z'),
        0.5,
      ),
      ...tassels(
        [
          [-54, -170, 58],
          [-28, -180, 50],
          [-2, -184, 62],
          [24, -180, 50],
          [50, -166, 58],
          [74, -142, 44],
        ],
        20,
      ),
    ),
    pc('ear', 'earN', 6, ...ears(124, -70, 44)),
    px('head', 'head', 7, fur, ...head(124, -70, 44)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [134, -82],
      [158, -82],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [124, -70],
  mouth: [166, -50],
  center: [-10, -112],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a towering fan of big ice crystals over a frosted lichen forest on the hump, head dropped low to charge',
  batch: 'p04',
  k: 0.77,
  dx: -12,
});

export default {
  provenance: provenance('content/families/frostbur/brief.ts', 'p04', 1),
  arts: [frostbur, frostshawl, frostbruin],
} satisfies FormArtModule;
