import type { FormArtModule } from '../../../src/contracts/art';
import { ci, el, form, limb, ln, lw, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'dimnook';
/** Indigo-charcoal shag, a pale lavender mask and palms, lamp-gold eyes, deep shadow. */
const palette = { base: '#3E3A66', second: '#DAD5E6', accent: '#F2B84B', extra: '#25223F' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/** A shaggy limb: haunch, shin and a pale flat sole (foot) or palm (hand) with toe seams. */
const shag = (
  hip: XY,
  knee: XY,
  ankle: XY,
  t: number,
  len: number,
  haunch = true,
  fill: 'base' | 'extra' = 'base',
) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t * 0.8,
    shin: t * 0.62,
    fill,
    foot: 'sole',
    footFill: 'second',
    footLen: len,
    toes: 3,
    haunch,
  });

/** A fringe of shag hanging from a limb or the body. */
const fringe = (x: number, y: number, tx: number, ty: number, n: number, w: number) =>
  sub(tuft('base', [x, y], [tx, ty], n, w), 0.45);

/** A shag mantle: an outer edge of swept-back pointed locks along `edge`, ragged at the hem. */
function mantle(edge: XY[], c: XY, inner: string) {
  const R = Math.round;
  let d = `M${edge[0]?.[0]} ${edge[0]?.[1]}`;
  for (let i = 1; i < edge.length; i++) {
    const [ax, ay] = edge[i - 1] as XY;
    const [bx, by] = edge[i] as XY;
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const l = Math.hypot(mx - c[0], my - c[1]);
    const ox = ((mx - c[0]) / l) * 14 + (bx - ax) * 0.25;
    const oy = ((my - c[1]) / l) * 14 + (by - ay) * 0.25;
    d += `Q${R(mx)} ${R(my)} ${R(mx + ox)} ${R(my + oy)}L${bx} ${by}`;
  }
  return `${d}${inner}Z`;
}

/** A knuckled fist resting on the ground: a pale-backed fist with knuckle seams. */
const fist = (x: number, w: number, h: number) => [
  sub(el('base', x, -h / 2 - 1, w / 2, h / 2), 0.5),
  sub(el('second', x + w * 0.22, -h * 0.42, w * 0.3, h * 0.3), 0.45),
  lw(`M${x + w * 0.1} ${-h + 4}L${x + w * 0.12} -6`, 0.6),
  lw(`M${x - w * 0.12} ${-h + 3}L${x - w * 0.1} -5`, 0.6),
];

/** The pale mask face with a brow fringe, a broad nose and a sly mouth line. */
const face = (cx: number, cy: number, s: number) => [
  sub(el('second', cx, cy, 24 * s, 22 * s, -6), 0.5),
  sub(el('extra', cx + 16 * s, cy + 2 * s, 7 * s, 6 * s), 0.4),
  ln(`M${cx + 2 * s} ${cy + 14 * s}Q${cx + 12 * s} ${cy + 18 * s} ${cx + 22 * s} ${cy + 10 * s}`),
  fringe(cx - 22 * s, cy - 24 * s, cx + 26 * s, cy - 16 * s, 4, 24 * s),
];

const dimnook = form({
  id: 'dimnook',
  family,
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...shag([-6, -136], [-40, -100], [-30, -54], 18, 30, false, 'extra')),
    pc('legsF', 'legBN', 2, ...shag([-30, -74], [-10, -48], [-30, -14], 22, 50, true, 'extra')),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -4, -106, 46, 50, -18),
      fringe(-30, -84, -40, -58, 3, 34),
      fringe(10, -70, 8, -48, 3, 30),
      lw('M-6 -130Q4 -110 0 -92', 0.6),
    ),
    pc('legs', 'legFN', 4, ...shag([-8, -70], [20, -44], [2, -14], 24, 58)),
    px(
      'hood',
      'crest',
      5,
      { surface: 'fur', role: 'hook' },
      tuft('base', [16, -176], [-56, -178], 5, 62),
      fringe(-10, -150, -52, -132, 3, 30),
    ),
    pc(
      'arm',
      'armN',
      6,
      ...shag([26, -132], [54, -86], [64, -26], 19, 36, false),
      fringe(50, -96, 42, -66, 3, 22),
    ),
    px('head', 'head', 7, fur, ci('base', 40, -162, 36), ...face(56, -154, 1)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [48, -162],
      [66, -164],
    ],
    size: 20,
    iris: 'accent',
    lidFill: 'base',
  },
  head: [42, -160],
  mouth: [70, -140],
  center: [-4, -106],
  motion: motion('sway', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'hands', 'jaws'],
  hook: 'a shaggy hood of fur swept back from the brow over the shoulders',
  batch: 'p03',
  k: 1,
  dx: 6,
});

const dimvault = form({
  id: 'dimvault',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...shag([10, -172], [22, -112], [40, -36], 26, 30, false, 'extra'),
      ...fist(42, 46, 34),
    ),
    pc('legsF', 'legBN', 2, ...shag([-54, -80], [-30, -52], [-50, -14], 26, 54, true, 'extra')),
    px(
      'mantle',
      'crest',
      3,
      { surface: 'fur', role: 'hook' },
      pa(
        'extra',
        mantle(
          [
            [66, -186],
            [30, -208],
            [-14, -210],
            [-56, -194],
            [-88, -160],
            [-106, -114],
            [-114, -60],
            [-112, -4],
          ],
          [-10, -110],
          'L-100 -24L-92 -2L-80 -24L-70 -4L-60 -30L-56 -12L-56 -64C-50 -120 -10 -168 40 -168',
        ),
      ),
      lw('M-60 -184Q-90 -130 -98 -40', 0.6),
      lw('M-24 -200Q-56 -150 -74 -76', 0.6),
      lw('M14 -204Q-18 -170 -36 -120', 0.6),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa(
        'base',
        'M62 -146C74 -190 22 -212 -22 -196C-62 -180 -78 -132 -70 -92C-62 -62 -22 -56 10 -64C42 -76 56 -110 62 -146Z',
      ),
      fringe(-30, -76, -38, -48, 4, 40),
      fringe(24, -84, 20, -58, 3, 30),
      lw('M30 -160Q44 -132 34 -104', 0.6),
    ),
    pc('legs', 'legFN', 5, ...shag([-28, -78], [2, -50], [-16, -14], 30, 62)),
    pc(
      'arm',
      'armN',
      6,
      ...shag([44, -170], [92, -116], [100, -38], 30, 30, false),
      fringe(84, -128, 72, -90, 3, 32),
      ...fist(104, 52, 38),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 72, -150, 32),
      ...face(86, -142, 0.92),
      fringe(52, -176, 26, -194, 3, 28),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -150],
      [96, -152],
    ],
    size: 20,
    iris: 'accent',
    lidFill: 'base',
    lid: 0.2,
  },
  head: [74, -148],
  mouth: [102, -128],
  center: [-6, -120],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'hands', 'jaws'],
  hook: 'the shaggy hood grown into a long mantle sweeping from the brow to the ground',
  batch: 'p03',
  k: 0.93,
  dx: -2,
});

export default {
  provenance: provenance('content/families/dimnook/brief.ts', 'p03', 1),
  arts: [dimnook, dimvault],
} satisfies FormArtModule;
