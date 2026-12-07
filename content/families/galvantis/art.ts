import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'galvantis';
/** Electric yellow, slate-blue rods and legs, cyan glass, white spark. */
const palette = { base: '#F2CB2C', second: '#34466E', accent: '#8CEBFF', extra: '#F4FBFF' };
type XY = [number, number];

/** A zigzag rod: a polyline with mitred joins, half-width tapering from w0 to w1. */
function zig(pts: XY[], w0: number, w1: number, fill: 'second' | 'base' = 'second') {
  const l: number[] = [];
  const r: XY[] = [];
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (pts.length - 1)) / 2;
    const nx = (-(by - ay) / d) * w;
    const ny = ((bx - ax) / d) * w;
    l.push(Math.round(x + nx), Math.round(y + ny));
    r.unshift([Math.round(x - nx), Math.round(y - ny)]);
  });
  return po(fill, ...l, ...r.flat());
}

/** A four-point spark at a rod tip. */
const spark = (x: number, y: number, s: number) =>
  sub(
    po(
      'extra',
      x,
      y - s,
      x + s * 0.3,
      y - s * 0.3,
      x + s,
      y,
      x + s * 0.3,
      y + s * 0.3,
      x,
      y + s,
      x - s * 0.3,
      y + s * 0.3,
      x - s,
      y,
      x - s * 0.3,
      y - s * 0.3,
    ),
    0.4,
  );

/** A raptorial foreleg held forward: coxa, a spined femur, a rod tibia forking into two zigzag prongs. */
function foreleg(o: XY, dx: number, dy: number, sp = true) {
  const P = (x: number, y: number): XY => [o[0] + x + dx, o[1] + y + dy];
  const [a, b, c] = [P(26, 40), P(80, 18), P(104, 6)];
  const out = [
    ca('base', o[0], o[1], a[0], a[1], 12, 11),
    sub(lf('base', a[0], a[1], b[0], b[1], 30, -4), 0.45),
    ...claws('second', [P(44, 44), P(60, 38)], 13, 100, -0.2),
    sub(ca('second', b[0], b[1], c[0], c[1], 9, 8), 0.45),
    zig([c, P(122, -12), P(114, -28), P(132, -48)], 19, 14),
    zig([c, P(128, 18), P(132, 2), P(154, 2)], 19, 14),
  ];
  if (sp) out.push(spark(...P(134, -54), 14), spark(...P(160, 2), 13));
  return out;
}

const galvantis = form({
  id: 'galvantis',
  family,
  plan: 'mantid',
  cls: 'xl',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'second',
        [
          [-36, -104],
          [-66, -68],
          [-86, -6],
        ],
        9,
        { hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [-8, -108],
          [22, -74],
          [36, -6],
        ],
        9,
        { hook: 'second' },
      ),
    ),
    pc('armF', 'armF', 2, ...foreleg([10, -176], -18, -22, false)),
    px(
      'tail',
      'tail1',
      2,
      {},
      el('base', -60, -118, 64, 32, 14),
      sub(el('base', -102, -104, 26, 19, 14), 0.45),
      lw('M-60 -148Q-50 -118 -64 -88', 0.7),
      lw('M-84 -134Q-76 -112 -88 -90', 0.7),
      lw('M-34 -150Q-24 -122 -36 -94', 0.7),
    ),
    px(
      'wing',
      'wingF',
      3,
      { surface: 'gel', role: 'feature' },
      lf('accent', -12, -148, -122, -130, 40, 6),
      lw('M-16 -148L-110 -134', 0.6),
      lw('M-48 -154L-92 -120', 0.6),
      lw('M-74 -148L-102 -124', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      { role: 'feature' },
      sub(ca('second', 6, -180, -16, -246, 8, 7), 0.45),
      sub(ca('second', -12, -222, -34, -214, 7, 7), 0.45),
      spark(-18, -254, 14),
      ca('base', -20, -112, 24, -196, 24, 16),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...jointLeg(
        'base',
        [
          [-26, -104],
          [-50, -62],
          [-70, -6],
        ],
        10,
        { hook: 'second', knees: true },
      ),
      ...jointLeg(
        'base',
        [
          [4, -108],
          [40, -70],
          [62, -6],
        ],
        10,
        { hook: 'second', knees: true },
      ),
    ),
    px(
      'head',
      'head',
      6,
      {},
      ca('second', 44, -226, 66, -256, 7, 7),
      po('base', 14, -230, 94, -240, 60, -180),
      sub(po('second', 50, -202, 70, -202, 60, -180), 0.45),
      ...claws(
        'second',
        [
          [54, -186],
          [66, -186],
        ],
        12,
        90,
        0.3,
      ),
    ),
    px('armN', 'armN', 7, { role: 'hook' }, ...foreleg([18, -170], 0, 0)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [32, -226],
      [74, -232],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [52, -218],
  mouth: [58, -192],
  center: [-20, -130],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'raptorial forelegs held forward, ending in forked zigzag lightning-rod spikes',
  k: 0.75,
  dx: -23,
  dy: -2,
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/galvantis/brief.ts', 'P05', 1),
  arts: [galvantis],
} satisfies FormArtModule;
