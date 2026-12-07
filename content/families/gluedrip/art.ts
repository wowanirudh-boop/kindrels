import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, jointLeg, lf, lw, mk, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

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
    ...jointLeg('second', pts, r, { knees: true }),
    sub(ci('extra', f[0], f[1], g), 0.5),
    sub(drop('extra', [f[0] - g * 0.15, f[1] + g * 1.75], g * 0.55, g * 1.6), 0.5),
  ];
};

/** A walking leg with a leaf-shaped flange along its shin (a leaf-footed bug's leg). */
const leafLeg = (pts: XY[], r: number, flange: number) => {
  const k = pts[1] as XY;
  const f = pts[2] as XY;
  return [
    sub(
      lf(
        'second',
        k[0] + (f[0] - k[0]) * 0.12,
        k[1] + (f[1] - k[1]) * 0.12,
        k[0] + (f[0] - k[0]) * 0.8,
        k[1] + (f[1] - k[1]) * 0.8,
        flange,
        f[0] > k[0] ? 0.35 : -0.35,
      ),
      0.5,
    ),
    ...jointLeg('second', pts, r, { hook: 'base', knees: true }),
    lw(
      `M${k[0] + (f[0] - k[0]) * 0.2} ${k[1] + (f[1] - k[1]) * 0.2}L${k[0] + (f[0] - k[0]) * 0.7} ${k[1] + (f[1] - k[1]) * 0.7}`,
      0.6,
    ),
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
    lw(`M${c[0] + r * 0.4} ${c[1] + r * 0.35}Q${tip[0] - r * 0.3} ${c[1] + r * 0.3} ${tip[0] - r * 0.15} ${tip[1] - r * 0.25}`, 0.7),
  ];
  if (hooks > 0) {
    const hx = c[0] + r * 0.55;
    const hy = c[1] + r * 0.75;
    out.push(
      sub(
        pa(
          'second',
          `M${hx - hooks * 0.3} ${hy - hooks * 0.2}Q${hx + hooks * 0.7} ${hy + hooks * 0.1} ${hx + hooks * 0.55} ${hy + hooks * 1.05}Q${hx + hooks * 0.25} ${hy + hooks * 0.45} ${hx - hooks * 0.35} ${hy + hooks * 0.45}Z`,
        ),
        0.5,
      ),
    );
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
        'second',
        [
          [30, -44],
          [72, -64],
          [96, -6],
        ],
        7.5,
        { hook: 'base' },
      ),
      ...jointLeg(
        'second',
        [
          [-6, -44],
          [-60, -70],
          [-96, -6],
        ],
        7.5,
        { hook: 'base' },
      ),
      ...glueLeg(
        [
          [44, -62],
          [72, -110],
          [116, -118],
        ],
        7.5,
        14,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { ...chitin, belly: { fill: 'accent', depth: 0.22 } },
      el('base', -62, -64, 76, 44, -3),
      ...venomMarks(
        [
          [-110, -58],
          [-72, -52],
          [-34, -52],
        ],
        9,
      ),
    ),
    px(
      'thorax',
      'body',
      3,
      chitin,
      el('base', 26, -72, 32, 28, -10),
      sub(pa('base', 'M4 -94Q26 -106 50 -92L46 -80Q26 -90 8 -80Z'), 0.5),
    ),
    px('pads', 'body', 4, chitin, ...leaf([30, -86], [-74, -104], 42, -0.1)),
    pc(
      'legsN',
      'legFN',
      5,
      ...leafLeg(
        [
          [8, -48],
          [-52, -76],
          [-112, -6],
        ],
        8,
        26,
      ),
      ...leafLeg(
        [
          [34, -50],
          [70, -80],
          [70, -6],
        ],
        8,
        20,
      ),
    ),
    px('head', 'head', 6, chitin, ...head([48, -78], [84, -84], [134, -40], 20, 9, 0)),
    pc(
      'antenna',
      'earN',
      2,
      ...jointLeg(
        'second',
        [
          [88, -100],
          [104, -138],
          [136, -156],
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
          [52, -60],
          [100, -96],
          [148, -104],
        ],
        8,
        17,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [86, -92],
      [100, -92],
    ],
    size: 22,
  },
  head: [84, -84],
  mouth: [130, -44],
  center: [-30, -64],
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
        'second',
        [
          [10, -118],
          [56, -150],
          [92, -6],
        ],
        10.5,
        { hook: 'base' },
      ),
      ...jointLeg(
        'second',
        [
          [-20, -110],
          [-80, -150],
          [-112, -6],
        ],
        10.5,
        { hook: 'base' },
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
          [-138, -6],
        ],
        11,
        30,
      ),
      ...leafLeg(
        [
          [22, -120],
          [76, -150],
          [72, -6],
        ],
        11,
        24,
      ),
    ),
    px('thorax', 'body', 6, chitin, ...shield(24, -150)),
    px('head', 'head', 7, chitin, ...head([42, -176], [70, -212], [128, -150], 22, 12, 30)),
    pc(
      'antenna',
      'earN',
      2,
      ...jointLeg(
        'second',
        [
          [66, -228],
          [72, -276],
          [104, -306],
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
          [100, -190],
          [134, -250],
        ],
        11,
        20,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [70, -222],
      [84, -222],
    ],
    size: 24,
  },
  head: [70, -212],
  mouth: [124, -154],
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
  arts: [gluedrip, gluelance],
} satisfies FormArtModule;
