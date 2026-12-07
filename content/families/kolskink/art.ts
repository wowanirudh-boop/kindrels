import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  dustKick,
  form,
  hemBand,
  limb,
  ln,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'kolskink';
/** Basalt charcoal, ochre belly and claws, ember eyes, pale basalt column faces. */
const palette = { base: '#4A4A55', second: '#C98A48', accent: '#F0702C', extra: '#7D7B8E' };
const stone = { surface: 'stone' } as const;
type XY = [number, number];

/** A hexagonal basalt scale (flat-topped), as a sub-part with a fine seam. */
const hex = (cx: number, cy: number, r: number, fill: 'extra' | 'base' = 'extra'): Prim =>
  sub(
    po(
      fill,
      cx - r,
      cy,
      cx - r / 2,
      cy - r * 0.87,
      cx + r / 2,
      cy - r * 0.87,
      cx + r,
      cy,
      cx + r / 2,
      cy + r * 0.87,
      cx - r / 2,
      cy + r * 0.87,
    ),
    0.45,
  );

/**
 * A hexagonal basalt column along angle `a` (degrees, -90 = straight up): a charcoal prism with one
 * facet edge and a flat pale hexagon end face.
 */
const column = (x: number, y: number, h: number, w: number, a = -90): Prim[] => {
  const r = (a * Math.PI) / 180;
  const [ux, uy, nx, ny] = [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r)];
  const L = (n: number, u: number, ox = x, oy = y) => [
    Math.round(ox + nx * n + ux * u),
    Math.round(oy + ny * n + uy * u),
  ];
  const [tx, ty] = L(0, h) as XY;
  const e = w * 0.5;
  return [
    sub(po('base', ...L(w, 0), ...L(w, h), ...L(-w, h), ...L(-w, 0)), 0.55),
    sub(
      po(
        'extra',
        ...L(w, 0, tx, ty),
        ...L(w / 2, e, tx, ty),
        ...L(-w / 2, e, tx, ty),
        ...L(-w, 0, tx, ty),
        ...L(-w / 2, -e, tx, ty),
        ...L(w / 2, -e, tx, ty),
      ),
      0.4,
    ),
    lw(`M${L(-w / 2, h - e).join(' ')}L${L(-w / 2, 4).join(' ')}`, 0.6),
  ];
};

/** A sprawled lizard leg with a clawed paw. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, far = false) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.7,
    fill: 'base',
    foot: 'paw',
    toes: 2,
    footLen: t * 2.6,
    footFill: 'second',
    ...(far ? {} : { claws: 'second' as const }),
  });

/** Monitor head: long and flat, a tapering snout, a thin ochre throat and a long mouth seam. */
const head = (x: number, y: number, s: number): Prim[] => {
  const P = (dx: number, dy: number) => `${Math.round(x + dx * s)} ${Math.round(y + dy * s)}`;
  return [
    pa(
      'base',
      `M${P(-30, 10)}C${P(-34, -12)} ${P(-12, -18)} ${P(8, -15)}C${P(24, -12)} ${P(40, -6)} ${P(44, 0)}C${P(46, 6)} ${P(40, 9)} ${P(32, 10)}C${P(16, 13)} ${P(0, 18)} ${P(-22, 18)}Z`,
    ),
    ln(`M${P(42, 5)}Q${P(14, 7)} ${P(-10, 9)}`),
    lw(`M${P(33, -5)}L${P(37, -4)}`, 0.7),
    hex(x - 12 * s, y - 11 * s, 6 * s),
  ];
};

/** Hex scales in a row: pale on the spine line, charcoal (seams only) below. */
const hexes = (xs: number[], y: number, r: number, fill: 'extra' | 'base' = 'extra') =>
  xs.map((x) => hex(x, y + (x / 60) ** 2 * 6, r, fill));

/**
 * Terra cue: black-sand crust. Ochre grit caked in jagged teeth over the lower legs and paws, and
 * black-sand dust kicked up behind the hind feet from the second stage on.
 */
const legCrust = (y: number, h: number) => hemBand('second', -140, 140, y, 40, { jag: true, n: 22, h });

const tail = (pts: [number, number, number][]) =>
  px(
    'tail',
    'tail1',
    2,
    { ...stone, marking: { kind: 'bands', fill: 'second', n: 3, size: 0.14, area: [0, 0, 0.7, 1] } },
    pa('base', tube(pts)),
  );

