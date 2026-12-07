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
/** The paddy branch: the same hide, mud-brown legs and snout, rice green blades and gold grain. */
const paddy = { base: '#4F4B4E', second: '#A47C5C', accent: '#7DB444', extra: '#E5C25A' };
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

/** Ember bristles: teardrop flames rising (and leaning back) from spine points [x, y, height], with pale cores. */
function embers(pts: [number, number, number][], lean = -112): Prim[] {
  const out: Prim[] = [];
  const a = (lean * Math.PI) / 180;
  for (const [x, y, h] of pts) {
    const tx = x + Math.cos(a) * h;
    const ty = y + Math.sin(a) * h;
    out.push(lf('accent', x, y, Math.round(tx), Math.round(ty), Math.max(14, h * 0.5), -h * 0.12));
    out.push(
      sub(
        lf(
          'extra',
          x + 1,
          y - 2,
          Math.round(x + Math.cos(a) * h * 0.55),
          Math.round(y + Math.sin(a) * h * 0.55),
          Math.max(12.5, h * 0.26),
          -h * 0.06,
        ),
        0.4,
      ),
    );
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

/** An upcurved tusk from the lower jaw, with a growth ring. */
const tusk = (x: number, y: number, s: number): Prim[] => [
  pa(
    'extra',
    `M${x - 6} ${y + 2}Q${x + s * 0.9} ${y + 8} ${x + s * 0.7} ${y - s}Q${x + s * 0.4} ${y - s * 0.22} ${x - 4} ${y - 9}Z`,
  ),
  lw(`M${x + s * 0.3} ${y - 1}L${x + s * 0.42} ${y - s * 0.22}`, 0.6),
];

/** Bristle seams over the hide. */
const bristle = (pts: [number, number][]) => pts.map(([x, y]) => lw(`M${x} ${y}q-6 -4 -12 -2`, 0.6));

const charlug = form({
  id: 'charlug',
  family,
  plan: 'ungulate',
  cls: 's',
  palette,
  surface: 'fur',
  batch: 'P02',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hogLeg([-48, -58], [-54, -36], [-50, -14], 14, 9, false),
      ...hogLeg([34, -60], [38, -36], [36, -14], 12, 9, false),
    ),
    px(
      'ridge',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...embers([
        [30, -126, 34],
        [6, -130, 38],
        [-20, -126, 32],
      ]),
    ),
    pc('tail', 'tail1', 2, ...curl(-86, -96, 14)),
    pc('earF', 'earF', 2, lf('base', 46, -132, 50, -166, 22, -4)),
    pc(
      'legs',
      'legFN',
      3,
      ...hogLeg([-30, -58], [-36, -36], [-30, -14], 16, 10, true),
      ...hogLeg([52, -60], [56, -36], [54, -14], 13, 10, true),
    ),
    px(
      'body',
      'body',
      4,
      { ...hide, belly: { fill: 'second', depth: 0.2 } },
      el('base', -10, -82, 80, 50, -4),
      ...bristle([
        [-50, -104],
        [-20, -112],
        [10, -110],
      ]),
    ),
    px('head', 'head', 5, hide, ...hogHead([66, -104], 40, [104, -88], 16)),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [60, -134], [90, -158], 26, 8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -114],
      [90, -116],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [66, -104],
  mouth: [108, -72],
  center: [-10, -82],
  motion: motion('breathe', 'lunge', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'three ember bristle tufts glowing along the spine',
});

const charsnout = form({
  id: 'charsnout',
  family,
  plan: 'ungulate',
  cls: 'm',
  palette,
  surface: 'fur',
  batch: 'P02',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hogLeg([-60, -88], [-68, -52], [-62, -16], 16, 10, false),
      ...hogLeg([36, -90], [42, -52], [38, -16], 14, 10, false),
    ),
    px(
      'ridge',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...embers([
        [44, -152, 34],
        [20, -158, 42],
        [-6, -160, 44],
        [-32, -156, 40],
        [-56, -148, 32],
      ]),
    ),
    pc('tail', 'tail1', 2, ...curl(-96, -120, 15)),
    pc('earF', 'earF', 2, lf('base', 52, -156, 52, -188, 20, -4)),
    pc(
      'legs',
      'legFN',
      3,
      ...hogLeg([-42, -88], [-50, -52], [-42, -16], 18, 11, true),
      ...hogLeg([56, -90], [62, -52], [58, -16], 15, 11, true),
    ),
    px(
      'body',
      'body',
      4,
      { ...hide, belly: { fill: 'second', depth: 0.2 } },
      el('base', -14, -112, 86, 48, -4),
      ...bristle([
        [-60, -132],
        [-30, -142],
        [2, -142],
        [-44, -112],
      ]),
    ),
    px('head', 'head', 5, hide, ...hogHead([72, -128], 36, [114, -112], 15)),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [66, -156], [98, -178], 24, 8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [80, -138],
      [96, -140],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [72, -128],
  mouth: [124, -92],
  center: [-14, -112],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'five ember bristles from nape to mid-back above a long rooting snout',
  k: 0.92,
  dx: -2,
});

