import type { FormArtModule } from '../../../src/contracts/art';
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

const family = 'tumbun';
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

const tumbun = form({
  id: 'tumbun',
  family,
  plan: 'hopper',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(28, -148, 2, -232, 30, -4, false)),
    pc('legsF', 'legBF', 1, ...hind([-16, -54], [14, -30], [-14, -14], 18, 12, 58)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      pa(
        'base',
        tube([
          [-46, -52, 8],
          [-82, -58, 7],
          [-100, -88, 6],
          [-98, -122, 6],
        ]),
      ),
      ...brush(-92, -156, 40, 15),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.38 } },
      el('base', -6, -62, 52, 44, -10),
      sub(tuft('base', [-48, -70], [-64, -84], 3, 26), 0.45),
    ),
    pc('legs', 'legBN', 4, ...hind([-30, -56], [2, -30], [-28, -14], 22, 12, 66)),
    pc(
      'arm',
      'legFN',
      5,
      ca('base', 30, -66, 44, -44, 7.5, 6),
      sub(ci('base', 47, -40, 8), 0.45),
      ...claws('accent', [[52, -36]], 11, 70, 0.2),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 44, -114, 44),
      sub(tuft('base', [18, -96], [2, -82], 3, 28), 0.45),
      sub(tuft('base', [34, -152], [24, -168], 3, 22), 0.45),
      ...muzzle('second', 80, -100, 17, 13, { nose: 'extra', rot: -8 }),
    ),
    pc('ear', 'earN', 7, ...ear(48, -150, 42, -242, 32, 3)),
  ],
  eyes: {
    style: 'round',
    at: [
      [50, -122],
      [74, -124],
    ],
    size: 28,
    iris: 'extra',
  },
  head: [44, -114],
  mouth: [88, -94],
  center: [-6, -62],
  motion: motion('breathe', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'a long bare tail ending in a round brush of soot-tipped bristles',
  k: 0.92,
  dx: 6,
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
    pc('earF', 'earF', 1, ...ear(26, -204, 0, -284, 28, -4, false)),
    pc('legsF', 'legBF', 1, ...hind([-10, -84], [24, -50], [-6, -16], 22, 14, 76)),
    pc(
      'armF',
      'legFF',
      1,
      ...limb({
        hip: [16, -140],
        knee: [30, -112],
        ankle: [44, -96],
        thigh: 10,
        shin: 9,
        fill: 'base',
        foot: 'none',
      }),
      ci('base', 48, -92, 9),
      ...claws('accent', [[54, -88]], 11, 70, 0.2),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      pa(
        'base',
        tube([
          [-40, -70, 9],
          [-78, -84, 8],
          [-98, -130, 7],
          [-92, -178, 7],
        ]),
      ),
      ...brush(-78, -222, 48, 17),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      el('base', -4, -112, 50, 68, -16),
    ),
    pc('legs', 'legBN', 4, ...hind([-26, -86], [12, -50], [-20, -16], 28, 14, 92)),
    px('ruff', 'body', 5, { ...fur, role: 'feature' }, tuft('second', [28, -166], [40, -118], 5, 40)),
    pc(
      'arm',
      'legFN',
      6,
      ...limb({
        hip: [26, -138],
        knee: [42, -110],
        ankle: [58, -94],
        thigh: 11,
        shin: 9.5,
        fill: 'base',
        foot: 'none',
      }),
      sub(ci('base', 62, -90, 10), 0.45),
      ...claws(
        'accent',
        [
          [68, -86],
          [62, -82],
        ],
        11,
        70,
        0.2,
      ),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 40, -184, 40),
      sub(tuft('base', [16, -168], [0, -154], 3, 26), 0.45),
      sub(tuft('base', [30, -218], [20, -234], 3, 22), 0.45),
      ...muzzle('second', 74, -170, 17, 12, { nose: 'extra', rot: -10 }),
    ),
    pc('ear', 'earN', 8, ...ear(44, -218, 40, -300, 30, 4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [48, -192],
      [68, -194],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [40, -184],
  mouth: [84, -164],
  center: [-4, -112],
  motion: motion('breathe', 'pounce', 0.45, 0.035),
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'the tail rises over the back like a sweep rod, ending in a big soot-tipped round brush',
  k: 0.78,
  dx: 8,
  batch: 'P14',
});

export default {
  provenance: provenance('content/families/tumbun/brief.ts', 'P14', 1),
  arts: [tumbun, tumblebuck],
} satisfies FormArtModule;
