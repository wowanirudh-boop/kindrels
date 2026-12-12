import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'murkshroud';
/** Plum black (dark cue), mauve fur and wavy bands, old-gold comma marks, near-black pupils. */
const palette = { base: '#5A3D5E', second: '#C4A9BC', accent: '#E8C76A', extra: '#241828' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v);

/**
 * A wing outline: from the root along a curved leading edge to the first margin point, then a
 * scalloped margin (each scallop bulges `b` units away from the wing's centre), back to the root.
 */
function wing(root: XY[], lead: XY, margin: XY[], b: number) {
  const all = [...root, ...margin];
  const cx = all.reduce((s, p) => s + p[0], 0) / all.length;
  const cy = all.reduce((s, p) => s + p[1], 0) / all.length;
  const [r0, r1b] = [root[0] as XY, root[1] as XY];
  let d = `M${r0[0]} ${r0[1]}Q${lead[0]} ${lead[1]} ${(margin[0] as XY)[0]} ${(margin[0] as XY)[1]}`;
  for (let i = 1; i < margin.length; i++) {
    const [ax, ay] = margin[i - 1] as XY;
    const [bx, by] = margin[i] as XY;
    const [mx, my] = [(ax + bx) / 2, (ay + by) / 2];
    const l = Math.hypot(mx - cx, my - cy) || 1;
    d += `Q${r1(mx + ((mx - cx) / l) * b)} ${r1(my + ((my - cy) / l) * b)} ${bx} ${by}`;
  }
  return pa('base', `${d}L${r1b[0]} ${r1b[1]}Z`);
}

/** A comma eye mark: a gold comma with a near-black core. */
const comma = (x: number, y: number, r: number, a: number) => {
  const t = (a * Math.PI) / 180;
  const [tx, ty] = [r1(x + Math.cos(t) * r * 2.2), r1(y + Math.sin(t) * r * 2.2)];
  return [
    mk(
      pa(
        'accent',
        `M${x - r} ${y}C${x - r} ${r1(y - r * 1.33)} ${x + r} ${r1(y - r * 1.33)} ${x + r} ${y}Q${r1((x + tx) / 2 + r * 0.6)} ${r1((y + ty) / 2)} ${tx} ${ty}Q${x - r * 0.4} ${y + r * 0.6} ${x - r} ${y}Z`,
      ),
    ),
    sub(ci('extra', x, y - r * 0.15, r * 0.42), 0.35),
  ];
};

/** A near-black wavy band across a wing, from a to b, `n` waves of amplitude `amp`, `w` wide. */
function zig(a: XY, b: XY, n: number, amp: number, w: number) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy);
  const [nx, ny] = [-dy / l, dx / l];
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= n * 2; i++) {
    const t = i / (n * 2);
    const o = i % 2 ? amp : -amp;
    pts.push([a[0] + dx * t + nx * o, a[1] + dy * t + ny * o, w / 2]);
  }
  return mk(pa('second', tube(pts)));
}

/** A feathery antenna: a comb-edged leaf with three rib lines. */
const antenna = (x: number, y: number, tx: number, ty: number) => [
  sub(lf('second', x, y, tx, ty, 17, x < tx ? 6 : -6), 0.45),
  lw(`M${x} ${y}L${r1(x + (tx - x) * 0.88)} ${r1(y + (ty - y) * 0.88)}`, 0.6),
  lw(
    `M${r1(x + (tx - x) * 0.3 - 6)} ${r1(y + (ty - y) * 0.3)}L${r1(x + (tx - x) * 0.45)} ${r1(y + (ty - y) * 0.45)}L${r1(x + (tx - x) * 0.3 + 6)} ${r1(y + (ty - y) * 0.3)}`,
    0.6,
  ),
  lw(
    `M${r1(x + (tx - x) * 0.6 - 5)} ${r1(y + (ty - y) * 0.6)}L${r1(x + (tx - x) * 0.75)} ${r1(y + (ty - y) * 0.75)}L${r1(x + (tx - x) * 0.6 + 5)} ${r1(y + (ty - y) * 0.6)}`,
    0.6,
  ),
];

