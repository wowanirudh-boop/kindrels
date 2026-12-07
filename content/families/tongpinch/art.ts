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
    sub(pa('base', path(f, 'M26 -17Q64 -29 100 -12L96 2Q62 -10 28 -1Z')), 0.5),
    sub(pa('base', path(f, 'M26 17Q64 29 100 12L96 -2Q62 10 28 1Z')), 0.5),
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

/** The broad carapace (front view) with an H-groove and rim seam, scaled by `s` about the ground point. */
function body(sp: boolean, s = 1): Prim[] {
  const f = T([0, 0], s, 0);
  const out: Prim[] = [
    pa('base', path(f, 'M-68 -78C-76 -132 76 -136 72 -78Q68 -48 0 -46Q-66 -48 -68 -78Z')),
    lw(path(f, 'M-26 -112Q-16 -92 -24 -70'), 0.6),
    lw(path(f, 'M26 -112Q16 -92 24 -70'), 0.6),
    lw(path(f, 'M-20 -90Q0 -84 20 -90'), 0.6),
    lw(path(f, 'M-58 -70Q0 -58 60 -70'), 0.7),
    sub(el('second', ...f(0, -62), 15 * s, 10 * s), 0.45),
  ];
  if (sp)
    for (const [x, y] of [
      [-50, -110],
      [-24, -122],
      [24, -122],
      [50, -110],
    ] as XY[]) {
      const [a, b] = f(x, y);
      out.push(sub(po('extra', a - 9, b + 7, a + (x < 0 ? -3 : 3), b - 13, a + 9, b + 7), 0.45));
    }
  return out;
}

const leg = (hip: XY, knee: XY, foot: XY, r = 8) =>
  jointLeg('base', [hip, knee, foot], r, { hook: 'extra', knees: true });
/** Three walking legs on one side (dir 1 right, -1 left), spread `w` and scaled by `s`. */
const side = (dir: 1 | -1, s: number) => {
  const X = (x: number) => dir * x * Math.min(s, 1);
  const Y = (y: number) => y * s;
  return [
    ...leg([X(44), Y(-86)], [X(96), Y(-110)], [X(122), -8]),
    ...leg([X(40), Y(-72)], [X(88), Y(-88)], [X(102), -8]),
    ...leg([X(28), Y(-62)], [X(68), Y(-66)], [X(74), -8], 7.6),
  ];
};

/** Eye stalks. */
const stalks = (s: number) => [
  ca('base', -12 * s, -112 * s, -16 * s, -140 * s, 7, 6),
  ca('base', 12 * s, -112 * s, 16 * s, -140 * s, 7, 6),
];

const tongpinch = form({
  id: 'tongpinch',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  batch: 'P14',
  pieces: [
    px('legsF', 'legBF', 1, {}, ...side(-1, 1)),
    px(
      'tong',
      'armF',
      2,
      { role: 'hook' },
      ...arm([-56, -92], [-84, -114], [-84, -140], 11),
      ...tong([-82, -144], 0.85, -72),
    ),
    px('legs', 'legBN', 2, {}, ...side(1, 1)),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.32 } }, ...body(false)),
    px(
      'hammer',
      'armN',
      5,
      { role: 'feature' },
      ...arm([50, -86], [84, -100], [90, -122], 12),
      ...hammer([88, -128], 0.95, -118),
    ),
    px('head', 'head', 4, {}, ...stalks(1)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [-17, -144],
      [17, -144],
    ],
    size: 21,
  },
  head: [0, -128],
  mouth: [0, -62],
  center: [0, -84],
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a long red-tipped tong pincer raised high and a blunt hammer claw held ready',
  k: 0.87,
  dx: 2,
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
    px('legsF', 'legBF', 1, {}, ...side(-1, 1.1)),
    px(
      'tong',
      'armF',
      2,
      { role: 'hook' },
      ...arm([-56, -94], [-92, -100], [-104, -122], 12),
      ...tong([-104, -126], 0.92, -98),
    ),
    px('legs', 'legBN', 2, {}, ...side(1, 1.1)),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.32 } }, ...body(true, 1.1)),
    px(
      'hammer',
      'armN',
      5,
      { role: 'feature' },
      ...arm([54, -100], [94, -128], [84, -162], 14),
      ...hammer([80, -166], 1.1, -146),
    ),
    px('head', 'head', 4, {}, ...stalks(1.1)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [-19, -158],
      [19, -158],
    ],
    size: 24,
  },
  head: [0, -140],
  mouth: [0, -68],
  center: [0, -92],
  motion: motion('breathe', 'strike', 0.4, 0.03),
  anatomy: ['claws', 'legs', 'shell'],
  hook: 'a huge hammer claw raised overhead and a long tong pincer cocked to the side; knobbed spines on the rim',
  k: 0.84,
  dx: 2,
});

export default {
  provenance: provenance('content/families/tongpinch/brief.ts', 'P14', 1),
  arts: [tongpinch, tongcrusher],
} satisfies FormArtModule;
