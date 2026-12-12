import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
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
  tube,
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
    sub(ca('second', ...P(88, -160), ...P(98, -190), 6.2, 6), 0.45),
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
    // Threat display: both glassy wings fanned up behind, each crossed by a dark lightning vein.
    px(
      'wing',
      'wingF',
      2,
      { surface: 'gel', role: 'feature' },
      lf('accent', -4, -118, -58, -222, 28, 10),
      lf('accent', -10, -110, -116, -180, 30, -8),
      lw('M-8 -124L-28 -158L-20 -170L-46 -206', 0.9),
      lw('M-14 -116L-54 -132L-60 -146L-102 -168', 0.9),
    ),
    // A plump segmented abdomen, slate below, its tip curled up.
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        tube([
          [2, -94, 16],
          [-36, -96, 22],
          [-76, -94, 21],
          [-108, -104, 15],
          [-118, -122, 9],
          [-120, -134, 3],
        ]),
      ),
      // Overlapping abdominal segments, each with a fine seam, from the tip forward.
      sub(el('base', -100, -108, 15, 14, -40), 0.5),
      sub(el('base', -76, -96, 17, 20, -8), 0.5),
      sub(el('base', -50, -96, 17, 21, 0), 0.5),
      sub(el('base', -24, -96, 16, 20, 4), 0.5),
    ),
    pc(
      'body',
      'body',
      4,
      ca('base', -4, -92, 30, -172, 15, 11),
      sub(lf('second', 2, -112, 30, -170, 13, -3), 0.45),
      lw('M-8 -100Q2 -96 12 -102', 0.7),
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
      ca('second', 30, -214, 2, -244, 6, 6),
      ca('second', 50, -216, 44, -250, 6, 6),
      pa('base', 'M2 -206Q40 -232 90 -214Q82 -186 54 -152Q46 -146 40 -152Q12 -178 2 -206Z'),
      sub(po('second', 34, -168, 58, -170, 46, -150), 0.45),
      ...claws(
        'second',
        [
          [40, -156],
          [52, -156],
        ],
        12,
        95,
        0.3,
      ),
    ),
    px('armN', 'armN', 7, { role: 'hook' }, ...foreleg(0, 0)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [22, -204],
      [70, -208],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [44, -190],
  mouth: [46, -156],
  center: [-20, -110],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'raptorial forelegs raised in prayer, each spined femur ending in a forked zigzag lightning-rod tibia',
  k: 0.88,
  dx: -10,
  dy: -1,
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gaunstrike/brief.ts', 'P05', 1),
  arts: growingStages(
    [gaunstrike],
    ['knucklash', 2, 0.9855, 4, -1, 'm'],
    ['gauntick', 2, 0.9953, 6, -1, 'xs'],
  ),
} satisfies FormArtModule;
