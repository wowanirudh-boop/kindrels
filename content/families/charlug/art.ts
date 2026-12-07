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
 * The paddy branch: the same sooty hide and pink-grey snout as the line, the grass type cue in the
 * accent slot (rice-green shoots) and the line's ember orange kept in the extra slot (vent mouths, iris).
 */
const paddy = { base: '#5E595D', second: '#D6AFA4', accent: '#7DB444', extra: '#F07A2A' };
const hide = { surface: 'fur' } as const;
type XY = [number, number];

/** A hog leg: haunch and shin in `fill`, a cloven hoof in `second`. */
function hogLeg(hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, near: boolean): Prim[] {
  return limb({
    hip,
    knee,
    ankle,
    thigh,
    shin,
    fill: 'base',
    foot: 'hoof',
    footFill: 'second',
    haunch: near,
  });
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

/**
 * Kiln vents: the line's ember bristles swollen into squat sooty cones along the spine, from points
 * [x, y, width, height]; each smoulders in a glowing orange crater with a lava seam down its face.
 */
function vents(pts: [number, number, number, number][]): Prim[] {
  const out: Prim[] = [];
  for (const [x, y, w, h] of pts) {
    const t = y - h;
    out.push(
      pa(
        'base',
        `M${x - w} ${y}C${x - w * 0.9} ${y - h * 0.55} ${x - w * 0.6} ${t + 6} ${x - w * 0.48} ${t}L${x + w * 0.48} ${t}C${x + w * 0.6} ${t + 6} ${x + w * 0.9} ${y - h * 0.55} ${x + w} ${y}Z`,
      ),
    );
    out.push(sub(lf('extra', x - 2, t + 2, x - 6, t + h * 0.62, 14, -3), 0.4));
    out.push(sub(el('extra', x, t, w * 0.5, 9), 0.5));
  }
  return out;
}

/** Rice shoots: green blades sprouting from the warm ash at the feet of the vents, from [x, y, height, lean]. */
const shoots = (pts: [number, number, number, number][]): Prim[] =>
  pts.map(([x, y, h, lean]) => sub(lf('accent', x, y, x + lean, y - h, 15, lean > 0 ? 4 : -4), 0.45));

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
const tusk = (x: number, y: number, s: number, ember = false, fill: 'extra' | 'second' = 'extra'): Prim[] => [
  pa(
    fill,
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

/* Croptusk (paddy branch): the same sooty boar as Chartusk, walking on all fours with its head level
 * and tusks forward; the ember bristles have swollen into big kiln vents along the spine, each a
 * smouldering orange mouth with green rice shoots sprouting out of the warm ash. */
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
      ...hogLeg([-66, -96], [-60, -56], [-52, -16], 18, 12, false),
      ...hogLeg([40, -100], [36, -58], [28, -16], 20, 13, false),
    ),
    px(
      'ridge',
      'crest',
      2,
      { surface: 'matte', role: 'hook' },
      ...vents([
        [56, -160, 30, 52],
        [10, -174, 36, 62],
        [-38, -158, 32, 54],
        [-80, -136, 26, 44],
      ]),
      ...shoots([
        [80, -162, 54, 22],
        [34, -178, 70, 8],
        [-14, -178, 66, -12],
        [-60, -160, 58, -18],
        [-100, -134, 46, -22],
      ]),
    ),
    pc('tail', 'tail1', 2, ...curl(-108, -118, 14)),
    pc('earF', 'earF', 2, lf('base', 92, -142, 80, -176, 22, -4)),
    pc(
      'legs',
      'legFN',
      3,
      ...hogLeg([-52, -94], [-66, -56], [-76, -16], 20, 12, true),
      ...hogLeg([60, -100], [70, -58], [74, -16], 22, 14, true),
    ),
    px(
      'body',
      'body',
      4,
      hide,
      pa(
        'base',
        'M-114 -118C-118 -146 -88 -158 -56 -164C-24 -172 -4 -190 30 -190C70 -190 100 -164 102 -130C104 -98 90 -82 60 -76C20 -68 -24 -68 -60 -76C-92 -82 -112 -96 -114 -118Z',
      ),
      fold('M-88 -84Q-30 -66 30 -80'),
      ...bristle([
        [-84, -130],
        [-50, -140],
        [-10, -156],
      ]),
    ),
    px('head', 'head', 6, hide, ...hogHead([118, -110], 42, [160, -90], 17)),
    px('tusks', 'jaw', 7, { surface: 'glossy', role: 'feature' }, ...tusk(142, -74, 46, false, 'second')),
    pc('ear', 'earN', 8, ...earLeaf('base', 'second', [108, -144], [136, -172], 28, 8)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [124, -124],
      [143, -124],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [118, -110],
  mouth: [158, -70],
  center: [-6, -122],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'big smouldering kiln vents along the back of a sooty boar, each sprouting green rice shoots from the warm ash',
  k: 0.74,
  dx: -16,
});

export default {
  provenance: provenance('content/families/charlug/brief.ts', 'T23d', 2),
  arts: [charlug, charsnout, chartusk, croptusk],
} satisfies FormArtModule;
