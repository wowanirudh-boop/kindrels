import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { el, form, lf, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'bullfry';
/** Silver-blue body, a pale belly, gold fins and irises, navy back bars. */
const palette = { base: '#5BA6C9', second: '#EEF4F2', accent: '#FFC857', extra: '#23324D' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A row of scale scallops: one line of `n` small arcs from x0 to x1 along y. */
const scaleRow = (x0: number, x1: number, y: number, n: number, r: number, slope = 0) => {
  const step = (x1 - x0) / n;
  let d = `M${x0} ${y}`;
  for (let i = 0; i < n; i++) {
    const xa = x0 + i * step;
    const ya = y + slope * i * step;
    d += `Q${r1(xa + step / 2)} ${r1(ya + r + (slope * step) / 2)} ${r1(xa + step)} ${r1(ya + slope * step)}`;
  }
  return lw(d, 0.55);
};

/** Fin rays: straight lines from a root towards each tip. */
const rays = (root: XY, tips: XY[], w = 0.55) =>
  tips.map(([x, y]) => lw(`M${root[0]} ${root[1]}L${x} ${y}`, w));

/** Bars: navy stripes tapering down from the back. */
const bars = (n: number, area: [number, number, number, number]) =>
  ({ kind: 'stripes', fill: 'extra', n, size: 0.13, angle: -8, area }) as const;

/** A forked, rayed tail fan from the peduncle (x, y) back to x - len. */
function tailFan(x: number, y: number, len: number, h: number): Prim[] {
  const t = x - len;
  return [
    pa('base', `M${x} ${y - 8}L${t} ${y - h}Q${t + len * 0.3} ${y} ${t} ${y + h}L${x} ${y + 8}Z`),
    sub(
      pa(
        'accent',
        `M${t + 2} ${y - h + 4}Q${t + len * 0.22} ${y - h * 0.5} ${t + len * 0.26} ${y - 4}L${t + len * 0.12} ${y - 4}Q${t + 6} ${y - h * 0.5} ${t + 2} ${y - h + 4}Z`,
      ),
      0.4,
    ),
    ...rays(
      [x, y],
      [
        [t + 8, y - h + 8],
        [t + len * 0.3, y],
        [t + 8, y + h - 8],
      ],
    ),
  ];
}

const bullfry = form({
  id: 'bullfry',
  family,
  plan: 'swimmer',
  batch: 'P01',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFan(-52, -76, 50, 44)),
    pc(
      'dorsal',
      'crest',
      2,
      pa('base', 'M8 -126Q-22 -164 -50 -120Z'),
      ...rays(
        [-18, -120],
        [
          [-16, -144],
          [-34, -134],
        ],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.36 }, marking: bars(3, [0.12, 0, 0.78, 0.72]) },
      el('base', -6, -76, 58, 60),
      scaleRow(-50, 6, -92, 4, 10),
      scaleRow(-48, 12, -70, 4, 10),
    ),
    px(
      'head',
      'head',
      4,
      { role: 'hook', belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M10 -118C50 -128 92 -116 106 -94L90 -84C74 -66 48 -50 20 -42C4 -66 2 -98 10 -118Z'),
      sub(pa('second', 'M26 -46C58 -50 94 -68 114 -102L106 -104L90 -86C74 -70 50 -60 28 -58Z'), 0.5),
      lw('M18 -114Q2 -80 20 -44', 0.9),
      lw('M30 -108Q20 -88 28 -64', 0.6),
    ),
    px(
      'fin',
      'wingN',
      6,
      { role: 'feature' },
      sub(lf('accent', 2, -30, -22, -10, 16, 2), 0.45),
      lf('accent', 16, -66, -20, -36, 26, 4),
      ...rays(
        [14, -64],
        [
          [-10, -44],
          [-16, -32],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [56, -98],
      [76, -100],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [44, -84],
  mouth: [104, -92],
  center: [-10, -72],
  dy: 8,
  motion: motion('swim', 'lunge', 0.5, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a jutting upturned spout jaw under a huge eye',
});

const bullspout = form({
  id: 'bullspout',
  family,
  plan: 'swimmer',
  batch: 'P01',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFan(-74, -74, 42, 46)),
    px(
      'dorsal',
      'crest',
      2,
      { role: 'feature' },
      pa('base', 'M-6 -112L-34 -148L-60 -140L-88 -92L-50 -98Z'),
      ...rays(
        [-24, -106],
        [
          [-34, -142],
          [-54, -136],
          [-74, -110],
        ],
      ),
    ),
    pc(
      'anal',
      'tail1',
      2,
      pa('base', 'M-8 -32L-34 -4L-58 -10L-86 -58L-46 -44Z'),
      ...rays(
        [-26, -38],
        [
          [-34, -10],
          [-54, -14],
          [-72, -44],
        ],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.36 }, marking: bars(4, [0.1, 0, 0.76, 0.7]) },
      pa(
        'base',
        'M84 -96C70 -114 36 -120 -16 -118C-56 -116 -80 -96 -90 -76C-82 -54 -58 -28 -16 -24C30 -20 64 -40 84 -70Z',
      ),
      scaleRow(-70, 14, -96, 5, 10),
      scaleRow(-62, 22, -76, 5, 10),
      scaleRow(-54, 14, -56, 4, 10),
    ),
    px(
      'head',
      'head',
      4,
      { role: 'hook', belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M20 -120C60 -126 98 -114 112 -94L96 -84C80 -64 56 -46 32 -38C14 -60 12 -96 20 -120Z'),
      sub(pa('second', 'M36 -42C66 -46 100 -66 120 -104L112 -106L96 -86C80 -70 58 -58 38 -56Z'), 0.5),
      lw('M28 -116Q12 -80 34 -42', 0.9),
    ),
    pc(
      'fin',
      'wingN',
      6,
      sub(lf('accent', 14, -30, -14, -8, 16, 2), 0.45),
      lf('accent', 30, -70, -10, -44, 26, 4),
      ...rays(
        [28, -68],
        [
          [0, -52],
          [-6, -40],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [70, -98],
      [88, -100],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [62, -84],
  mouth: [116, -98],
  center: [-6, -72],
  dy: 4,
  motion: motion('swim', 'lunge', 0.45, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a long upturned spout jaw on a flat-backed archer body',
});

const bullarcher = form({
  id: 'bullarcher',
  family,
  plan: 'swimmer',
  batch: 'P01',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFan(-78, -84, 40, 54)),
    px(
      'dorsal',
      'crest',
      2,
      { role: 'feature' },
      pa('base', 'M4 -122L-4 -170L-18 -128L-26 -176L-40 -124L-52 -170L-60 -118L-76 -156L-90 -104L-50 -108Z'),
      ...rays(
        [-30, -118],
        [
          [-6, -162],
          [-26, -168],
          [-50, -162],
          [-74, -148],
        ],
        0.5,
      ),
    ),
    pc(
      'anal',
      'tail1',
      2,
      pa('base', 'M-12 -34L-36 -6L-60 -12L-90 -64L-48 -50Z'),
      ...rays(
        [-30, -40],
        [
          [-36, -12],
          [-56, -16],
          [-76, -50],
        ],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 }, marking: bars(5, [0.08, 0, 0.74, 0.66]) },
      pa(
        'base',
        'M80 -106C66 -126 32 -132 -18 -130C-60 -128 -84 -108 -94 -86C-86 -60 -60 -30 -18 -26C26 -22 62 -44 80 -76Z',
      ),
      scaleRow(-74, 10, -106, 5, 10),
      scaleRow(-66, 18, -86, 5, 10),
      scaleRow(-58, 10, -64, 4, 10),
    ),
    px(
      'head',
      'head',
      4,
      { role: 'hook', belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M16 -130C56 -136 96 -124 110 -104L94 -94C78 -76 56 -58 30 -50C12 -72 8 -106 16 -130Z'),
      sub(pa('second', 'M34 -54C66 -58 98 -76 118 -114L110 -116L94 -96C78 -80 58 -68 36 -66Z'), 0.5),
      lw('M24 -126Q8 -90 30 -54', 0.9),
    ),
    px(
      'throat',
      'jaw',
      3.5,
      { role: 'feature' },
      el('second', 54, -46, 44, 28, -20),
      lw('M30 -60Q42 -40 36 -26', 0.8),
      lw('M48 -70Q62 -46 56 -28', 0.8),
      lw('M66 -80Q80 -58 76 -38', 0.8),
      lw('M82 -88Q94 -70 92 -54', 0.8),
    ),
    pc(
      'fin',
      'wingN',
      7,
      sub(lf('accent', 8, -32, -18, -8, 18, 2), 0.45),
      lf('accent', 26, -80, -14, -54, 28, 4),
      ...rays(
        [24, -78],
        [
          [-4, -62],
          [-10, -50],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [62, -112],
      [80, -114],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [58, -96],
  mouth: [120, -112],
  center: [-6, -80],
  dy: 4,
  motion: motion('swim', 'lunge', 0.4, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a long upturned spout jaw over a barrel-ringed cannon throat',
});

export default {
  provenance: provenance('content/families/bullfry/brief.ts', 'P01', 1),
  arts: [bullfry, bullspout, bullarcher],
} satisfies FormArtModule;
