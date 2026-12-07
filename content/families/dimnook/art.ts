import type { FormArtModule } from '../../../src/contracts/art';
import { ci, el, form, limb, ln, lw, motion, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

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
      ...shag([16, -176], [42, -112], [56, -38], 26, 30, false, 'extra'),
      ...fist(58, 46, 34),
    ),
    pc('legsF', 'legBN', 2, ...shag([-52, -96], [-20, -66], [-48, -14], 26, 52, true, 'extra')),
    px(
      'mantle',
      'crest',
      4.5,
      { surface: 'fur', role: 'hook' },
      tuft('extra', [-50, -142], [-82, -30], 3, 46),
      sub(tuft('extra', [-24, -170], [-60, -62], 3, 46), 0.45),
      sub(tuft('extra', [4, -190], [-30, -100], 3, 44), 0.45),
      sub(tuft('extra', [32, -200], [4, -136], 3, 38), 0.45),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      el('base', -4, -136, 44, 66, -42),
      fringe(-34, -96, -44, -68, 4, 40),
      fringe(28, -110, 26, -84, 3, 30),
      lw('M24 -164Q40 -140 30 -114', 0.6),
    ),
    pc('legs', 'legFN', 5, ...shag([-30, -92], [10, -62], [-14, -14], 30, 60)),
    pc(
      'arm',
      'armN',
      6,
      ...shag([46, -176], [92, -122], [102, -38], 30, 30, false),
      fringe(86, -134, 74, -96, 3, 32),
      ...fist(108, 52, 38),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 80, -194, 30),
      ...face(94, -186, 0.9),
      fringe(62, -216, 24, -228, 4, 34),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [88, -194],
      [104, -196],
    ],
    size: 20,
    iris: 'accent',
    lidFill: 'base',
    lid: 0.2,
  },
  head: [82, -192],
  mouth: [108, -172],
  center: [-6, -130],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'hands', 'jaws'],
  hook: 'the shaggy hood grown into long mantle locks hanging from the shoulders towards the ground',
  batch: 'p03',
  k: 0.95,
  dx: -6,
});

export default {
  provenance: provenance('content/families/dimnook/brief.ts', 'p03', 1),
  arts: [dimnook, dimvault],
} satisfies FormArtModule;
