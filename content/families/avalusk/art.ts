import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lf,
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

const family = 'avalusk';
/** Slate blue-grey hide, pale frost snout and belly, glacier-ice tusks, dark slate lids and nails. */
const palette = { base: '#7D8FA0', second: '#DCE6EE', accent: '#9FE8F6', extra: '#3C4A5A' };
const R = Math.round;

/** A faceted ice tusk from the gum (x, y) down to the tip, with a facet seam and two growth rings. */
function tusk(x: number, y: number, tx: number, ty: number, w: number): Prim[] {
  const mx = x + (tx - x) * 0.55;
  const my = y + (ty - y) * 0.55;
  return [
    po('accent', x - w / 2, y, x + w / 2, y, R(mx + w * 0.42), R(my), tx, ty, R(mx - w * 0.55), R(my)),
    lw(`M${x + 1} ${y + 4}L${R(tx - 2)} ${R(ty - 10)}`, 0.6),
    lw(`M${R(x - w * 0.45)} ${y + 18}L${R(x + w * 0.5)} ${y + 16}`, 0.6),
    lw(`M${R(mx - w * 0.5)} ${R(my - 6)}L${R(mx + w * 0.4)} ${R(my - 8)}`, 0.6),
  ];
}

/** A hexagonal frost platelet on the snout. */
const frost = (x: number, y: number, r: number) => {
  const p: number[] = [];
  for (let i = 0; i < 6; i++)
    p.push(R(x + r * Math.cos((i * Math.PI) / 3 + 0.5)), R(y + r * Math.sin((i * Math.PI) / 3 + 0.5)));
  return sub(po('accent', ...p), 0.4);
};

/** A flipper: a broad leaf with digit seams and small slate nails at the tip. */
const flipper = (
  x: number,
  y: number,
  tx: number,
  ty: number,
  w: number,
  bend: number,
  nails: boolean,
): Prim[] => [
  lf('base', x, y, tx, ty, w, bend),
  lw(`M${R(x + (tx - x) * 0.3)} ${R(y + (ty - y) * 0.3)}L${R(tx - 14)} ${R(ty - 4)}`, 0.6),
  lw(`M${R(x + (tx - x) * 0.35 - 6)} ${R(y + (ty - y) * 0.35)}L${R(tx - 26)} ${R(ty - 2)}`, 0.6),
  ...(nails
    ? claws(
        'extra',
        [
          [tx - 10, ty - 8],
          [tx - 22, ty - 6],
        ],
        11,
        20,
        0.2,
      )
    : []),
];

const avalusk = form({
  id: 'avalusk',
  family,
  batch: 'p16',
  plan: 'pinniped',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(30, -60, 74, -8, 22, -4, false)),
    pc(
      'tail',
      'tail1',
      2,
      ...flipper(-104, -28, -150, -56, 22, 6, false),
      ...flipper(-102, -22, -150, -6, 22, -6, false),
    ),
    pc('tuskF', 'jaw', 3, ...tusk(106, -96, 118, -16, 16)),
    px(
      'body',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.28 },
        marking: { kind: 'dapples', fill: 'second', n: 7, size: 0.07, seed: 4, area: [0, 0, 0.7, 0.4] },
      },
      pa(
        'base',
        tube([
          [-120, -24, 14],
          [-96, -34, 28],
          [-60, -50, 46],
          [-14, -68, 56],
          [28, -88, 52],
          [54, -112, 40],
        ]),
      ),
      lw('M30 -124Q14 -92 26 -50', 0.9),
      lw('M44 -132Q30 -100 40 -60', 0.8),
      lw('M-12 -112Q-28 -76 -14 -24', 0.8),
      lw('M-60 -84Q-72 -60 -62 -22', 0.7),
    ),
    pc('flipper', 'legFN', 5, ...flipper(40, -70, 88, -10, 28, -6, true)),
    px(
      'head',
      'head',
      6,
      {},
      ci('base', 70, -128, 36),
      sub(el('second', 102, -110, 32, 24, -8), 0.5),
      sub(el('second', 92, -100, 22, 16, -4), 0.45),
      frost(96, -122, 7),
      frost(112, -118, 7),
      frost(104, -106, 6.5),
      frost(120, -104, 6),
      lw('M116 -130Q124 -128 124 -120', 0.9),
      lw('M104 -132Q110 -132 112 -126', 0.8),
      lw('M58 -102Q66 -96 76 -98', 0.7),
    ),
    px('tusk', 'jaw', 7, { role: 'hook' }, ...tusk(90, -92, 98, -4, 18)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [68, -140],
      [88, -142],
    ],
    size: 22,
    lidFill: 'extra',
  },
  head: [70, -128],
  mouth: [110, -96],
  center: [-20, -64],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'two long faceted tusks of glacier ice reaching to the ground',
  k: 0.84,
  dx: 2,
});

export default {
  provenance: provenance('content/families/avalusk/brief.ts', 'p16', 1),
  arts: [avalusk],
} satisfies FormArtModule;
