import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  el,
  feathers,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'ebbpinch';
/** River teal shell, sand-cream underside and cutting edge, coral fan and claw tips, deep teal bands. */
const palette = { base: '#2A8FA6', second: '#F1E2C2', accent: '#E8734A', extra: '#1D4F68' };
const shell = { surface: 'chitin' } as const;
type XY = [number, number];
type T = [number, number, number][];

/** The fan tail: telson and uropods as ribbed blades fanning from `root`, a rib seam on each. */
function fan(root: XY, a0: number, a1: number, n: number, len: number, w: number): Prim[] {
  const out = feathers('accent', root, a0, a1, n, len, w, { shrink: 0, line: 0.5 });
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    const [x, y] = [root[0] + Math.cos(a) * len * 0.82, root[1] + Math.sin(a) * len * 0.82];
    out.push(lw(`M${root[0]} ${root[1]}L${Math.round(x)} ${Math.round(y)}`, 0.6));
  }
  return out;
}

/** The banded tail: a tube through `pts` with a deep-teal segment seam at each inner point. */
function tail(pts: T): Prim[] {
  const out: Prim[] = [pa('base', tube(pts))];
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y, r] = pts[i] as [number, number, number];
    const [ax, ay] = pts[i - 1] as [number, number, number];
    const [bx, by] = pts[i + 1] as [number, number, number];
    const l = Math.hypot(bx - ax, by - ay);
    const nx = (-(by - ay) / l) * r;
    const ny = ((bx - ax) / l) * r;
    out.push(
      lw(`M${Math.round(x + nx)} ${Math.round(y + ny)}L${Math.round(x - nx)} ${Math.round(y - ny)}`, 0.9),
    );
  }
  return out;
}

/** An open pincer: palm, fixed finger and movable finger, coral tips. */
function pincer(
  palm: [number, number, number, number, number],
  f1: [XY, XY],
  f2: [XY, XY],
  w: number,
): Prim[] {
  const tip = ([a, b]: [XY, XY]) => {
    const t: XY = [a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55];
    return sub(lf('accent', t[0], t[1], b[0], b[1], Math.max(12, w * 0.85)), 0.45);
  };
  return [
    lf('base', f1[0][0], f1[0][1], f1[1][0], f1[1][1], w),
    lf('base', f2[0][0], f2[0][1], f2[1][0], f2[1][1], w, 2),
    tip(f1),
    tip(f2),
    el('base', ...palm),
  ];
}

/** Stalked eyes and the two whip antennae sweeping back. */
const stalks = (a: XY, b: XY) => [
  ca('base', a[0], a[1] + 18, a[0] + 2, a[1], 7, 6),
  ca('base', b[0] - 4, b[1] + 18, b[0], b[1], 7, 6),
];

const ebbpinch = form({
  id: 'ebbpinch',
  family,
  batch: 'p16',
  plan: 'crustacean',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'base',
        [
          [-14, -48],
          [-34, -34],
          [-44, -7],
        ],
        7,
      ),
    ),
    pc(
      'clawF',
      'armF',
      1,
      ca('base', 42, -70, 70, -94, 9, 8),
      ...pincer(
        [78, -108, 17, 12, -60],
        [
          [82, -118],
          [88, -146],
        ],
        [
          [74, -116],
          [64, -140],
        ],
        13,
      ),
    ),
    pc(
      'antennae',
      'crest',
      2,
      lf('base', 70, -100, 20, -196, 13, -26),
      lf('base', 58, -100, -24, -164, 12, -20),
    ),
    px('fan', 'tail1', 2, { role: 'hook', surface: 'glossy' }, ...fan([-72, -142], -175, -55, 5, 56, 17)),
    px(
      'tail',
      'tail1',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.35 } },
      ...tail([
        [-12, -62, 26],
        [-40, -80, 23],
        [-60, -104, 20],
        [-70, -128, 16],
        [-72, -142, 12],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { ...shell, belly: { fill: 'second', depth: 0.4 } },
      el('base', 12, -66, 50, 34, -6),
      lw('M-4 -96Q8 -70 2 -38', 0.8),
      lw('M24 -98Q34 -72 30 -38', 0.7),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...jointLeg(
        'base',
        [
          [-4, -42],
          [-22, -26],
          [-28, -7],
        ],
        7.5,
        { hook: 'extra' },
      ),
      ...jointLeg(
        'base',
        [
          [20, -38],
          [14, -22],
          [12, -7],
        ],
        7.5,
        { hook: 'extra' },
      ),
      ...jointLeg(
        'base',
        [
          [40, -40],
          [50, -24],
          [52, -7],
        ],
        7.5,
        { hook: 'extra' },
      ),
    ),
    px(
      'head',
      'head',
      6,
      shell,
      ...stalks([50, -110], [74, -108]),
      el('base', 58, -78, 30, 26, -10),
      po('base', 74, -94, 104, -84, 78, -74),
      sub(el('second', 66, -64, 18, 9, -10), 0.45),
    ),
    pc(
      'claw',
      'armN',
      7,
      ca('base', 54, -56, 86, -48, 10, 9),
      sub(ca('base', 86, -48, 102, -72, 9, 8), 0.5),
      ...pincer(
        [112, -88, 22, 15, -55],
        [
          [122, -104],
          [128, -140],
        ],
        [
          [112, -106],
          [98, -134],
        ],
        14,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -118],
      [76, -116],
    ],
    size: 26,
  },
  head: [58, -86],
  mouth: [92, -72],
  center: [10, -66],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'fins', 'tail'],
  hook: 'a coral fan tail spread like a ribbed fin above its arched back',
  k: 0.9,
  dx: 2,
});

