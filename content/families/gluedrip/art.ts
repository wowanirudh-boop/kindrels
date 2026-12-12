import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'gluedrip';
/** Crimson body, leaf-green legs and wings, a violet venom drip, amber resin globs. */
const palette = { base: '#A3243F', second: '#2F5A2E', accent: '#8E3FC4', extra: '#E8B23A' };
const chitin = { surface: 'chitin' } as const;
type XY = [number, number];

/** A teardrop (a drip): round bottom at `c` with radius `r`, the point `h` above it. */
const drop = (fill: 'accent' | 'extra' | 'second', c: XY, r: number, h: number) =>
  pa(
    fill,
    `M${c[0]} ${c[1] - h}Q${c[0] + r * 0.9} ${c[1] - r * 0.9} ${c[0] + r} ${c[1]}C${c[0] + r} ${c[1] + r * 1.33} ${c[0] - r} ${c[1] + r * 1.33} ${c[0] - r} ${c[1]}Q${c[0] - r * 0.9} ${c[1] - r * 0.9} ${c[0]} ${c[1] - h}Z`,
  );

/** A foreleg held up, its foot buried in a glob of amber resin with a hanging drip. */
const glueLeg = (pts: XY[], r: number, g: number) => {
  const f = pts[pts.length - 1] as XY;
  return [
    ...jointLeg('base', pts, r, { knees: true }),
    sub(ci('extra', f[0], f[1], g), 0.5),
    sub(drop('extra', [f[0] - g * 0.15, f[1] + g * 1.75], g * 0.55, g * 1.6), 0.5),
  ];
};

/** A walking leg with a leaf-shaped flange along the back of its shin (a leaf-footed bug's leg). */
const leafLeg = (pts: XY[], r: number, flange: number) => {
  const k = pts[1] as XY;
  const f = pts[2] as XY;
  const len = Math.hypot(f[0] - k[0], f[1] - k[1]) || 1;
  // Offset towards the back of the shin (away from the way the foot points).
  const side = f[0] >= k[0] ? -1 : 1;
  const ox = (side * Math.abs(f[1] - k[1]) * flange * 0.42) / len;
  const oy = (-Math.abs(f[0] - k[0]) * flange * 0.2) / len;
  const at = (t: number): XY => [
    Math.round(k[0] + (f[0] - k[0]) * t + ox),
    Math.round(k[1] + (f[1] - k[1]) * t + oy),
  ];
  const a = at(0.12);
  const b = at(0.82);
  const m = at(0.2);
  const n = at(0.7);
  return [
    ...jointLeg('base', pts, r, { hook: 'second', knees: true }),
    sub(lf('second', a[0], a[1], b[0], b[1], flange, 0), 0.5),
    lw(`M${m[0]} ${m[1]}L${n[0]} ${n[1]}`, 0.7),
  ];
};

/** A leaf (wing pad or wing) with a midrib and two side veins. */
const leaf = (root: XY, tip: XY, w: number, bend: number) => {
  const at = (t: number): XY => [root[0] + (tip[0] - root[0]) * t, root[1] + (tip[1] - root[1]) * t];
  const nx = -(tip[1] - root[1]);
  const ny = tip[0] - root[0];
  const nl = Math.hypot(nx, ny) || 1;
  const v = (t: number, s: number): XY => {
    const p = at(t);
    return [Math.round(p[0] + (nx / nl) * w * 0.28 * s), Math.round(p[1] + (ny / nl) * w * 0.28 * s)];
  };
  const a = at(0.05);
  const b = at(0.85);
  const m1 = at(0.35);
  const m2 = at(0.55);
  return [
    lf('second', root[0], root[1], tip[0], tip[1], w, bend),
    lw(`M${Math.round(a[0])} ${Math.round(a[1])}L${Math.round(b[0])} ${Math.round(b[1])}`, 0.9),
    lw(`M${Math.round(m1[0])} ${Math.round(m1[1])}L${v(0.5, 1).join(' ')}`, 0.6),
    lw(`M${Math.round(m2[0])} ${Math.round(m2[1])}L${v(0.7, -1).join(' ')}`, 0.6),
  ];
};

