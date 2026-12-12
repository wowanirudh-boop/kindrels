import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'slinkpaw';
/** Deep plum fur, dusky grey rings and belly, a pale gold mask, teal eyes. */
const palette = { base: '#3D2E45', second: '#8E8798', accent: '#E8CF7A', extra: '#4FB3A6' };
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];

/** A ringed tail along `pts`, ending in a crescent hook that curls back under the tip. */
const tail = (pts: [number, number, number][], hook: string): Prim[] => [
  pa('base', tube(pts)),
  sub(pa('accent', hook), 0.5),
];

/** A long clever hand: palm at the wrist and three long fingers fanning towards `deg`. */
function hand(w: XY, deg: number, len: number, fill: 'base' | 'second' = 'second'): Prim[] {
  const out: Prim[] = [sub(el(fill, w[0], w[1], 9, 8, deg), 0.5)];
  [-24, 0, 24].forEach((o, i) => {
    const a = ((deg + o) * Math.PI) / 180;
    const l = len * (i === 1 ? 1 : 0.82);
    out.push(sub(ca(fill, w[0], w[1], r(w[0] + Math.cos(a) * l), r(w[1] + Math.sin(a) * l), 6, 5.4), 0.4));
  });
  return out;
}

/** A tall ear whose tip curls back into a crescent tuft, with a grey inner ear. */
const ear = (base: XY, tip: XY, w: number, bend: number, inner = true): Prim[] => [
  lf('base', base[0], base[1], tip[0], tip[1], w, bend),
  ...(inner
    ? [
        mk(
          lf(
            'second',
            r(base[0] + (tip[0] - base[0]) * 0.15),
            r(base[1] + (tip[1] - base[1]) * 0.15),
            r(base[0] + (tip[0] - base[0]) * 0.8),
            r(base[1] + (tip[1] - base[1]) * 0.8),
            r(w * 0.5),
            bend,
          ),
        ),
      ]
    : []),
];

const leg = (hip: XY, knee: XY, ankle: XY, t: number, near: boolean) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.58,
    fill: 'base',
    foot: 'paw',
    footFill: 'base',
    toes: 3,
    ...(near ? { claws: 'second' as const } : {}),
    footLen: t * 2.4,
  });

const slinkpaw = form({
  id: 'slinkpaw',
  family,
  plan: 'biped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook', marking: { kind: 'bands', fill: 'second', n: 5, size: 0.1, angle: 20 } },
      ...tail(
        [
          [-14, -92, 13],
          [-50, -92, 12],
          [-80, -110, 11],
          [-92, -146, 10],
          [-82, -180, 8],
          [-60, -194, 7],
        ],
        'M-66 -198C-34 -214 -2 -196 -6 -160C-14 -180 -30 -190 -56 -186Z',
      ),
    ),
    pc(
      'armF',
      'armF',
      2,
      ca('base', -4, -136, -18, -108, 8, 7),
      sub(ca('base', -18, -108, -4, -88, 7, 6), 0.45),
      ...hand([-2, -84], 70, 22),
    ),
    pc('legsF', 'legBN', 2, ...leg([-12, -86], [12, -56], [-8, -16], 13, false)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.32 } },
      el('base', 4, -114, 31, 46, 24),
      sub(tuft('base', [-14, -126], [-30, -114], 3, 20), 0.45),
    ),
    pc('legs', 'legFN', 4, ...leg([8, -86], [36, -58], [18, -16], 15, true)),
    pc('earF', 'earF', 5, ...ear([24, -180], [6, -222], 22, 10, false)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 40, -160, 28),
      ca('base', 52, -151, 90, -143, 14, 8),
      mk(pa('accent', 'M21 -177C42 -186 71 -181 85 -162C80 -153 68 -148 54 -153C42 -146 26 -148 16 -160Z')),
      sub(el('second', 92, -148, 7, 6), 0.4),
      lw('M64 -136Q75 -134 87 -141', 0.7),
      sub(tuft('base', [24, -144], [10, -134], 3, 18), 0.45),
    ),
    px('ear', 'earN', 7, { role: 'feature' }, ...ear([46, -182], [42, -230], 24, 12)),
    pc(
      'armN',
      'armN',
      8,
      ca('base', 22, -132, 40, -110, 9, 8),
      sub(ca('base', 40, -110, 68, -108, 8, 7), 0.45),
      ...hand([72, -108], 30, 26),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [38, -167],
      [62, -167],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [44, -160],
  mouth: [84, -142],
  center: [4, -114],
  dx: 4,
  dy: -1.5,
  motion: motion('sway', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
  hook: 'a long grey-ringed tail ending in a pale gold crescent hook, under a pale gold bandit mask',
  batch: 'P13',
});

