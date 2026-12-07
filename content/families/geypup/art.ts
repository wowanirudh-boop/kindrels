import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lf,
  ln,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'geypup';
/** Slate-teal hide, a cream belly, ember-orange vent rims, white steam. */
const palette = { base: '#4E7C8A', second: '#F0E4CC', accent: '#EC7434', extra: '#F7FAFB' };
const hide = { surface: 'glossy', belly: { fill: 'second', depth: 0.32 } } as const;
type P = [number, number, number][];

/** A blowhole vent: an ember cone on the back with a mouth seam. */
const vent = (x: number, y: number, r: number) => [
  po('accent', x - r, y + 4, x - r * 0.55, y - r, x + r * 0.55, y - r, x + r, y + 4),
  lw(`M${x - r * 0.5} ${y - r * 0.9}Q${x} ${y - r * 0.55} ${x + r * 0.5} ${y - r * 0.9}`, 0.7),
];

/** A steam plume: a billowing cloud on a narrow stem rising from a vent mouth, leaning back. */
const steam = (x: number, y: number, h: number, w: number) => {
  const R = (v: number) => Math.round(v);
  const cx = x - h * 0.18;
  const cy = y - h + w;
  const P = (t: number, r: number) => {
    const a = (t * Math.PI) / 180;
    return `${R(cx + r * Math.cos(a))} ${R(cy + r * Math.sin(a))}`;
  };
  let d = `M${R(x - 3)} ${y}Q${R(x - w * 0.5)} ${R(y - h * 0.3)} ${P(150, w)}`;
  for (let t = 150; t < 390; t += 48) d += `Q${P(t + 24, w * 1.32)} ${P(t + 48, w)}`;
  d += `Q${R(x + w * 0.45)} ${R(y - h * 0.3)} ${R(x + 3)} ${y}Z`;
  return [
    pa('extra', d),
    sub(ci('extra', R(cx - w * 0.15), R(cy + w * 0.15), Math.max(7, R(w * 0.5))), 0.45),
    lw(`M${R(cx + w * 0.1)} ${R(cy + w * 0.7)}Q${R(x)} ${R(y - h * 0.3)} ${x} ${R(y - 4)}`, 0.6),
  ];
};

/** A flipper: a leaf with two digit seams and small claws at the tip. */
const flipper = (x: number, y: number, tx: number, ty: number, w: number, nails = true) => [
  lf('base', x, y, tx, ty, w, 6),
  lw(
    `M${x + (tx - x) * 0.3} ${y + (ty - y) * 0.3}Q${x + (tx - x) * 0.6 + 4} ${y + (ty - y) * 0.6} ${tx - 6} ${ty - 3}`,
    0.6,
  ),
  ...(nails
    ? claws(
        'second',
        [
          [tx - 4, ty - 4],
          [tx - 12, ty - 2],
        ],
        9,
        10,
        0.2,
      )
    : []),
];

/** Fanned hind flippers with a seam on each. */
const hind = (x: number, y: number, s: number) => [
  lf('base', x, y - 4, x - 36 * s, y - 30 * s, 22 * s, 4),
  lf('base', x, y, x - 36 * s, y + 8 * s, 20 * s, -4),
  lw(`M${x - 8} ${y - 8}L${x - 28 * s} ${y - 24 * s}`, 0.6),
  lw(`M${x - 8} ${y + 1}L${x - 28 * s} ${y + 5 * s}`, 0.6),
];

