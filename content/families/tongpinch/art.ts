import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, jointLeg, lf, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'tongpinch';
/** Teal carapace, cream underside, ember-red claw faces and tips, dark teal legs and grooves. */
const palette = { base: '#3F6E73', second: '#EFE3CF', accent: '#E0603A', extra: '#22383C' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Transforms a local shape (claw drawn pointing right at the origin) by scale and rotation. */
const T = (o: XY, s: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return (x: number, y: number): XY => [
    r1(o[0] + s * (x * Math.cos(a) - y * Math.sin(a))),
    r1(o[1] + s * (x * Math.sin(a) + y * Math.cos(a))),
  ];
};
/** Transforms every x y pair of a local path string. */
const path = (f: (x: number, y: number) => XY, d: string) => {
  let i = 0;
  let x = 0;
  return d.replace(/-?\d+\.?\d*/g, (m) => {
    if (i++ % 2 === 0) {
      x = Number(m);
      return '';
    }
    return f(x, Number(m)).join(' ');
  });
};

/** An arm of two capsules from the shoulder through the wrist. */
const arm = (sh: XY, el1: XY, wr: XY, r: number) => [
  ca('base', ...sh, ...el1, r, r * 0.9),
  sub(ca('base', ...el1, ...wr, r * 0.9, r * 0.85), 0.45),
];

/** The tong claw: a palm and two long jaws that meet at red tips, hinged at a cream boss. */
function tong(o: XY, s: number, deg: number): Prim[] {
  const f = T(o, s, deg);
  return [
    pa('base', path(f, 'M-6 -15Q14 -24 32 -13L32 13Q14 24 -6 15Z')),
    sub(pa('base', path(f, 'M26 -14Q64 -26 98 -9L94 0Q62 -12 28 -1Z')), 0.5),
    sub(pa('base', path(f, 'M26 14Q64 26 98 9L94 0Q62 12 28 1Z')), 0.5),
    sub(lf('accent', ...f(76, -12), ...f(100, -5), 13), 0.4),
    sub(lf('accent', ...f(76, 12), ...f(100, 5), 13), 0.4),
    sub(ci('second', ...f(26, 0), 8), 0.4),
    lw(path(f, 'M0 -6L18 -6'), 0.6),
  ];
}

/** The hammer claw: a round palm and two short blunt fingers closing into a flat hammer face, red at the tips. */
function hammer(o: XY, s: number, deg: number): Prim[] {
  const f = T(o, s, deg);
  return [
    el('base', ...f(16, 0), 26 * s, 22 * s, deg),
    sub(pa('base', path(f, 'M24 -24Q46 -30 62 -22L62 -2L30 -4Q22 -14 24 -24Z')), 0.5),
    sub(pa('base', path(f, 'M24 22Q46 28 62 22L62 2L30 4Q22 14 24 22Z')), 0.5),
    sub(pa('accent', path(f, 'M56 -24Q68 -26 70 -14L70 14Q68 26 56 24Q60 0 56 -24Z')), 0.45),
    lw(path(f, 'M4 -8Q14 -2 10 10'), 0.6),
    sub(el('second', ...f(10, 10), 11 * s, 7 * s, deg), 0.4),
  ];
}

/** Carapace and the tucked, banded abdomen, scaled by `s` about the ground point. */
function body(sp: boolean, s = 1): Prim[] {
  const f = T([0, 0], s, 0);
  const out: Prim[] = [
    el('base', ...f(-64, -64), 34 * s, 28 * s, 20),
    lw(path(f, 'M-80 -84Q-66 -64 -74 -40'), 0.6),
    lw(path(f, 'M-62 -90Q-48 -70 -56 -42'), 0.6),
    pa('base', path(f, 'M-50 -66C-60 -126 50 -136 76 -92Q82 -68 60 -56Q4 -44 -50 -66Z')),
    lw(path(f, 'M-8 -122Q2 -100 -6 -70'), 0.6),
    lw(path(f, 'M30 -118Q40 -96 32 -64'), 0.6),
    lw(path(f, 'M-6 -96Q12 -90 32 -94'), 0.6),
  ];
  if (sp)
    for (const [x, y] of [
      [-40, -112],
      [-12, -126],
      [18, -128],
      [46, -116],
    ] as XY[]) {
      const [a, b] = f(x, y);
      out.push(sub(po('extra', a - 9, b + 6, a, b - 13, a + 9, b + 6), 0.45));
    }
  return out;
}

const leg = (hip: XY, knee: XY, foot: XY, r = 7) => jointLeg('base', [hip, knee, foot], r, { hook: 'extra' });

const tongpinch = form({
  id: 'tongpinch',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  batch: 'P14',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      {},
      ...leg([30, -70], [66, -100], [80, -6]),
      ...leg([-20, -70], [-62, -104], [-74, -6]),
    ),
    px(
      'tong',
      'armF',
      2,
      { role: 'hook' },
      ...arm([30, -96], [44, -128], [60, -146], 9),
      ...tong([62, -150], 0.78, -44),
    ),
    px(
      'legs',
      'legBN',
      2,
      {},
      ...leg([40, -64], [86, -90], [102, -6], 8),
      ...leg([4, -58], [24, -80], [30, -6], 8),
      ...leg([-30, -62], [-82, -94], [-100, -6], 8),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.3 } }, ...body(false)),
    px(
      'hammer',
      'armN',
      5,
      { role: 'feature' },
      ...arm([50, -70], [80, -50], [92, -68], 10),
      ...hammer([94, -74], 0.82, -48),
    ),
    px(
      'head',
      'head',
      6,
      {},
      ca('base', 52, -104, 50, -132, 7, 6),
      ca('base', 66, -102, 72, -128, 7, 6),
      sub(el('second', 72, -74, 9, 12), 0.45),
      lf('second', 74, -96, 100, -118, 12, -3),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [50, -136],
      [72, -132],
    ],
    size: 21,
  },
  head: [62, -110],
  mouth: [76, -72],
  center: [0, -82],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a long red-tipped tong pincer raised high and a blunt hammer claw held low',
  k: 0.92,
  dx: -6,
});

