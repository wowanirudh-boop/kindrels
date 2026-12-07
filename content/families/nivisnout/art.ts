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
/** Pale ice-cyan shell and snout, frost blue-grey legs and antennae, white rime, violet tips. */
const palette = { base: '#BFE8F0', second: '#6E87AE', accent: '#F4FCFF', extra: '#7A6CC8' };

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
    sub(ca('second', f[0], f[1], f[0] + d * 14, f[1] + 1, 5, 5), 0.45),
    ...claws('extra', [[f[0] + d * 16, f[1]]], 9, d === 1 ? 20 : 160, d * 0.3),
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
          [26, -72],
          [50, -62],
          [52, -6],
        ],
        5,
      ),
      ...leg(
        [
          [-14, -62],
          [8, -50],
          [2, -6],
        ],
        5,
      ),
      ...leg(
        [
          [-58, -60],
          [-82, -50],
          [-86, -6],
        ],
        5,
      ),
    ),
    px(
      'shell',
      'body',
      3,
      {
        marking: { kind: 'spots', fill: 'accent', n: 8, size: 0.05, seed: 4, area: [0.12, 0.2, 0.85, 0.75] },
      },
      el('base', -34, -92, 74, 50, -5),
      ln('M34 -104Q-24 -156 -106 -108'),
      lw('M30 -88Q-30 -130 -104 -88', 0.6),
      lw('M24 -70Q-34 -98 -98 -66', 0.6),
    ),
    px(
      'rime',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      hex(-70, -138, 12, 10),
      hex(-42, -150, 15, -6),
      hex(-12, -140, 11, 14),
      hex(-94, -114, 10, 0),
      icicle(-104, -84, 24, -4),
      icicle(-94, -58, 24, -2),
      icicle(-76, -42, 20, 0),
      lw('M-42 -166L-42 -134', 0.6),
    ),
    pc(
      'thorax',
      'body',
      5,
      el('base', 36, -88, 26, 28, -10),
      sub(el('base', 42, -110, 12, 7, -20), 0.45),
      lw('M26 -112Q40 -100 44 -64', 0.6),
    ),
    pc(
      'head',
      'head',
      6,
      pa(
        'base',
        tube([
          [62, -96, 10],
          [84, -88, 8],
          [98, -70, 7],
          [104, -48, 6],
          [104, -28, 5.5],
        ]),
      ),
      ci('base', 60, -96, 17),
      lw('M76 -96Q94 -86 100 -60', 0.6),
      sub(ca('second', 104, -42, 104, -28, 6, 5.5), 0.45),
      ...claws(
        'extra',
        [
          [100, -24],
          [107, -24],
        ],
        9,
        80,
        0.35,
      ),
    ),
    pc(
      'antenna',
      'earN',
      7,
      ca('second', 90, -78, 112, -86, 5, 5),
      sub(ca('second', 112, -86, 118, -104, 5, 5), 0.45),
      sub(el('extra', 119, -110, 7, 10, 15), 0.45),
      lw('M114 -112L124 -110', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      8,
      ...leg(
        [
          [38, -66],
          [62, -54],
          [66, -6],
        ],
        5.5,
      ),
      ...leg(
        [
          [-2, -54],
          [22, -42],
          [16, -6],
        ],
        5.5,
      ),
      ...leg(
        [
          [-48, -54],
          [-72, -44],
          [-76, -6],
        ],
        5.5,
      ),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [58, -102],
      [70, -100],
    ],
    size: 18,
    iris: 'extra',
  },
  head: [60, -96],
  mouth: [104, -26],
  center: [-30, -92],
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'shell'],
  hook: 'a long down-curved ice snout and a domed wing case crusted with hexagonal rime crystals and icicles',
  batch: 'P10',
});

export default {
  provenance: provenance('content/families/nivisnout/brief.ts', 'P10', 1),
  arts: [nivisnout],
} satisfies FormArtModule;
