import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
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

/** A spiky wire-hair chest fringe hanging from a chest edge. */
const fringe = (base: XY, tip: XY, n: number, spread: number) => sub(tuft('base', base, tip, n, spread, false), 0.45);

/** Stage 1: a sitting pup, big head and big paws, rump on the ground, three bosses on a sloping back. */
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
      ...limb({
        hip: [22, -92],
        knee: [26, -54],
        ankle: [24, -16],
        thigh: 12,
        shin: 10,
        fill: 'base',
        haunch: true,
        toes: 3,
        claws: 'extra',
        footLen: 34,
      }),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      lf('base', -78, -46, -104, -96, 20, -6),
      sub(tuft('base', [-98, -84], [-112, -108], 3, 14, false), 0.45),
    ),
    px('spine', 'body', 3, metal, ...boss([-84, -76], 14), ...boss([-62, -106], 15), ...boss([-32, -128], 15)),
    px(
      'body',
      'body',
      4,
      fur,
      pa('base', 'M-86 -14C-100 -50 -74 -96 -30 -124C4 -144 40 -134 50 -104C56 -76 50 -40 36 -14Z'),
      ...curls([
        [-58, -64, 9],
        [-30, -90, 10],
        [-2, -110, 9],
        [-36, -50, 9],
      ]),
      fringe([44, -76], [56, -40], 4, 26),
    ),
    px(
      'legs',
      'legFN',
      5,
      fur,
      ...limb({
        hip: [-50, -48],
        knee: [-10, -30],
        ankle: [-40, -12],
        thigh: 30,
        shin: 12,
        fill: 'base',
        toes: 3,
        claws: 'extra',
        footLen: 40,
      }),
      ...limb({
        hip: [36, -94],
        knee: [40, -54],
        ankle: [38, -16],
        thigh: 14,
        shin: 11.5,
        fill: 'base',
        toes: 3,
        claws: 'extra',
        footLen: 38,
      }),
    ),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [38, -192], [24, -246], 30, -4)),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 56, -158, 50),
      sub(tuft('base', [30, -122], [14, -96], 4, 34, false), 0.45),
      ...muzzle('second', 96, -140, 24, 18, { nose: 'extra', rot: -4, mouth: false }),
    ),
    px(
      'beard',
      'head',
      8,
      { surface: 'fur', role: 'feature' },
      sub(tuft('second', [92, -128], [88, -104], 4, 28), 0.45),
      lw('M114 -134Q104 -128 92 -131', 0.7),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [62, -168],
      [86, -170],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [56, -158],
  mouth: [112, -130],
  center: [-14, -80],
  motion: motion('bob', 'lunge', 0.55, 0.035),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'three domed brass rivet bosses with ring seams up the sloping back of a sitting wire-coated pup',
  k: 0.9,
  dx: 0,
});

/** Stage 2: a lean pointer on watch: head and neck low and forward, one forepaw lifted, stiff tail. */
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
      ...leg([30, -150], [38, -84], [34, -16], 15, 12),
      ...leg([-76, -160], [-60, -98], [-104, -16], 19, 12),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      lf('base', -80, -182, -120, -232, 18, -3),
      sub(tuft('base', [-112, -220], [-128, -242], 3, 13, false), 0.45),
    ),
    px(
      'spine',
      'body',
      3,
      metal,
      ...boss([-64, -192], 12),
      ...boss([-34, -196], 13),
      ...boss([-2, -197], 14),
      ...boss([30, -198], 14),
      ...boss([60, -188], 13),
      ...boss([84, -172], 12),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa(
        'base',
        'M-88 -164C-92 -188 -64 -194 -36 -190C0 -188 30 -196 56 -182C78 -170 76 -140 58 -126C34 -116 4 -128 -26 -144C-56 -152 -84 -148 -88 -164Z',
      ),
      ca('base', 46, -166, 96, -148, 26, 20),
      ...curls([
        [-64, -170, 9],
        [-32, -174, 10],
        [2, -176, 10],
        [34, -172, 9],
      ]),
      fringe([52, -130], [46, -100], 4, 30),
    ),
    px(
      'legs',
      'legFN',
      5,
      fur,
      ...limb({
        hip: [52, -150],
        knee: [88, -128],
        ankle: [80, -100],
        thigh: 15,
        shin: 12,
        fill: 'base',
        toes: 3,
        claws: 'extra',
        footLen: 30,
      }),
      ...leg([-60, -158], [-38, -100], [-76, -16], 21, 12.5),
    ),
    pc('ear', 'earN', 6, ...earLeaf('base', 'second', [96, -172], [106, -222], 24, 3)),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 104, -150, 32),
      ...muzzle('second', 140, -140, 32, 17, { nose: 'extra', rot: 8, mouth: false }),
    ),
    px(
      'beard',
      'head',
      8,
      { surface: 'fur', role: 'feature' },
      sub(tuft('second', [134, -130], [132, -100], 4, 30), 0.45),
      lw('M164 -132Q150 -126 134 -132', 0.7),
    ),
    px(
      'brows',
      'head',
      9,
      { surface: 'fur', role: 'feature' },
      sub(tuft('base', [106, -168], [136, -180], 3, 13, false), 0.45),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [108, -158],
      [128, -158],
    ],
    size: 24,
    iris: 'accent',
    lid: 0.2,
  },
  head: [104, -150],
  mouth: [158, -132],
  center: [-10, -150],
  motion: motion('bob', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'six ringed brass rivet bosses running from the tail down a lowered neck, on a lean pointer with one forepaw raised',
  k: 0.79,
  dx: -12,
});