const ebbcleaver = form({
  id: 'ebbcleaver',
  family,
  batch: 'p16',
  plan: 'crustacean',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'base',
        [
          [-34, -74],
          [-62, -50],
          [-76, -7],
        ],
        7.5,
      ),
      ...jointLeg(
        'base',
        [
          [24, -74],
          [44, -44],
          [58, -7],
        ],
        7.5,
      ),
    ),
    pc(
      'clawF',
      'armF',
      1,
      ca('base', 46, -100, 78, -112, 9, 8),
      ...pincer(
        [90, -122, 18, 12, -40],
        [
          [98, -132],
          [118, -154],
        ],
        [
          [90, -134],
          [88, -160],
        ],
        13,
      ),
    ),
    pc(
      'antennae',
      'crest',
      2,
      lf('base', 56, -138, -40, -204, 13, -24),
      lf('base', 46, -140, -64, -170, 12, -18),
    ),
    px('fan', 'tail1', 2, { role: 'hook', surface: 'glossy' }, ...fan([-86, -80], 118, 242, 5, 50, 17)),
    px(
      'tail',
      'tail1',
      3,
      { ...shell, belly: { fill: 'second', depth: 0.35 } },
      ...tail([
        [-10, -88, 28],
        [-38, -86, 24],
        [-62, -83, 20],
        [-80, -81, 15],
        [-88, -80, 12],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { ...shell, belly: { fill: 'second', depth: 0.4 } },
      el('base', 6, -98, 62, 38, -10),
      lw('M-6 -124Q8 -98 2 -64', 0.8),
      lw('M24 -130Q36 -104 32 -68', 0.7),
    ),
    pc(
      'legs',
      'legBN',
      5,
      ...jointLeg(
        'base',
        [
          [-18, -70],
          [-44, -44],
          [-54, -7],
        ],
        8,
        { hook: 'extra' },
      ),
      ...jointLeg(
        'base',
        [
          [8, -66],
          [-2, -36],
          [-6, -7],
        ],
        8,
        { hook: 'extra' },
      ),
      ...jointLeg(
        'base',
        [
          [34, -70],
          [52, -40],
          [64, -7],
        ],
        8,
        { hook: 'extra' },
      ),
    ),
    px(
      'head',
      'head',
      6,
      shell,
      ...stalks([38, -150], [62, -148]),
      el('base', 52, -118, 34, 28, -18),
      po('base', 74, -136, 100, -140, 82, -116),
      sub(el('second', 62, -100, 20, 10, -18), 0.45),
    ),
    px(
      'cleaver',
      'armN',
      7,
      { role: 'feature' },
      ca('base', 54, -84, 90, -70, 11, 10),
      sub(ca('base', 90, -70, 104, -98, 10, 9), 0.5),
      pa('base', 'M86 -104C68 -146 74 -192 100 -214L134 -222Q140 -198 130 -178L128 -110Z'),
      sub(
        pa('second', 'M118 -218L134 -222Q140 -198 130 -178L128 -110L118 -112L120 -178Q126 -198 118 -218Z'),
        0.5,
      ),
      lw('M92 -122Q86 -160 104 -200', 0.8),
      lw('M98 -190L110 -196', 0.6),
      sub(lf('base', 104, -112, 136, -120, 14, -3), 0.45),
      sub(lf('accent', 122, -118, 138, -121, 12, -1), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [40, -158],
      [64, -156],
    ],
    size: 25,
    lid: 0.15,
  },
  head: [52, -118],
  mouth: [92, -116],
  center: [10, -96],
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'fins', 'tail'],
  hook: 'the coral fan tail held upright behind like a fish fin',
  k: 0.87,
  dx: 2,
});

export default {
  provenance: provenance('content/families/ebbpinch/brief.ts', 'p16', 1),
  arts: growingStages([ebbpinch, ebbcleaver], ['ebbclamp', 0, 1, -4, 0, 'm']),
} satisfies FormArtModule;
