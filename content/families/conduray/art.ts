import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'conduray';
/** Electric gold hide, a pale underside, cyan organ glow and sparks, bronze marbling. */
const palette = { base: '#E2B23A', second: '#FFF2CF', accent: '#3FD3EC', extra: '#8A5A1E' };
type XY = [number, number];

/** A kidney-shaped electric organ (`w` × `h`, notch towards the midline): a pale glowing plate with a cyan zigzag core. */
function organ(x: number, y: number, w: number, h: number, rot = 0): Prim[] {
  const c = Math.cos((rot * Math.PI) / 180);
  const s = Math.sin((rot * Math.PI) / 180);
  const Q = (u: number, v: number): XY => [Math.round(x + u * c - v * s), Math.round(y + u * s + v * c)];
  const P = (u: number, v: number) => Q(u, v).join(' ');
  const a = w / 2;
  return [
    mk(
      pa(
        'second',
        `M${P(-a, 0)}C${P(-a, -h * 1.1)} ${P(a, -h * 1.1)} ${P(a, 0)}C${P(a, h * 0.9)} ${P(a * 0.3, h * 0.9)} ${P(0, h * 0.35)}C${P(-a * 0.3, h * 0.9)} ${P(-a, h * 0.9)} ${P(-a, 0)}Z`,
      ),
    ),
    mk(
      spark(
        [
          Q(-a * 0.72, -h * 0.05),
          Q(-a * 0.42, -h * 0.55),
          Q(-a * 0.14, h * 0.05),
          Q(a * 0.14, -h * 0.55),
          Q(a * 0.42, h * 0.05),
          Q(a * 0.7, -h * 0.45),
        ],
        11,
        11,
      ),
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

const conduray = form({
  id: 'conduray',
  family,
  plan: 'ray',
  cls: 'm',
  palette,
  surface: 'glossy',
  batch: 'P02',
  pieces: [
    pc(
      'tail',
      'tail1',
      1,
      pa(
        'base',
        tube([
          [-60, -110, 24],
          [-92, -110, 19],
          [-112, -110, 15],
        ]),
      ),
      sub(lf('base', -80, -126, -92, -154, 19, 6), 0.45),
      lw('M-83 -130L-90 -148', 0.55),
      sub(lf('base', -102, -122, -112, -146, 16, 5), 0.45),
      pa('second', 'M-108 -124Q-132 -130 -132 -110Q-132 -90 -108 -96Z'),
      lw('M-112 -114L-126 -118', 0.55),
      lw('M-112 -106L-126 -102', 0.55),
    ),
    pc('wingF', 'wingF', 2, lf('base', -50, -142, -86, -154, 26, -6), lw('M-56 -144L-78 -151', 0.55)),
    pc('wing', 'wingN', 2, lf('base', -50, -78, -86, -66, 26, 6), lw('M-56 -76L-78 -69', 0.55)),
    pc('rim', 'body', 3, el('second', 24, -104, 94, 68)),
    px(
      'body',
      'body',
      4,
      {
        surface: 'glossy',
        marking: { kind: 'dapples', fill: 'extra', n: 6, size: 0.05, seed: 7, area: [0.02, 0.2, 0.3, 0.8] },
      },
      el('base', 20, -110, 92, 66),
      ...organ(30, -140, 76, 22, -4),
      ...organ(30, -80, 80, 24, 184),
      mk(el('extra', -40, -124, 8, 7)),
      mk(el('extra', -28, -92, 7, 6)),
      sub(pa('second', 'M94 -156Q138 -110 94 -64Q110 -110 94 -156Z'), 0.45),
      lw('M-62 -110Q-20 -112 20 -110', 0.55),
      lw('M-60 -140Q-50 -134 -40 -134', 0.55),
      lw('M-60 -80Q-50 -86 -40 -86', 0.55),
    ),
    px(
      'organs',
      'crest',
      5,
      { surface: 'gel', role: 'hook' },
      spark(
        [
          [54, -164],
          [62, -184],
          [74, -176],
          [86, -196],
        ],
        14,
        10,
      ),
      spark(
        [
          [54, -54],
          [62, -34],
          [74, -42],
          [86, -22],
        ],
        14,
        10,
      ),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      ci('base', 76, -122, 14),
      sub(ci('base', 78, -98, 14), 0.5),
      lw('M52 -128Q49 -124 52 -118', 0.6),
      lw('M52 -100Q49 -96 52 -90', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [77, -125],
      [79, -101],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [74, -110],
  mouth: [110, -110],
  center: [20, -110],
  motion: motion('swim', 'swoop', 0.45, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'twin kidney organs glowing through a round golden disc, each with a cyan zigzag core, sparks leaping off both rims',
  k: 0.96,
  dx: 4,
});

export default {
  provenance: provenance('content/families/conduray/brief.ts', 'P02', 1),
  arts: [conduray],
} satisfies FormArtModule;
