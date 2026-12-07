import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'brazflit';
/** Ember-orange wings, a cream fuzzy collar, a gold lantern glow, coal-dark eye-spots and legs. */
const palette = { base: '#E07A2E', second: '#FBE6BE', accent: '#FFD45C', extra: '#4A2A36' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A coal eye-spot: a dark ring with a gold centre. */
const coal = (x: number, y: number, r: number) => [
  mk(ci('extra', x, y, r)),
  mk(ci('accent', x + r * 0.1, y - r * 0.1, r * 0.48)),
];

/** Wing veins: lines fanning from the root. */
const veins = (root: XY, tips: XY[]) =>
  tips.map(([x, y]) =>
    lw(`M${root[0]} ${root[1]}Q${r1((root[0] + x) / 2)} ${r1((root[1] + y) / 2 - 6)} ${x} ${y}`, 0.6),
  );

/**
 * A plume antenna: a slender cream shaft arcing up and back from the head (base, bend, tip), with
 * a comb fringe of short barbs on both sides drawn as two zigzag lines.
 */
const antenna = (b: XY, c: XY, t: XY, w = 1): Prim[] => {
  const at = (f: number): XY => {
    const g = 1 - f;
    return [g * g * b[0] + 2 * g * f * c[0] + f * f * t[0], g * g * b[1] + 2 * g * f * c[1] + f * f * t[1]];
  };
  const comb = (side: 1 | -1) => {
    let d = '';
    for (let i = 0; i <= 5; i++) {
      const f = 0.25 + i * 0.1;
      const [x, y] = at(f);
      const [x2, y2] = at(Math.min(1, f + 0.02));
      const len = Math.hypot(x2 - x, y2 - y) || 1;
      const nx = (-(y2 - y) / len) * side;
      const ny = ((x2 - x) / len) * side;
      const h = 13 * Math.sin(Math.PI * (0.15 + f * 0.75));
      d += `${i ? 'L' : 'M'}${r1(x + nx * 4)} ${r1(y + ny * 4)}L${r1(x + nx * h + (x2 - x) * 2)} ${r1(y + ny * h + (y2 - y) * 2)}`;
    }
    return lw(d, 0.5);
  };
  return [
    sub(
      pa(
        'second',
        tube([
          [b[0], b[1], 5.6 * w],
          [at(0.5)[0], at(0.5)[1], 5.4 * w],
          [t[0], t[1], 5.4 * w],
        ]),
      ),
      0.45,
    ),
    comb(1),
    comb(-1),
  ];
};

/** The lantern abdomen: a glowing ribbed segment stack with a dark tuft at the tip. */
function lantern(cx: number, cy: number, rx: number, ry: number, rot: number, ribs: number): Prim[] {
  const a = (rot * Math.PI) / 180;
  const ux = -Math.sin(a);
  const uy = Math.cos(a);
  const vx = Math.cos(a);
  const vy = Math.sin(a);
  const out: Prim[] = [el('accent', cx, cy, rx, ry, rot)];
  for (let i = 1; i <= ribs; i++) {
    const t = -0.8 + (1.6 * i) / (ribs + 1);
    const half = rx * Math.sqrt(1 - t * t) * 0.96;
    const x = cx + ux * ry * t;
    const y = cy + uy * ry * t;
    out.push(
      lw(
        `M${r1(x - vx * half)} ${r1(y - vy * half)}Q${r1(x + ux * 6)} ${r1(y + uy * 6)} ${r1(x + vx * half)} ${r1(y + vy * half)}`,
        0.7,
      ),
    );
  }
  out.push(
    sub(
      tuft(
        'extra',
        [cx + ux * ry * 0.86, cy + uy * ry * 0.86],
        [cx + ux * (ry + 16), cy + uy * (ry + 16)],
        3,
        rx * 0.8,
      ),
      0.45,
    ),
  );
  return out;
}

/** A thin jointed leg: femur and tibia with a seam at the knee. */
const leg = ([a, b, c]: [XY, XY, XY], w = 6) => [
  ca('extra', a[0], a[1], b[0], b[1], w, w * 0.94),
  sub(ca('extra', b[0], b[1], c[0], c[1], w * 0.94, w * 0.92), 0.45),
];

const brazflit = form({
  id: 'brazflit',
  family,
  plan: 'moth',
  batch: 'P01',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M24 -128C26 -176 58 -206 90 -204C100 -178 82 -142 40 -114Z'),
      ...veins([28, -124], [[78, -196]]),
    ),
    px('abdomen', 'tail1', 2, { surface: 'gel', role: 'hook' }, ...lantern(-6, -70, 26, 32, 32, 2)),
    pc(
      'legs',
      'legFN',
      2,
      ...leg([
        [22, -90],
        [40, -72],
        [38, -50],
      ]),
      ...leg([
        [10, -88],
        [16, -64],
        [8, -46],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur' },
      el('base', 8, -104, 30, 32, 20),
      sub(tuft('second', [28, -126], [44, -100], 4, 40), 0.45),
    ),
    px(
      'wing',
      'wingN',
      4,
      { role: 'feature' },
      pa('base', 'M2 -116C-14 -178 -62 -216 -104 -200C-118 -164 -96 -120 -36 -98Z'),
      sub(lf('second', -6, -132, -92, -204, 13, 10), 0.45),
      mk(ci('extra', -112, -192, 22)),
      ...coal(-56, -146, 17),
      ...veins(
        [0, -112],
        [
          [-90, -196],
          [-104, -150],
          [-70, -110],
        ],
      ),
    ),
    px(
      'head',
      'head',
      5,
      { surface: 'fur' },
      ...antenna([42, -160], [36, -212], [-4, -228]),
      ...antenna([60, -164], [78, -214], [44, -236]),
      ci('base', 52, -132, 34),
      mk(el('second', 62, -122, 26, 24)),
      sub(tuft('base', [38, -160], [40, -178], 4, 34), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [54, -132],
      [74, -134],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [52, -132],
  mouth: [76, -114],
  center: [8, -104],
  motion: motion('hover', 'swoop', 0.8, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a short ribbed abdomen glowing gold like a little paper lantern',
});

/** Mirrors an absolute path (M/C/L/Q pairs only) about the vertical line x = cx. */
const mirror = (d: string, cx: number) => {
  let i = 0;
  return d.replace(/-?\d+(?:\.\d+)?/g, (m) => String(i++ % 2 === 0 ? r1(2 * cx - Number(m)) : Number(m)));
};

const brazmoth = form({
  id: 'brazmoth',
  family,
  plan: 'moth',
  batch: 'P01',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M44 -132C34 -172 -14 -204 -66 -206C-58 -182 -20 -152 30 -122Z'),
      ...veins([40, -132], [[-56, -200]]),
    ),
    px('abdomen', 'tail1', 3, { surface: 'gel', role: 'hook' }, ...lantern(-14, -96, 24, 46, 76, 3)),
    pc(
      'legs',
      'legFN',
      2,
      ...leg(
        [
          [50, -102],
          [66, -82],
          [62, -60],
        ],
        7,
      ),
      ...leg(
        [
          [34, -100],
          [40, -78],
          [30, -62],
        ],
        7,
      ),
    ),
    px(
      'hindwing',
      'wingN',
      2,
      {},
      pa('base', 'M22 -112C-26 -100 -92 -84 -122 -54C-98 -34 -44 -52 8 -96Z'),
      ...coal(-80, -70, 14),
      ...veins(
        [18, -108],
        [
          [-114, -58],
          [-60, -52],
        ],
      ),
    ),
    px(
      'body',
      'body',
      4,
      { surface: 'fur' },
      el('base', 42, -118, 34, 27, -8),
      sub(tuft('second', [56, -140], [74, -114], 4, 40), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      { role: 'feature' },
      pa('base', 'M36 -128C2 -162 -88 -190 -150 -180C-154 -152 -112 -126 -38 -114Z'),
      sub(lf('second', 26, -134, -142, -178, 13, 8), 0.45),
      mk(ci('extra', -152, -168, 17)),
      ...coal(-78, -152, 16),
      ...veins(
        [32, -126],
        [
          [-140, -176],
          [-136, -142],
          [-90, -122],
        ],
      ),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      ...antenna([70, -144], [50, -184], [8, -192], 1.2),
      ...antenna([86, -146], [92, -188], [54, -204], 1.2),
      ci('base', 80, -122, 27),
      mk(el('second', 88, -114, 21, 19)),
      sub(tuft('base', [68, -144], [70, -160], 4, 26), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [82, -124],
      [98, -126],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [80, -122],
  mouth: [100, -108],
  center: [30, -116],
  k: 0.8,
  dx: 10,
  motion: motion('hover', 'swoop', 0.7, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a longer ribbed lantern abdomen glowing gold, trailing behind as it glides on two pairs of swept-back eye-spotted wings',
});

/** Flame-tailed hindwing (near side): broad root, ragged tails hanging down with gold tips. */
const flameWing =
  'M0 -146C-40 -150 -96 -136 -114 -108L-100 -96L-120 -70L-94 -66L-106 -38L-78 -46L-78 -12L-56 -40L-40 -14L-30 -56C-18 -80 -8 -110 -2 -128Z';

const brazlantern = form({
  id: 'brazlantern',
  family,
  plan: 'moth',
  batch: 'P01',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M30 -172C58 -230 106 -264 140 -254C150 -218 124 -180 50 -156Z'),
      ...veins([34, -170], [[132, -248]]),
      pa('base', mirror(flameWing, 30)),
    ),
    px(
      'hindwing',
      'wingN',
      2,
      { role: 'feature' },
      pa('base', flameWing),
      sub(lf('accent', -102, -78, -120, -70, 14, 2), 0.4),
      sub(lf('accent', -92, -46, -106, -38, 14, 2), 0.4),
      sub(lf('accent', -76, -28, -78, -12, 14, -2), 0.4),
      sub(lf('accent', -46, -30, -40, -14, 14, -2), 0.4),
      ...coal(-66, -110, 15),
      ...veins(
        [-4, -140],
        [
          [-104, -106],
          [-90, -60],
          [-52, -40],
        ],
      ),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      {
        surface: 'gel',
        role: 'hook',
        marking: { kind: 'spots', fill: 'base', n: 6, size: 0.13, seed: 3, area: [0.1, 0.15, 0.9, 0.85] },
      },
      ...lantern(16, -86, 40, 54, 0, 5),
      sub(el('second', 6, -92, 14, 28, 0), 0.35),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg(
        [
          [40, -140],
          [64, -126],
          [70, -104],
        ],
        7.4,
      ),
      ...leg(
        [
          [30, -136],
          [46, -112],
          [46, -90],
        ],
        7.4,
      ),
    ),
    px(
      'body',
      'body',
      5,
      { surface: 'fur' },
      el('base', 18, -156, 34, 32, 0),
      sub(tuft('second', [34, -178], [56, -140], 6, 50), 0.45),
      sub(tuft('second', [0, -176], [-16, -194], 4, 30), 0.45),
    ),
    px(
      'wing',
      'wingN',
      6,
      {},
      pa('base', 'M4 -170C-22 -230 -80 -268 -130 -254C-142 -216 -112 -176 -40 -150Z'),
      sub(lf('second', -4, -184, -122, -254, 14, 10), 0.45),
      mk(ci('extra', -136, -244, 24)),
      ...coal(-70, -208, 18),
      ...veins(
        [2, -166],
        [
          [-118, -250],
          [-128, -206],
          [-80, -166],
        ],
      ),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      ...antenna([30, -214], [20, -254], [-14, -266], 1.25),
      ...antenna([46, -216], [66, -254], [40, -274], 1.25),
      ci('base', 40, -194, 26),
      mk(el('second', 48, -186, 20, 18)),
      sub(tuft('base', [28, -214], [30, -228], 4, 26), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [42, -196],
      [58, -198],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [40, -194],
  mouth: [60, -180],
  center: [18, -130],
  k: 0.76,
  dx: -18,
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a swollen banded lantern abdomen hanging below it, glowing with ember cells, as it hovers upright with wings raised in a wide V over low flame-tailed hindwings',
});

export default {
  provenance: provenance('content/families/brazflit/brief.ts', 'P01', 1),
  arts: [brazflit, brazmoth, brazlantern],
} satisfies FormArtModule;
