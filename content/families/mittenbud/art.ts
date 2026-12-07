import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  ln,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  scaleRows,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'mittenbud';
/** Frosted-mint furred leaves, deep green heart and roots, gold glow, frost white. */
const palette = { base: '#C8E0D8', second: '#4F7A6E', accent: '#F4C23E', extra: '#F7FBFF' };
const fuzz = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * A mitten leaf from its base `a` to its tip `b`: a capsule widening to a rounded mitten end, a
 * thumb lobe on one side, a midrib and a frosted white fuzz tip.
 */
const mitten = (a: XY, b: XY, r: number, thumb: 1 | -1, frost = true) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  const nx = -uy * thumb;
  const ny = ux * thumb;
  const at = (t: number, off: number): XY => [r1(a[0] + dx * t + nx * off), r1(a[1] + dy * t + ny * off)];
  const t0 = at(0.5, r * 0.7);
  const t1 = at(0.68, r * 1.45);
  const out = [
    ca('base', t0[0], t0[1], t1[0], t1[1], r * 0.42, r * 0.4),
    ca('base', a[0], a[1], b[0], b[1], r * 0.55, r),
    lw(`M${at(0.12, 0)[0]} ${at(0.12, 0)[1]}L${at(0.72, 0)[0]} ${at(0.72, 0)[1]}`, 0.6),
  ];
  if (frost) {
    const tipB = at(1, 0);
    out.push(
      sub(
        tuft(
          'extra',
          [r1(tipB[0] - ux * r * 0.35), r1(tipB[1] - uy * r * 0.35)],
          [r1(tipB[0] + ux * r * 0.5), r1(tipB[1] + uy * r * 0.5)],
          3,
          r * 1.1,
        ),
        0.4,
      ),
    );
  }
  return out;
};

/** A root leg with rootlet toes splayed on the ground. */
const root = (hip: XY, foot: number, t: number) => [
  ca('second', hip[0], hip[1], foot, -10, t, t * 0.75),
  sub(lf('second', foot, -11, foot + t * 1.9, -6, 13, 2), 0.45),
  sub(lf('second', foot, -11, foot - t * 1.6, -6, 13, -2), 0.45),
];

/** The rosette: mitten leaves fanning from `c` between angles a0..a1 (degrees, y down). */
const rosette = (c: XY, a0: number, a1: number, n: number, len: number, r: number) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const l = len * (0.86 + 0.14 * Math.sin(Math.PI * t));
    out.push(
      ...mitten(
        c,
        [r1(c[0] + Math.cos(a) * l), r1(c[1] + Math.sin(a) * l)],
        r,
        t < 0.5 ? -1 : 1,
        i % 2 === 0,
      ),
    );
  }
  return out;
};

/** The golden glow at the crown: a bud with three petal rays. */
const bud = (x: number, y: number, s: number) => [
  sub(lf('accent', x, y, x - 14 * s, y - 22 * s, 13 * s, -2), 0.45),
  sub(lf('accent', x, y, x + 14 * s, y - 22 * s, 13 * s, 2), 0.45),
  ci('accent', x, y - 8 * s, 13 * s),
  sub(el('extra', x - 3 * s, y - 12 * s, 6.5, 7.5), 0.3),
];

const mittenbud = form({
  id: 'mittenbud',
  family,
  batch: 'P09',
  plan: 'plant',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('roots', 'legFN', 1, ...root([-14, -40], -28, 11), ...root([14, -40], 28, 11)),
    px('rosette', 'crest', 2, { ...fuzz, role: 'hook' }, ...rosette([0, -96], 200, 340, 5, 84, 22)),
    px('armF', 'armF', 2, fuzz, ...mitten([-30, -82], [-84, -64], 19, 1, true)),
    px('glow', 'head', 2, { surface: 'gel', role: 'feature' }, ...bud(0, -176, 1)),
    px('heart', 'head', 3, fuzz, el('base', 0, -82, 50, 46), ln('M-6 -66Q4 -60 14 -66')),
    px(
      'skirt',
      'body',
      4,
      fuzz,
      ...mitten([-6, -46], [-50, -30], 16, -1, false),
      ...mitten([6, -46], [50, -30], 16, 1, false),
    ),
    px('armN', 'armN', 5, fuzz, ...mitten([30, -84], [86, -104], 19, -1, true)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [-14, -88],
      [16, -88],
    ],
    size: 24,
    iris: 'second',
  },
  head: [0, -88],
  mouth: [4, -66],
  center: [0, -86],
  motion: motion('sway', 'strike', 0.5, 0.035),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a rosette of silver-furred mitten leaves around a round heart, two leaves held out as hands',
  k: 1.02,
  dy: 2,
});

const mittenglow = form({
  id: 'mittenglow',
  family,
  batch: 'P09',
  plan: 'plant',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('roots', 'legFN', 1, ...root([-16, -40], -32, 12), ...root([16, -40], 32, 12)),
    px('rosette', 'crest', 2, { ...fuzz, role: 'hook' }, ...rosette([0, -176], 196, 344, 6, 78, 19)),
    px('armF', 'armF', 2, fuzz, ...mitten([-28, -112], [-80, -94], 18, 1, true)),
    px(
      'spike',
      'crest',
      3,
      { surface: 'gel', role: 'feature' },
      ca('accent', 0, -176, 0, -270, 11, 8),
      ...[0, 1, 2, 3, 4].map((i) =>
        sub(lf('accent', 0, -198 - i * 14, i % 2 ? 22 : -22, -212 - i * 14, 13, i % 2 ? -2 : 2), 0.4),
      ),
      ...bud(0, -276, 1),
    ),
    px(
      'trunk',
      'body',
      3,
      fuzz,
      po('base', -40, -40, -46, -110, -36, -158, 36, -158, 46, -110, 40, -40),
      ...scaleRows('base', 0, -98, 44, 60, 4, 22, { to: 'down', span: [0, 0.5], rim: 3 }),
    ),
    px(
      'face',
      'head',
      4,
      fuzz,
      el('base', 0, -150, 44, 34),
      ...mitten([-8, -164], [-50, -138], 16, -1, false),
      ...mitten([8, -164], [50, -138], 16, 1, false),
      ln('M-6 -132Q4 -126 14 -132'),
    ),
    px(
      'skirt',
      'body',
      5,
      fuzz,
      ...mitten([-8, -50], [-56, -28], 16, -1, false),
      ...mitten([8, -50], [56, -28], 16, 1, false),
    ),
    px('armN', 'armN', 6, fuzz, ...mitten([30, -112], [84, -136], 19, -1, true)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [-14, -152],
      [16, -152],
    ],
    size: 24,
    iris: 'second',
  },
  head: [0, -150],
  mouth: [4, -130],
  center: [0, -110],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['roots', 'legs', 'hands'],
  k: 0.8,
  dy: 1,
  hook: 'a tall trunk of stacked furred mitten leaves crowned by a glowing golden flower spike',
});

export default {
  provenance: provenance('content/families/mittenbud/brief.ts', 'P09', 1),
  arts: [mittenbud, mittenglow],
} satisfies FormArtModule;
