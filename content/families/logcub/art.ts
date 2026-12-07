import type { FormArtModule } from '../../../src/contracts/art';
import type { PieceOpts } from '../../art/plans/kit';
import {
  ci,
  claws,
  el,
  form,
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
  tuft,
} from '../../art/plans/kit';

const family = 'logcub';
const batch = 'P08';
/** Ember-red fur, charcoal bark, glowing amber embers, cream muzzle and claws. */
const palette = { base: '#9A3A2C', second: '#3B2626', accent: '#FFA23A', extra: '#EED3A6' };
type XY = [number, number];
const furred: PieceOpts = {
  surface: 'fur',
  marking: { kind: 'stripes', fill: 'second', n: 4, size: 0.06, angle: 6, area: [0, 0, 0.75, 0.6] },
};

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, haunch = true) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'paw', toes: 3, claws: 'extra', haunch });

/** The ember mane (hook): flame-tipped amber locks with a cream-hot core. */
const mane = (base: XY, tip: XY, n: number, spread: number) => [
  tuft(
    'accent',
    [base[0] - spread * 0.5, base[1] + spread * 0.3],
    [tip[0] - spread * 0.55, tip[1] + spread * 0.5],
    n - 1,
    spread * 0.7,
  ),
  sub(tuft('accent', base, tip, n, spread), 0.45),
  sub(
    tuft(
      'extra',
      [base[0] + 2, base[1] + 4],
      [(base[0] + tip[0] * 1.4) / 2.4, (base[1] + tip[1] * 1.4) / 2.4],
      n - 1,
      spread * 0.55,
    ),
    0.4,
  ),
];

/** Bark furrows: short wavy seams. */
const bark = (pts: [number, number, number][]) =>
  pts.map(([x, y, h]) => lw(`M${x} ${y}Q${x + 5} ${y + h / 2} ${x} ${y + h}`, 0.7));

/** A round bear head: skull, round ears, a cream muzzle with a dark nose, and a cheek ruff. */
function head(x: number, y: number, r: number, mr: number, ear: number, rot = 0) {
  return [
    pc(
      'earF',
      'earF',
      0,
      ci('base', x - r * 0.15, y - r * 0.95, ear),
      mk(ci('second', x - r * 0.15, y - r * 0.92, ear * 0.55)),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      ci('base', x, y, r),
      ...muzzle('extra', x + r * 0.78, y + r * 0.3, mr, mr * 0.72, { nose: 'second', rot }),
      sub(tuft('base', [x - r * 0.55, y + r * 0.55], [x - r * 0.75, y + r * 1.05], 3, r * 0.7), 0.45),
    ),
    pc(
      'ear',
      'earN',
      8,
      ci('base', x - r * 0.6, y - r * 0.72, ear),
      mk(ci('second', x - r * 0.58, y - r * 0.68, ear * 0.55)),
    ),
  ];
}

/** Bark ridges along the spine: dark rounded plates. */
const ridges = (pts: [number, number, number, number][]) =>
  px(
    'ridge',
    'body',
    4,
    { surface: 'stone', role: 'feature' },
    ...pts.map(([x, y, r, rot]) => sub(el('second', x, y, r, r * 0.55, rot), 0.5)),
  );

const logcub = form({
  id: 'logcub',
  family,
  batch,
  plan: 'heavy',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([24, -60], [28, -36], [30, -16], 16, 13),
      ...leg([-72, -60], [-78, -36], [-74, -16], 18, 13),
    ),
    px('mane', 'crest', 6, { role: 'hook', surface: 'fur' }, ...mane([18, -116], [4, -158], 5, 62)),
    px(
      'body',
      'body',
      3,
      furred,
      el('base', -20, -74, 76, 54),
      ci('base', 14, -96, 42),
      ...bark([
        [-60, -110, 22],
        [-30, -118, 24],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([40, -64], [46, -36], [46, -16], 18, 15),
      ...leg([-54, -64], [-62, -36], [-56, -16], 20, 15),
    ),
    ...head(70, -108, 40, 20, 15, -4),
  ],
  eyes: {
    style: 'round',
    at: [
      [74, -116],
      [96, -116],
    ],
    size: 24,
    iris: 'second',
  },
  head: [70, -108],
  mouth: [110, -88],
  center: [-14, -80],
  motion: motion('breathe', 'pounce', 0.45, 0.035),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a round red cub with a small flame-tipped tuft of ember fur over the shoulders',
  k: 0.98,
  dx: 2,
});

