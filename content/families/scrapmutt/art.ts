import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  earLeaf,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'scrapmutt';
/** Steel blue-grey wire coat, cream beard, brass rivets, charcoal nose and claws. */
const palette = { base: '#7D8DA0', second: '#EFE4CB', accent: '#C9A040', extra: '#3B3F4C' };
const fur = { surface: 'fur' } as const;
const metal = { surface: 'metal', role: 'hook' } as const;

type XY = [number, number];

/** A wiry body: a back line from rump to chest, then a spiky fringe back along the belly. */
function wiry(back: string, x0: number, x1: number, y: number, n: number, drop: number): string {
  const step = (x1 - x0) / n;
  let d = `M${x0} ${y}${back}`;
  for (let i = n - 1; i >= 0; i--) {
    const x = x0 + i * step;
    d += `L${x + step * 0.4} ${y + drop}L${x} ${y}`;
  }
  return `${d}Z`;
}

/** Steel-wool curl seams. */
const curls = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y}Q${x} ${y - r} ${x + r} ${y}`, 0.6));

/** A domed brass rivet boss with a ring seam. */
const boss = ([x, y]: XY, r: number) => [
  ci('accent', x, y, r),
  sub(ci('accent', x + r * 0.12, y - r * 0.1, r * 0.58), 0.4),
];

/** A bevelled plate: a straight-edged trapezoid with an inner bevel face. */
const plate = ([x, y]: XY, w: number, h: number, lean = 0) => [
  po('accent', x - w, y + h * 0.4, x - w * 0.5 + lean, y - h, x + w * 0.3 + lean, y - h, x + w, y + h * 0.4),
  sub(
    po(
      'accent',
      x - w * 0.5,
      y + h * 0.1,
      x - w * 0.25 + lean,
      y - h * 0.6,
      x + w * 0.12 + lean,
      y - h * 0.6,
      x + w * 0.5,
      y + h * 0.1,
    ),
    0.4,
  ),
];

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, haunch = true) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', haunch, toes: 3, claws: 'extra' });

const scrapmutt = form({
  id: 'scrapmutt',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([20, -64], [24, -38], [24, -16], 14, 11),
      ...leg([-66, -66], [-72, -40], [-68, -16], 16, 11),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      lf('base', -82, -124, -104, -176, 22, -4),
      sub(tuft('base', [-96, -160], [-108, -186], 3, 14, false), 0.45),
    ),
    px(
      'spine',
      'body',
      3,
      metal,
      ...boss([-62, -142], 15),
      ...boss([-26, -152], 17),
      ...boss([12, -148], 15),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa('base', wiry('C-104 -100 -96 -136 -50 -138C-10 -146 30 -140 50 -110L52 -66', -90, 52, -66, 6, 14)),
      ...curls([
        [-62, -110, 9],
        [-30, -118, 10],
        [4, -114, 9],
        [-44, -88, 9],
        [-10, -90, 9],
      ]),
    ),
    px(
      'legs',
      'legFN',
      5,
      fur,
      ...leg([34, -70], [40, -40], [38, -16], 15, 12),
      ...leg([-50, -76], [-58, -42], [-52, -16], 18, 12),
    ),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [50, -172], [38, -222], 26, -3)),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 64, -142, 44),
      sub(tuft('base', [46, -110], [30, -84], 4, 34, false), 0.45),
      ...muzzle('second', 100, -128, 28, 20, { nose: 'extra', rot: -4, mouth: false }),
    ),
    px(
      'beard',
      'head',
      8,
      { surface: 'fur', role: 'feature' },
      sub(tuft('second', [96, -116], [92, -84], 5, 36), 0.45),
      lw('M120 -122Q108 -114 94 -118', 0.7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [66, -150],
      [88, -152],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [64, -142],
  mouth: [116, -118],
  center: [-18, -100],
  motion: motion('bob', 'lunge', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'three domed brass rivet bosses with ring seams standing up along the spine of a wiry steel-grey terrier',
  k: 0.98,
  dx: -2,
});

const stampmutt = form({
  id: 'stampmutt',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([30, -112], [40, -66], [36, -16], 14, 10),
      ...leg([-78, -114], [-70, -66], [-58, -16], 17, 10),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      lf('base', -86, -146, -112, -196, 20, -4),
      sub(tuft('base', [-104, -182], [-118, -206], 3, 14, false), 0.45),
    ),
    px(
      'spine',
      'body',
      3,
      metal,
      ...boss([-74, -152], 13),
      ...boss([-44, -164], 14),
      ...boss([-12, -168], 15),
      ...boss([20, -168], 14),
      ...boss([48, -164], 13),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa(
        'base',
        wiry(
          'C-104 -132 -92 -158 -54 -160C-14 -166 36 -168 60 -150C76 -136 70 -116 62 -100',
          -88,
          62,
          -100,
          6,
          14,
        ),
      ),
      ...curls([
        [-66, -136, 9],
        [-32, -144, 10],
        [4, -146, 10],
        [36, -138, 9],
        [-46, -116, 9],
        [-10, -120, 9],
      ]),
    ),
    px(
      'legs',
      'legFN',
      5,
      fur,
      ...leg([46, -116], [66, -72], [74, -16], 15, 11),
      ...leg([-62, -120], [-52, -70], [-80, -16], 19, 11),
    ),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [74, -200], [66, -244], 24, -3)),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 86, -176, 34),
      sub(tuft('base', [66, -152], [52, -126], 4, 28, false), 0.45),
      ...muzzle('second', 124, -164, 30, 17, { nose: 'extra', rot: -6, mouth: false }),
    ),
    px(
      'beard',
      'head',
      8,
      { surface: 'fur', role: 'feature' },
      sub(tuft('second', [118, -154], [112, -120], 5, 34), 0.45),
      lw('M146 -160Q132 -152 116 -156', 0.7),
    ),
    px(
      'brows',
      'head',
      9,
      { surface: 'fur', role: 'feature' },
      sub(tuft('base', [94, -198], [124, -210], 3, 12, false), 0.45),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [92, -184],
      [112, -186],
    ],
    size: 22,
    iris: 'accent',
    lid: 0.15,
  },
  head: [86, -176],
  mouth: [140, -154],
  center: [-10, -130],
  motion: motion('bob', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'five ringed brass rivet bosses from neck to tail along a lean, striding wire-coated dog',
  k: 0.86,
  dx: -10,
});

const sentrymutt = form({
  id: 'sentrymutt',
  family,
  plan: 'quadruped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      fur,
      ...leg([26, -84], [32, -48], [30, -16], 20, 16),
      ...leg([-78, -86], [-84, -48], [-76, -16], 22, 15),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      lf('base', -96, -112, -118, -150, 22, -4),
      sub(tuft('base', [-110, -138], [-124, -160], 3, 14, false), 0.45),
    ),
    px(
      'spine',
      'body',
      3,
      metal,
      ...plate([-78, -128], 18, 24, -8),
      ...plate([-42, -146], 20, 28, -8),
      ...plate([-4, -154], 21, 30, -8),
      ...plate([34, -150], 19, 26, -6),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa(
        'base',
        wiry(
          'C-118 -104 -104 -138 -60 -142C-14 -152 40 -164 72 -130C88 -112 84 -86 76 -66',
          -96,
          76,
          -66,
          7,
          14,
        ),
      ),
      ...curls([
        [-72, -112, 10],
        [-36, -122, 11],
        [2, -126, 10],
        [-56, -88, 10],
        [-18, -94, 10],
      ]),
    ),
    px(
      'shoulder',
      'body',
      5,
      { surface: 'metal', role: 'feature' },
      po('accent', 2, -148, 44, -164, 66, -138, 58, -96, 32, -80, 10, -106),
      sub(po('accent', 16, -140, 42, -150, 54, -132, 48, -104, 32, -94, 20, -112), 0.4),
    ),
    px(
      'legs',
      'legFN',
      6,
      fur,
      ...leg([44, -90], [52, -50], [50, -16], 22, 17),
      ...leg([-58, -92], [-66, -50], [-58, -16], 26, 17),
    ),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [72, -158], [62, -196], 24, -3)),
    px(
      'head',
      'head',
      8,
      fur,
      ci('base', 90, -128, 42),
      el('base', 96, -100, 40, 24),
      sub(tuft('base', [92, -150], [128, -164], 3, 14, false), 0.45),
      ...muzzle('second', 128, -112, 30, 22, { nose: 'extra', rot: 0, mouth: false }),
    ),
    px(
      'beard',
      'head',
      9,
      { surface: 'fur', role: 'feature' },
      sub(tuft('second', [116, -98], [112, -60], 6, 46), 0.45),
      lw('M154 -110Q138 -100 118 -104', 0.7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [98, -138],
      [118, -140],
    ],
    size: 22,
    iris: 'accent',
    lid: 0.25,
  },
  head: [92, -126],
  mouth: [148, -100],
  center: [-16, -104],
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a row of bevelled brass plates down the spine of a broad, low wire-coated mastiff, a plate on each shoulder',
  k: 0.83,
  dx: -10,
});

export default {
  provenance: provenance('content/families/scrapmutt/brief.ts', 'P13', 1),
  arts: [scrapmutt, stampmutt, sentrymutt],
} satisfies FormArtModule;