/**
 * A long narrow head on a neck, a big curved stabbing beak (a jaw) with a violet venom drop at the
 * tip, and side jaw hooks (`hooks`, 0 for none) flanking the beak.
 */
const head = (neck: XY, c: XY, tip: XY, r: number, venom: number, hooks: number) => {
  const out = [
    ca('base', neck[0], neck[1], c[0], c[1], r * 0.62, r),
    sub(
      pa(
        'base',
        `M${c[0] + r * 0.2} ${c[1] - r * 0.1}Q${tip[0] + r * 0.4} ${c[1] - r * 0.1} ${tip[0]} ${tip[1]}Q${tip[0] - r * 0.5} ${c[1] + r * 0.6} ${c[0]} ${c[1] + r * 0.85}Z`,
      ),
      0.5,
    ),
    lw(
      `M${c[0] + r * 0.4} ${c[1] + r * 0.35}Q${tip[0] - r * 0.3} ${c[1] + r * 0.3} ${tip[0] - r * 0.15} ${tip[1] - r * 0.25}`,
      0.7,
    ),
  ];
  if (hooks > 0) {
    // Two sickle mandibles under the beak, the far one first.
    out.unshift(...claws('accent', [[c[0] + r * 0.1, c[1] + r * 0.55]], hooks * 0.85, 50, 0.55));
    out.push(...claws('accent', [[c[0] + r * 0.5, c[1] + r * 0.6]], hooks, 25, 0.6));
  }
  out.push(sub(drop('accent', [tip[0] - 1, tip[1] + venom * 1.9], venom, venom * 1.9), 0.45));
  return out;
};

/** Violet poison markings on the abdomen: big drip shapes, clipped to it. */
const venomMarks = (at: XY[], r: number) => at.map((c) => mk(drop('accent', c, r, r * 2.1)));