const tongcrusher = form({
  id: 'tongcrusher',
  family,
  plan: 'crustacean',
  cls: 'l',
  palette,
  surface: 'chitin',
  batch: 'P14',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      {},
      ...leg([30, -76], [70, -108], [84, -6], 8),
      ...leg([-20, -76], [-66, -112], [-80, -6], 8),
    ),
    px(
      'hammer',
      'armF',
      2,
      { role: 'feature' },
      ...arm([10, -104], [-6, -150], [16, -176], 13),
      ...hammer([20, -180], 1.1, -12),
    ),
    px(
      'legs',
      'legBN',
      2,
      {},
      ...leg([44, -70], [92, -98], [108, -6], 9),
      ...leg([4, -62], [26, -90], [32, -6], 9),
      ...leg([-34, -66], [-88, -104], [-106, -6], 9),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.3 } }, ...body(true, 1.12)),
    px(
      'tong',
      'armN',
      5,
      { role: 'hook' },
      ...arm([54, -74], [84, -60], [100, -76], 10),
      ...tong([102, -80], 0.78, 18),
    ),
    px(
      'head',
      'head',
      6,
      {},
      ca('base', 60, -116, 58, -144, 7, 6),
      ca('base', 74, -114, 82, -140, 7, 6),
      sub(el('second', 80, -84, 10, 13), 0.45),
      lf('second', 82, -108, 110, -128, 12, -3),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [58, -148],
      [82, -144],
    ],
    size: 21,
  },
  head: [70, -122],
  mouth: [76, -72],
  center: [0, -84],
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a huge hammer claw raised overhead and a long tong pincer thrust forward; knobbed spines on the rim',
  k: 0.9,
  dx: -8,
});

export default {
  provenance: provenance('content/families/tongpinch/brief.ts', 'P14', 1),
  arts: [tongpinch, tongcrusher],
} satisfies FormArtModule;
