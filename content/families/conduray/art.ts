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
    pc(
      'wingF',
      'wingF',
      1,
      el('base', -60, -140, 28, 17, -24),
      lw('M-48 -138L-76 -150', 0.55),
      lw('M-50 -132L-80 -140', 0.55),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-44, -112, 20],
          [-86, -124, 16],
          [-120, -144, 13],
          [-140, -162, 10],
        ]),
      ),
      sub(lf('base', -80, -136, -90, -170, 21, 6), 0.45),
      lw('M-82 -140L-88 -164', 0.55),
      sub(lf('base', -110, -154, -114, -186, 18, 5), 0.45),
      lw('M-112 -158L-114 -180', 0.55),
      pa('second', 'M-132 -176Q-150 -214 -180 -196Q-188 -164 -150 -150Z'),
      lw('M-144 -168L-166 -196', 0.55),
      lw('M-148 -162L-176 -178', 0.55),
    ),
    pc('rim', 'body', 3, pa('second', RIM)),
    px(
      'body',
      'body',
      4,
      { surface: 'glossy' },
      pa('base', DISC),
      ...organ(-8, -134, 56, 16, -10),
      ...organ(-4, -82, 66, 20, 188),
      mk(el('extra', -48, -120, 7, 6)),
      mk(el('extra', 58, -84, 7, 6)),
      lw('M-58 -112Q0 -114 40 -118', 0.55),
      lw('M-50 -74Q-40 -66 -28 -62', 0.55),
      lw('M-44 -148Q-34 -152 -24 -154', 0.55),
      lw('M-26 -132L-20 -126', 0.5),
      lw('M6 -136L12 -130', 0.5),
      lw('M-30 -84L-24 -78', 0.5),
      lw('M10 -82L16 -76', 0.5),
      lw('M68 -70Q76 -74 80 -84', 0.8),
    ),
    pc(
      'wing',
      'wingN',
      5,
      el('base', -60, -84, 30, 18, 16),
      sub(el('second', -66, -78, 20, 9, 16), 0.45),
      lw('M-46 -90L-80 -82', 0.55),
      lw('M-48 -84L-78 -72', 0.55),
    ),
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
      ci('base', 40, -130, 15),
      sub(ci('base', 56, -112, 16), 0.5),
      sub(lf('extra', 8, -128, 26, -146, 12, 0), 0.4),
      sub(lf('extra', 24, -104, 38, -124, 12, 0), 0.4),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [41, -134],
      [57, -116],
    ],
    size: 24,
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
  provenance: provenance('content/families/conduray/brief.ts', 'P02', 2),
  arts: [conduray],
} satisfies FormArtModule;
