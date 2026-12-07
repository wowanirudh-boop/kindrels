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
        14,
        14,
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

const DISC =
  'M84 -116C84 -140 60 -156 20 -158C-20 -160 -50 -150 -62 -128Q-70 -112 -62 -96C-52 -70 -20 -52 10 -50Q30 -44 50 -54C76 -66 86 -92 84 -116Z';
const RIM =
  'M84 -108C84 -132 60 -148 20 -150C-20 -152 -50 -142 -62 -120Q-70 -104 -62 -88C-52 -62 -20 -44 10 -42Q30 -36 50 -46C76 -58 86 -84 84 -108Z';

const conduray = form({
  id: 'conduray',
  family,
  plan: 'ray',
  cls: 'm',
  palette,
  surface: 'glossy',
  batch: 'P02',
  pieces: [
    pc('wingF', 'wingF', 1, lf('base', -50, -128, -82, -148, 22, -6), lw('M-56 -131L-76 -144', 0.55)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-44, -112, 19],
          [-88, -122, 15],
          [-126, -134, 12],
          [-148, -142, 10],
        ]),
      ),
      sub(lf('base', -84, -134, -98, -164, 19, 6), 0.45),
      lw('M-88 -138L-96 -158', 0.55),
      sub(lf('base', -118, -146, -130, -172, 17, 5), 0.45),
      lw('M-121 -150L-128 -166', 0.55),
      pa('second', 'M-142 -152Q-166 -182 -190 -156Q-182 -126 -144 -132Z'),
      lw('M-148 -144L-178 -160', 0.55),
      lw('M-148 -140L-178 -140', 0.55),
    ),
    pc('rim', 'body', 3, pa('second', RIM)),
    px(
      'body',
      'body',
      4,
      { surface: 'glossy' },
      pa('base', DISC),
      ...organ(22, -136, 58, 16, -4),
      ...organ(26, -84, 74, 22, 182),
      mk(el('extra', -38, -124, 7, 6)),
      mk(el('extra', -30, -78, 8, 7)),
      lw('M-58 -112Q0 -114 40 -118', 0.55),
      lw('M-50 -74Q-40 -66 -28 -62', 0.55),
      lw('M-44 -148Q-34 -152 -24 -154', 0.55),
    ),
    pc('wing', 'wingN', 5, lf('base', -48, -94, -88, -86, 26, 6), lw('M-54 -93L-80 -88', 0.55)),
    px(
      'organs',
      'crest',
      6,
      { surface: 'gel', role: 'hook' },
      spark(
        [
          [28, -156],
          [36, -176],
          [48, -170],
          [58, -192],
        ],
        14,
        10,
      ),
      spark(
        [
          [40, -54],
          [50, -36],
          [62, -44],
          [76, -24],
        ],
        14,
        10,
      ),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'glossy' },
      ci('base', 50, -126, 13),
      sub(ci('base', 68, -110, 14), 0.5),
      lw('M30 -130Q27 -126 30 -120', 0.6),
      lw('M48 -112Q45 -108 48 -102', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [51, -129],
      [69, -113],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [58, -118],
  mouth: [84, -112],
  center: [10, -110],
  motion: motion('swim', 'swoop', 0.45, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'twin kidney organs glowing through a round golden disc, each with a cyan zigzag core, sparks leaping off both rims',
  k: 0.86,
  dx: 36,
});

export default {
  provenance: provenance('content/families/conduray/brief.ts', 'P02', 1),
  arts: [conduray],
} satisfies FormArtModule;
