import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, el, form, lf, lw, motion, pa, po, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'zoltpillar';
/** Amber-gold silky hair, dark umber crest streak, head and legs, electric-yellow tips, violet spines. */
const palette = { base: '#E3A23C', second: '#4B2A26', accent: '#FFEE55', extra: '#8C46C0' };
const rd = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** A spark snapping off a hair tip: a short zigzag with mitred corners, tapering from w0 to w1. */
function zig(pts: XY[], w0: number, w1: number): Prim {
  const L: number[] = [];
  const R: number[] = [];
  const n = pts.length;
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    L.push(rd(x - ((by - ay) / l) * w), rd(y + ((bx - ax) / l) * w));
    R.unshift(rd(x + ((by - ay) / l) * w), rd(y - ((bx - ax) / l) * w));
  });
  return sub(po('accent', ...L, ...R), 0.4);
}

/** A crest lock: a long swept hair lock with a dark core streak and an electric-yellow tip. */
function lock(b: XY, t: XY, s: number): Prim[] {
  const at = (f: number): XY => [rd(b[0] + (t[0] - b[0]) * f), rd(b[1] + (t[1] - b[1]) * f)];
  return [
    sub(lf('base', b[0], b[1], t[0], t[1], s, -3), 0.45),
    sub(lf('second', ...at(0.12), ...at(0.84), rd(s * 0.36), -2), 0.4),
    sub(tuft('accent', at(0.7), at(1.08), 3, rd(s * 0.5)), 0.4),
  ];
}

/** A silky flank lock swept back along the coat. */
const flank = (b: XY, t: XY, s: number) => sub(tuft('base', b, t, 3, s), 0.45);

/** A stubby dark proleg peeking under the fringe. */
const proleg = (x: number) => ca('second', x, -20, x - 3, -6, 7, 6.5);

const zoltpillar = form({
  id: 'zoltpillar',
  family,
  batch: 'T23d',
  plan: 'myriapod',
  cls: 's',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, { surface: 'matte' }, proleg(-52), proleg(-16), proleg(20)),
    px(
      'tailTuft',
      'tail1',
      2,
      { surface: 'fur' },
      tuft('base', [-80, -64], [-128, -98], 4, 36),
      sub(tuft('second', [-90, -76], [-124, -98], 3, 16), 0.4),
    ),
    px(
      'coat',
      'body',
      3,
      { surface: 'fur' },
      // The silky teardrop: a high round dome over the head, tapering back into the tail.
      pa(
        'base',
        'M78 -14C98 -46 92 -100 50 -122C14 -140 -36 -124 -66 -100C-84 -86 -98 -78 -108 -74C-100 -56 -92 -36 -82 -22Q-72 -6 -58 -14Q-44 -2 -30 -12Q-14 -2 2 -12Q18 -2 34 -12Q50 -2 64 -12Q72 -6 78 -14Z',
      ),
      // The dark crest streak along the ridge.
      sub(lf('second', 70, -94, -96, -82, 24, 16), 0.45),
      lw('M66 -74Q40 -64 22 -36', 0.7),
      lw('M34 -84Q2 -76 -14 -44', 0.7),
      lw('M0 -86Q-34 -76 -50 -46', 0.7),
      lw('M-36 -84Q-66 -74 -78 -48', 0.7),
      lw('M74 -44Q56 -32 50 -18', 0.6),
    ),
    px(
      'spines',
      'body',
      4,
      { surface: 'glossy', role: 'feature' },
      lf('extra', -74, -50, -120, -50, 12, 2),
      lf('extra', -66, -30, -110, -18, 12, 2),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'glossy' },
      ca('second', 70, -18, 80, -7, 6, 5.5),
      el('second', 84, -30, 22, 20, 10),
      sub(el('second', 98, -16, 9, 8, 30), 0.45),
    ),
    px(
      'crest',
      'crest',
      6,
      { surface: 'fur', role: 'hook' },
      ...lock([-30, -110], [-118, -126], 30),
      ...lock([8, -120], [-82, -150], 34),
      ...lock([48, -108], [-40, -160], 36),
      zig(
        [
          [-44, -158],
          [-58, -170],
          [-48, -178],
          [-64, -194],
        ],
        12,
        10,
      ),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [82, -38],
      [96, -32],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [84, -30],
  mouth: [100, -14],
  center: [-10, -60],
  motion: motion('slither', 'strike', 0.55, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a teardrop of amber-gold hair swept into a dark crest whose locks crackle with electric-yellow tips',
  dx: 10,
});

export default {
  provenance: provenance('content/families/zoltpillar/brief.ts', 'T23d', 3),
  arts: [zoltpillar],
} satisfies FormArtModule;
