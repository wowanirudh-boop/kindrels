import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lf, lw, mk, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'whorlip';
/** Violet shell, acid-green foot (the poison cue), pale lime bubbles and lip, dark plum bands. */
const palette = { base: '#7A4FA0', second: '#A8D83C', accent: '#E8F6B4', extra: '#3E2558' };
const r = (v: number) => Math.round(v);
const P = (x: number, y: number) => `${r(x)} ${r(y)}`;
type XY = [number, number];

/** A log spiral around (cx, cy) ending at radius R, angle a1 (radians); f scales the radius. */
function spiral(cx: number, cy: number, R: number, a1: number, turns: number, f = 1, n = 30) {
  const b = Math.log(2.6) / (2 * Math.PI);
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a1 - (turns * 2 * Math.PI * (n - i)) / n;
    const rr = R * f * Math.exp(b * (a - a1));
    pts.push(P(cx + rr * Math.cos(a), cy + rr * Math.sin(a)));
  }
  return pts;
}

/** Drip-shaped papillae standing on the foot: rounded drops leaning back. */
const drips = (pts: [number, number, number][]) =>
  pts.map(([x, y, s]) =>
    sub(
      pa(
        'second',
        `M${P(x - s, y)}C${P(x - s, y - s * 1.2)} ${P(x - s * 0.6, y - s * 1.6)} ${P(x - s * 0.9, y - s * 2.2)}C${P(x + s * 0.4, y - s * 1.8)} ${P(x + s * 1.1, y - s)} ${P(x + s, y)}Z`,
      ),
      0.45,
    ),
  );
/** Pale bubble spots (one mark): [x, y, radius]. */
const bubbles = (pts: [number, number, number][]) =>
  mk(
    pa(
      'accent',
      pts
        .map(
          ([x, y, s]) =>
            `M${P(x - s, y)}C${P(x - s, y - s * 1.3)} ${P(x + s, y - s * 1.3)} ${P(x + s, y)}C${P(x + s, y + s * 1.3)} ${P(x - s, y + s * 1.3)} ${P(x - s, y)}Z`,
        )
        .join(''),
    ),
  );

/** An eye stalk from the head to (x, y) with a dark knob; the eye sits on the knob. */
const stalk = (x0: number, y0: number, x: number, y: number, rw: number) => [
  ca('second', x0, y0, x, y, rw, rw * 0.9),
  sub(ci('extra', x, y, rw * 1.3), 0.4),
];

/* Stage 1: a moon snail. A globe shell with a low spire on a broad foot. */
const sx = -22;
const sy = -116;
const whorlip = form({
  id: 'whorlip',
  family,
  plan: 'shelled',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('stalkF', 'earF', 1, ...stalk(84, -56, 94, -118, 7)),
    px(
      'shell',
      'body',
      2,
      { role: 'hook' },
      ci('base', -12, -102, 82),
      pa('base', 'M-66 -156C-72 -176 -60 -190 -46 -188L-36 -168Z'),
      mk(
        pa(
          'extra',
          `M${spiral(sx, sy, 76, 1.2, 0.8, 1).join('L')}L${spiral(sx, sy, 76, 1.2, 0.8, 0.72).reverse().join('L')}Z`,
        ),
      ),
      lw(`M${spiral(sx, sy, 80, 1.2, 1.8).join('L')}`, 1),
      lw(`M${spiral(sx, sy, 62, 1.6, 0.5).join('L')}`, 0.6),
      lw(
        [-160, -120, -80, -40, 0]
          .map((a) => {
            const t = (a * Math.PI) / 180;
            return `M${P(-12 + 66 * Math.cos(t), -102 + 66 * Math.sin(t))}L${P(-12 + 80 * Math.cos(t), -102 + 80 * Math.sin(t))}`;
          })
          .join(''),
        0.5,
      ),
      sub(el('accent', 54, -54, 14, 28, -24), 0.5),
    ),
    px(
      'foot',
      'tail1',
      3,
      { surface: 'gel', role: 'feature' },
      pa(
        'second',
        'M-124 -4C-120 -22 -98 -30 -76 -32C-40 -40 0 -38 34 -38C60 -54 88 -66 106 -58C124 -46 124 -20 112 -4Q0 6 -124 -4Z',
      ),
      ...drips([
        [-92, -28, 7],
        [-58, -34, 8],
        [-22, -34, 8],
        [14, -34, 7],
      ]),
      bubbles([
        [-96, -14, 6],
        [-40, -18, 7],
        [18, -16, 6],
        [66, -22, 5],
      ]),
      lw('M-110 -10Q0 -2 106 -12', 0.6),
    ),
    pc(
      'siphon',
      'crest',
      4,
      ca('second', 56, -60, 86, -98, 12, 10),
      sub(el('extra', 88, -101, 11, 8, -50), 0.4),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'gel' },
      ...stalk(98, -48, 118, -110, 7),
      el('second', 104, -34, 24, 20, -10),
      lf('second', 116, -22, 140, -6, 12, 3),
      lw('M110 -28Q120 -26 126 -30', 0.7),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [94, -120],
      [120, -112],
    ],
    size: 20,
  },
  head: [104, -60],
  mouth: [126, -28],
  center: [-12, -102],
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'noLegs'],
  hook: 'a violet globe shell whose dark band winds out with the whorls',
  k: 0.9,
  dx: -2,
});

