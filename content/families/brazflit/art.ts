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
const antenna = (b: XY, c: XY, t: XY): Prim[] => {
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
          [b[0], b[1], 5.6],
          [at(0.5)[0], at(0.5)[1], 5.4],
          [t[0], t[1], 5.4],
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
const leg = ([a, b, c]: [XY, XY, XY]) => [
  ca('extra', a[0], a[1], b[0], b[1], 6, 5.6),
  sub(ca('extra', b[0], b[1], c[0], c[1], 5.6, 5.5), 0.45),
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
      pa('base', 'M36 -140C40 -192 74 -228 106 -224C114 -192 96 -156 50 -128Z'),
      ...veins([40, -136], [[94, -216]]),
    ),
    px('abdomen', 'tail1', 2, { surface: 'gel', role: 'hook' }, ...lantern(-6, -70, 24, 44, 30, 3)),
    pc(
      'legs',
      'legFN',
      2,
      ...leg([
        [34, -102],
        [54, -84],
        [52, -60],
      ]),
      ...leg([
        [20, -100],
        [28, -74],
        [20, -54],
      ]),
    ),
    px(
      'hindwing',
      'wingN',
      3,
      {},
      pa('base', 'M6 -106C-40 -124 -100 -110 -112 -74C-100 -40 -52 -44 -2 -88Z'),
      ...coal(-70, -82, 14),
      ...veins(
        [2, -100],
        [
          [-100, -80],
          [-70, -54],
        ],
      ),
    ),
    px(
      'body',
      'body',
      4,
      { surface: 'fur' },
      el('base', 22, -116, 28, 34, 22),
      sub(tuft('second', [40, -140], [58, -116], 4, 40), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      { role: 'feature' },
      pa('base', 'M14 -128C-2 -196 -58 -240 -110 -222C-124 -180 -102 -134 -36 -110Z'),
      sub(lf('second', 6, -146, -98, -226, 13, 10), 0.45),
      mk(ci('extra', -118, -214, 24)),
      ...coal(-58, -160, 18),
      ...veins(
        [12, -124],
        [
          [-96, -216],
          [-106, -168],
          [-74, -124],
        ],
      ),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      ...antenna([54, -170], [50, -222], [10, -238]),
      ...antenna([70, -172], [92, -224], [56, -246]),
      ci('base', 62, -146, 28),
      mk(el('second', 70, -138, 22, 20)),
      sub(tuft('base', [50, -170], [52, -186], 4, 28), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [64, -148],
      [80, -150],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [62, -146],
  mouth: [82, -132],
  center: [22, -116],
  k: 0.96,
  dx: 2,
  dy: 4,
  motion: motion('hover', 'swoop', 0.7, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a longer ribbed lantern abdomen glowing gold below two pairs of eye-spotted wings',
});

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
      pa('base', 'M44 -146C54 -194 84 -222 110 -216C116 -190 100 -158 60 -136Z'),
      ...veins([48, -142], [[100, -208]]),
    ),
    px(
      'hindwing',
      'wingN',
      2,
      { role: 'feature' },
      pa(
        'base',
        'M10 -118C-40 -136 -100 -130 -116 -104L-104 -92L-120 -64L-96 -60L-108 -30L-80 -38L-80 -6L-58 -32L-44 -4L-32 -42C-18 -60 -6 -84 2 -100Z',
      ),
      sub(lf('accent', -100, -72, -120, -64, 12, 2), 0.4),
      sub(lf('accent', -94, -40, -108, -30, 12, 2), 0.4),
      sub(lf('accent', -78, -22, -80, -6, 12, -2), 0.4),
      sub(lf('accent', -50, -20, -44, -4, 12, -2), 0.4),
      ...coal(-70, -96, 15),
      ...veins(
        [4, -112],
        [
          [-104, -100],
          [-84, -50],
          [-50, -30],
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
      ...lantern(6, -76, 42, 58, 30, 5),
      sub(el('second', 2, -82, 16, 26, 30), 0.35),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([
        [46, -104],
        [70, -84],
        [68, -58],
      ]),
      ...leg([
        [34, -100],
        [44, -74],
        [36, -50],
      ]),
    ),
    px(
      'body',
      'body',
      5,
      { surface: 'fur' },
      el('base', 34, -124, 34, 38, 22),
      sub(tuft('second', [50, -156], [80, -120], 6, 62), 0.45),
      sub(tuft('second', [20, -150], [0, -168], 4, 34), 0.45),
    ),
    px(
      'wing',
      'wingN',
      6,
      {},
      pa('base', 'M20 -140C-6 -196 -64 -224 -116 -206C-124 -170 -98 -130 -36 -112Z'),
      sub(lf('second', 10, -154, -98, -212, 14, 10), 0.45),
      mk(ci('extra', -124, -200, 24)),
      ...coal(-58, -164, 18),
      ...veins(
        [18, -136],
        [
          [-104, -200],
          [-114, -156],
          [-70, -118],
        ],
      ),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'fur' },
      ...antenna([62, -170], [56, -218], [18, -236]),
      ...antenna([78, -170], [98, -216], [64, -238]),
      ci('base', 72, -148, 25),
      mk(el('second', 80, -140, 19, 17)),
      sub(tuft('base', [60, -168], [62, -182], 4, 26), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [74, -150],
      [89, -152],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [72, -148],
  mouth: [92, -134],
  center: [30, -110],
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a swollen banded lantern abdomen glowing with ember cells over low flame-edged hindwings',
});

export default {
  provenance: provenance('content/families/brazflit/brief.ts', 'P01', 1),
  arts: [brazflit, brazmoth, brazlantern],
} satisfies FormArtModule;
