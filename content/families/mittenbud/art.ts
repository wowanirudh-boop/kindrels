import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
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
  scaleRows,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'mittenbud';
/** Frosted-mint furred leaves, dark sage-grey undersides and roots, gold glow, frost white. */
const palette = { base: '#C8E0D8', second: '#6B837A', accent: '#F4C23E', extra: '#F7FBFF' };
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
  sub(lf('second', foot, -11, foot + t * 1.9, -6, 15, 2), 0.45),
  sub(lf('second', foot, -11, foot - t * 1.6, -6, 15, -2), 0.45),
];

/**
 * The rosette: an outer ring of dark sage leaf undersides, then an inner ring of frosted-mint
 * furred leaves, every other one with a silver-white fuzz tip; it fans from `c` over a0..a1.
 */
const rosette = (c: XY, a0: number, a1: number, n: number, len: number, r: number) => {
  const out: Prim[] = [];
  const ring = (fill: 'base' | 'second', m: number, l0: number, rr: number, pad: number, frost: boolean) => {
    for (let i = 0; i < m; i++) {
      const t = m === 1 ? 0.5 : i / (m - 1);
      const a = ((a0 + pad + (a1 - a0 - 2 * pad) * t) * Math.PI) / 180;
      const l = l0 * (0.84 + 0.16 * Math.sin(Math.PI * t));
      const tip: XY = [r1(c[0] + Math.cos(a) * l), r1(c[1] + Math.sin(a) * l)];
      out.push(sub(ca(fill, c[0], c[1], tip[0], tip[1], rr * 0.5, rr), 0.5));
      if (frost && i % 2 === 1) {
        const ux = Math.cos(a);
        const uy = Math.sin(a);
        out.push(
          sub(
            tuft(
              'extra',
              [r1(tip[0] - ux * rr * 0.2), r1(tip[1] - uy * rr * 0.2)],
              [r1(tip[0] + ux * rr * 0.7), r1(tip[1] + uy * rr * 0.7)],
              3,
              rr * 1.3,
            ),
            0.4,
          ),
        );
      }
    }
  };
  ring('second', n + 1, len, r * 1.05, 0, false);
  ring('base', n, len * 0.8, r * 0.95, 10, true);
  return out;
};

/** The golden glow at the crown: a bud with two petal rays and a bright core. */
const bud = (x: number, y: number, s: number) => [
  sub(lf('accent', x, y, x - 14 * s, y - 22 * s, 15, -2), 0.45),
  sub(lf('accent', x, y, x + 14 * s, y - 22 * s, 15, 2), 0.45),
  ci('accent', x, y - 8 * s, 13 * s),
  sub(el('extra', x - 3 * s, y - 12 * s, 7.5, 8.5), 0.3),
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
    pc('roots', 'legFN', 1, ...root([-18, -36], -30, 12), ...root([18, -36], 30, 12)),
    px('rosette', 'crest', 2, { ...fuzz, role: 'hook' }, ...rosette([0, -122], 192, 348, 5, 80, 21)),
    px('glow', 'crest', 3, { surface: 'gel', role: 'feature' }, ...bud(0, -146, 1)),
    px('armF', 'armF', 3, fuzz, ...mitten([-32, -82], [-82, -60], 18, 1, true)),
    px(
      'body',
      'head',
      4,
      { ...fuzz, belly: { fill: 'second', depth: 0.14 } },
      el('base', 0, -78, 50, 50),
      lw('M-42 -64Q-34 -46 -20 -38', 0.6),
      ln('M-6 -60Q4 -54 14 -60'),
    ),
    px('armN', 'armN', 5, fuzz, ...mitten([30, -80], [84, -100], 19, -1, true)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [-14, -84],
      [16, -84],
    ],
    size: 24,
    iris: 'second',
  },
  head: [0, -80],
  mouth: [4, -60],
  center: [0, -80],
  motion: motion('sway', 'strike', 0.5, 0.035),
  anatomy: ['roots', 'legs', 'hands'],
  hook: 'a rosette of silver-furred mitten leaves crowning a stout furred body, two leaves held out as hands',
  dy: 0,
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
    pc('roots', 'legFN', 1, ...root([-20, -40], -36, 14), ...root([20, -40], 36, 14)),
    px('rosette', 'crest', 2, { ...fuzz, role: 'hook' }, ...rosette([0, -196], 194, 346, 5, 76, 20)),
    px(
      'spike',
      'crest',
      3,
      { surface: 'gel', role: 'feature' },
      ca('accent', 0, -190, 0, -318, 16, 11),
      ...[0, 1, 2, 3, 4].map((i) =>
        sub(lf('accent', 0, -214 - i * 20, i % 2 ? 30 : -30, -234 - i * 20, 17, i % 2 ? -3 : 3), 0.4),
      ),
      ...bud(0, -320, 1.3),
    ),
    px('armF', 'armF', 3, fuzz, ...mitten([-30, -128], [-84, -104], 19, 1, true)),
    px(
      'trunk',
      'body',
      4,
      fuzz,
      pa(
        'base',
        'M-58 -38C-66 -96 -56 -150 -42 -178Q-30 -204 0 -206Q30 -204 42 -178C56 -150 66 -96 58 -38Q0 -26 -58 -38Z',
      ),
      sub(tuft('base', [-54, -96], [-74, -88], 3, 30), 0.45),
      sub(tuft('base', [54, -96], [74, -88], 3, 30), 0.45),
      sub(tuft('base', [-40, -168], [-58, -160], 3, 22), 0.45),
      sub(tuft('base', [40, -168], [58, -160], 3, 22), 0.45),
      ...scaleRows('second', 0, -54, 58, 22, 2, 22, { to: 'down', span: [0, 1], rim: 3 }),
      lw('M-44 -132Q-50 -104 -46 -80', 0.6),
      ln('M-8 -140Q4 -132 16 -140'),
    ),
    px('armN', 'armN', 6, fuzz, ...mitten([30, -128], [88, -150], 20, -1, true)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [-17, -164],
      [19, -164],
    ],
    size: 32,
    iris: 'second',
  },
  head: [0, -160],
  mouth: [4, -140],
  center: [0, -120],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['roots', 'legs', 'hands'],
  k: 0.68,
  dy: 0,
  hook: 'a tall furred body under a silver mitten-leaf rosette, crowned by a dominant glowing golden candle spike',
});

export default {
  provenance: provenance('content/families/mittenbud/brief.ts', 'P09', 1),
  arts: [mittenbud, mittenglow],
} satisfies FormArtModule;
