import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  earLeaf,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'charlug';
/** Sooty grey hide, pink-grey snout and hooves, ember-orange flame tips with pale gold cores and tusks. */
const palette = { base: '#5E595D', second: '#D6AFA4', accent: '#F07A2A', extra: '#F7D98A' };
/**
 * The paddy branch: the same sooty hide (same base), mud-brown legs and snout, and the grass type cue
 * kept to the accent slot: rice-green blades, with gold grain in the extra slot.
 */
const paddy = { base: '#5E595D', second: '#A47C5C', accent: '#7DB444', extra: '#E5C25A' };
const hide = { surface: 'fur' } as const;
type XY = [number, number];

/** A hog leg: haunch and shin in `fill`, a cloven hoof in `hoof` (the shin can be mud-caked). */
function hogLeg(
  hip: XY,
  knee: XY,
  ankle: XY,
  thigh: number,
  shin: number,
  near: boolean,
  mud = false,
): Prim[] {
  const l = limb({
    hip,
    knee,
    ankle,
    thigh,
    shin,
    fill: 'base',
    foot: 'hoof',
    footFill: mud ? 'base' : 'second',
    haunch: near,
  });
  if (mud && l[0]) l[0] = { ...l[0], fill: 'second' };
  return l;
}

/**
 * Ember-tipped bristles: stiff dark bristle locks rising (and leaning back) from spine points
 * [x, y, height], each tip glowing like a coal at a kiln seam. The fire is in the tips only.
 */
function bristles(pts: [number, number, number][], lean = -112): Prim[] {
  const out: Prim[] = [];
  const a = (lean * Math.PI) / 180;
  for (const [x, y, h] of pts) {
    const tx = Math.round(x + Math.cos(a) * h);
    const ty = Math.round(y + Math.sin(a) * h);
    out.push(lf('base', x, y, tx, ty, Math.max(15, h * 0.5), -h * 0.12));
    const bx = Math.round(x + Math.cos(a) * h * 0.55);
    const by = Math.round(y + Math.sin(a) * h * 0.55);
    out.push(sub(lf('accent', bx, by, tx, ty, Math.max(13.5, h * 0.32), -h * 0.06), 0.4));
  }
  return out;
}

/** Rice: upright green blades from spine points [x, y, height], each other one bowed by a gold grain head. */
function rice(pts: [number, number, number][]): Prim[] {
  const out: Prim[] = [];
  pts.forEach(([x, y, h], i) => {
    out.push(lf('accent', x, y, x - h * 0.28, y - h, 13, i % 2 ? 5 : -5));
    if (i % 2 === 0) {
      const tx = x - h * 0.2;
      const ty = y - h * 0.86;
      out.push(sub(lf('extra', tx, ty, tx - h * 0.55, ty + h * 0.42, 15, 8), 0.45));
      out.push(lw(`M${tx - h * 0.12} ${ty + h * 0.04}L${tx - h * 0.4} ${ty + h * 0.3}`, 0.55));
    }
  });
  return out;
}

/** A pig's head: skull, jowl, a snout tube ending in a flat disc with nostrils, and a mouth line. */
function hogHead(c: XY, r: number, snout: XY, sr: number, fill: 'second' = 'second'): Prim[] {
  const [x, y] = c;
  const [sx, sy] = snout;
  return [
    ci('base', x, y, r),
    sub(el('base', x + r * 0.15, y + r * 0.5, r * 0.82, r * 0.5, -6), 0.5),
    sub(ca(fill, x + r * 0.55, y + r * 0.22, sx, sy, sr, sr * 0.92), 0.5),
    sub(el(fill, sx + sr * 0.3, sy, sr * 0.5, sr * 1.08, -6), 0.45),
    lw(`M${sx + sr * 0.3} ${sy - sr * 0.55}L${sx + sr * 0.35} ${sy - sr * 0.15}`, 0.7),
    lw(`M${sx + sr * 0.3} ${sy + sr * 0.15}L${sx + sr * 0.35} ${sy + sr * 0.55}`, 0.7),
    ln(`M${sx - sr * 0.2} ${sy + sr * 1.05}Q${x + r * 0.7} ${y + r * 0.95} ${x + r * 0.35} ${y + r * 0.8}`),
  ];
}

/** A curly tail: a short coiled tube with a tuft. */
const curl = (x: number, y: number, s: number): Prim[] => [
  pa(
    'base',
    tube([
      [x, y, 6],
      [x - s, y - s * 0.6, 5.5],
      [x - s * 1.5, y + s * 0.1, 5.5],
      [x - s * 0.9, y + s * 0.5, 5.5],
    ]),
  ),
  sub(tuft('base', [x - s * 0.9, y + s * 0.45], [x - s * 1.1, y + s * 1.3], 3, 12), 0.45),
];