const slinkshade = form({
  id: 'slinkshade',
  family,
  plan: 'biped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook', marking: { kind: 'bands', fill: 'second', n: 6, size: 0.09, angle: 20 } },
      ...tail(
        [
          [-14, -100, 12],
          [-56, -98, 11],
          [-92, -120, 10],
          [-108, -164, 9],
          [-98, -206, 8],
          [-70, -226, 7],
        ],
        'M-78 -232C-38 -250 4 -226 -2 -180C-12 -206 -32 -220 -66 -216Z',
      ),
    ),
    pc(
      'armF',
      'armF',
      2,
      ca('base', -10, -170, -34, -140, 10, 9),
      sub(ca('base', -34, -140, -50, -112, 9, 8), 0.45),
      ...hand([-54, -106], 110, 24),
    ),
    pc('legsF', 'legBN', 2, ...leg([-12, -98], [14, -62], [-10, -16], 15, false)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.28 } },
      el('base', 4, -140, 28, 52, 14),
    ),
    pc('legs', 'legFN', 4, ...leg([10, -98], [42, -64], [22, -16], 17, true)),
    px(
      'cowl',
      'body',
      5,
      { ...fur, role: 'feature' },
      pa(
        'base',
        'M-30 -152C-46 -192 -32 -238 0 -252C-6 -234 0 -220 14 -214C30 -210 42 -200 46 -184C30 -170 4 -160 -30 -152Z',
      ),
      mk(
        pa(
          'second',
          'M-14 -160C-26 -190 -18 -222 0 -236C0 -222 6 -212 18 -206C30 -200 38 -192 40 -184C26 -172 8 -164 -14 -160Z',
        ),
      ),
      sub(tuft('base', [-26, -164], [-52, -142], 4, 30), 0.45),
    ),
    pc('earF', 'earF', 6, ...ear([24, -214], [8, -250], 20, 10, false)),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 40, -194, 28),
      ca('base', 52, -185, 92, -175, 14, 8),
      mk(pa('accent', 'M21 -208C42 -218 71 -213 85 -196C80 -187 68 -182 54 -187C42 -180 26 -182 16 -194Z')),
      sub(el('second', 94, -180, 7, 6), 0.4),
      lw('M64 -168Q75 -166 90 -173', 0.7),
    ),
    px('ear', 'earN', 8, { role: 'feature' }, ...ear([46, -214], [44, -256], 22, 12)),
    pc(
      'armN',
      'armN',
      9,
      ca('base', 24, -164, 50, -140, 10, 9),
      sub(ca('base', 50, -140, 82, -146, 9, 8), 0.45),
      ...hand([86, -146], 20, 28),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [38, -201],
      [62, -201],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [44, -194],
  mouth: [86, -174],
  center: [4, -140],
  k: 0.92,
  dx: 6,
  motion: motion('sway', 'strike', 0.4, 0.025),
  anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
  hook: 'a longer ringed tail with a bigger pale gold crescent hook; a fur cowl rises behind the masked face',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/slinkpaw/brief.ts', 'P13', 1),
  arts: growingStages([slinkpaw, slinkshade], ['slinkstep', 1, 0.992, -3, 0, 'm']),
} satisfies FormArtModule;
