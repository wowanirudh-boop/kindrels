import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, lw, mk, motion, pa, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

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

/** A feathery (comb) antenna: a leaf vane with a shaft and barbs. */
const antenna = (b: XY, t: XY, w: number, bend: number): Prim[] => {
  const at = (f: number): XY => [b[0] + (t[0] - b[0]) * f, b[1] + (t[1] - b[1]) * f];
  const [mx, my] = at(0.5);
  const len = Math.hypot(t[0] - b[0], t[1] - b[1]);
  const nx = -(t[1] - b[1]) / len;
  const ny = (t[0] - b[0]) / len;
  const barbs = [0.32, 0.52, 0.72].map((f) => {
    const [x, y] = at(f);
    const [x2, y2] = at(f + 0.12);
    const h = w * 0.42 * Math.sin(Math.PI * (f + 0.06));
    return lw(
      `M${r1(x - nx * h)} ${r1(y - ny * h)}L${r1(x2)} ${r1(y2)}L${r1(x + nx * h)} ${r1(y + ny * h)}`,
      0.5,
    );
  });
  return [
    sub(lf('second', b[0], b[1], t[0], t[1], w, bend), 0.45),
    lw(`M${b[0]} ${b[1]}Q${r1(mx + bend)} ${r1(my)} ${r1(at(0.9)[0])} ${r1(at(0.9)[1])}`, 0.6),
    ...barbs,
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
      ...antenna([44, -160], [14, -214], 18, -6),
      ...antenna([62, -162], [100, -206], 18, -6),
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
          [-112, -168],
          [-74, -124],
        ],
      ),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      ...antenna([54, -172], [26, -230], 18, -6),
      ...antenna([72, -172], [110, -214], 18, -6),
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
      pa('base', 'M40 -150C46 -204 80 -240 112 -236C120 -204 100 -166 54 -138Z'),
      ...veins([44, -146], [[100, -228]]),
    ),
    px(
      'abdomen',
      'tail1',
      2,
      {
        surface: 'gel',
        role: 'hook',
        marking: { kind: 'spots', fill: 'base', n: 5, size: 0.14, seed: 3, area: [0.1, 0.15, 0.9, 0.85] },
      },
      ...lantern(-4, -76, 32, 52, 28, 4),
    ),
    pc(
      'legs',
      'legFN',
      2,
      ...leg([
        [38, -110],
        [62, -92],
        [60, -66],
      ]),
      ...leg([
        [24, -106],
        [34, -80],
        [26, -58],
      ]),
    ),
    px(
      'hindwing',
      'wingN',
      3,
      { role: 'feature' },
      pa(
        'base',
        'M6 -116C-40 -138 -100 -128 -116 -104L-104 -92L-124 -70L-98 -68L-112 -40L-82 -50L-80 -22L-58 -50C-36 -60 -14 -80 -2 -98Z',
      ),
      sub(lf('accent', -102, -76, -124, -70, 12, 2), 0.4),
      sub(lf('accent', -96, -54, -112, -40, 12, 2), 0.4),
      sub(lf('accent', -72, -42, -80, -22, 12, -2), 0.4),
      ...coal(-76, -98, 14),
      ...veins(
        [2, -110],
        [
          [-106, -96],
          [-74, -66],
        ],
      ),
    ),
    px(
      'body',
      'body',
      4,
      { surface: 'fur' },
      el('base', 26, -126, 30, 36, 22),
      sub(tuft('second', [44, -152], [64, -126], 5, 46), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      {},
      pa('base', 'M16 -138C0 -206 -58 -250 -112 -232C-126 -190 -104 -144 -36 -120Z'),
      sub(lf('second', 8, -156, -100, -236, 14, 10), 0.45),
      mk(ci('extra', -120, -224, 25)),
      ...coal(-60, -170, 19),
      ...veins(
        [14, -134],
        [
          [-98, -226],
          [-114, -178],
          [-76, -134],
        ],
      ),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      ...antenna([58, -182], [30, -244], 19, -6),
      ...antenna([76, -182], [116, -226], 19, -6),
      ci('base', 66, -156, 27),
      mk(el('second', 74, -148, 21, 19)),
      sub(tuft('base', [54, -180], [56, -196], 4, 28), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [68, -158],
      [84, -160],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [66, -156],
  mouth: [86, -142],
  center: [26, -126],
  k: 0.92,
  dx: 2,
  motion: motion('hover', 'swoop', 0.6, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'a swollen lantern abdomen glowing with ember cells under flame-tailed wings',
});

export default {
  provenance: provenance('content/families/brazflit/brief.ts', 'P01', 1),
  arts: [brazflit, brazmoth, brazlantern],
} satisfies FormArtModule;