/** The heavy boar build, shared by Chartusk and Croptusk; only the ridge, palette and leg mud change. */
interface BoarHead {
  c: XY;
  snout: XY;
  eyes: [XY, XY];
  ear: [XY, XY];
  earF: [XY, XY];
  tusk: XY;
  mouth: XY;
}

function boar(id: 'chartusk' | 'croptusk', crest: Prim[], mud: boolean, hook: string, h: BoarHead) {
  return form({
    id,
    family,
    plan: 'ungulate',
    cls: 'l',
    palette: mud ? paddy : palette,
    surface: 'fur',
    batch: 'P02',
    pieces: [
      pc(
        'legsF',
        'legFF',
        1,
        ...hogLeg([-66, -84], [-74, -50], [-66, -16], 20, 12, false, mud),
        ...hogLeg([36, -86], [42, -50], [40, -16], 18, 12, false, mud),
      ),
      px('ridge', 'crest', 2, { surface: mud ? 'matte' : 'gel', role: 'hook' }, ...crest),
      pc('tail', 'tail1', 2, ...curl(-104, -120, 15)),
      pc('earF', 'earF', 2, lf('base', ...h.earF[0], ...h.earF[1], 20, -4)),
      pc(
        'legs',
        'legFN',
        3,
        ...hogLeg([-46, -84], [-54, -50], [-46, -16], 22, 13, true, mud),
        ...hogLeg([56, -86], [62, -50], [58, -16], 20, 13, true, mud),
      ),
      px(
        'body',
        'body',
        4,
        { ...hide, belly: { fill: 'second', depth: 0.18 } },
        pa(
          'base',
          'M-112 -104C-114 -146 -70 -160 -24 -164C14 -168 40 -186 70 -168C92 -154 100 -126 98 -100C94 -70 64 -58 20 -58L-64 -58C-96 -60 -112 -78 -112 -104Z',
        ),
        lw('M44 -170Q60 -130 50 -92', 0.6),
        ...bristle([
          [-70, -132],
          [-40, -146],
          [-8, -152],
          [30, -158],
          [-56, -106],
        ]),
      ),
      px('head', 'head', 5, hide, ...hogHead(h.c, 40, h.snout, 16)),
      px('tusks', 'jaw', 6, { surface: 'glossy', role: 'feature' }, ...tusk(...h.tusk, 40)),
      pc('ear', 'earN', 7, ...earLeaf('base', 'second', h.ear[0], h.ear[1], 22, 8)),
    ],
    eyes: {
      style: 'keen',
      at: h.eyes,
      size: 22,
      iris: 'accent',
    },
    head: h.c,
    mouth: h.mouth,
    center: [-18, -112],
    motion: motion('breathe', 'slam', 0.3, 0.03),
    anatomy: ['legs', 'tail', 'jaws', 'horns'],
    hook,
    k: 0.86,
    dx: -4,
  });
}

const chartusk = boar(
  'chartusk',
  embers(
    [
      [70, -150, 38],
      [46, -170, 50],
      [18, -170, 56],
      [-10, -166, 52],
      [-38, -158, 44],
      [-66, -146, 34],
    ],
    -118,
  ),
  false,
  'a smouldering mane of tall ember flames over the shoulder hump, with upcurved tusks',
  {
    c: [92, -110],
    snout: [126, -90],
    eyes: [
      [98, -120],
      [114, -122],
    ],
    ear: [
      [82, -140],
      [110, -160],
    ],
    earF: [
      [68, -140],
      [66, -170],
    ],
    tusk: [108, -68],
    mouth: [124, -72],
  },
);

const croptusk = boar(
  'croptusk',
  rice([
    [64, -150, 52],
    [40, -166, 64],
    [14, -166, 70],
    [-14, -162, 66],
    [-42, -156, 58],
    [-70, -144, 46],
  ]),
  true,
  'a ridge of green rice blades and drooping gold grain heads over the shoulder hump, legs caked in paddy mud',
  {
    c: [98, -80],
    snout: [126, -42],
    eyes: [
      [104, -90],
      [119, -90],
    ],
    ear: [
      [86, -108],
      [116, -118],
    ],
    earF: [
      [72, -110],
      [74, -140],
    ],
    tusk: [108, -28],
    mouth: [118, -26],
  },
);

export default {
  provenance: provenance('content/families/charlug/brief.ts', 'P02', 1),
  arts: [charlug, charsnout, chartusk, croptusk],
} satisfies FormArtModule;
