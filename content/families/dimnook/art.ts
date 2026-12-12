import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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

/** Stage 1: a small ape standing upright, long arms hanging to its knees, a shaggy hood swept back. */
const dimnook = form({
  id: 'dimnook',
  family,
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...shag([-12, -150], [-42, -114], [-46, -62], 19, 30, false, 'extra')),
    pc('legsF', 'legBN', 2, ...shag([-14, -84], [-20, -50], [-26, -14], 22, 48, true)),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -2, -120, 38, 48, -6),
      fringe(-26, -92, -32, -66, 3, 30),
      fringe(14, -84, 14, -62, 3, 26),
      lw('M10 -150Q18 -124 12 -100', 0.6),
    ),
    pc('legs', 'legFN', 4, ...shag([6, -80], [18, -48], [8, -14], 24, 56)),
    px(
      'hood',
      'crest',
      5,
      { surface: 'fur', role: 'hook' },
      tuft('base', [10, -198], [-62, -196], 5, 58),
      fringe(-12, -166, -50, -146, 3, 30),
    ),
    pc(
      'arm',
      'armN',
      6,
      ...shag([20, -150], [48, -112], [54, -58], 20, 34, false),
      fringe(42, -122, 34, -92, 3, 22),
    ),
    px('head', 'head', 7, fur, ci('base', 22, -184, 32), ...face(36, -178, 0.95)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [30, -186],
      [48, -188],
    ],
    size: 20,
    iris: 'accent',
    lidFill: 'base',
  },
  head: [24, -182],
  mouth: [52, -164],
  center: [-2, -120],
  motion: motion('sway', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'hands', 'jaws'],
  hook: 'a small upright ape with a shaggy hood of fur swept back from the brow over the shoulders',
  batch: 'p03',
  dx: 2,
});

/** Stage 2: a hulking knuckle-walker, shoulders high, head low, its hood grown into a long mantle. */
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
      ...shag([40, -156], [50, -100], [50, -40], 28, 30, false, 'extra'),
      ...fist(52, 46, 34),
    ),
    pc('legsF', 'legBN', 2, ...shag([-76, -100], [-58, -62], [-86, -14], 26, 50, true, 'extra')),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -14, -120, 78, 56, -16),
      sub(el('base', 30, -160, 58, 46, -10), 0.5),
      fringe(-40, -78, -46, -52, 4, 44),
      fringe(10, -80, 8, -56, 3, 30),
    ),
    pc('legs', 'legFN', 4, ...shag([-56, -96], [-34, -58], [-60, -14], 30, 58)),
    px(
      'mantle',
      'crest',
      5,
      { surface: 'fur', role: 'hook' },
      tuft('base', [-30, -160], [-98, -96], 4, 50),
      sub(tuft('base', [0, -184], [-80, -134], 4, 50), 0.45),
      sub(tuft('base', [34, -204], [-40, -176], 3, 48), 0.45),
    ),
    pc(
      'arm',
      'armN',
      6,
      ...shag([66, -156], [84, -98], [86, -40], 32, 30, false),
      fringe(80, -120, 70, -84, 3, 30),
      ...fist(92, 56, 40),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 96, -152, 30),
      ...face(110, -144, 0.9),
      fringe(80, -176, 46, -186, 4, 30),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [104, -152],
      [120, -154],
    ],
    size: 20,
    iris: 'accent',
    lidFill: 'base',
    lid: 0.2,
  },
  head: [98, -150],
  mouth: [124, -130],
  center: [-10, -120],
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'hands', 'jaws'],
  hook: 'a hulking knuckle-walker whose shaggy hood has grown into a long mantle of locks over its high shoulders',
  batch: 'p03',
  k: 0.95,
  dx: -8,
});

export default {
  provenance: provenance('content/families/dimnook/brief.ts', 'p03', 2),
  arts: growingStages([dimnook, dimvault], ['dimhollow', 2, 0.931, -11, 0, 'm']),
} satisfies FormArtModule;
