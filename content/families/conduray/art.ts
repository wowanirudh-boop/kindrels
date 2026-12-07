import type { FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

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
          Q(-a * 0.36, -h * 0.5),
          Q(-a * 0.05, h * 0.05),
          Q(a * 0.3, -h * 0.5),
          Q(a * 0.7, -h * 0.1),
        ],
        13,
        13,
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

/** Bank a whole form by `deg` around (`cx`, `cy`): every primitive, the eyes and the sockets. */
function bank(art: FormArt, deg: number, cx: number, cy: number): FormArt {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  const R = (x: number, y: number): XY => [
    Math.round((cx + (x - cx) * c - (y - cy) * s) * 10) / 10,
    Math.round((cy + (x - cx) * s + (y - cy) * c) * 10) / 10,
  ];
  const prim = (p: Prim): Prim => {
    if (typeof p.d === 'string') {
      const nums = p.d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
      const out: number[] = [];
      for (let i = 0; i + 1 < nums.length; i += 2) out.push(...R(nums[i] as number, nums[i + 1] as number));
      let j = 0;
      return { ...p, d: p.d.replace(/-?\d+(?:\.\d+)?/g, () => String(out[j++])) };
    }
    const d = [...p.d];
    const at = (i: number) => {
      const [x, y] = R(d[i] as number, d[i + 1] as number);
      d[i] = x;
      d[i + 1] = y;
    };
    if (p.k === 'poly') for (let i = 0; i + 1 < d.length; i += 2) at(i);
    else if (p.k === 'capsule' || p.k === 'leaf') {
      at(0);
      at(2);
    } else {
      at(0);
      if (p.k === 'ellipse') d[4] = (d[4] ?? 0) + deg;
      if (p.k === 'rrect') d[5] = (d[5] ?? 0) + deg;
    }
    return { ...p, d };
  };
  const sk = Object.fromEntries(
    Object.entries(art.sockets).map(([k, v]) => [k, k === 'ground' ? v : R(...v)]),
  );
  return {
    ...art,
    pieces: art.pieces.map((q) => ({ ...q, prims: q.prims.map(prim) })),
    eyes: { ...art.eyes, at: art.eyes.at.map(([x, y]) => R(x, y)) },
    sockets: sk as FormArt['sockets'],
  };
}

const conduray = bank(
  form({
    id: 'conduray',
    family,
    plan: 'ray',
    cls: 'm',
    palette,
    surface: 'glossy',
    batch: 'P02',
    pieces: [
      pc('wingF', 'wingF', 1, lf('base', -60, -126, -86, -142, 20, -6), lw('M-64 -129L-80 -138', 0.55)),
      pc(
        'tail',
        'tail1',
        2,
        pa(
          'base',
          tube([
            [-62, -104, 18],
            [-92, -100, 14],
            [-112, -92, 11],
          ]),
        ),
        sub(lf('base', -80, -114, -96, -138, 17, 6), 0.45),
        lw('M-83 -117L-93 -133', 0.55),
        sub(lf('base', -100, -106, -112, -126, 14, 5), 0.45),
        pa('second', 'M-106 -98Q-128 -114 -128 -90Q-126 -68 -104 -84Z'),
        lw('M-110 -92L-124 -98', 0.55),
        lw('M-108 -88L-120 -78', 0.55),
      ),
      pc(
        'rim',
        'body',
        3,
        pa(
          'second',
          'M96 -110C96 -138 60 -152 16 -150C-30 -148 -64 -138 -80 -118Q-86 -104 -78 -92C-70 -78 -56 -72 -40 -70Q-24 -62 -8 -68Q10 -60 28 -64C60 -68 96 -84 96 -110Z',
        ),
      ),
      px(
        'body',
        'body',
        4,
        {
          surface: 'glossy',
          marking: {
            kind: 'dapples',
            fill: 'extra',
            n: 5,
            size: 0.06,
            seed: 7,
            area: [0.02, 0.2, 0.36, 0.8],
          },
        },
        pa(
          'base',
          'M96 -118C96 -146 60 -160 16 -158C-30 -156 -64 -146 -80 -126Q-86 -112 -78 -100C-70 -86 -56 -80 -40 -78Q-24 -70 -8 -76Q10 -68 28 -72C60 -76 96 -92 96 -118Z',
        ),
        lw('M-74 -114Q-60 -112 -48 -114', 0.55),
        lw('M-66 -96Q-56 -98 -44 -96', 0.55),
        lw('M-40 -146Q-34 -140 -26 -138', 0.55),
      ),
      pc('wing', 'wingN', 5, lf('base', -56, -82, -80, -66, 20, 6), lw('M-60 -79L-74 -70', 0.55)),
      px(
        'organs',
        'crest',
        6,
        { surface: 'glossy', role: 'hook' },
        el('base', 16, -116, 66, 36, -6),
        ...organ(20, -136, 54, 15, -4),
        ...organ(26, -96, 60, 17, 174),
        spark(
          [
            [16, -154],
            [4, -170],
            [20, -176],
            [4, -196],
          ],
          13,
          10,
        ),
        spark(
          [
            [92, -98],
            [106, -92],
            [102, -82],
            [118, -76],
          ],
          12,
          10,
        ),
      ),
      px(
        'head',
        'head',
        7,
        { surface: 'glossy' },
        ci('base', 64, -126, 12),
        sub(ci('base', 72, -110, 13), 0.5),
        lw('M50 -128Q47 -123 49 -117', 0.6),
        lw('M56 -112Q53 -107 55 -101', 0.6),
      ),
    ],
    eyes: {
      style: 'round',
      at: [
        [65, -129],
        [73, -113],
      ],
      size: 19.5,
      iris: 'accent',
    },
    head: [68, -118],
    mouth: [94, -110],
    center: [8, -114],
    motion: motion('swim', 'swoop', 0.45, 0.04),
    anatomy: ['fins', 'tail', 'floating'],
    hook: 'twin kidney organs glowing through a round golden disc, each with a cyan zigzag core, and sparks leaping off',
    k: 0.95,
  }),
  -9,
  0,
  -110,
);

export default {
  provenance: provenance('content/families/conduray/brief.ts', 'P02', 1),
  arts: [conduray],
} satisfies FormArtModule;
