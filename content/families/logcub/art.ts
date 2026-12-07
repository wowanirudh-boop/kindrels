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

/** The cub sits up on its haunches: hind feet forward, forelegs straight between them, big head on top. */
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
      ...leg([-34, -54], [16, -38], [48, -16], 22, 12, true),
      ...leg([12, -100], [16, -58], [16, -16], 13, 11, false),
    ),
    px('mane', 'crest', 6, { role: 'hook', surface: 'fur' }, ...mane([-26, -128], [-58, -156], 5, 54)),
    px(
      'body',
      'body',
      3,
      furred,
      el('base', -22, -74, 52, 62, -12),
      ci('base', -6, -116, 38),
      ...bark([
        [-46, -104, 22],
        [-40, -70, 22],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-24, -48], [34, -34], [70, -16], 26, 14, true),
      ...leg([28, -100], [32, -58], [30, -16], 15, 13, false),
    ),
    ...head(40, -156, 42, 20, 16, -4),
  ],
  eyes: {
    style: 'round',
    at: [
      [44, -164],
      [66, -164],
    ],
    size: 24,
    iris: 'second',
  },
  head: [40, -156],
  mouth: [80, -136],
  center: [-6, -90],
  motion: motion('breathe', 'pounce', 0.45, 0.035),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a round red cub sitting back on its rump, a small flame-tipped tuft of ember fur over the shoulders',
  k: 0.98,
  dx: 2,
});

/** A long, low walking bear in mid-stride: legs spread, shoulder hump high, head carried low. */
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
      ...leg([30, -84], [20, -50], [6, -16], 18, 14),
      ...leg([-86, -84], [-80, -50], [-70, -16], 20, 14),
    ),
    px('mane', 'crest', 6, { role: 'hook', surface: 'fur' }, ...mane([18, -132], [0, -176], 5, 72)),
    px(
      'body',
      'body',
      3,
      furred,
      el('base', -34, -96, 84, 46, -2),
      ci('base', 14, -112, 44),
      ...bark([
        [-100, -116, 22],
        [-64, -124, 24],
        [-70, -92, 22],
      ]),
    ),
    ridges([
      [-104, -128, 15, -18],
      [-74, -136, 17, -10],
      [-42, -140, 17, -4],
    ]),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([40, -90], [58, -54], [64, -16], 20, 16),
      ...leg([-80, -88], [-88, -52], [-90, -16], 22, 16),
    ),
    ...head(78, -84, 34, 19, 13, 4),
  ],
  eyes: {
    style: 'stern',
    at: [
      [82, -92],
      [100, -92],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [78, -84],
  mouth: [112, -62],
  center: [-30, -96],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a smouldering ember mane on a high shoulder hump, bark ridges along the spine',
  k: 0.96,
  dx: -2,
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

/** Rearing and lunging: the bear leans far forward on one hind leg, the other striding back, paws reaching. */
const logblaze = form({
  id: 'logblaze',
  family,
  batch,
  plan: 'heavy',
  cls: 'l',
  palette,
  pieces: [
    pc('armF', 'armF', 1, ...arm([20, -152], [76, -164], 17, false)),
    pc('legsF', 'legFF', 1, ...leg([-54, -68], [-78, -42], [-92, -16], 22, 16)),
    px('mane', 'crest', 6, { role: 'hook', surface: 'fur' }, ...mane([16, -160], [-8, -210], 5, 78)),
    px(
      'body',
      'body',
      3,
      furred,
      el('base', -18, -104, 56, 84, 44),
      ci('base', 10, -142, 46),
      ...bark([
        [-54, -128, 24],
        [-50, -90, 24],
        [-22, -100, 22],
      ]),
    ),
    ridges([
      [-62, -138, 22, -56],
      [-80, -104, 20, -66],
    ]),
    pc('legs', 'legFN', 5, ...leg([-30, -68], [-4, -42], [-12, -16], 26, 19)),
    pc('tail', 'tail1', 4, sub(tuft('base', [-80, -60], [-104, -56], 3, 20), 0.45)),
    ...head(64, -160, 36, 18, 14, -6),
    pc('arm', 'armN', 9, ...arm([24, -124], [80, -120], 20)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [68, -168],
      [88, -168],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [64, -160],
  mouth: [102, -142],
  center: [-20, -110],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'rearing into a forward lunge, clawed paws reaching, the ember mane blazing over both shoulders',
  k: 1,
  dx: 10,
});

export default {
  provenance: provenance('content/families/logcub/brief.ts', batch, 2),
  arts: [logcub, logsmolder, logblaze],
} satisfies FormArtModule;