const gluedrip = form({
  id: 'gluedrip',
  family,
  plan: 'insect',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...jointLeg(
        'base',
        [
          [28, -46],
          [64, -70],
          [88, -9],
        ],
        8,
        { hook: 'second' },
      ),
      ...jointLeg(
        'base',
        [
          [-4, -46],
          [-50, -76],
          [-80, -9],
        ],
        8,
        { hook: 'second' },
      ),
      ...glueLeg(
        [
          [44, -70],
          [56, -126],
          [92, -158],
        ],
        8,
        14,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { ...chitin, belly: { fill: 'accent', depth: 0.2 } },
      el('base', -50, -64, 66, 44, -4),
      ...venomMarks(
        [
          [-92, -58],
          [-56, -52],
          [-20, -54],
        ],
        9,
      ),
    ),
    px(
      'thorax',
      'body',
      3,
      chitin,
      el('base', 26, -74, 32, 28, -10),
      sub(pa('base', 'M4 -96Q26 -108 50 -94L46 -82Q26 -92 8 -82Z'), 0.5),
    ),
    px(
      'pads',
      'body',
      4,
      chitin,
      ...leaf([22, -98], [-62, -124], 38, 0.1),
      ...leaf([30, -86], [-78, -96], 44, -0.1),
    ),
    pc(
      'legsN',
      'legFN',
      5,
      ...leafLeg(
        [
          [8, -50],
          [-46, -80],
          [-100, -9],
        ],
        8.5,
        26,
      ),
      ...leafLeg(
        [
          [34, -52],
          [66, -84],
          [64, -9],
        ],
        8.5,
        20,
      ),
    ),
    px('head', 'head', 8, chitin, ...head([42, -84], [86, -112], [146, -70], 30, 10, 0)),
    pc(
      'antenna',
      'earN',
      2,
      ...jointLeg(
        'second',
        [
          [92, -136],
          [112, -176],
          [144, -194],
        ],
        8,
      ),
    ),
    px(
      'foreleg',
      'legFN',
      7,
      { role: 'hook' },
      ...glueLeg(
        [
          [50, -60],
          [86, -40],
          [118, -38],
        ],
        8.5,
        17,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [88, -122],
      [106, -122],
    ],
    size: 27,
  },
  head: [86, -112],
  mouth: [142, -74],
  center: [-24, -64],
  motion: motion('bob', 'pounce', 0.6, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'forelegs held out in front, each foot buried in a dripping glob of amber resin',
  batch: 'P05',
  k: 0.8,
  dx: -8,
});

/** The spined shoulder shield: a crimson plate with two thorns. */
const shield = (x: number, y: number) => [
  el('base', x, y, 38, 42, -30),
  sub(po('base', x - 6, y - 30, x - 46, y - 52, x - 22, y - 14), 0.5),
  sub(po('base', x + 14, y - 34, x + 8, y - 76, x + 30, y - 28), 0.5),
  lw(`M${x - 28} ${y + 12}Q${x - 6} ${y - 2} ${x + 20} ${y - 32}`, 0.7),
];

const gluelance = form({
  id: 'gluelance',
  family,
  plan: 'insect',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...jointLeg(
        'base',
        [
          [10, -118],
          [56, -150],
          [92, -10],
        ],
        10.5,
        { hook: 'second' },
      ),
      ...jointLeg(
        'base',
        [
          [-20, -110],
          [-80, -150],
          [-112, -10],
        ],
        10.5,
        { hook: 'second' },
      ),
      ...glueLeg(
        [
          [30, -170],
          [16, -236],
          [48, -292],
        ],
        10.5,
        17,
      ),
    ),
    px('wingF', 'wingF', 2, chitin, ...leaf([-4, -158], [-118, -318], 58, 0.12)),
    px(
      'abdomen',
      'body',
      3,
      { ...chitin, belly: { fill: 'accent', depth: 0.24 } },
      el('base', -66, -96, 84, 46, -14),
      ...venomMarks(
        [
          [-120, -80],
          [-80, -82],
          [-40, -92],
        ],
        10,
      ),
    ),
    px('wing', 'wingN', 4, chitin, ...leaf([6, -150], [-176, -256], 62, -0.1)),
    pc(
      'legsN',
      'legFN',
      5,
      ...leafLeg(
        [
          [-4, -112],
          [-70, -150],
          [-138, -10],
        ],
        11,
        30,
      ),
      ...leafLeg(
        [
          [22, -120],
          [76, -150],
          [72, -10],
        ],
        11,
        24,
      ),
    ),
    px('thorax', 'body', 6, chitin, ...shield(24, -150)),
    px('head', 'head', 10, chitin, ...head([40, -174], [72, -214], [136, -150], 28, 12, 50)),
    pc(
      'antenna',
      'earN',
      2,
      ...jointLeg(
        'second',
        [
          [70, -240],
          [80, -282],
          [112, -306],
        ],
        9.5,
      ),
    ),
    px(
      'foreleg',
      'legFN',
      9,
      { role: 'hook' },
      ...glueLeg(
        [
          [44, -160],
          [104, -186],
          [144, -246],
        ],
        11,
        20,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -226],
      [90, -226],
    ],
    size: 28,
  },
  head: [72, -214],
  mouth: [130, -156],
  center: [-40, -110],
  motion: motion('sway', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'both forelegs raised high, each foot a dripping glob of amber resin, under two leaf wings raised in a V',
  batch: 'P05',
  k: 0.66,
  dx: 14,
});

export default {
  provenance: provenance('content/families/gluedrip/brief.ts', 'P05', 2),
  arts: growingStages([gluedrip, gluelance], ['glueflow', 0, 1, -7, -1, 'm']),
} satisfies FormArtModule;
