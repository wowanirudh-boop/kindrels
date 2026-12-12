import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  claws,
  el,
  form,
  hemBand,
  hollowEyes,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
  wispTrail,
} from '../../art/plans/kit';

const family = 'trellshade';
/** Pale ghost-sage fur, a pale face disk, ivy-green leaves, slate claws and mask. */
const palette = { base: '#9CC0B0', second: '#EEF5EE', accent: '#4E9A48', extra: '#4B4F6A' };
const fur = { surface: 'fur' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A three-lobed ivy leaf of size s at (x, y), pointing `deg` (0 = up, clockwise), with a midrib. */
function ivy(x: number, y: number, s: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  const P = (u: number, v: number) =>
    `${r1(x + u * s * Math.cos(a) - v * s * Math.sin(a))} ${r1(y + u * s * Math.sin(a) + v * s * Math.cos(a))}`;
  // Local frame: u across, v along (negative v is towards the tip).
  const d = `M${P(0, 0)}Q${P(-0.75, 0.05)} ${P(-0.72, -0.4)}Q${P(-0.5, -0.5)} ${P(-0.3, -0.56)}Q${P(-0.2, -0.9)} ${P(0, -1)}Q${P(0.2, -0.9)} ${P(0.3, -0.56)}Q${P(0.5, -0.5)} ${P(0.72, -0.4)}Q${P(0.75, 0.05)} ${P(0, 0)}Z`;
  return [sub(pa('accent', d), 0.45), lw(`M${P(0, -0.08)}L${P(0, -0.72)}`, 0.55)];
}

/** A hind leg: a fur haunch whose shin fades into one tapering ghost wisp that trails back. */
const wispLeg = (hip: [number, number], knee: [number, number], tip: [number, number], t: number) => {
  const [kx, ky] = knee;
  const [tx, ty] = tip;
  return [
    pa(
      'second',
      `M${kx - t} ${ky}C${kx - t} ${ky + 26} ${tx + 10} ${ty - 30} ${tx + 14} ${ty}C${tx - 6} ${ty - 6} ${tx - 26} ${ty - 2} ${tx - 40} ${ty - 12}C${tx - 18} ${ty - 20} ${kx - t - 10} ${ky + 14} ${kx - t - 6} ${ky - 8}Z`,
    ),
    sub(el('base', (hip[0] + kx) / 2, (hip[1] + ky) / 2, t * 1.5, t, -60), 0.5),
    lw(`M${kx - 2} ${ky + 10}C${kx} ${ky + 30} ${tx} ${ty - 16} ${tx - 18} ${ty - 10}`, 0.6),
  ];
};

/** A long arm reaching the ground on a hand with three hooked slate claws. */
const arm = (sh: [number, number], el0: [number, number], wr: [number, number], t: number, s: number) => [
  ...limb({ hip: sh, knee: el0, ankle: wr, thigh: t, shin: s, fill: 'base', foot: 'none', haunch: false }),
  sub(el('base', wr[0] + 4, wr[1] + 4, s + 4, s + 1, 20), 0.45),
  ...claws(
    'extra',
    [
      [wr[0] + 12, wr[1] + 4],
      [wr[0] + 6, wr[1] + 10],
      [wr[0] - 2, wr[1] + 12],
    ],
    16,
    80,
    0.45,
  ),
];

const trellshade = form({
  id: 'trellshade',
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
      pa(
        'base',
        tube([
          [-50, -104, 12],
          [-88, -116, 11],
          [-112, -150, 10],
          [-106, -192, 9],
          [-78, -210, 8],
          [-56, -194, 8],
          [-62, -172, 7],
        ]),
      ),
      ...ivy(-114, -128, 26, -110),
      ...ivy(-124, -178, 28, -80),
      ...ivy(-92, -214, 24, -30),
      ...ivy(-44, -186, 22, 70),
    ),
    pc('armF', 'armF', 1, ...arm([34, -140], [52, -80], [50, -30], 13, 10)),
    pc('legsF', 'legBF', 1, ...wispLeg([-30, -96], [-40, -64], [-74, -30], 12)),
    px(
      'body',
      'body',
      3,
      fur,
      // Ghost cue: the haunch trails off into broad mist lobes behind the wisp legs, pale at the hem.
      wispTrail('base', [-60, -134], [-6, -74], 96, { angle: 148, lobes: 3, curl: 0.8 }),
      hemBand('second', -190, 30, -84, 90, { n: 4, h: 8 }),
      el('base', -6, -116, 62, 50, -20),
      sub(tuft('base', [-24, -84], [-40, -46], 5, 70), 0.45),
      ...ivy(24, -154, 24, 20),
      ...ivy(2, -160, 22, -30),
    ),
    pc('legs', 'legBN', 4, ...wispLeg([-14, -94], [-18, -60], [-40, -16], 14)),
    pc('arm', 'armN', 5, ...arm([56, -140], [86, -84], [86, -32], 15, 11)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 66, -170, 38),
      sub(tuft('base', [44, -198], [30, -226], 3, 30), 0.45),
      mk(el('second', 80, -166, 28, 26, -10)),
      mk(lf('extra', 70, -176, 104, -158, 14, 2)),
      mk(lf('extra', 92, -178, 112, -166, 12, 0)),
      ...muzzle('second', 100, -154, 12, 10, { nose: 'extra', rot: 0 }),
    ),
  ],
  eyes: hollowEyes(
    {
      style: 'sleepy',
      at: [
        [78, -174],
        [100, -176],
      ],
      size: 22,
      iris: 'accent',
      lidFill: 'base',
    },
    'second',
  ),
  head: [66, -170],
  mouth: [104, -148],
  center: [-6, -116],
  motion: motion('sway', 'pounce', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'claws', 'jaws'],
  hook: 'a long spiral-curled tail wound with ivy leaves',
  k: 0.86,
  dx: 16,
  batch: 'P14',
});

export default {
  provenance: provenance('content/families/trellshade/brief.ts', 'P14', 1),
  arts: growingStages([trellshade], ['duskfern', 2, 0.984, -1, 0, 'm'], ['trellbud', 9, 1, -1, 0, 'xs']),
} satisfies FormArtModule;
