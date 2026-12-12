import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  earLeaf,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'glimbush';
/** Night indigo fur, a cream face and belly, star-gold dots and comet, lilac ears and pads. */
const palette = { base: '#2F3A7E', second: '#F3E6C8', accent: '#F5C842', extra: '#B9A2E8' };
type XY = [number, number];
type P3 = [number, number, number];
const fur = { surface: 'fur' } as const;
const stars = { kind: 'spots', fill: 'accent', n: 7, size: 0.07, seed: 3 } as const;

/** A long-fingered hand: palm at p, three fingers fanning around `ang` degrees, with lilac pads. */
const hand = (p: XY, len: number, ang: number) => {
  const out = [sub(el('base', p[0], p[1], 13, 10, ang), 0.5)];
  for (const d of [-28, 0, 28]) {
    const a = ((ang + d) * Math.PI) / 180;
    const tx = Math.round(p[0] + Math.cos(a) * len);
    const ty = Math.round(p[1] + Math.sin(a) * len);
    out.push(sub(ca('base', p[0], p[1], tx, ty, 7, 6), 0.45), sub(ci('extra', tx, ty, 7), 0.4));
  }
  return out;
};

/** The tail: a furred tube along `pts`, then a gold comet tuft streaming from a star at `tip`. */
const tail = (pts: P3[], tip: XY, spread: number) => {
  const end = pts[pts.length - 1] as P3;
  const [x, y] = tip;
  return [
    pa('base', tube(pts)),
    sub(tuft('accent', tip, [end[0], end[1]], 4, spread), 0.45),
    sub(
      po(
        'accent',
        x,
        y - 20,
        x + 7,
        y - 6,
        x + 20,
        y,
        x + 7,
        y + 6,
        x,
        y + 20,
        x - 7,
        y + 6,
        x - 20,
        y,
        x - 7,
        y - 6,
      ),
      0.4,
    ),
  ];
};

const glimbush = form({
  id: 'glimbush',
  family,
  plan: 'climber',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook' },
      ...tail(
        [
          [-40, -48, 12],
          [-86, -58, 11],
          [-110, -100, 10],
          [-104, -140, 9],
        ],
        [-64, -196],
        40,
      ),
    ),
    pc('earF', 'earF', 1, ...earLeaf('base', 'extra', [6, -172], [-30, -226], 40, -4)),
    pc('armF', 'armF', 1, ca('base', 10, -96, 22, -36, 11, 9), ...hand([24, -26], 26, 10)),
    px(
      'body',
      'body',
      3,
      { ...fur, marking: { ...stars, area: [0, 0, 0.6, 0.6] } },
      el('base', -12, -70, 50, 56, -10),
      sub(tuft('base', [-54, -50], [-70, -30], 3, 22), 0.45),
    ),
    pc('belly', 'body', 4, sub(el('second', 6, -60, 26, 36, -10), 0.4)),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-24, -54],
        knee: [10, -42],
        ankle: [-14, -14],
        thigh: 22,
        shin: 12,
        fill: 'base',
        foot: 'sole',
        footLen: 46,
        footFill: 'base',
        toes: 3,
      }),
    ),
    pc('arm', 'armN', 5, ca('base', 30, -100, 50, -38, 12, 10), ...hand([54, -26], 30, 6)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 44, -142, 50),
      mk(el('second', 58, -136, 40, 30)),
      ...muzzle('second', 86, -116, 18, 13, { nose: 'base', rot: -6 }),
      sub(tuft('base', [10, -110], [-6, -96], 3, 24), 0.45),
    ),
    pc('ear', 'earN', 7, ...earLeaf('base', 'extra', [26, -180], [10, -244], 42, 4)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [44, -146],
      [80, -148],
    ],
    size: 40,
    iris: 'accent',
  },
  head: [44, -142],
  mouth: [96, -110],
  center: [-8, -76],
  motion: motion('sway', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a long curling tail ending in a gold comet tuft; constellation dots on the fur',
  batch: 'P05',
  k: 0.92,
});

const glimseer = form({
  id: 'glimseer',
  family,
  plan: 'climber',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook' },
      ...tail(
        [
          [-24, -84, 12],
          [-80, -96, 11],
          [-114, -140, 10],
          [-116, -180, 9],
        ],
        [-82, -250],
        48,
      ),
    ),
    pc('earF', 'earF', 1, ...earLeaf('base', 'extra', [16, -222], [-20, -262], 34, -4)),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-6, -80],
        knee: [18, -50],
        ankle: [-6, -14],
        thigh: 18,
        shin: 13,
        fill: 'base',
        foot: 'sole',
        footLen: 50,
        footFill: 'base',
        toes: 3,
      }),
    ),
    pc('armF', 'armF', 2, ca('base', 14, -140, 46, -110, 11, 9), ...hand([52, -104], 26, 30)),
    px('body', 'body', 3, fur, el('base', 0, -110, 36, 56, -8)),
    pc('belly', 'body', 4, sub(el('second', 16, -100, 18, 38, -8), 0.4)),
    px(
      'cape',
      'crest',
      5,
      { ...fur, marking: { ...stars, n: 10, size: 0.06, seed: 5 }, role: 'feature' },
      pa(
        'base',
        'M36 -188C-10 -198 -62 -168 -70 -96C-60 -104 -50 -100 -46 -88C-38 -100 -28 -98 -24 -84C-18 -98 -6 -100 0 -90C4 -130 20 -160 36 -188Z',
      ),
      sub(tuft('extra', [-48, -98], [-54, -74], 3, 40), 0.45),
      lw('M-36 -160Q-46 -134 -50 -108', 0.7),
      lw('M-6 -170Q-20 -140 -24 -110', 0.7),
    ),
    pc(
      'legs',
      'legBN',
      6,
      ...limb({
        hip: [-14, -76],
        knee: [22, -50],
        ankle: [-12, -14],
        thigh: 22,
        shin: 13,
        fill: 'base',
        foot: 'sole',
        footLen: 54,
        footFill: 'base',
        toes: 3,
      }),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 36, -196, 40),
      mk(el('second', 50, -190, 32, 24)),
      ...muzzle('second', 76, -174, 16, 12, { nose: 'base', rot: -6 }),
    ),
    pc('ear', 'earN', 8, ...earLeaf('base', 'extra', [24, -228], [6, -274], 34, 4)),
    pc(
      'arm',
      'armN',
      9,
      ca('base', 26, -142, 96, -146, 12, 10),
      sub(ca('base', 96, -146, 110, -196, 10, 9), 0.45),
      ...hand([112, -204], 30, -80),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [38, -200],
      [66, -202],
    ],
    size: 32,
    iris: 'accent',
  },
  head: [36, -196],
  mouth: [86, -170],
  center: [-6, -110],
  motion: motion('sway', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a tail arcing overhead to a large gold comet, a starry cape of shoulder fur',
  batch: 'P05',
  k: 0.86,
  dx: 6,
});

export default {
  provenance: provenance('content/families/glimbush/brief.ts', 'P05', 1),
  arts: growingStages([glimbush, glimseer], ['glimhedge', 4, 1, 6, 0, 'm']),
} satisfies FormArtModule;