const murkshroud = form({
  id: 'murkshroud',
  family,
  plan: 'moth',
  cls: 'l',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      {},
      wing(
        [
          [10, -132],
          [24, -118],
        ],
        [50, -226],
        [
          [100, -226],
          [110, -204],
          [110, -180],
          [100, -160],
          [78, -142],
        ],
        8,
      ),
      lw('M14 -130L92 -204', 0.6),
      zig([30, -150], [100, -160], 2, 4, 11),
      ...comma(90, -186, 14, 60),
      wing(
        [
          [20, -120],
          [26, -98],
        ],
        [70, -142],
        [
          [78, -138],
          [90, -106],
          [112, -62],
          [72, -82],
          [40, -90],
        ],
        8,
      ),
      lw('M24 -112L84 -96', 0.6),
    ),
    px(
      'tails',
      'tail1',
      2,
      {},
      pa(
        'base',
        tube([
          [-108, -42, 8],
          [-128, -28, 7],
          [-136, -12, 6.5],
          [-124, -6, 6.2],
          [-116, -16, 6.2],
        ]),
      ),
      pa(
        'base',
        tube([
          [104, -70, 7.5],
          [120, -54, 6.8],
          [126, -38, 6.4],
          [114, -32, 6.2],
        ]),
      ),
    ),
    px(
      'legs',
      'legFN',
      2,
      {},
      ...jointLeg(
        'base',
        [
          [14, -80],
          [36, -66],
          [40, -42],
        ],
        7,
      ),
      ...jointLeg(
        'base',
        [
          [8, -72],
          [16, -50],
          [10, -30],
        ],
        7,
      ),
    ),
    px(
      'wingB',
      'wingN',
      3,
      {},
      wing(
        [
          [-2, -120],
          [6, -92],
        ],
        [-60, -126],
        [
          [-100, -124],
          [-110, -104],
          [-108, -82],
          [-98, -62],
          [-122, -30],
          [-78, -48],
          [-44, -42],
          [-14, -64],
        ],
        9,
      ),
      lw('M0 -104L-96 -88', 0.6),
      lw('M2 -96L-70 -54', 0.6),
      ...comma(-60, -76, 17, 150),
      zig([-10, -100], [-104, -96], 3, 5, 12),
    ),
    px(
      'body',
      'body',
      4,
      { surface: 'fur' },
      ca('base', -10, -66, 14, -134, 17, 24),
      lw('M-12 -92Q4 -86 22 -94', 0.6),
      lw('M-12 -76Q2 -70 18 -78', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      { role: 'hook' },
      wing(
        [
          [-2, -146],
          [-4, -112],
        ],
        [-46, -232],
        [
          [-116, -236],
          [-128, -214],
          [-132, -190],
          [-130, -166],
          [-120, -144],
          [-98, -124],
          [-74, -114],
          [-50, -110],
        ],
        9,
      ),
      ...comma(-84, -178, 21, 160),
      zig([-14, -150], [-104, -216], 3, 6, 12),
      lw('M-2 -136L-70 -226', 0.6),
      lw('M-2 -124L-126 -186', 0.6),
      lw('M-4 -140L-96 -200', 0.6),
      lw('M-4 -128L-110 -150', 0.6),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      pa('base', 'M-2 -126C-14 -166 8 -204 40 -200C66 -196 76 -170 68 -144C60 -132 48 -128 38 -130Z'),
      lw('M-2 -140Q2 -176 30 -186', 0.6),
      sub(ci('second', 40, -150, 22), 0.5),
      sub(tuft('second', [6, -132], [34, -110], 6, 52), 0.5),
      sub(tuft('second', [-4, -150], [-30, -150], 4, 34), 0.5),
      ...antenna(44, -170, 0, -238),
      ...antenna(34, -174, -18, -226),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [40, -150],
      [52, -146],
    ],
    size: 28,
    iris: 'extra',
  },
  head: [38, -150],
  mouth: [56, -138],
  center: [0, -110],
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a pair of gold comma eye marks on huge scalloped wings',
  batch: 'P09',
  k: 0.87,
  dx: 0,
  dy: -2,
});

export default {
  provenance: provenance('content/families/murkshroud/brief.ts', 'P09', 1),
  arts: growingStages([murkshroud], ['dimcloak', 3, 0.9531, 4, 1, 'm'], ['murkmote', 19, 0.94, -3, 1, 'xs']),
} satisfies FormArtModule;
