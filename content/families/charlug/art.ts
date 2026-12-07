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

/** A belly fold: a soft curve under the barrel where the round belly meets the flank. */
const fold = (d: string) => lw(d, 0.6);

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
      ...hogLeg([-52, -44], [-56, -28], [-52, -12], 12, 9, false),
      ...hogLeg([12, -46], [14, -28], [12, -12], 11, 9, false),
    ),
    px(
      'ridge',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...embers([
        [-2, -110, 26],
        [-24, -114, 30],
        [-46, -108, 24],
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
  hook: 'three small ember bristle tufts glowing along the spine',
});

const charsnout = form({
  id: 'charsnout',
  legacyOffset: true,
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
      ...hogLeg([-60, -100], [-60, -58], [-48, -16], 15, 10, false),
      ...hogLeg([36, -104], [42, -60], [36, -16], 14, 10, false),
    ),
    px(
      'ridge',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...embers([
        [40, -150, 30],
        [16, -156, 38],
        [-10, -158, 40],
        [-36, -152, 36],
        [-60, -142, 28],
      ]),
    ),
    pc('tail', 'tail1', 2, ...curl(-94, -126, 14)),
    pc('earF', 'earF', 2, lf('base', 58, -164, 56, -196, 20, -4)),
    pc(
      'legs',
      'legFN',
      3,
      ...hogLeg([-40, -100], [-54, -60], [-66, -16], 17, 11, true),
      ...hogLeg([56, -106], [80, -78], [76, -50], 15, 11, true),
    ),
    px(
      'body',
      'body',
      4,
      hide,
      pa(
        'base',
        'M-98 -118C-100 -146 -66 -156 -20 -158C30 -160 70 -150 84 -124C94 -100 76 -82 40 -80Q-10 -70 -54 -82C-84 -88 -98 -100 -98 -118Z',
      ),
      fold('M-74 -88Q-20 -74 36 -86'),
      ...bristle([
        [-60, -132],
        [-30, -140],
        [2, -140],
      ]),
    ),
    px('head', 'head', 5, hide, ...hogHead([74, -134], 36, [124, -118], 15)),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [70, -164], [102, -184], 24, 8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [82, -144],
      [98, -146],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [74, -134],
  mouth: [128, -100],
  center: [-10, -118],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'five ember bristles from nape to mid-back above a long rooting snout, trotting with a foreleg raised',
  k: 0.92,
  dx: -4,
});

/** The heavy boar build, shared by Chartusk and Croptusk; the ridge, palette, leg mud and head carriage change. */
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
    legacyOffset: true,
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
        ...hogLeg([-74, -78], [-82, -46], [-74, -16], 18, 11, false, mud),
        ...hogLeg([34, -96], [40, -54], [36, -16], 22, 13, false, mud),
      ),
      px('ridge', 'crest', 2, { surface: mud ? 'matte' : 'gel', role: 'hook' }, ...crest),
      pc('tail', 'tail1', 2, ...curl(-108, -104, 14)),
      pc('earF', 'earF', 2, lf('base', ...h.earF[0], ...h.earF[1], 22, -4)),
      pc(
        'legs',
        'legFN',
        3,
        ...hogLeg([-56, -78], [-64, -46], [-56, -16], 20, 12, true, mud),
        ...hogLeg([56, -96], [62, -54], [58, -16], 24, 14, true, mud),
      ),
      px(
        'body',
        'body',
        4,
        hide,
        pa(
          'base',
          'M-112 -96C-114 -126 -86 -134 -56 -136C-26 -140 -16 -192 26 -196C70 -200 98 -168 100 -128C102 -96 88 -70 56 -62C16 -50 -26 -48 -62 -56C-94 -62 -110 -74 -112 -96Z',
        ),
        lw('M44 -186Q74 -140 60 -84', 0.6),
        fold('M-88 -66Q-30 -46 30 -60'),
        ...bristle([
          [-80, -116],
          [-50, -124],
          [-10, -156],
          [20, -176],
        ]),
      ),
      px('head', 'head', 5, hide, ...hogHead(h.c, 46, h.snout, 18)),
      px('tusks', 'jaw', 6, { surface: 'glossy', role: 'feature' }, ...tusk(...h.tusk, 54)),
      pc('ear', 'earN', 7, ...earLeaf('base', 'second', h.ear[0], h.ear[1], 24, 8)),
    ],
    eyes: {
      style: 'keen',
      at: h.eyes,
      size: 24,
      iris: 'accent',
    },
    head: h.c,
    mouth: h.mouth,
    center: [-10, -110],
    motion: motion('breathe', 'slam', 0.3, 0.03),
    anatomy: ['legs', 'tail', 'jaws', 'horns'],
    hook,
    k: 0.82,
    dx: -2,
  });
}

const chartusk = boar(
  'chartusk',
  embers(
    [
      [64, -172, 40],
      [40, -192, 52],
      [12, -194, 58],
      [-16, -170, 50],
      [-42, -144, 40],
      [-68, -134, 30],
    ],
    -120,
  ),
  false,
  'a smouldering mane of tall ember flames over a towering shoulder hump, head lowered behind big upcurved tusks',
  {
    c: [96, -96],
    snout: [136, -72],
    eyes: [
      [102, -110],
      [122, -112],
    ],
    ear: [
      [86, -132],
      [118, -152],
    ],
    earF: [
      [70, -134],
      [66, -166],
    ],
    tusk: [114, -52],
    mouth: [130, -52],
  },
);

const croptusk = boar(
  'croptusk',
  rice([
    [60, -176, 52],
    [36, -194, 64],
    [10, -194, 70],
    [-16, -170, 64],
    [-44, -144, 56],
    [-72, -134, 44],
  ]),
  true,
  'a ridge of green rice blades and drooping gold grain heads over the shoulder hump, rooting with its snout, legs caked in paddy mud',
  {
    c: [100, -64],
    snout: [128, -26],
    eyes: [
      [106, -76],
      [124, -76],
    ],
    ear: [
      [88, -96],
      [120, -108],
    ],
    earF: [
      [74, -98],
      [76, -130],
    ],
    tusk: [110, -24],
    mouth: [120, -18],
  },
);

export default {
  provenance: provenance('content/families/charlug/brief.ts', 'P02', 1),
  arts: [charlug, charsnout, chartusk, croptusk],
} satisfies FormArtModule;