const folds = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y}Q${x} ${y + r * 0.6} ${x + r} ${y - 2}`, 0.7));

const mo = motion('breathe', 'slam', 0.35, 0.03);

const pupBody: P = [
  [-82, -16, 12],
  [-54, -28, 28],
  [-14, -40, 40],
  [20, -62, 36],
  [38, -90, 30],
];
const geypup = form({
  id: 'geypup',
  family,
  plan: 'pinniped',
  cls: 's',
  palette,
  batch: 'P05',
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(20, -34, 48, -6, 18, false)),
    pc('tail', 'tail1', 2, ...hind(-76, -18, 0.9)),
    px('body', 'body', 3, hide, pa('base', tube(pupBody)), ...folds([[34, -76, 10]])),
    px(
      'vents',
      'crest',
      4,
      { surface: 'matte', role: 'hook' },
      ...vent(-30, -76, 9),
      ...vent(4, -94, 10),
      ...steam(-30, -85, 30, 15),
      ...steam(4, -104, 34, 16),
    ),
    pc('flipper', 'legFN', 5, ...flipper(30, -50, 72, -8, 22)),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      ci('base', 60, -106, 37),
      ...muzzle('second', 94, -94, 21, 15, { nose: 'base', rot: -6 }),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [64, -116],
      [86, -118],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [60, -106],
  mouth: [108, -90],
  center: [-16, -42],
  motion: mo,
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'two ember-rimmed blowhole vents on the back, each puffing a little steam',
});

const spoutBody: P = [
  [-114, -16, 12],
  [-76, -30, 32],
  [-24, -48, 46],
  [16, -88, 40],
  [32, -132, 32],
];
const geyspout = form({
  id: 'geyspout',
  family,
  plan: 'pinniped',
  cls: 'm',
  palette,
  batch: 'P05',
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(22, -46, 56, -6, 20, false)),
    pc('tail', 'tail1', 2, ...hind(-106, -18, 1.1)),
    px(
      'body',
      'body',
      3,
      hide,
      pa('base', tube(spoutBody)),
      ...folds([
        [34, -104, 12],
        [28, -86, 12],
      ]),
    ),
    px(
      'vents',
      'crest',
      4,
      { surface: 'matte', role: 'hook' },
      ...vent(-66, -60, 9),
      ...vent(-36, -90, 11),
      ...vent(-10, -114, 12),
      ...steam(-66, -69, 28, 14),
      ...steam(-36, -101, 38, 16),
      ...steam(-10, -126, 46, 19),
    ),
    pc('flipper', 'legFN', 5, ...flipper(28, -70, 86, -8, 28)),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      ci('base', 52, -150, 31),
      ...muzzle('second', 82, -138, 22, 14, { nose: 'base', rot: -10 }),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [56, -158],
      [76, -160],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [52, -150],
  mouth: [98, -134],
  center: [-24, -48],
  motion: mo,
  anatomy: ['fins', 'jaws', 'tail'],
  k: 0.86,
  dx: 12,
  hook: 'three vents along a longer back, each with a taller steam plume',
});

const bullBody: P = [
  [-132, -18, 14],
  [-96, -36, 40],
  [-38, -58, 60],
  [22, -88, 58],
  [52, -128, 46],
];
const geyserbull = form({
  id: 'geyserbull',
  family,
  plan: 'pinniped',
  cls: 'l',
  palette,
  batch: 'P05',
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(16, -50, 52, -6, 24, false)),
    pc('tail', 'tail1', 2, ...hind(-124, -20, 1.2)),
    px(
      'body',
      'body',
      3,
      hide,
      pa('base', tube(bullBody)),
      ...folds([
        [50, -96, 16],
        [40, -78, 16],
        [56, -114, 14],
      ]),
    ),
    px(
      'vents',
      'crest',
      4,
      { surface: 'matte', role: 'hook' },
      ...vent(-96, -72, 9),
      ...vent(-58, -108, 11),
      ...vent(-16, -136, 12),
      ...steam(-96, -81, 26, 12),
      ...steam(-58, -119, 28, 12),
      ...steam(-16, -148, 32, 13),
      ...vent(122, -184, 12),
      ...steam(122, -196, 72, 24),
    ),
    pc('flipper', 'legFN', 5, ...flipper(32, -70, 96, -8, 32)),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      ci('base', 76, -148, 38),
      ...muzzle('second', 108, -122, 22, 14, { rot: 8, mouth: false }),
      ln('M128 -118Q116 -106 100 -112'),
    ),
    px(
      'nose',
      'jaw',
      7,
      { surface: 'glossy', role: 'feature' },
      pa(
        'base',
        'M96 -172C116 -196 152 -188 154 -150C156 -122 148 -104 134 -106C124 -108 126 -124 128 -138C130 -152 116 -158 100 -150Z',
      ),
      lw('M118 -186Q126 -176 120 -164', 0.7),
      lw('M136 -180Q144 -168 138 -156', 0.7),
      lw('M150 -140Q142 -134 138 -126', 0.7),
      sub(el('base', 140, -112, 8, 7), 0.5),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [66, -158],
      [88, -160],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [76, -148],
  mouth: [126, -116],
  center: [-38, -58],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  k: 0.74,
  dx: 2,
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'four vents; the bull’s inflated proboscis vents a tall geyser plume',
});

export default {
  provenance: provenance('content/families/geypup/brief.ts', 'P05', 1),
  arts: [geypup, geyspout, geyserbull],
} satisfies FormArtModule;
