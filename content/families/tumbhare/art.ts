import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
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

const family = 'tumbhare';
/** Dusty rose fur, cream belly and muzzle, soot bristles and soles, mauve inner ears. */
const palette = { base: '#C9A9A6', second: '#F5EDE6', accent: '#3B3536', extra: '#8C6E70' };
const fur = { surface: 'fur' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A spiky ring of `n` bristles about (cx, cy), radii rx and ry, notches at `dip`; tips vary in length. */
function star(
  fill: 'base' | 'accent',
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n: number,
  dip: number,
  rot = 0,
) {
  const d: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((i / (n * 2)) * 360 + rot) * (Math.PI / 180);
    const q = i % 2 ? dip : i % 4 ? 0.9 : 1;
    d.push(r1(cx + Math.cos(a) * rx * q), r1(cy + Math.sin(a) * ry * q));
  }
  return po(fill, ...d);
}

/** The sweep brush: a fluffy ball of rose fur whose bristle tips are soot, with bristle seams. */
const brush = (cx: number, cy: number, r: number, n: number) => [
  star('accent', cx, cy, r, r * 0.92, n, 0.76),
  sub(star('base', cx - r * 0.04, cy + r * 0.04, r * 0.7, r * 0.66, n + 2, 0.76, 7), 0.45),
  lw(`M${r1(cx - r * 0.1)} ${r1(cy - r * 0.2)}L${r1(cx - r * 0.42)} ${r1(cy - r * 0.5)}`, 0.6),
  lw(`M${r1(cx + r * 0.1)} ${r1(cy - r * 0.06)}L${r1(cx + r * 0.52)} ${r1(cy - r * 0.2)}`, 0.6),
  lw(`M${r1(cx - r * 0.12)} ${r1(cy + r * 0.16)}L${r1(cx - r * 0.3)} ${r1(cy + r * 0.52)}`, 0.6),
];

/** A tall ear with a mauve inner ear and a soot tip. */
const ear = (x0: number, y0: number, x1: number, y1: number, w: number, bend: number, inner = true) => {
  const out = [lf('base', x0, y0, x1, y1, w, bend)];
  if (inner) {
    out.push(mk(lf('extra', x0 + (x1 - x0) * 0.12, y0 + (y1 - y0) * 0.12, x1, y1, w * 0.52, bend)));
    out.push(mk(lf('accent', x0 + (x1 - x0) * 0.74, y0 + (y1 - y0) * 0.74, x1, y1, w * 0.9, bend)));
  }
  return out;
};

/** A long hind leg folded under the haunch, on a long foot with toe seams and soot claws. */
const hind = (
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  t: number,
  s: number,
  fl: number,
) => {
  const h = s * 1.5;
  const x0 = ankle[0] - s;
  const x1 = x0 + fl;
  return [
    ...limb({ hip, knee, ankle, thigh: t, shin: s, fill: 'base', foot: 'none' }),
    sub(
      pa(
        'base',
        `M${x0} 0C${x0 - 4} ${-h} ${x0 + fl * 0.4} ${-h * 1.1} ${x1} ${-h * 0.45}C${x1 + 6} ${-h * 0.2} ${x1} 0 ${x1 - 6} 0Z`,
      ),
      0.5,
    ),
    lw(`M${x1 - 14} ${-h * 0.7}Q${x1 - 12} ${-h * 0.35} ${x1 - 14} -1`, 0.6),
    ...claws('accent', [[x1 - 2, -h * 0.3]], 11, 10, 0.25),
  ];
};

