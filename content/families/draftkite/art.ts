import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  claws,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'draftkite';
/**
 * Sky-blue hide over a pale sky-white belly, festival-gold horns and tail bows, and night-blue
 * spars, claws and tail vanes; each kite has one gold and one sky-white panel.
 */
const palette = { base: '#4F8BCB', second: '#DDEEF7', accent: '#F2B33D', extra: '#22325E' };
type XY = [number, number];

/** Where the long spar (t to d) crosses the cross spar (f to b). */
function cross(t: XY, d: XY, f: XY, b: XY): XY {
  const [x1, y1] = t;
  const [x2, y2] = d;
  const [x3, y3] = f;
  const [x4, y4] = b;
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4) || 1;
  const u = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  return [Math.round(x1 + u * (x2 - x1)), Math.round(y1 + u * (y2 - y1))];
}

/** A point 8% of the way from `a` towards `b`, as path text. */
const in8 = (a: XY, b: XY) =>
  `${Math.round(a[0] + (b[0] - a[0]) * 0.08)} ${Math.round(a[1] + (b[1] - a[1]) * 0.08)}`;

/**
 * A kite sail wing: a straight-edged diamond (top `t`, leading corner `f`, foot `d` at the
 * shoulder, trailing corner `b`) held taut on a long spar and a cross spar; with `grip`, the
 * wing's wrist claw hooks out at the leading corner. Two opposite
 * panels are dyed, one festival gold and one sky-white, like a festival kite.
 */
function kite(t: XY, f: XY, d: XY, b: XY, grip: boolean, r = 14) {
  const c = cross(t, d, f, b);
  return [
    po('base', ...t, ...f, ...d, ...b),
    mk(po('accent', ...t, ...f, ...c)),
    mk(po('second', ...d, ...b, ...c)),
    // Spars stop just short of the corners, so their line padding stays inside the frame.
    lw(`M${in8(t, d)}L${in8(d, t)}`, 1.4),
    lw(`M${in8(f, b)}L${in8(b, f)}`, 1.4),
    ...(grip ? claws('extra', [f], r * 1.3, -40, 0.3) : []),
  ];
}

/**
 * The corners of a kite whose foot sits at `d`, leaning back by `lean` degrees from upright,
 * `len` long and `span` wide, the cross spar a third of the way down from the top.
 */
function corners(d: XY, lean: number, len: number, span: number): [XY, XY, XY, XY] {
  const a = (lean * Math.PI) / 180;
  const ux = -Math.sin(a);
  const uy = -Math.cos(a);
  const at = (l: number, o: number): XY => [
    Math.round(d[0] + ux * l - uy * o),
    Math.round(d[1] + uy * l + ux * o),
  ];
  return [at(len, 0), at(len * 0.7, span / 2), d, at(len * 0.7, -span / 2)];
}

/** A small gold bow knotted on the tail, like the bows on a kite's tail string. */
const bow = (x: number, y: number, s: number, tilt = 0): Prim[] => {
  const a = (tilt * Math.PI) / 180;
  const at = (u: number, v: number): number[] => [
    Math.round(x + u * Math.cos(a) - v * Math.sin(a)),
    Math.round(y + u * Math.sin(a) + v * Math.cos(a)),
  ];
  return [
    sub(po('accent', x, y, ...at(-s * 0.4, -s), ...at(s * 0.4, -s)), 0.45),
    sub(po('accent', x, y, ...at(-s * 0.4, s), ...at(s * 0.4, s)), 0.45),
  ];
};

/** A sharp night-blue diamond vane at the tail tip (x, y), pointing along (ux, uy), with a spar. */
const vane = (x: number, y: number, s: number, ux: number, uy: number): Prim[] => {
  const at = (l: number, o: number): number[] => [
    Math.round(x + ux * l - uy * o),
    Math.round(y + uy * l + ux * o),
  ];
  return [
    sub(po('extra', x, y, ...at(s * 0.65, s * 0.42), ...at(s * 1.5, 0), ...at(s * 0.65, -s * 0.42)), 0.45),
    lw(`M${x} ${y}L${at(s * 1.1, 0).join(' ')}`, 0.6),
  ];
};

/** Swept-back gold horns from the back of the skull, with a growth ring. */
const horns = (x: number, y: number, s: number, w = s * 0.32) => [
  lf('accent', x, y, x - s, y - s * 0.55, w, -5),
  lf('accent', x + s * 0.25, y + 2, x - s * 0.6, y - s * 0.75, w * 1.06, -4),
  lw(`M${x - s * 0.35} ${y - s * 0.12}L${x - s * 0.28} ${y - s * 0.3}`, 0.6),
];

/** A clawed dragon leg: haunch, shin and a paw with night-blue claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, near = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(12, t * 0.62),
    fill: 'base',
    foot: 'paw',
    toes: near ? 2 : 0,
    ...(near ? { claws: 'extra' } : {}),
  });

/** The dragon head: skull, a long pale jaw with a mouth seam and a nostril. */
const head = (x: number, y: number, s: number) => [
  el('base', x, y, s, s * 0.66, -8),
  sub(el('base', x + s * 0.8, y + s * 0.12, s * 0.62, s * 0.34, -6), 0.5),
  sub(el('second', x + s * 0.55, y + s * 0.42, s * 0.7, s * 0.23, -4), 0.45),
  ln(`M${x + s * 1.3} ${y + s * 0.2}Q${x + s * 0.7} ${y + s * 0.42} ${x + s * 0.1} ${y + s * 0.34}`),
  lw(`M${x + s * 1.18} ${y - s * 0.12}L${x + s * 1.26} ${y - s * 0.05}`, 0.7),
];