/** An upcurved tusk from the lower jaw, with a growth ring; `ember` lights its tip like a hot coal. */
const tusk = (x: number, y: number, s: number, ember = false): Prim[] => [
  pa(
    'extra',
    `M${x - 6} ${y + 2}Q${x + s * 0.9} ${y + 8} ${x + s * 0.7} ${y - s}Q${x + s * 0.4} ${y - s * 0.22} ${x - 4} ${y - 9}Z`,
  ),
  ...(ember
    ? [
        sub(
          lf(
            'accent',
            Math.round(x + s * 0.62),
            Math.round(y - s * 0.45),
            Math.round(x + s * 0.7),
            Math.round(y - s),
            16,
            2,
          ),
          0.4,
        ),
      ]
    : []),
  lw(`M${x + s * 0.3} ${y - 1}L${x + s * 0.42} ${y - s * 0.22}`, 0.6),
];

/** Bristle seams over the hide. */
const bristle = (pts: [number, number][]) => pts.map(([x, y]) => lw(`M${x} ${y}q-6 -4 -12 -2`, 0.6));

/** A belly fold: a soft curve under the barrel where the round belly meets the flank. */
const fold = (d: string) => lw(d, 0.6);

const charlug = form({
  id: 'charlug',
  family,
  plan: 'ungulate',
  cls: 's',
  palette,
  surface: 'fur',
  batch: 'T23d',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hogLeg([-52, -44], [-56, -28], [-52, -12], 12, 9, false),
      ...hogLeg([12, -46], [14, -28], [12, -12], 11, 9, false),
    ),
    px(
      'ridge',
      'crest',
      2,
      { role: 'hook' },
      ...bristles([
        [22, -114, 22],
        [6, -118, 26],
        [-10, -119, 26],
        [-26, -116, 22],
      ]),
    ),
    pc('tail', 'tail1', 2, ...curl(-86, -82, 13)),
    pc('earF', 'earF', 2, lf('base', 34, -132, 30, -168, 24, -6)),
    pc(
      'legs',
      'legFN',
      3,
      ...hogLeg([-34, -42], [-38, -26], [-34, -12], 13, 10, true),
      ...hogLeg([28, -44], [30, -26], [28, -12], 12, 10, true),
    ),
    px(
      'body',
      'body',
      4,
      hide,
      el('base', -22, -72, 66, 46, -4),
      fold('M-70 -44Q-24 -22 20 -40'),
      ...bristle([
        [-60, -88],
        [-30, -96],
      ]),
    ),
    px('head', 'head', 5, hide, ...hogHead([52, -98], 46, [94, -82], 17)),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [52, -134], [84, -164], 28, 8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [58, -110],
      [80, -112],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [52, -98],
  mouth: [98, -64],
  center: [-22, -72],
  motion: motion('breathe', 'lunge', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a round sooty piglet with a short tuft of ember-tipped bristles on the nape',
});

/* Charsnout: a lanky young boar rooting, snout to the ground, on long legs mid-stride; a ridge of
 * ember-tipped bristles runs from the nape along the back. */
const charsnout = form({
  id: 'charsnout',
  family,
  plan: 'ungulate',
  cls: 'm',
  palette,
  surface: 'fur',
  batch: 'T23d',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hogLeg([-60, -100], [-56, -58], [-44, -16], 15, 10, false),
      ...hogLeg([36, -100], [34, -58], [24, -16], 14, 10, false),
    ),
    px(
      'ridge',
      'crest',
      2,
      { role: 'hook' },
      ...bristles(
        [
          [54, -140, 30],
          [36, -150, 34],
          [18, -156, 36],
          [0, -158, 36],
          [-18, -157, 32],
          [-36, -154, 28],
          [-54, -148, 24],
        ],
        -118,
      ),
    ),
    pc('tail', 'tail1', 2, ...curl(-94, -126, 14)),
    pc('earF', 'earF', 2, lf('base', 64, -126, 50, -158, 20, -4)),
    pc(
      'legs',
      'legFN',
      3,
      ...hogLeg([-40, -100], [-56, -60], [-70, -16], 17, 11, true),
      ...hogLeg([56, -100], [68, -60], [70, -16], 15, 11, true),
    ),
    px(
      'body',
      'body',
      4,
      hide,
      pa(
        'base',
        'M-98 -118C-100 -146 -66 -156 -20 -158C30 -160 70 -148 84 -120C94 -96 76 -82 40 -80Q-10 -70 -54 -82C-84 -88 -98 -100 -98 -118Z',
      ),
      fold('M-74 -88Q-20 -74 36 -86'),
      ...bristle([
        [-60, -132],
        [-30, -140],
        [2, -140],
      ]),
    ),
    px('head', 'head', 5, hide, ...hogHead([92, -94], 34, [130, -58], 15)),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [82, -122], [108, -150], 22, 8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [98, -104],
      [114, -102],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [92, -94],
  mouth: [132, -42],
  center: [-10, -118],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a ridge of ember-tipped bristles from nape to mid-back, the long snout down to root in the ash',
  k: 0.88,
  dx: -10,
});

/* Chartusk: a big boar charging, head down behind long ember-lit tusks, the shoulder hump high
 * under a mane of ember-tipped bristles, legs at full stretch and the tail straight up. */