/** Stage 3: a towering yard guard: shoulders high, head raised, plated spine, shoulder and forearms. */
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
      ...leg([30, -116], [26, -64], [24, -16], 22, 17),
      ...leg([-86, -96], [-74, -56], [-94, -16], 24, 14),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      lf('base', -104, -110, -122, -150, 20, -4),
      sub(tuft('base', [-116, -140], [-128, -160], 3, 13, false), 0.45),
    ),
    px(
      'spine',
      'body',
      3,
      metal,
      ...plate([-86, -134], 16, 22, -6),
      ...plate([-56, -150], 18, 26, -6),
      ...plate([-24, -170], 20, 30, -6),
      ...plate([8, -192], 21, 32, -4),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa(
        'base',
        'M-112 -98C-118 -126 -92 -140 -60 -146C-24 -154 -4 -196 36 -198C78 -198 98 -160 94 -120C92 -92 78 -74 56 -70C20 -66 -20 -78 -60 -76C-90 -74 -110 -80 -112 -98Z',
      ),
      ...curls([
        [-80, -110, 10],
        [-46, -118, 11],
        [-12, -130, 10],
        [-60, -92, 10],
        [-22, -96, 10],
      ]),
    ),
    px(
      'shoulder',
      'body',
      5,
      { surface: 'metal', role: 'feature' },
      po('accent', 30, -176, 66, -180, 86, -150, 80, -114, 56, -100, 32, -124),
      sub(po('accent', 42, -166, 62, -168, 74, -146, 70, -122, 56, -112, 42, -130), 0.4),
    ),
    px(
      'legs',
      'legFN',
      6,
      fur,
      ...leg([62, -104], [70, -60], [68, -16], 26, 19),
      po('accent', 56, -70, 84, -70, 86, -42, 58, -40),
      sub(po('accent', 63, -64, 78, -64, 80, -48, 64, -46), 0.4),
      ...leg([-62, -98], [-46, -58], [-70, -16], 28, 15),
    ),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [74, -236], [62, -282], 26, -3)),
    px(
      'head',
      'head',
      8,
      fur,
      ci('base', 92, -206, 40),
      el('base', 100, -182, 38, 22),
      sub(tuft('base', [92, -230], [128, -242], 3, 14, false), 0.45),
      ...muzzle('second', 130, -192, 30, 22, { nose: 'extra', rot: 0, mouth: false }),
    ),
    px(
      'beard',
      'head',
      9,
      { surface: 'fur', role: 'feature' },
      sub(tuft('second', [120, -176], [114, -130], 6, 46), 0.45),
      lw('M156 -188Q140 -178 120 -182', 0.7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [98, -216],
      [118, -218],
    ],
    size: 24,
    iris: 'accent',
    lid: 0.3,
  },
  head: [94, -204],
  mouth: [150, -180],
  center: [-10, -120],
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a row of bevelled brass plates climbing the spine to a high plated shoulder, on a towering wire-coated yard guard',
  k: 0.8,
  dx: -10,
});

export default {
  provenance: provenance('content/families/scrapmutt/brief.ts', 'P13', 2),
  arts: [scrapmutt, stampmutt, sentrymutt],
} satisfies FormArtModule;
