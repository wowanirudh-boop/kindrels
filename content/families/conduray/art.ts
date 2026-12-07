import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'conduray';
/** Electric gold hide, a pale underside, cyan organ glow and sparks, bronze marbling. */
const palette = { base: '#E2B23A', second: '#FFF2CF', accent: '#3FD3EC', extra: '#8A5A1E' };
type XY = [number, number];

/** A kidney-shaped electric organ (`w` × `h`, notch towards the midline): pale, with a cyan zigzag core. */
function organ(x: number, y: number, w: number, h: number, rot = 0): Prim[] {
  const c = Math.cos((rot * Math.PI) / 180);
  const s = Math.sin((rot * Math.PI) / 180);
  const Q = (u: number, v: number): XY => [Math.round(x + u * c - v * s), Math.round(y + u * s + v * c)];
  const P = (u: number, v: number) => Q(u, v).join(' ');
  const a = w / 2;
  return [
    pa(
      'second',
      `M${P(-a, 0)}C${P(-a, -h * 1.1)} ${P(a, -h * 1.1)} ${P(a, 0)}C${P(a, h * 0.9)} ${P(a * 0.3, h * 0.9)} ${P(0, h * 0.35)}C${P(-a * 0.3, h * 0.9)} ${P(-a, h * 0.9)} ${P(-a, 0)}Z`,
    ),
    sub(
      spark(
        [Q(-a * 0.72, -h * 0.05), Q(-a * 0.36, -h * 0.5), Q(-a * 0.05, h * 0.05), Q(a * 0.3, -h * 0.5), Q(a * 0.7, -h * 0.1)],
        10.5,
        10.5,
      ),
      0.4,
    ),
  ];
}

/** A zigzag spark: a polyline with mitred joins, half-width tapering from w0 to w1. */
function spark(pts: XY[], w0: number, w1: number): Prim {
  const left: number[] = [];
  const right: XY[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as XY;
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    const nx = (-(by - ay) / l) * w;
    const ny = ((bx - ax) / l) * w;
    left.push(Math.round(x + nx), Math.round(y + ny));
    right.unshift([Math.round(x - nx), Math.round(y - ny)]);
  }
  return po('accent', ...left, ...right.flat());
}

/** Fin rays along the disc margin: short lines pointing out from the centre. */
const margin = (cx: number, cy: number, rx: number, ry: number, angles: number[]) =>
  angles.map((d) => {
    const a = (d * Math.PI) / 180;
    const x0 = cx + Math.cos(a) * rx * 0.8;
    const y0 = cy + Math.sin(a) * ry * 0.8;
    const x1 = cx + Math.cos(a) * rx * 0.95;
    const y1 = cy + Math.sin(a) * ry * 0.95;
    return lw(`M${Math.round(x0)} ${Math.round(y0)}L${Math.round(x1)} ${Math.round(y1)}`, 0.55);
  });

const conduray = form({
  id: 'conduray',
  family,
  plan: 'ray',
  cls: 'm',
  palette,
  surface: 'glossy',
  batch: 'P02',
  pieces: [
    pc('wingF', 'wingF', 1, lf('base', -56, -120, -96, -124, 28, -6), lw('M-62 -121L-88 -124', 0.55)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-60, -92, 21],
          [-90, -80, 16],
          [-110, -66, 12],
        ]),
      ),
      sub(lf('base', -78, -96, -96, -120, 18, 6), 0.45),
      lw('M-82 -98L-93 -116', 0.55),
      sub(lf('base', -100, -82, -114, -104, 15, 5), 0.45),
      pa('second', 'M-104 -72Q-128 -86 -126 -62Q-122 -40 -102 -56Z'),
      lw('M-108 -64L-122 -68', 0.55),
      lw('M-106 -60L-118 -50', 0.55),
    ),
    pc('rim', 'body', 3, el('second', 12, -102, 86, 56, -12)),
    px(
      'body',
      'body',
      4,
      {
        surface: 'glossy',
        marking: { kind: 'dapples', fill: 'extra', n: 5, size: 0.06, seed: 7, area: [0.04, 0.35, 0.4, 0.8] },
      },
      el('base', 10, -110, 84, 56, -12),
      lw('M-50 -92Q0 -104 40 -114', 0.55),
      ...margin(10, -110, 84, 56, [150, 170, 196, 216]),
    ),
    pc('wing', 'wingN', 5, lf('base', -50, -66, -86, -50, 28, 6), lw('M-56 -64L-80 -54', 0.55)),
    px(
      'organs',
      'crest',
      6,
      { surface: 'gel', role: 'hook' },
      ...organ(28, -148, 56, 18, -12),
      ...organ(44, -86, 64, 20, 168),
      spark(
        [
          [50, -172],
          [52, -190],
          [66, -188],
          [70, -210],
        ],
        14,
        10,
      ),
      spark(
        [
          [86, -74],
          [100, -66],
          [96, -56],
          [114, -46],
        ],
        13,
        10,
      ),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'glossy' },
      ci('base', 70, -130, 13),
      sub(ci('base', 78, -110, 14), 0.5),
      lw('M54 -132Q50 -126 53 -118', 0.6),
      lw('M60 -110Q56 -104 59 -96', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [71, -133],
      [79, -113],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [74, -120],
  mouth: [94, -110],
  center: [10, -110],
  motion: motion('swim', 'swoop', 0.45, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'twin kidney organs glowing through a round golden disc, each with a cyan zigzag core, and sparks leaping off',
  k: 0.96,
});

export default {
  provenance: provenance('content/families/conduray/brief.ts', 'P02', 1),
  arts: [conduray],
} satisfies FormArtModule;