const chartusk = form({
  id: 'chartusk',
  family,
  plan: 'ungulate',
  cls: 'l',
  palette,
  surface: 'fur',
  batch: 'T23d',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hogLeg([-70, -96], [-62, -56], [-50, -16], 18, 12, false),
      ...hogLeg([30, -110], [14, -66], [-2, -24], 22, 13, false),
    ),
    px(
      'ridge',
      'crest',
      2,
      { role: 'hook' },
      ...bristles(
        [
          [66, -166, 34],
          [48, -186, 40],
          [28, -198, 46],
          [6, -200, 46],
          [-16, -190, 42],
          [-38, -172, 36],
          [-60, -156, 30],
        ],
        -125,
      ),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -104, -124, -112, -168, 8, 7.5),
      sub(tuft('base', [-112, -164], [-116, -192], 3, 14), 0.45),
    ),
    pc('earF', 'earF', 2, lf('base', 88, -124, 74, -156, 22, -4)),
    pc(
      'legs',
      'legFN',
      3,
      ...hogLeg([-60, -94], [-84, -60], [-112, -24], 20, 12, true),
      ...hogLeg([56, -104], [86, -70], [104, -20], 24, 14, true),
    ),
    px(
      'body',
      'body',
      4,
      hide,
      pa(
        'base',
        'M-112 -110C-116 -136 -90 -146 -60 -150C-28 -156 -12 -196 28 -200C72 -204 100 -170 102 -130C104 -96 90 -80 60 -74C20 -66 -24 -66 -60 -74C-92 -80 -110 -90 -112 -110Z',
      ),
      lw('M46 -190Q76 -146 62 -92', 0.6),
      fold('M-88 -80Q-30 -62 30 -76'),
      ...bristle([
        [-80, -126],
        [-50, -134],
        [-10, -160],
      ]),
    ),
    px('head', 'head', 5, hide, ...hogHead([112, -76], 44, [152, -44], 18)),
    px('tusks', 'jaw', 6, { surface: 'glossy', role: 'feature' }, ...tusk(134, -34, 76, true)),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [100, -110], [132, -132], 26, 8)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [118, -88],
      [138, -88],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [112, -76],
  mouth: [152, -28],
  center: [-6, -118],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a charging boar, head down behind long ember-lit tusks, a mane of ember-tipped bristles over the towering shoulder hump',
  k: 0.74,
  dx: -18,
});

/* Croptusk (paddy branch): the same sooty boar sitting back on its haunches in the paddy, forelegs
 * straight and head raised to sniff the wind; rice blades and drooping gold grain grow where the
 * embers were, and its legs are caked in mud. */
const croptusk = form({
  id: 'croptusk',
  family,
  plan: 'ungulate',
  cls: 'l',
  palette: paddy,
  surface: 'fur',
  batch: 'T23d',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hogLeg([-60, -62], [-28, -40], [-26, -16], 20, 12, false, true),
      ...hogLeg([22, -120], [24, -70], [20, -16], 20, 13, false, true),
    ),
    px(
      'ridge',
      'crest',
      2,
      { surface: 'matte', role: 'hook' },
      ...rice([
        [40, -180, 50],
        [20, -170, 56],
        [0, -156, 60],
        [-20, -142, 62],
        [-42, -130, 58],
        [-64, -116, 52],
        [-84, -98, 44],
      ]),
    ),
    pc('tail', 'tail1', 2, ...curl(-94, -50, 13)),
    pc('earF', 'earF', 2, lf('base', 70, -206, 62, -238, 22, -4)),
    px(
      'body',
      'body',
      3,
      hide,
      pa(
        'base',
        'M-100 -60C-104 -100 -70 -120 -40 -134C-10 -150 10 -178 44 -184C76 -188 90 -160 84 -130C80 -100 66 -80 50 -60C30 -30 0 -12 -40 -10C-80 -8 -98 -30 -100 -60Z',
      ),
      fold('M-40 -40Q10 -50 40 -96'),
      ...bristle([
        [-60, -86],
        [-26, -116],
        [8, -144],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...hogLeg([-56, -56], [-14, -34], [-8, -16], 24, 13, true, true),
      ...hogLeg([42, -124], [46, -70], [44, -16], 22, 14, true, true),
    ),
    px('head', 'head', 5, hide, ...hogHead([80, -182], 42, [122, -168], 17)),
    px('tusks', 'jaw', 6, { surface: 'glossy', role: 'feature' }, ...tusk(108, -150, 44)),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [72, -214], [98, -244], 24, 8)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [86, -196],
      [104, -198],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [80, -182],
  mouth: [118, -148],
  center: [-10, -100],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a ridge of green rice blades and drooping gold grain heads along the back of a sooty boar sitting up in the paddy, legs caked in mud',
  k: 0.8,
  dx: 2,
});

export default {
  provenance: provenance('content/families/charlug/brief.ts', 'T23d', 2),
  arts: [charlug, charsnout, chartusk, croptusk],
} satisfies FormArtModule;