/** The neck as its own piece, so it reads in front of the raised wing. */
const neck = (pts: [number, number, number][]) =>
  px('neck', 'body', 7, { belly: { fill: 'second', depth: 0.4 } }, pa('base', tube(pts)));

/** Stage 1: a slim, low, long-bodied young drake on four short splayed legs, one kite per side. */
const draftkite = form({
  id: 'draftkite',
  family,
  plan: 'drake',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px('wingF', 'wingF', 1, { surface: 'matte' }, ...kite(...corners([30, -82], 8, 136, 84), false)),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([30, -52], [50, -30], [44, -10], 17, false),
      ...leg([-60, -54], [-42, -30], [-60, -10], 18, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-62, -62, 18],
          [-98, -50, 13],
          [-132, -58, 10],
          [-156, -82, 8.5],
          [-166, -108, 8],
        ]),
      ),
    ),
    px(
      'fin',
      'tail2',
      3,
      { role: 'feature' },
      ...vane(-167, -110, 30, -0.2, -1),
      ...bow(-114, -52, 14, 15),
      ...bow(-148, -72, 12, 45),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.36 } },
      el('base', -10, -60, 68, 26, -3),
      sub(el('base', -50, -58, 25, 23, 10), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([40, -50], [62, -30], [58, -10], 17),
      ...leg([-48, -52], [-26, -30], [-44, -10], 19),
    ),
    px(
      'wing',
      'wingN',
      6,
      { role: 'hook', surface: 'matte' },
      ...kite(...corners([8, -76], 28, 156, 96), true, 16),
    ),
    neck([
      [36, -66, 19],
      [60, -78, 16],
      [80, -90, 15],
    ]),
    pc('horns', 'earN', 8, ...horns(88, -112, 38, 16)),
    pc('head', 'head', 9, ...head(98, -98, 36)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [100, -106],
      [120, -107],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [100, -98],
  mouth: [140, -86],
  center: [-10, -62],
  k: 0.66,
  dx: 10,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'diamond kite-sail wings, two-tone sky panels on night-blue spars, and gold bows on a long kite-string tail',
  batch: 'p03',
});

/**
 * Stage 2: big, deep-chested and standing tall on four legs with the long neck held high; a gold
 * nose horn and a spined night-blue crest are new; both kites spread wide, a small hip kite, and
 * the tail ends in two vanes.
 */
const draftwyrm = form({
  id: 'draftwyrm',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px('wingF', 'wingF', 1, { surface: 'matte' }, ...kite(...corners([40, -160], 4, 246, 150), false)),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([40, -104], [60, -60], [48, -14], 26, false),
      ...leg([-84, -106], [-62, -60], [-84, -14], 27, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-96, -116, 28],
          [-140, -92, 20],
          [-180, -104, 15],
          [-202, -142, 12],
          [-206, -186, 10],
        ]),
      ),
    ),
    px(
      'fin',
      'tail2',
      3,
      { role: 'feature' },
      ...vane(-206, -190, 30, -0.55, -0.85),
      ...vane(-206, -190, 30, 0.3, -0.95),
      ...bow(-160, -94, 16, 10),
      ...bow(-196, -124, 15, 60),
    ),
    px(
      'sail2',
      'tail1',
      4,
      { surface: 'matte' },
      ...kite([-160, -250], [-110, -236], [-96, -136], [-186, -170], false),
    ),
    px(
      'body',
      'body',
      5,
      { belly: { fill: 'second', depth: 0.4 } },
      el('base', -20, -124, 102, 46, -6),
      sub(el('base', 52, -136, 48, 44, -10), 0.5),
      sub(el('base', -80, -118, 38, 36, 10), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([56, -102], [78, -58], [70, -14], 27),
      ...leg([-70, -106], [-42, -60], [-66, -14], 30),
    ),
    px(
      'wing',
      'wingN',
      7,
      { role: 'hook', surface: 'matte' },
      ...kite(...corners([14, -150], 34, 290, 180), true, 20),
    ),
    neck([
      [62, -144, 32],
      [92, -190, 25],
      [108, -234, 21],
      [126, -262, 19],
    ]),
    pc(
      'crest',
      'head',
      8,
      sub(po('extra', 76, -170, 80, -232, 102, -204), 0.45),
      sub(po('extra', 92, -212, 94, -274, 112, -238), 0.45),
    ),
    pc('horns', 'earN', 8, ...horns(140, -286, 54, 20)),
    pc('head', 'head', 9, ...head(148, -270, 42), sub(lf('accent', 186, -280, 206, -318, 20, 4), 0.45)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [150, -279],
      [173, -280],
    ],
    size: 36,
    iris: 'accent',
  },
  head: [150, -270],
  mouth: [196, -254],
  center: [-20, -124],
  k: 0.54,
  dx: 2,
  motion: motion('breathe', 'swoop', 0.3, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'two wide diamond kites on night-blue spars, a small kite at the hips, a gold nose horn, a spined crest and twin tail vanes',
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/draftkite/brief.ts', 'p03', 1),
  arts: growingStages([draftkite, draftwyrm], ['driftkite', 16, 1, 1, -1, 'm']),
} satisfies FormArtModule;