const kolskink = form({
  id: 'kolskink',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'stone',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      stone,
      ...leg([24, -40], [44, -34], [48, -12], 10, true),
      ...leg([-48, -40], [-68, -34], [-64, -12], 10, true),
      legCrust(-16, 9),
    ),
    tail([
      [-44, -40, 19],
      [-74, -26, 13],
      [-94, -14, 8],
      [-106, -10, 4],
    ]),
    px(
      'body',
      'body',
      3,
      { ...stone, belly: { fill: 'second', depth: 0.3 } },
      ca('base', -44, -40, 30, -42, 22, 20),
    ),
    px(
      'hexes',
      'crest',
      4,
      { ...stone, role: 'hook' },
      ...hexes([-50, -34, -18, -2, 14, 28], -63, 9),
      ...hexes([-38, -22, -6, 10], -46, 8, 'base'),
    ),
    px(
      'legs',
      'legFN',
      5,
      stone,
      ...leg([34, -36], [56, -28], [60, -10], 11),
      ...leg([-34, -36], [-56, -28], [-52, -10], 11),
      legCrust(-16, 9),
    ),
    px(
      'head',
      'head',
      6,
      { ...stone, belly: { fill: 'second', depth: 0.28 } },
      ca('base', 26, -48, 54, -80, 15, 12),
      ...head(66, -90, 1),
    ),
  ],
  eyes: {
    style: 'keen',
    lidFill: 'base',
    at: [
      [60, -93],
      [75, -94],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [66, -90],
  mouth: [112, -84],
  center: [-6, -44],
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'hexagonal basalt scales in rows along a low, smooth back',
});

const kolcrag = form({
  id: 'kolcrag',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'stone',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      stone,
      ...leg([28, -52], [52, -44], [56, -14], 12, true),
      ...leg([-58, -52], [-82, -44], [-76, -14], 12, true),
      legCrust(-20, 10),
    ),
    tail([
      [-50, -56, 24],
      [-86, -40, 16],
      [-106, -22, 10],
      [-120, -10, 5],
    ]),
    px(
      'body',
      'body',
      3,
      { ...stone, belly: { fill: 'second', depth: 0.3 } },
      ca('base', -48, -54, 36, -58, 26, 24),
    ),
    px(
      'basalt',
      'crest',
      4,
      { ...stone, role: 'hook' },
      ...column(-46, -74, 24, 10),
      ...column(-25, -78, 36, 11),
      ...column(-2, -80, 46, 11),
      ...column(20, -78, 30, 10),
      ...hexes([-52, -35, -18, -1, 16, 32], -76, 10),
      ...hexes([-44, -27, -10, 7, 24], -60, 9, 'base'),
    ),
    px(
      'legs',
      'legFN',
      5,
      stone,
      ...leg([40, -48], [64, -36], [68, -12], 13),
      ...leg([-40, -48], [-64, -36], [-58, -12], 13),
      legCrust(-20, 10),
      ...dustKick('extra', [-84, -2], 12, -1, 2),
    ),
    px(
      'head',
      'head',
      6,
      { ...stone, belly: { fill: 'second', depth: 0.28 } },
      ca('base', 30, -64, 62, -96, 19, 14),
      ...head(76, -108, 1),
    ),
  ],
  eyes: {
    style: 'keen',
    lidFill: 'base',
    at: [
      [66, -111],
      [82, -112],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [76, -108],
  mouth: [120, -104],
  center: [-8, -58],
  motion: motion('breathe', 'lunge', 0.32, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'hexagonal basalt scales that rise into column scutes along the spine',
  k: 0.94,
});

const kolossaur = form({
  id: 'kolossaur',
  family,
  plan: 'saurian',
  cls: 'xl',
  palette,
  surface: 'stone',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      stone,
      ...leg([22, -70], [50, -54], [52, -16], 18, true),
      ...leg([-60, -70], [-86, -54], [-78, -16], 18, true),
    ),
    tail([
      [-56, -74, 32],
      [-90, -50, 22],
      [-108, -26, 13],
      [-118, -10, 6],
    ]),
    px(
      'body',
      'body',
      3,
      { ...stone, belly: { fill: 'second', depth: 0.32 } },
      ca('base', -48, -74, 30, -82, 40, 38),
    ),
    px(
      'basalt',
      'crest',
      4,
      { ...stone, role: 'hook' },
      ...column(-54, -106, 28, 12),
      ...column(-30, -112, 44, 12),
      ...column(-5, -114, 52, 12),
      ...column(18, -112, 36, 11),
      ...hexes([-62, -40, -18, 4, 26], -110, 12),
    ),
    px(
      'crown',
      'earN',
      5,
      { ...stone, role: 'feature' },
      ...column(36, -124, 34, 11, -158),
      ...column(42, -136, 40, 11, -124),
      ...column(53, -140, 40, 11, -92),
      ...column(64, -136, 32, 10, -62),
    ),
    px(
      'legs',
      'legFN',
      6,
      stone,
      ...leg([36, -64], [66, -46], [70, -14], 20),
      ...leg([-42, -64], [-70, -46], [-62, -14], 20),
      legCrust(-26, 12),
      ...dustKick('extra', [-92, -2], 15, -1, 2),
    ),
    px(
      'head',
      'head',
      7,
      { ...stone, belly: { fill: 'second', depth: 0.28 } },
      ca('base', 26, -88, 60, -118, 30, 22),
      ...head(84, -130, 1.15),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [73, -133],
      [90, -134],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [84, -130],
  mouth: [134, -126],
  center: [-10, -80],
  motion: motion('breathe', 'slam', 0.28, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'basalt hex scales and spine columns, now crowned by a fan of columns around the neck',
  k: 0.9,
  dx: -2,
});

export default {
  provenance: provenance('content/families/kolskink/brief.ts', 'P07', 1),
  arts: [kolskink, kolcrag, kolossaur],
} satisfies FormArtModule;
