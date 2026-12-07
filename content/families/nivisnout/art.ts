import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

type XY = [number, number];
const family = 'nivisnout';
/** Pale ice-cyan wing cases, deep frost-navy head, snout and legs, white rime, a violet sheen. */
const palette = { base: '#BFE8F0', second: '#35507A', accent: '#F4FCFF', extra: '#8E86D6' };

/** A rime crystal: a hexagonal facet stood on the shell, with a facet seam. */
const hex = (x: number, y: number, r: number, tilt = 0) => {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((i * 60 + 30 + tilt) * Math.PI) / 180;
    pts.push(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 1.25));
  }
  return sub(po('accent', ...pts), 0.45);
};

/** An icicle hanging from the wing-case rim. */
const icicle = (x: number, y: number, l: number, lean = 0) =>
  sub(
    pa(
      'accent',
      `M${x - 8} ${y}Q${x + lean * 0.5} ${y + l * 0.6} ${x + lean} ${y + l}Q${x + 3} ${y + l * 0.5} ${x + 8} ${y}Z`,
    ),
    0.45,
  );

/** A leg with a tarsal pad and a hooked claw. */
const leg = (pts: XY[], r: number) => {
  const f = pts[pts.length - 1] as XY;
  const p = pts[pts.length - 2] as XY;
  const d = f[0] >= p[0] ? 1 : -1;
  return [
    ...jointLeg('second', pts, r, { knees: true }),
    sub(ca('second', f[0], f[1], f[0] + d * 16, f[1] + 1, 6, 6), 0.45),
    ...claws('extra', [[f[0] + d * 16, f[1]]], 10, d === 1 ? 20 : 160, d * 0.3),
  ];
};

const nivisnout = form({
  id: 'nivisnout',
  family,
  plan: 'insect',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [24, -74],
          [56, -70],
          [64, -6],
        ],
        7,
      ),
      ...leg(
        [
          [-14, -64],
          [14, -54],
          [8, -6],
        ],
        7,
      ),
      ...leg(
        [
          [-58, -62],
          [-88, -58],
          [-100, -6],
        ],
        7,
      ),
    ),
    px(
      'shell',
      'body',
      3,
      {
        marking: { kind: 'spots', fill: 'accent', n: 8, size: 0.05, seed: 4, area: [0.12, 0.2, 0.85, 0.75] },
      },
      el('base', -40, -96, 84, 54, -5),
      ln('M38 -108Q-24 -164 -116 -112'),
      lw('M34 -92Q-30 -138 -114 -92', 0.6),
      lw('M28 -74Q-36 -104 -108 -70', 0.6),
    ),
    px(
      'rime',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      hex(-78, -150, 13, 10),
      hex(-48, -162, 16, -6),
      hex(-14, -152, 12, 14),
      hex(-104, -124, 10, 0),
      icicle(-122, -90, 28, -6),
      icicle(-110, -62, 28, -4),
      icicle(-86, -46, 22, 0),
      lw('M-48 -180L-48 -146', 0.6),
    ),
    pc(
      'thorax',
      'body',
      5,
      el('base', 40, -94, 30, 32, -10),
      sub(el('base', 48, -120, 14, 8, -20), 0.45),
      lw('M28 -122Q44 -108 48 -66', 0.6),
    ),
    pc(
      'head',
      'head',
      6,
      pa(
        'base',
        tube([
          [62, -104, 11],
          [92, -98, 9],
          [116, -82, 7.5],
          [130, -60, 6],
          [134, -42, 5],
        ]),
      ),
      ci('base', 66, -102, 20),
      sub(ca('second', 124, -66, 134, -44, 6.5, 6), 0.45),
      lw('M84 -104Q108 -96 124 -70', 0.6),
      ...claws(
        'extra',
        [
          [132, -44],
          [127, -40],
        ],
        11,
        100,
        0.4,
      ),
    ),
    pc(
      'antenna',
      'earN',
      7,
      ca('second', 102, -96, 108, -128, 6, 6),
      sub(ca('second', 108, -128, 124, -138, 6, 6), 0.45),
      sub(el('extra', 128, -142, 9, 13, -40), 0.45),
      lw('M122 -146L132 -138', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      8,
      ...leg(
        [
          [40, -70],
          [74, -62],
          [82, -6],
        ],
        7.5,
      ),
      ...leg(
        [
          [-2, -56],
          [28, -44],
          [24, -6],
        ],
        7.5,
      ),
      ...leg(
        [
          [-48, -56],
          [-80, -50],
          [-90, -6],
        ],
        7.5,
      ),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [64, -108],
      [78, -106],
    ],
    size: 21,
    iris: 'extra',
  },
  head: [66, -102],
  mouth: [132, -44],
  center: [-30, -96],
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a long curved frost-navy snout and a domed wing case crusted with hexagonal rime crystals and icicles',
  batch: 'P10',
  k: 0.88,
  dx: -8,
});

export default {
  provenance: provenance('content/families/nivisnout/brief.ts', 'P10', 1),
  arts: [nivisnout],
} satisfies FormArtModule;
