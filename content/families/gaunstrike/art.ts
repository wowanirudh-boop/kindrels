import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'gaunstrike';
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

/** A raptorial foreleg raised in the prayer stance: coxa, a spined leaf femur, a rod tibia forking into two zigzag prongs. */
function foreleg(dx: number, dy: number, sp = true) {
  const P = (x: number, y: number): XY => [x + dx, y + dy];
  const out = [
    ca('base', ...P(26, -148), ...P(48, -120), 8, 7),
    sub(lf('base', ...P(46, -118), ...P(90, -162), 20, -3), 0.45),
    ...claws('second', [P(58, -124), P(68, -134), P(78, -146)], 10, 10, 0.3),
    sub(ca('second', ...P(88, -160), ...P(98, -190), 6, 5.6), 0.45),
    zig([P(98, -190), P(88, -204), P(98, -214), P(88, -230)], 14, 11.5),
    zig([P(98, -190), P(114, -198), P(110, -212), P(126, -222)], 14, 11.5),
  ];
  if (sp) out.push(spark(...P(88, -236), 10), spark(...P(130, -226), 10));
  return out;
}

/** A thin walking leg with a high knee and a tarsal hook. */
const walk = (fill: 'base' | 'second', a: XY, b: XY, c: XY) =>
  jointLeg(fill, [a, b, c], 7.2, { hook: 'second' });

const gaunstrike = form({
  id: 'gaunstrike',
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
      ...walk('second', [-22, -86], [-72, -120], [-80, -4]),
      ...walk('second', [0, -88], [38, -122], [40, -4]),
    ),
    pc('armF', 'armF', 2, ...foreleg(-14, 8, false)),
    px(
      'tail',
      'tail1',
      2,
      {},
      pa('base', 'M0 -98C-30 -112 -80 -108 -118 -84C-124 -78 -120 -70 -112 -70C-74 -66 -30 -66 2 -78Z'),
      lw('M-30 -104Q-26 -86 -30 -70', 0.7),
      lw('M-58 -104Q-54 -86 -58 -68', 0.7),
      lw('M-86 -94Q-82 -82 -86 -70', 0.7),
    ),
    px(
      'wing',
      'wingF',
      3,
      { surface: 'gel', role: 'feature' },
      lf('accent', -2, -104, -114, -88, 24, 3),
      lw('M-6 -104L-104 -90', 0.6),
      lw('M-40 -108L-72 -94', 0.6),
    ),
    pc(
      'body',
      'body',
      4,
      ca('base', -4, -92, 30, -176, 11, 8),
      sub(lf('second', 6, -120, 28, -168, 12, -2), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...walk('base', [-12, -84], [-58, -118], [-62, -4]),
      ...walk('base', [6, -86], [50, -118], [56, -4]),
    ),
    px(
      'head',
      'head',
      6,
      {},
      ca('second', 34, -202, 4, -234, 5.6, 5.6),
      po('base', 10, -198, 76, -206, 48, -162),
      ...claws(
        'second',
        [
          [44, -168],
          [52, -168],
        ],
        11,
        95,
        0.3,
      ),
    ),
    px('armN', 'armN', 7, { role: 'hook' }, ...foreleg(0, 0)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [24, -196],
      [62, -202],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [44, -190],
  mouth: [48, -166],
  center: [-20, -110],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'raptorial forelegs raised in prayer, each spined femur ending in a forked zigzag lightning-rod tibia',
  k: 0.9,
  dx: -10,
  dy: -1,
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gaunstrike/brief.ts', 'P05', 1),
  arts: [gaunstrike],
} satisfies FormArtModule;
