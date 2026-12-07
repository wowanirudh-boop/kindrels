import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lf, lw, motion, pa, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'zoltspore';
/** Acid yellow-green flesh and warts, a violet cap, electric yellow sparks, dark plum gills. */
const palette = { base: '#B5C93A', second: '#7A3FA0', accent: '#FFE53B', extra: '#3E2450' };
const rd = (v: number) => Math.round(v * 10) / 10;

/** A spark: a zigzag bolt with mitred corners, half-width tapering from w0 to w1. */
function bolt(pts: [number, number][], w0: number, w1: number): Prim {
  const left: number[] = [];
  const right: number[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i] as [number, number];
    const [ax, ay] = pts[Math.max(0, i - 1)] as [number, number];
    const [bx, by] = pts[Math.min(n - 1, i + 1)] as [number, number];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (n - 1)) / 2;
    left.push(rd(x - ((by - ay) / l) * w), rd(y + ((bx - ax) / l) * w));
    right.unshift(rd(y - ((bx - ax) / l) * w));
    right.unshift(rd(x + ((by - ay) / l) * w));
  }
  return po('accent', ...left, ...right);
}


/** A wart: an acid bulb standing on the cap. */
const wart = (x: number, y: number, r: number) => sub(ci('base', x, y, r), 0.45);

/** A jointed arm: upper arm, forearm and a three-fingered hand (`dir` 1 reaches right). */
const arm = (sh: [number, number], elb: [number, number], wr: [number, number], dir: 1 | -1) => [
  ca('base', sh[0], sh[1], elb[0], elb[1], 11, 9.5),
  sub(ca('base', elb[0], elb[1], wr[0], wr[1], 9.5, 8.5), 0.45),
  sub(ci('base', wr[0], wr[1], 10), 0.45),
  ...claws(
    'base',
    [
      [wr[0] + dir * 6, wr[1] - 4],
      [wr[0] + dir * 7, wr[1] + 3],
      [wr[0] + dir * 3, wr[1] + 9],
    ],
    13,
    dir === 1 ? 30 : 150,
    dir * 0.35,
  ),
];

/** A leg with a broad foot, toe seams and two rootlet toes reaching into the ground. */
const leg = (hip: [number, number], knee: [number, number], ankle: [number, number], t: number) => [
  ...limb({ hip, knee, ankle, thigh: t, shin: t * 0.75, fill: 'base', foot: 'sole', toes: 3, footLen: t * 3 }),
  sub(lf('base', ankle[0] + t * 1.2, -6, ankle[0] + t * 2.6, -2, 10, 2), 0.4),
];

const zoltspore = form({
  id: 'zoltspore',
  family,
  batch: 'p16',
  plan: 'fungus',
  cls: 's',
  palette,
  pieces: [
    px('armF', 'armF', 1, { surface: 'matte' }, ...arm([-26, -92], [-54, -72], [-66, -46], -1)),
    pc('legsF', 'legFF', 1, ...leg([-26, -44], [-34, -26], [-30, -14], 15)),
    px('tail', 'tail1', 1, { surface: 'matte' }, lf('base', -40, -50, -76, -30, 20, 6), lw('M-50 -44L-62 -38', 0.6)),
    px(
      'body',
      'body',
      2,
      { surface: 'matte' },
      el('base', -4, -66, 46, 46),
      sub(el('base', 6, -56, 30, 30), 0.45),
      lw('M-8 -46Q6 -38 22 -46', 0.6),
      lw('M-4 -112Q-12 -92 -8 -76', 0.6),
    ),
    pc('legs', 'legFN', 3, ...leg([12, -42], [18, -24], [16, -14], 17)),
    px(
      'frill',
      'head',
      4,
      { surface: 'matte', role: 'feature' },
      pa(
        'extra',
        'M-34 -150Q-46 -132 -36 -112Q-30 -98 -16 -96Q-6 -88 6 -92Q20 -84 32 -92Q46 -88 54 -100Q68 -104 70 -120Q80 -134 72 -150Z',
      ),
      lw('M-22 -104L-26 -112', 0.6),
      lw('M44 -96L48 -104', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'matte' },
      el('base', 20, -128, 40, 32),
      sub(el('base', 46, -116, 16, 12), 0.45),
      lw('M30 -108Q42 -102 54 -110', 0.8),
    ),
    px(
      'cap',
      'crest',
      6,
      { surface: 'glossy' },
      wart(-50, -206, 12),
      wart(0, -226, 13),
      wart(50, -208, 11),
      pa('second', 'M-82 -150Q-84 -224 8 -228Q94 -222 96 -150Q60 -140 8 -144Q-40 -140 -82 -150Z'),
      sub(ci('base', -22, -192, 10), 0.45),
      sub(ci('base', 28, -186, 9), 0.45),
      sub(ci('base', 70, -170, 8), 0.45),
      sub(ci('base', -60, -168, 8), 0.45),
      lw('M-60 -148L-56 -156', 0.6),
      lw('M80 -148L76 -156', 0.6),
    ),
    px('arm', 'armN', 7, { surface: 'matte' }, ...arm([26, -92], [52, -72], [66, -50], 1)),
    px(
      'sparks',
      'crest',
      8,
      { surface: 'gel', role: 'hook' },
      bolt(
        [
          [88, -150],
          [108, -136],
          [98, -126],
          [122, -106],
        ],
        14,
        10,
      ),
      bolt(
        [
          [-76, -150],
          [-96, -136],
          [-86, -126],
          [-110, -106],
        ],
        14,
        10,
      ),
      bolt(
        [
          [70, -144],
          [78, -124],
          [70, -118],
          [80, -98],
        ],
        13,
        10,
      ),
      bolt(
        [
          [-56, -144],
          [-64, -124],
          [-56, -118],
          [-66, -98],
        ],
        13,
        10,
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [18, -132],
      [42, -132],
    ],
    size: 22,
    iris: 'second',
  },
  head: [20, -128],
  mouth: [44, -108],
  center: [-4, -66],
  motion: motion('sway', 'slam', 0.45, 0.03),
  anatomy: ['legs', 'roots', 'hands', 'jaws', 'tail'],
  hook: 'zigzag yellow sparks crackling from the gill frill under its violet cap',
  k: 0.95,
  dy: -2,
});

export default {
  provenance: provenance('content/families/zoltspore/brief.ts', 'p16', 1),
  arts: [zoltspore],
} satisfies FormArtModule;
