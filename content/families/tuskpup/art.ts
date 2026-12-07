import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  earLeaf,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'tuskpup';
/** Granite-grey coat, cream belly and muzzle, gold lichen spots, dark nose, hooves and inner ears. */
const granite = { base: '#8F8579', second: '#E8E1D6', accent: '#D9A441', extra: '#4A4440' };
/** Frost-blue coat, snow belly and frosted tusks, ice-blue shards, slate nose and inner ears. */
const floe = { base: '#A9C6DA', second: '#F3F8FB', accent: '#3E86C4', extra: '#3B4E5E' };
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/** A curved fang-tusk from the upper jaw, sweeping down and back (the water deer's canine). */
const tusk = (x: number, y: number, len: number, w: number, fill: 'second' | 'base'): Prim =>
  pa(
    fill,
    `M${r(x - w / 2)} ${y}L${r(x + w / 2)} ${y}Q${r(x + w * 0.4)} ${r(y + len * 0.7)} ${r(x - len * 0.28)} ${r(y + len)}Q${r(x - w * 0.6)} ${r(y + len * 0.55)} ${r(x - w / 2)} ${y}Z`,
  );

/**
 * The water deer head: a wedge skull with a long cream muzzle and dark nose, two big rounded
 * ears, and the fang-tusks hanging from the upper jaw (far tusk first).
 */
const head = (h: XY, s: number, tl: number, tf: 'second' | 'base', ear = true): Prim[] => {
  const [x, y] = h;
  const tx = x + s * 0.95;
  const ty = y + s * 0.42;
  const tw = Math.max(10, s * 0.32);
  return [
    tusk(r(tx + tw * 0.6), r(ty - 2), tl * 0.92, tw, tf),
    ...(ear
      ? [
          ...earLeaf(
            'base',
            'extra',
            [x - s * 0.45, y - s * 0.55],
            [x - s * 1.1, y - s * 1.45],
            s * 0.85,
            -4,
          ),
          ...earLeaf('base', 'extra', [x - s * 0.1, y - s * 0.7], [x - s * 0.35, y - s * 1.6], s * 0.8, -4),
        ]
      : []),
    pa(
      'base',
      `M${r(x - s * 0.8)} ${r(y + s * 0.1)}C${r(x - s * 0.8)} ${r(y - s * 0.8)} ${r(x + s * 0.2)} ${r(y - s * 0.85)} ${r(x + s * 0.7)} ${r(y - s * 0.3)}C${r(x + s * 1.1)} ${r(y - s * 0.1)} ${r(x + s * 1.5)} ${r(y)} ${r(x + s * 1.5)} ${r(y + s * 0.3)}C${r(x + s * 1.5)} ${r(y + s * 0.55)} ${r(x + s * 1)} ${r(y + s * 0.6)} ${r(x + s * 0.4)} ${r(y + s * 0.6)}C${r(x - s * 0.3)} ${r(y + s * 0.62)} ${r(x - s * 0.8)} ${r(y + s * 0.5)} ${r(x - s * 0.8)} ${r(y + s * 0.1)}Z`,
    ),
    sub(el('second', r(x + s * 1.05), r(y + s * 0.3), r(s * 0.5), r(s * 0.3), -4), 0.5),
    sub(
      el('extra', r(x + s * 1.38), r(y + s * 0.16), r(Math.max(8, s * 0.18)), r(Math.max(6.5, s * 0.14))),
      0.4,
    ),
    sub(tusk(r(tx), r(ty), tl, tw, tf), 0.5),
  ];
};

/** A slender deer leg on a small dark hoof. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, ground?: number): Prim[] =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(7, t * 0.5),
    fill: 'base',
    foot: 'hoof',
    footFill: 'extra',
    ...(ground !== undefined ? { ground } : {}),
  });

/** The body: barrel and neck, countershaded, with gold lichen spots (fawn spots on the kit). */
const body = (b: [number, number, number, number, number], neck: [XY, XY, number], spots: number) =>
  px(
    'body',
    'body',
    3,
    {
      belly: { fill: 'second', depth: 0.32 },
      ...(spots
        ? {
            marking: {
              kind: 'spots',
              fill: 'accent',
              n: spots,
              size: 0.09,
              seed: 3,
              area: [0.05, 0, 0.75, 0.55],
            },
          }
        : {}),
    },
    el('base', ...b),
    lf('base', neck[0][0], neck[0][1], neck[1][0], neck[1][1], neck[2], 6),
  );

/** A granite plate on the shoulder (rock cue), as a sub-part with a facet seam. */
const plate = (x: number, y: number, w: number, h: number): Prim[] => [
  sub(
    po(
      'second',
      x - w,
      y + h * 0.4,
      x - w * 0.6,
      y - h * 0.6,
      x + w * 0.3,
      y - h,
      x + w,
      y - h * 0.2,
      x + w * 0.7,
      y + h * 0.5,
    ),
    0.5,
  ),
  lw(
    `M${r(x - w * 0.6)} ${r(y - h * 0.6)}L${r(x + w * 0.1)} ${r(y + h * 0.1)}L${r(x + w)} ${r(y - h * 0.2)}`,
    0.7,
  ),
];

