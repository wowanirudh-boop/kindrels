import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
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
} from '../../art/plans/kit';

const family = 'zastrusk';
/** Slate blue-grey hide, pale frost snout and belly, glacier-ice tusks, dark slate lids and nails. */
const palette = { base: '#7D8FA0', second: '#DCE6EE', accent: '#9FE8F6', extra: '#3C4A5A' };
const R = Math.round;

/** A thick faceted ice tusk curving slightly forward from the gum (x, y) to the tip, with facet seams and rings. */
function tusk(x: number, y: number, tx: number, ty: number, w: number, bow = 10): Prim[] {
  const my = R((y + ty) / 2);
  const mx = R((x + tx) / 2 + bow);
  const h = w / 2;
  return [
    pa('accent', `M${x - h} ${y}Q${mx - h} ${my} ${tx} ${ty}Q${mx + h + 2} ${my} ${x + h} ${y}Z`),
    lw(`M${x + 2} ${y + 6}Q${mx + 2} ${my} ${tx - 1} ${ty - 12}`, 0.7),
    lw(`M${x - h + 1} ${y + 22}L${x + h} ${y + 18}`, 0.6),
    lw(`M${R(mx - h * 0.8)} ${my}L${R(mx + h * 0.8)} ${my - 4}`, 0.6),
    lw(
      `M${R((mx + tx) / 2 - h * 0.5)} ${R((my + ty) / 2)}L${R((mx + tx) / 2 + h * 0.5)} ${R((my + ty) / 2 - 3)}`,
      0.6,
    ),
  ];
}

/** A hexagonal frost platelet on the snout. */
const frost = (x: number, y: number, r: number) => {
  const p: number[] = [];
  for (let i = 0; i < 6; i++)
    p.push(R(x + r * Math.cos((i * Math.PI) / 3 + 0.5)), R(y + r * Math.sin((i * Math.PI) / 3 + 0.5)));
  return sub(po('accent', ...p), 0.4);
};

/** A splayed hind flipper with two digit seams. */
const hind = (x: number, y: number, tx: number, ty: number, w: number, bend: number): Prim[] => [
  lf('base', x, y, tx, ty, w, bend),
  lw(
    `M${R(x + (tx - x) * 0.3)} ${R(y + (ty - y) * 0.3 - 4)}L${R(tx + (x - tx) * 0.12)} ${R(ty + (y - ty) * 0.12 - 5)}`,
    0.6,
  ),
  lw(
    `M${R(x + (tx - x) * 0.3)} ${R(y + (ty - y) * 0.3 + 4)}L${R(tx + (x - tx) * 0.12)} ${R(ty + (y - ty) * 0.12 + 5)}`,
    0.6,
  ),
];

/** A jointed fore flipper: upper arm, elbow, forearm, a broad flipper hand on the ground with seams and claws. */
function fore(
  sh: [number, number],
  el0: [number, number],
  wr: [number, number],
  tip: number,
  r: number,
  nails: boolean,
): Prim[] {
  const out: Prim[] = [
    ca('base', sh[0], sh[1], el0[0], el0[1], r, r * 0.85),
    sub(ca('base', el0[0], el0[1], wr[0], wr[1], r * 0.85, r * 0.7), 0.5),
    sub(ci('base', el0[0], el0[1], R(r * 0.8)), 0.45),
    sub(
      pa(
        'base',
        `M${wr[0] - r * 0.7} ${wr[1]}Q${wr[0] - r} -4 ${wr[0] - 6} -2L${tip} -2Q${tip + 6} -14 ${tip - 10} -18Q${wr[0] + r} ${wr[1] - 4} ${wr[0] + r * 0.7} ${wr[1] - 6}Z`,
      ),
      0.5,
    ),
    lw(`M${wr[0] + 4} -12L${tip - 14} -8`, 0.6),
    lw(`M${wr[0]} -6L${tip - 24} -4`, 0.6),
  ];
  if (nails)
    out.push(
      ...claws(
        'extra',
        [
          [tip - 8, -15],
          [tip - 20, -13],
          [tip - 32, -12],
        ],
        11,
        10,
        0.2,
      ),
    );
  return out;
}

const zastrusk = form({
  id: 'zastrusk',
  family,
  batch: 'p16',
  plan: 'pinniped',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...fore([22, -96], [30, -56], [34, -26], 76, 16, false)),
    pc('tail', 'tail1', 2, ...hind(-108, -22, -150, -50, 22, 6), ...hind(-104, -16, -152, -4, 22, -6)),
    pc('tuskF', 'jaw', 3, ...tusk(124, -112, 126, -14, 18, 8)),
    px(
      'body',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.26 },
        marking: { kind: 'dapples', fill: 'second', n: 6, size: 0.06, seed: 4, area: [0.1, 0, 0.6, 0.35] },
      },
      pa(
        'base',
        'M-128 -18C-122 -70 -72 -126 -8 -142C24 -150 48 -164 70 -170L96 -108C80 -78 62 -56 36 -40C0 -12 -70 -4 -128 -18Z',
      ),
      lw('M44 -150Q30 -120 44 -92', 0.9),
      lw('M58 -156Q44 -124 58 -98', 0.9),
      lw('M28 -136Q14 -104 26 -74', 0.8),
      lw('M-40 -110Q-56 -70 -46 -16', 0.7),
      lw('M-84 -80Q-96 -50 -88 -14', 0.7),
    ),
    pc('flipper', 'legFN', 5, ...fore([48, -100], [60, -54], [62, -24], 116, 18, true)),
    px(
      'head',
      'head',
      6,
      {},
      el('base', 90, -150, 50, 44, -6),
      sub(el('base', 88, -178, 36, 13, -8), 0.5),
      sub(el('second', 114, -144, 30, 20, -4), 0.5),
      sub(el('second', 104, -122, 27, 23, 0), 0.5),
      sub(el('second', 128, -124, 22, 20, 0), 0.5),
      frost(98, -126, 7),
      frost(112, -118, 6.5),
      frost(126, -128, 6.5),
      frost(118, -144, 6.5),
      lw('M124 -154Q132 -152 134 -146', 0.9),
      lw('M110 -156Q116 -156 118 -150', 0.8),
      lw('M64 -128Q72 -118 84 -120', 0.7),
    ),
    px('tusk', 'jaw', 7, { role: 'hook' }, ...tusk(106, -110, 112, -6, 24, 12)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [80, -164],
      [100, -166],
    ],
    size: 23,
    lidFill: 'extra',
  },
  head: [90, -150],
  mouth: [116, -112],
  center: [-10, -80],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'two thick faceted tusks of glacier ice reaching to the ground',
  k: 0.79,
  dx: 2,
  dy: -4,
});

export default {
  provenance: provenance('content/families/zastrusk/brief.ts', 'p16', 1),
  arts: [zastrusk],
} satisfies FormArtModule;