const logsmolder = form({
  id: 'logsmolder',
  family,
  batch,
  plan: 'heavy',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -88], [36, -50], [34, -16], 18, 14),
      ...leg([-76, -84], [-88, -50], [-80, -16], 20, 14),
    ),
    px('mane', 'crest', 6, { role: 'hook', surface: 'fur' }, ...mane([28, -148], [10, -196], 5, 70)),
    px(
      'body',
      'body',
      3,
      furred,
      el('base', -26, -104, 84, 46, -4),
      ci('base', 18, -126, 46),
      ...bark([
        [-80, -128, 22],
        [-48, -136, 24],
        [-56, -98, 22],
      ]),
    ),
    ridges([
      [-80, -142, 16, -20],
      [-52, -150, 18, -14],
      [-22, -156, 18, -6],
    ]),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([48, -94], [56, -54], [54, -16], 20, 16),
      ...leg([-56, -90], [-70, -52], [-60, -16], 22, 16),
    ),
    ...head(82, -118, 36, 19, 14, -10),
  ],
  eyes: {
    style: 'stern',
    at: [
      [86, -126],
      [106, -126],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [82, -118],
  mouth: [118, -98],
  center: [-20, -104],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a smouldering ember mane on a high shoulder hump, bark ridges along the spine',
  k: 0.96,
  dx: -4,
});

/** A raised forepaw: a furred arm, a broad paw and long cream claws reaching forward. */
const arm = (sh: XY, wr: XY, t: number, pad = true) => [
  pa(
    'base',
    `M${sh[0] - t} ${sh[1]}L${wr[0] - t * 0.7} ${wr[1] + t * 0.4}L${wr[0] + t * 0.6} ${wr[1] - t * 0.6}L${sh[0] + t} ${sh[1] - t}Z`,
  ),
  sub(ci('base', wr[0] + 6, wr[1] - 4, t * 1.05), 0.5),
  ...(pad ? [mk(el('accent', wr[0] + 8, wr[1] + 2, t * 0.55, t * 0.42))] : []),
  ...claws(
    'extra',
    [
      [wr[0] + t, wr[1] - t * 0.6],
      [wr[0] + t * 1.15, wr[1]],
      [wr[0] + t, wr[1] + t * 0.6],
    ],
    16,
    20,
    0.4,
  ),
];

const logblaze = form({
  id: 'logblaze',
  family,
  batch,
  plan: 'heavy',
  cls: 'l',
  palette,
  pieces: [
    pc('armF', 'armF', 1, ...arm([2, -150], [56, -170], 17, false)),
    pc('legsF', 'legFF', 1, ...leg([-46, -70], [-34, -40], [-40, -16], 22, 16)),
    px('mane', 'crest', 6, { role: 'hook', surface: 'fur' }, ...mane([-4, -164], [-30, -214], 5, 78)),
    px(
      'body',
      'body',
      3,
      furred,
      el('base', -34, -102, 58, 82, 14),
      ci('base', -14, -150, 46),
      ...bark([
        [-70, -120, 24],
        [-60, -84, 24],
        [-36, -96, 22],
      ]),
    ),
    ridges([
      [-84, -124, 22, -78],
      [-88, -88, 20, -90],
    ]),
    pc('legs', 'legFN', 5, ...leg([-18, -70], [0, -42], [-6, -16], 26, 19)),
    pc('tail', 'tail1', 4, sub(tuft('base', [-86, -46], [-108, -40], 3, 20), 0.45)),
    ...head(36, -176, 36, 18, 14, -6),
    pc('arm', 'armN', 9, ...arm([0, -118], [74, -104], 20)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [40, -184],
      [60, -184],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [36, -176],
  mouth: [74, -158],
  center: [-30, -110],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'rearing on its hind legs, clawed paws raised, the ember mane blazing over both shoulders',
  k: 1,
  dx: 10,
});

export default {
  provenance: provenance('content/families/logcub/brief.ts', batch, 1),
  arts: [logcub, logsmolder, logblaze],
} satisfies FormArtModule;
