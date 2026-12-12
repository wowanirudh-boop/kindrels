import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { earLeaf, el, form, lf, limb, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'tuskpup';
/** Granite-grey coat, cream belly and muzzle, gold lichen spots, dark nose, hooves and inner ears. */
const granite = { base: '#8F8579', second: '#E8E1D6', accent: '#D9A441', extra: '#4A4440' };
/** The same granite coat, frosted: snow-white belly and frost patches, ice-blue icicle tusks and shards, slate nose and inner ears. */
const floe = { base: '#8F8579', second: '#EEF4F7', accent: '#86BDE0', extra: '#3B4650' };
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/** A curved fang-tusk from the upper jaw, sweeping down and back (the water deer's canine). */
const tusk = (x: number, y: number, len: number, w: number, fill: 'second' | 'base' | 'accent'): Prim =>
  pa(
    fill,
    `M${r(x - w / 2)} ${y}L${r(x + w / 2)} ${y}Q${r(x + w * 0.4)} ${r(y + len * 0.7)} ${r(x - len * 0.28)} ${r(y + len)}Q${r(x - w * 0.6)} ${r(y + len * 0.55)} ${r(x - w / 2)} ${y}Z`,
  );

/**
 * The water deer head: a wedge skull with a long cream muzzle and dark nose, two big rounded
 * ears, and the fang-tusks hanging from the upper jaw (far tusk first).
 */
const head = (
  h: XY,
  s: number,
  tl: number,
  tf: 'second' | 'base' | 'accent',
  ear = true,
  tw0 = 10,
): Prim[] => {
  const [x, y] = h;
  const tx = x + s * 0.95;
  const ty = y + s * 0.42;
  const tw = Math.max(tw0, s * 0.32);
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
const body = (
  b: [number, number, number, number, number],
  neck: [XY, XY, number],
  spots: number,
  spotFill: 'accent' | 'second' = 'accent',
  more: Prim[] = [],
  surface: 'fur' | 'stone' = 'fur',
) =>
  px(
    'body',
    'body',
    3,
    {
      surface,
      belly: { fill: 'second', depth: 0.32 },
      ...(spots
        ? {
            marking: {
              kind: 'spots',
              fill: spotFill,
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
    ...more,
  );

/** An angular ice shard frozen onto the back. */
const shard = (x: number, y: number, h: number, lean: number, fill: 'second' | 'accent' = 'second'): Prim =>
  sub(po(fill, x - 9, y + 8, r(x + lean - 2), r(y - h), r(x + lean + 6), r(y - h + 8), x + 10, y + 8), 0.5);

const common = { family, batch: 'art2-d', plan: 'quadruped', surface: 'fur' } as const;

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

/**
 * The buck: grown heavy and deep-chested with a coarse granite hump over the shoulders, it lowers
 * its head on a thick neck and braces to butt, the long stone tusks hooked down past its chin.
 */
const tuskboulder = form({
  ...common,
  id: 'tuskboulder',
  cls: 'l',
  k: 0.9,
  dx: -10,
  palette: granite,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -116], [50, -72], [64, -16], 19),
      ...leg([-74, -114], [-84, -66], [-96, -16], 20),
    ),
    pc('tail', 'tail1', 2, lf('base', -92, -142, -114, -126, 18, -4)),
    body(
      [-24, -124, 78, 48, -4],
      [[18, -140], [94, -110], 52],
      6,
      'accent',
      // The withers rise into a heavy hump of coarse guard hair.
      [el('base', 6, -150, 56, 34, -10)],
      'stone',
    ),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...leg([48, -112], [72, -70], [90, -16], 20),
      ...leg([-58, -116], [-62, -64], [-76, -16], 23),
    ),
    px('head', 'head', 6, { role: 'hook' }, ...head([104, -104], 28, 66, 'second', true, 13)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [104, -111],
      [120, -112],
    ],
    size: 21,
  },
  head: [104, -104],
  mouth: [140, -90],
  center: [-24, -124],
  motion: motion('breathe', 'slam', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a heavy granite buck with a coarse dark-crested hump, head lowered on a thick neck to butt, long stone fang-tusks hooked down',
});

/**
 * The ice branch: the same granite deer, frosted over and braced low to charge on the ice: fore
 * legs splayed forward, head dropped level with the back, long icicle tusks, ice shards along the spine.
 */
const tuskfloe = form({
  ...common,
  id: 'tuskfloe',
  cls: 'l',
  k: 0.88,
  dx: -8,
  palette: floe,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([26, -104], [42, -62], [58, -16], 17),
      ...leg([-72, -104], [-90, -62], [-106, -16], 19),
    ),
    pc('tail', 'tail1', 2, lf('base', -88, -128, -110, -116, 18, -4)),
    pc(
      'ice',
      'body',
      2,
      shard(-62, -134, 40, -8, 'accent'),
      shard(-30, -144, 58, -4, 'second'),
      shard(2, -142, 46, 2, 'accent'),
    ),
    body([-22, -114, 80, 46, 4], [[30, -124], [80, -142], 42], 4, 'second'),
    px(
      'legs',
      'legFN',
      4,
      {},
      ...leg([40, -102], [60, -62], [80, -16], 18),
      ...leg([-58, -104], [-70, -62], [-88, -16], 21),
    ),
    px('head', 'head', 6, { role: 'hook' }, ...head([96, -140], 28, 58, 'accent', true, 13)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [96, -147],
      [112, -148],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [96, -140],
  mouth: [132, -126],
  center: [-22, -108],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'long icicle fang-tusks on a frosted granite deer braced low on the ice, ice shards along its spine',
});

export default {
  provenance: provenance('content/families/tuskpup/brief.ts', 'art2-d', 3),
  arts: growingStages([tuskpup, tuskboulder, tuskfloe], ['tuskruff', 0, 1, 2, 0, 'm']),
} satisfies FormArtModule;