/* Stage 2: a cone snail. A long spired cone shell on its back, a raised siphon, a venom harpoon. */
const A: XY = [-118, -170];
const B: XY = [92, -44];
const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
const D: XY = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
/** A point in the cone's frame: u along the axis (0 = spire apex, 1 = front), v across (+ = down). */
const C = (u: number, v: number) => P(A[0] + D[0] * L * u - D[1] * v, A[1] + D[1] * L * u + D[0] * v);
const w = 70;
const cone = `M${C(0, 0)}L${C(0.06, -w * 0.3)}L${C(0.1, -w * 0.36)}L${C(0.14, -w * 0.66)}L${C(0.19, -w * 0.72)}Q${C(0.24, -w * 1.04)} ${C(0.32, -w)}L${C(0.96, -w * 0.3)}Q${C(1.04, 0)} ${C(0.96, w * 0.28)}L${C(0.32, w)}Q${C(0.24, w * 1.04)} ${C(0.19, w * 0.72)}L${C(0.14, w * 0.66)}L${C(0.1, w * 0.36)}L${C(0.06, w * 0.3)}Z`;
const venowhorl = form({
  id: 'venowhorl',
  family,
  plan: 'shelled',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('stalkF', 'earF', 1, ...stalk(84, -54, 96, -122, 7.5)),
    px(
      'foot',
      'tail1',
      2,
      { surface: 'gel', role: 'feature' },
      pa(
        'second',
        'M-116 -4C-114 -18 -100 -28 -76 -30C-20 -36 50 -40 92 -44C118 -40 120 -20 108 -4Q0 6 -116 -4Z',
      ),
      ...drips([[-98, -24, 7]]),
      bubbles([
        [-74, -18, 6],
        [-20, -24, 7],
        [36, -20, 6],
      ]),
      lw('M-100 -10Q0 -2 100 -12', 0.6),
    ),
    px(
      'shell',
      'body',
      3,
      {
        role: 'hook',
        marking: {
          kind: 'bands',
          fill: 'extra',
          n: 4,
          size: 0.07,
          angle: Math.round((Math.atan2(D[1], D[0]) * 180) / Math.PI),
          area: [0.25, 0, 1, 1],
        },
      },
      pa('base', cone),
      lw(`M${C(0.1, -w * 0.3)}L${C(0.1, w * 0.3)}M${C(0.16, -w * 0.55)}L${C(0.16, w * 0.55)}`, 0.7),
      lw(`M${C(0.22, -w * 0.68)}Q${C(0.25, 0)} ${C(0.22, w * 0.68)}`, 0.9),
      sub(
        pa(
          'accent',
          `M${C(0.7, w * 0.6)}Q${C(0.86, w * 0.46)} ${C(0.97, w * 0.24)}L${C(0.9, 0.04 * w)}Q${C(0.82, w * 0.3)} ${C(0.7, w * 0.36)}Z`,
        ),
        0.45,
      ),
    ),
    pc(
      'siphon',
      'armN',
      4,
      pa(
        'second',
        tube([
          [70, -60, 11],
          [82, -100, 10],
          [80, -136, 9],
          [96, -156, 9],
        ]),
      ),
      sub(el('extra', 100, -160, 11, 8, -40), 0.4),
    ),
    px(
      'harpoon',
      'jaw',
      5,
      { role: 'feature', surface: 'gel' },
      ca('second', 112, -30, 146, -46, 9, 7),
      sub(pa('extra', 'M140 -52L172 -52L150 -42L158 -32L138 -38Z'), 0.5),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'gel' },
      ...stalk(96, -46, 120, -114, 7.5),
      el('second', 100, -32, 24, 20, -10),
      lw('M110 -26Q118 -28 122 -34', 0.7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [96, -124],
      [122, -116],
    ],
    size: 22,
  },
  head: [100, -60],
  mouth: [160, -46],
  center: [-10, -100],
  motion: motion('breathe', 'strike', 0.3, 0.02),
  anatomy: ['shell', 'noLegs', 'stinger'],
  hook: 'a long violet cone shell with a stepped spire and dark spiral bands',
  k: 0.82,
  dx: -18,
});

export default {
  provenance: provenance('content/families/whorlip/brief.ts', 'pilot-b', 1),
  arts: growingStages([whorlip, venowhorl], ['whorlshell', 18, 0.9445, 2, -1, 'm']),
} satisfies FormArtModule;