const tumbhare = form({
  id: 'tumbhare',
  family,
  plan: 'hopper',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(22, -160, -14, -206, 30, -10, false)),
    pc('legsF', 'legBF', 1, ...hind([-20, -48], [8, -28], [-16, -14], 20, 13, 62)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      pa(
        'base',
        tube([
          [-56, -46, 8],
          [-84, -52, 7.5],
          [-98, -72, 7],
        ]),
      ),
      ...brush(-104, -98, 30, 12),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.5 } },
      el('base', -10, -58, 58, 50, -6),
      sub(tuft('base', [-54, -70], [-70, -84], 3, 26), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hind([-34, -50], [-4, -28], [-30, -14], 24, 14, 74)),
    pc(
      'arm',
      'legFN',
      5,
      ca('base', 28, -64, 40, -42, 8, 7),
      sub(ci('second', 44, -38, 9), 0.45),
      ...claws('accent', [[50, -34]], 11, 70, 0.2),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 40, -118, 54),
      sub(tuft('base', [10, -92], [-8, -76], 3, 32), 0.45),
      sub(tuft('base', [30, -166], [20, -184], 3, 24), 0.45),
      ...muzzle('second', 84, -96, 22, 16, { nose: 'extra', rot: -6 }),
    ),
    pc(
      'ear',
      'earN',
      7,
      ...ear(46, -166, 40, -226, 34, 2),
      sub(lf('base', 40, -224, 68, -204, 22, 4), 0.5),
      mk(lf('accent', 56, -214, 68, -204, 14, 2)),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [48, -126],
      [76, -128],
    ],
    size: 32,
    iris: 'extra',
  },
  head: [40, -118],
  mouth: [94, -88],
  center: [-10, -58],
  motion: motion('breathe', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'a short bare tail ending in a round brush of soot-tipped bristles',
  k: 0.95,
  dx: 10,
  batch: 'P14',
});

const tumblebuck = form({
  id: 'tumblebuck',
  family,
  plan: 'hopper',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(14, -236, -24, -336, 28, -6, false)),
    pc('legsF', 'legBF', 1, ...hind([-10, -96], [26, -60], [-4, -18], 24, 15, 96)),
    pc(
      'armF',
      'legFF',
      1,
      ...limb({
        hip: [16, -168],
        knee: [34, -142],
        ankle: [52, -130],
        thigh: 12,
        shin: 10,
        fill: 'base',
        foot: 'none',
      }),
      ci('second', 56, -126, 11),
      ...claws('accent', [[62, -122]], 12, 70, 0.2),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      pa(
        'base',
        tube([
          [-30, -84, 8.5],
          [-68, -104, 8],
          [-90, -160, 7.5],
          [-80, -222, 7.5],
        ]),
      ),
      ...brush(-64, -268, 58, 19),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.42 } },
      el('base', 0, -130, 42, 72, -14),
      sub(tuft('second', [24, -188], [40, -150], 4, 36), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hind([-22, -98], [16, -60], [-14, -18], 30, 15, 108)),
    pc(
      'arm',
      'legFN',
      6,
      ...limb({
        hip: [26, -168],
        knee: [46, -144],
        ankle: [66, -134],
        thigh: 13,
        shin: 10.5,
        fill: 'base',
        foot: 'none',
      }),
      sub(ci('second', 70, -130, 12), 0.45),
      ...claws(
        'accent',
        [
          [78, -126],
          [72, -120],
        ],
        12,
        70,
        0.2,
      ),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 34, -226, 38),
      mk(el('accent', 48, -234, 34, 15, -6)),
      sub(tuft('second', [12, -206], [-4, -192], 3, 26), 0.45),
      ...muzzle('second', 70, -210, 19, 14, { rot: -10 }),
      sub(el('extra', 84, -218, 10, 8), 0.4),
    ),
    pc('ear', 'earN', 8, ...ear(38, -258, 34, -352, 30, 4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [42, -234],
      [64, -236],
    ],
    size: 28,
    iris: 'second',
    lidFill: 'accent',
  },
  head: [34, -226],
  mouth: [80, -202],
  center: [0, -130],
  motion: motion('breathe', 'pounce', 0.45, 0.035),
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'the tail rises high over the back like a sweep rod, ending in a big soot-tipped round brush',
  k: 0.66,
  dx: 10,
  batch: 'P14',
});

export default {
  provenance: provenance('content/families/tumbhare/brief.ts', 'P14', 1),
  arts: growingStages([tumbhare, tumblebuck], ['tumbbound', 18, 1, 2, 0, 'm']),
} satisfies FormArtModule;