/** An angular ice shard frozen onto the back. */
const shard = (x: number, y: number, h: number, lean: number, fill: 'second' | 'accent' = 'second'): Prim =>
  sub(po(fill, x - 9, y + 8, r(x + lean - 2), r(y - h), r(x + lean + 6), r(y - h + 8), x + 10, y + 8), 0.5);

const common = { family, batch: 'P14', plan: 'quadruped', surface: 'fur' } as const;

/** The fawn: a small spotted granite fawn on pencil legs, huge round ears and short stone fangs. */
const tuskpup = form({
  ...common,
  id: 'tuskpup',
  cls: 's',
  k: 1.1,
  dx: -8,
  dy: 0,
  palette: granite,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([12, -92], [8, -56], [12, -16], 12),
      ...leg([-58, -92], [-50, -56], [-58, -16], 13),
    ),
    pc('tail', 'tail1', 2, lf('base', -70, -110, -86, -96, 14, -4)),
    body([-22, -96, 58, 38, -4], [[18, -104], [52, -152], 34], 5),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...leg([26, -90], [30, -56], [26, -16], 13),
      ...leg([-44, -92], [-36, -56], [-46, -16], 14),
    ),
    px('head', 'head', 6, { role: 'hook' }, ...head([62, -160], 22, 22, 'second')),
  ],
  eyes: {
    style: 'round',
    at: [
      [62, -166],
      [76, -167],
    ],
    size: 18,
  },
  head: [62, -160],
  mouth: [92, -148],
  center: [-22, -98],
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'short stone fang-tusks under a long cream muzzle and huge round ears, on a spotted granite fawn',
});

/** The buck: sturdy, braced with its fore hooves up on a rock ledge, long curved tusks, granite shoulder plates. */
const tuskboulder = form({
  ...common,
  id: 'tuskboulder',
  cls: 'l',
  k: 0.98,
  dx: -4,
  palette: granite,
  pieces: [
    pc(
      'ledge',
      'root',
      0,
      po('second', 6, 0, 14, -44, 52, -52, 94, -40, 104, 0),
      lw('M30 -48L40 -24L36 0', 0.8),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([22, -120], [30, -88], [34, -56], 17, -44),
      ...leg([-62, -110], [-74, -66], [-66, -18], 19),
    ),
    pc('tail', 'tail1', 2, lf('base', -82, -132, -100, -114, 18, -4)),
    body([-22, -116, 66, 40, -10], [[22, -128], [56, -184], 40], 4),
    px('plates', 'body', 4, { role: 'feature' }, ...plate(6, -146, 22, 22), ...plate(30, -166, 18, 18)),
    px(
      'legs',
      'legFN',
      5,
      {},
      ...leg([40, -116], [52, -86], [58, -56], 18, -48),
      ...leg([-48, -112], [-40, -66], [-50, -18], 21),
    ),
    px('head', 'head', 6, { role: 'hook' }, ...head([70, -192], 28, 52, 'second')),
  ],
  eyes: {
    style: 'stern',
    at: [
      [70, -199],
      [86, -200],
    ],
    size: 20,
  },
  head: [70, -192],
  mouth: [106, -178],
  center: [-22, -116],
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'long curved stone fang-tusks on a sturdy granite buck braced on a ledge, plated at the shoulders',
});

/** The ice branch: swimming low with only the back, neck and head clear, frosted tusks, ice on the back. */
const tuskfloe = form({
  ...common,
  id: 'tuskfloe',
  cls: 'l',
  k: 0.94,
  dx: 2,
  palette: floe,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([-50, -44], [-80, -30], [-104, -22], 12, -12),
      ...leg([20, -40], [44, -24], [60, -26], 11, -14),
    ),
    pc(
      'ice',
      'body',
      2,
      shard(-66, -70, 30, -6),
      shard(-46, -76, 46, -4, 'accent'),
      shard(-24, -78, 36, 0),
      shard(-2, -76, 48, 4, 'accent'),
    ),
    body([-30, -50, 74, 32, -4], [[24, -58], [62, -110], 36], 0),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...leg([30, -40], [54, -28], [76, -30], 12, -18),
      ...leg([-62, -40], [-92, -22], [-114, -16], 13, -6),
    ),
    px('head', 'head', 6, { role: 'hook' }, ...head([76, -118], 26, 42, 'second')),
  ],
  eyes: {
    style: 'stern',
    at: [
      [76, -125],
      [92, -126],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [76, -118],
  mouth: [110, -104],
  center: [-30, -50],
  motion: motion('swim', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'long frosted fang-tusks on a swimming blue-white deer with ice shards on its back',
});

export default {
  provenance: provenance('content/families/tuskpup/brief.ts', 'P14', 2),
  arts: [tuskpup, tuskboulder, tuskfloe],
} satisfies FormArtModule;
