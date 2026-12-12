import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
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
} from '../../art/plans/kit';

const family = 'beamwhelk';
/** Golden stone shell, slate-blue living foot, white lamp light, slate spiral bands and knobs. */
const palette = { base: '#F2D36B', second: '#6F8FA8', accent: '#FFFCEB', extra: '#7D6E8E' };
const soft = { surface: 'glossy' } as const;

/** A four-point star of light around a lamp lens. */
const star = (x: number, y: number, r: number) =>
  po(
    'accent',
    x,
    y - r,
    x + r * 0.32,
    y - r * 0.32,
    x + r,
    y,
    x + r * 0.32,
    y + r * 0.32,
    x,
    y + r,
    x - r * 0.32,
    y + r * 0.32,
    x - r,
    y,
    x - r * 0.32,
    y - r * 0.32,
  );

/** An eye stalk from the head to the eye, with a bulb under the eye. */
const stalk = (x0: number, y0: number, x1: number, y1: number, r: number) => [
  ca('second', x0, y0, x1, y1, r, r * 0.8),
  sub(ci('second', x1, y1 + 2, r * 1.25), 0.45),
];

/**
 * A whorl of the spire: an angular tier (a stone sub-part) with, when `band` is set, a slate
 * spiral band across its lower half.
 */
const whorl = (cx: number, cy: number, rx: number, ry: number, tilt: number, band = 0) => {
  const a = (tilt * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const P = (u: number, v: number): [number, number] => [
    Math.round(cx + u * c - v * s),
    Math.round(cy + u * s + v * c),
  ];
  const pts = [
    P(-rx, ry * 0.5),
    P(-rx * 0.9, -ry * 0.4),
    P(-rx * 0.4, -ry),
    P(rx * 0.4, -ry),
    P(rx * 0.9, -ry * 0.4),
    P(rx, ry * 0.5),
    P(rx * 0.5, ry),
    P(-rx * 0.5, ry),
  ];
  const out = [sub(po('base', ...pts.flat()), 0.55)];
  if (band) {
    const b = [
      P(-rx * 0.97, ry * 0.2),
      P(rx * 0.97, ry * 0.2),
      P(rx * 0.97, ry * 0.2 + band),
      P(-rx * 0.97, ry * 0.2 + band),
    ];
    out.push(sub(po('extra', ...b.flat()), 0.4));
  }
  return out;
};

/** Stone knobs on the whorl shoulders: blunt nodules standing out of the silhouette. */
const knobs = (pts: [number, number][]) => pts.map(([x, y]) => sub(el('base', x, y, 10, 8), 0.5));

/** The mantle: a soft scalloped skirt where the shell meets the foot, from x0 to x1 at y. */
function mantle(x0: number, x1: number, y: number, n: number) {
  const w = (x1 - x0) / n;
  let d = `M${x0} ${y - 8}Q${(x0 + x1) / 2} ${y + 4} ${x1} ${y - 10}L${x1 + 2} ${y + 6}`;
  for (let i = n - 1; i >= 0; i--)
    d += `Q${Math.round(x0 + (i + 0.5) * w)} ${y + 16} ${Math.round(x0 + i * w)} ${y + 6}`;
  return sub(pa('second', `${d}Z`), 0.5);
}

const beamwhelk = form({
  id: 'beamwhelk',
  family,
  batch: 'P01',
  plan: 'shelled',
  cls: 'xs',
  palette,
  pieces: [
    pc('stalkF', 'earF', 1, ...stalk(94, -62, 112, -124, 7), lf('second', 96, -36, 120, -34, 11, 2)),
    px(
      'foot',
      'body',
      2,
      { ...soft, belly: { fill: 'accent', depth: 0.22 } },
      pa(
        'second',
        'M-112 -6C-110 -24 -80 -36 -30 -38L70 -40C96 -40 112 -26 112 -12C112 -4 104 0 94 0L-104 0C-110 0 -112 -2 -112 -6Z',
      ),
      lw('M-80 -10Q-60 -20 -40 -10Q-20 -20 0 -10Q20 -20 40 -10', 0.6),
    ),
    px(
      'head',
      'head',
      3,
      soft,
      el('second', 88, -44, 28, 25, -10),
      lf('second', 100, -28, 128, -18, 12, 3),
      ln('M98 -42Q106 -36 112 -40'),
    ),
    px(
      'siphon',
      'tail1',
      4,
      soft,
      ca('second', 26, -98, 42, -128, 10, 9),
      sub(el('second', 44, -132, 13, 8, -40), 0.45),
    ),
    px(
      'shell',
      'body',
      5,
      { surface: 'stone', role: 'hook' },
      el('base', -10, -72, 66, 50, -18),
      mk(el('extra', -14, -62, 62, 10, -18)),
      sub(el('base', 38, -54, 16, 30, -20), 0.5),
      ...whorl(-46, -118, 40, 24, -28, 12),
      ...whorl(-68, -146, 24, 15, -34),
      lw('M-40 -54Q-6 -36 28 -48', 0.7),
      lw('M-72 -98Q-44 -82 -12 -98', 0.7),
    ),
    px('mantle', 'body', 6, soft, mantle(-66, 46, -34, 6)),
    px(
      'lamp',
      'crest',
      6,
      { surface: 'gel', role: 'feature' },
      star(-80, -162, 26),
      sub(ci('accent', -80, -162, 11), 0.4),
    ),
    pc('stalk', 'earN', 7, ...stalk(84, -60, 90, -128, 8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [90, -134],
      [112, -130],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [84, -60],
  mouth: [108, -40],
  center: [-10, -70],
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['shell', 'noLegs'],
  hook: 'a short golden spire shell whose tip glows like a lamp, carried on a slate-blue foot',
});

const beamspire = form({
  id: 'beamspire',
  family,
  batch: 'P01',
  plan: 'shelled',
  cls: 'm',
  palette,
  pieces: [
    pc('stalkF', 'earF', 1, ...stalk(98, -50, 114, -108, 7), lf('second', 104, -30, 124, -26, 11, 2)),
    px(
      'foot',
      'body',
      2,
      { ...soft, belly: { fill: 'accent', depth: 0.22 } },
      pa(
        'second',
        'M-116 -6C-112 -22 -84 -32 -30 -34L80 -36C106 -36 120 -24 120 -10C120 -3 112 0 102 0L-108 0C-114 0 -116 -2 -116 -6Z',
      ),
      lw('M-90 -10Q-70 -18 -50 -10Q-30 -18 -10 -10Q10 -18 30 -10Q50 -18 70 -10', 0.6),
    ),
    px(
      'head',
      'head',
      3,
      soft,
      el('second', 92, -40, 26, 22, -10),
      lf('second', 108, -24, 128, -12, 11, 3),
      ln('M106 -36Q112 -30 118 -34'),
    ),
    px(
      'siphon',
      'tail1',
      4,
      soft,
      ca('second', 46, -80, 58, -112, 10, 9),
      sub(el('second', 60, -116, 13, 8, -40), 0.45),
    ),
    px(
      'shell',
      'body',
      5,
      { surface: 'stone', role: 'hook' },
      el('base', 4, -62, 62, 40, -10),
      mk(el('extra', 2, -54, 60, 9, -10)),
      sub(el('base', 50, -48, 14, 24, -14), 0.5),
      ...whorl(-6, -104, 50, 22, -12, 11),
      ...whorl(-16, -138, 40, 19, -14, 11),
      ...whorl(-26, -168, 30, 16, -16),
      ...whorl(-34, -194, 21, 13, -18),
      lw('M-40 -48Q0 -30 40 -40', 0.7),
    ),
    px(
      'knobs',
      'body',
      6,
      { surface: 'stone', role: 'feature' },
      ...knobs([
        [-58, -100],
        [46, -112],
        [-58, -134],
        [26, -146],
        [-56, -164],
        [6, -176],
      ]),
    ),
    px('mantle', 'body', 7, soft, mantle(-52, 58, -32, 6)),
    px(
      'lamp',
      'crest',
      7,
      { surface: 'gel', role: 'feature' },
      star(-38, -214, 34),
      sub(ci('accent', -38, -214, 13), 0.4),
    ),
    pc('stalk', 'earN', 8, ...stalk(88, -48, 94, -114, 7.5)),
  ],
  eyes: {
    style: 'round',
    at: [
      [94, -120],
      [114, -114],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [92, -50],
  mouth: [116, -34],
  center: [0, -70],
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'noLegs'],
  hook: 'a tall five-whorl spire shell with stone knobs, lit at the tip by a star lamp',
  k: 0.94,
});

export default {
  provenance: provenance('content/families/beamwhelk/brief.ts', 'P01', 1),
  arts: growingStages([beamwhelk, beamspire], ['beamcoil', 22, 0.94, -1, 0, 'm']),
} satisfies FormArtModule;
