import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  lf,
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

const family = 'seedgaze';
/** Petal gold, hairy leaf green, a plum seed disc, root brown. */
const palette = { base: '#F2C230', second: '#5E9A3A', accent: '#743C70', extra: '#8A5A34' };
const r = (v: number) => Math.round(v);

/** A ring of `n` petals round (cx, cy) from radius r0 to r1, `w` wide, the first at `a0` degrees. */
function petals(cx: number, cy: number, r0: number, r1: number, n: number, w: number, a0 = 0, inner = false) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + (360 * i) / n) * Math.PI) / 180;
    const p = lf(
      'base',
      r(cx + Math.cos(a) * r0),
      r(cy + Math.sin(a) * r0),
      r(cx + Math.cos(a) * r1),
      r(cy + Math.sin(a) * r1),
      w,
      4,
    );
    out.push(inner ? sub(p, 0.45) : p);
  }
  return out;
}

/** A leaf with a midrib seam. */
const leaf = (x1: number, y1: number, x2: number, y2: number, w: number, bend: number) => [
  lf('second', x1, y1, x2, y2, w, bend),
  lw(
    `M${x1} ${y1}Q${r((x1 + x2) / 2)} ${r((y1 + y2) / 2 + bend * 0.5)} ${r(x1 + (x2 - x1) * 0.85)} ${r(y1 + (y2 - y1) * 0.85)}`,
    0.6,
  ),
];

/** Root toes splayed on the ground at x. */
const roots = (x: number, s: number) => [
  lf('extra', x, -12, x + s, -7, 15, 3),
  sub(lf('extra', x, -12, x - s * 0.8, -7, 15, -3), 0.45),
  sub(lf('extra', x + 2, -14, x + s * 0.3, -7, 15, 0), 0.45),
];

const seedgaze = form({
  id: 'seedgaze',
  family,
  plan: 'plant',
  cls: 's',
  palette,
  pieces: [
    pc('rootsF', 'body', 1, ...roots(-24, 26)),
    px('leafF', 'armF', 2, { surface: 'glossy' }, ...leaf(-14, -96, -70, -112, 30, -8)),
    px(
      'bloom',
      'crest',
      3,
      { role: 'hook' },
      ...petals(-16, -182, 44, 104, 14, 36, 8),
      ...petals(-16, -182, 40, 80, 14, 28, 21, true),
    ),
    px(
      'disc',
      'crest',
      3,
      {
        surface: 'glossy',
        marking: { kind: 'spots', fill: 'base', n: 12, size: 0.075, seed: 2, area: [0.04, 0.04, 0.96, 0.96] },
      },
      ci('accent', -16, -182, 50),
      lw('M-16 -150Q-48 -150 -48 -182Q-48 -214 -16 -214Q16 -214 16 -182', 0.7),
    ),
    px(
      'body',
      'body',
      4,
      { surface: 'fur' },
      pa(
        'second',
        tube([
          [0, -16, 26],
          [4, -60, 20],
          [12, -104, 16],
          [20, -128, 16],
        ]),
      ),
      sub(lf('second', 8, -70, 34, -40, 16, 4), 0.45),
      sub(lf('second', 2, -66, -22, -40, 16, -4), 0.45),
    ),
    pc('roots', 'body', 5, ...roots(22, 28)),
    px('leaf', 'armN', 6, { role: 'feature', surface: 'glossy' }, ...leaf(18, -92, 82, -70, 32, 8)),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      el('second', 34, -140, 40, 32, -4),
      sub(tuft('second', [8, -150], [-20, -158], 4, 40), 0.45),
      ln('M52 -118Q60 -112 68 -118'),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [32, -146],
      [58, -146],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [34, -140],
  mouth: [64, -118],
  center: [0, -100],
  motion: motion('sway', 'strike', 0.35, 0.03),
  anatomy: ['roots', 'hands'],
  hook: 'a sunflower frill behind the head: a gold petal ruff round a plum seed disc spiralled with seeds',
  batch: 'P13',
  k: 0.84,
  dx: 0,
});

const swivelgaze = form({
  id: 'swivelgaze',
  family,
  plan: 'plant',
  cls: 'm',
  palette,
  pieces: [
    pc('rootsF', 'body', 1, ...roots(-34, 34)),
    px('leafF', 'armF', 2, { surface: 'glossy' }, ...leaf(-8, -150, -74, -128, 34, 8)),
    px(
      'bloom',
      'crest',
      3,
      { role: 'hook' },
      ...petals(4, -232, 50, 106, 16, 34, 4),
      ...petals(4, -232, 46, 88, 16, 28, 15, true),
    ),
    px(
      'disc',
      'crest',
      3,
      {
        surface: 'glossy',
        marking: { kind: 'spots', fill: 'base', n: 12, size: 0.07, seed: 4, area: [0.04, 0.04, 0.96, 0.96] },
      },
      ci('accent', 4, -232, 56),
      lw('M4 -196Q-32 -196 -32 -232Q-32 -268 4 -268Q40 -268 40 -232', 0.7),
    ),
    px(
      'mane',
      'body',
      4,
      { role: 'feature' },
      ...(
        [
          [-8, -186, -44, -150],
          [-14, -164, -48, -122],
          [-18, -140, -46, -96],
          [-18, -116, -40, -72],
        ] as [number, number, number, number][]
      ).map(([x1, y1, x2, y2]) => sub(lf('base', x1, y1, x2, y2, 26, -6), 0.45)),
    ),
    px(
      'body',
      'body',
      5,
      { surface: 'fur' },
      pa(
        'second',
        tube([
          [-6, -16, 28],
          [-14, -64, 20],
          [0, -120, 17],
          [22, -164, 16],
          [34, -196, 16],
        ]),
      ),
      sub(lf('second', -10, -64, 24, -36, 18, 4), 0.45),
      sub(lf('second', -14, -60, -44, -34, 18, -4), 0.45),
      lw('M-2 -96Q-14 -70 -12 -40', 0.6),
    ),
    pc('roots', 'body', 6, ...roots(18, 36)),
    px('leaf', 'armN', 7, { surface: 'glossy' }, ...leaf(14, -128, 90, -116, 36, -8)),
    px(
      'head',
      'head',
      8,
      { surface: 'fur' },
      el('second', 58, -206, 40, 32, -4),
      sub(tuft('second', [30, -218], [6, -226], 4, 42), 0.45),
      ln('M76 -184Q84 -178 92 -184'),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [56, -212],
      [82, -212],
    ],
    size: 28,
    iris: 'accent',
    lid: 0.25,
  },
  head: [58, -206],
  mouth: [88, -184],
  center: [0, -130],
  motion: motion('sway', 'strike', 0.3, 0.03),
  anatomy: ['roots', 'hands'],
  hook: 'a tall twisted stalk under a big sunflower frill; long petals trail down the back like a mane',
  batch: 'P13',
  k: 0.7,
  dx: -4,
});

export default {
  provenance: provenance('content/families/seedgaze/brief.ts', 'P13', 1),
  arts: [seedgaze, swivelgaze],
} satisfies FormArtModule;
