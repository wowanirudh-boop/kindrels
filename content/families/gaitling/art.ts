import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  scarBrow,
  sub,
  tube,
  tuft,
  wraps,
} from '../../art/plans/kit';

const family = 'gaitling';
/** Ash-grey plumage, near-black flight feathers and quills, red-orange face skin and gaiters. */
const palette = { base: '#C8CDD3', second: '#2C2B33', accent: '#E0582C', extra: '#F1E5C6' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const down = { surface: 'fur' } as const;

/** Toes fanning from F along angle a (deg): two forward, one back, each with a talon. */
function toes(F: XY, a: number, L: number) {
  const out = [];
  const tips: [XY, number][] = [];
  for (const [o, l] of [
    [-9, 1],
    [5, 0.9],
    [186, 0.5],
  ] as const) {
    const t = ((a + o) * Math.PI) / 180;
    const tip: XY = [r1(F[0] + Math.cos(t) * L * l), r1(F[1] + Math.sin(t) * L * l)];
    out.push(sub(lf('second', F[0], F[1], tip[0], tip[1], 12, 0), 0.5));
    tips.push([tip, a + o]);
  }
  for (const [tip, ang] of tips) out.push(...claws('extra', [tip], 11, ang + 2, 0.3));
  return out;
}

/** A bird leg: feathered trouser to the heel, a tarsus (scaled gaiter when `g`) and taloned toes. */
function leg(
  hip: XY,
  heel: XY,
  foot: XY,
  r: number,
  a: number,
  L: number,
  g: number,
  tw = r * 3.2,
  tf: 'base' | 'second' = 'base',
  w = 0,
) {
  const out = [
    ca(g ? 'accent' : 'second', heel[0], heel[1], foot[0], foot[1], r, r * 0.8),
    // Fighting cue: pale wraps bound round the shin above the toes, like a kickboxer's tape.
    ...(w ? wraps('base', heel, foot, r, { n: w, from: 0.5, to: 0.86, band: 11 }) : []),
    ...toes(foot, a, L),
    sub(tuft(tf, hip, heel, 3, tw), 0.5),
  ];
  for (let i = 1; i <= g; i++) {
    const t = i / (g + 1);
    const x = heel[0] + (foot[0] - heel[0]) * t;
    const y = heel[1] + (foot[1] - heel[1]) * t;
    const len = Math.hypot(foot[0] - heel[0], foot[1] - heel[1]);
    const nx = (-(foot[1] - heel[1]) / len) * r;
    const ny = ((foot[0] - heel[0]) / len) * r;
    const ux = ((foot[0] - heel[0]) / len) * r * 0.7;
    const uy = ((foot[1] - heel[1]) / len) * r * 0.7;
    out.push(lw(`M${r1(x + nx)} ${r1(y + ny)}Q${r1(x + ux)} ${r1(y + uy)} ${r1(x - nx)} ${r1(y - ny)}`, 0.7));
  }
  return out;
}

/** Long tail plumes hanging back: grey shafts with near-black tips. */
function plumes(root: XY, angles: number[], len: number) {
  return angles.flatMap((a, i) => {
    const t = (a * Math.PI) / 180;
    const l = len * (1 - i * 0.18);
    const tip: XY = [r1(root[0] + Math.cos(t) * l), r1(root[1] + Math.sin(t) * l)];
    const m: XY = [r1(root[0] + Math.cos(t) * l * 0.7), r1(root[1] + Math.sin(t) * l * 0.7)];
    return [
      sub(lf('base', root[0], root[1], tip[0], tip[1], 16, -3), 0.5),
      sub(lf('second', m[0], m[1], tip[0], tip[1], 12, -1), 0.45),
    ];
  });
}

/** A folded wing: grey coverts over near-black primaries fanning back. */
function wing(root: XY, tip: XY, w: number, n: number) {
  const a = (Math.atan2(tip[1] - root[1], tip[0] - root[0]) * 180) / Math.PI;
  const len = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
  const m: XY = [root[0] + (tip[0] - root[0]) * 0.45, root[1] + (tip[1] - root[1]) * 0.45];
  return [
    ...feathers('second', m, a - 8, a + 8, n, len * 0.62, w * 0.42),
    lf(
      'base',
      root[0],
      root[1],
      r1(root[0] + (tip[0] - root[0]) * 0.72),
      r1(root[1] + (tip[1] - root[1]) * 0.72),
      w,
      -6,
    ),
    sub(lf('base', root[0] + 6, root[1] + 4, m[0], m[1], w * 0.6, -4), 0.5),
  ];
}

/** Head: neck tube, skull, red face skin, hooked beak with a dark tip. */
function head(neck: [number, number, number][], c: XY, r: number, s: number) {
  const [x, y] = c;
  return [
    pa('base', tube(neck)),
    ci('base', x, y, r),
    mk(el('accent', x + r * 0.35, y - r * 0.05, r * 0.55, r * 0.42, -8)),
    pa(
      'second',
      `M${x + r * 0.7} ${y - r * 0.45}C${x + r * 1.5 * s} ${y - r * 0.6} ${x + r * 2.1 * s} ${y - r * 0.1} ${x + r * 1.95 * s} ${y + r * 0.55}C${x + r * 1.7 * s} ${y + r * 0.2} ${x + r * 1.2} ${y + r * 0.4} ${x + r * 0.7} ${y + r * 0.35}Z`,
    ),
    sub(el('accent', x + r * 0.82, y - r * 0.08, r * 0.24, r * 0.32), 0.45),
    ln(`M${x + r * 0.95} ${y + r * 0.12}Q${x + r * 1.4} ${y + r * 0.18} ${x + r * 1.75 * s} ${y + r * 0.1}`),
  ];
}

const gaitling = form({
  id: 'gaitling',
  family,
  batch: 'P05',
  plan: 'wader',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-22, -92], [-30, -66], [-26, -10], 7, 0, 34, 0, 26, 'base', 1)),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      ...feathers('second', [12, -204], 190, 236, 3, 48, 14, { bend: 4 }),
    ),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'extra', depth: 0.24 } },
      el('base', -12, -104, 50, 46, -6),
      sub(tuft('base', [-52, -118], [-74, -98], 3, 26), 0.45),
    ),
    pc('legs', 'legFN', 4, ...leg([8, -88], [2, -62], [12, -10], 7, 0, 36, 0, 26, 'base', 2)),
    px('wing', 'wingN', 5, down, ...wing([4, -128], [-62, -96], 30, 2)),
    px(
      'head',
      'head',
      6,
      down,
      ...head(
        [
          [8, -138, 20],
          [26, -166, 26],
        ],
        [32, -176],
        38,
        0.72,
      ),
      sub(tuft('base', [2, -196], [-16, -206], 3, 20), 0.45),
      // Fighting cue: a heavy scarred brow over the near eye.
      ...scarBrow('second', [58, -182], 15),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [40, -182],
      [58, -184],
    ],
    size: 28,
  },
  head: [32, -176],
  mouth: [86, -170],
  center: [-12, -110],
  motion: motion('bob', 'strike', 0.55, 0.04),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a stub crest of three black quills on a gawky downy chick',
  k: 0.96,
});

const gaitstride = form({
  id: 'gaitstride',
  family,
  batch: 'P05',
  plan: 'wader',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-36, -126], [-62, -78], [-86, -10], 7, 0, 36, 4, 21, 'base', 2)),
    pc('tail', 'tail1', 1, ...feathers('second', [-74, -140], 166, 186, 3, 60, 18, { shrink: 0.2 })),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      ...feathers('second', [42, -210], 170, 232, 5, 64, 12, { bend: 3, shrink: 0.15 }),
    ),
    px('body', 'body', 3, { belly: { fill: 'extra', depth: 0.3 } }, el('base', -24, -146, 62, 32, -6)),
    px(
      'legs',
      'legFN',
      4,
      { role: 'feature' },
      ...leg([2, -124], [30, -82], [26, -10], 8, 0, 40, 4, 25.6, 'base', 2),
    ),
    pc('wing', 'wingN', 5, ...wing([18, -160], [-88, -132], 40, 3)),
    px(
      'head',
      'head',
      6,
      { surface: 'matte' },
      ...head(
        [
          [24, -160, 15],
          [36, -186, 12],
          [48, -204, 13],
        ],
        [56, -208],
        26,
        1,
      ),
      ...scarBrow('second', [72, -211], 16),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -212],
      [72, -213],
    ],
    size: 20,
  },
  head: [56, -208],
  mouth: [106, -200],
  center: [-24, -146],
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a crest of five black quills swept back over a lean striding body',
  k: 0.9,
  dx: 12,
});

const gaitstomp = form({
  id: 'gaitstomp',
  family,
  batch: 'P05',
  plan: 'wader',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([-20, -122], [-8, -74], [-14, -10], 9, 0, 44, 5, 34, 'base', 2)),
    px('tail', 'tail1', 1, { role: 'feature' }, ...plumes([-70, -140], [112, 124], 150)),
    px(
      'crest',
      'crest',
      2,
      { role: 'hook' },
      ...feathers('second', [34, -218], 164, 238, 7, 76, 12, { bend: 4, shrink: 0.2 }),
    ),
    px('body', 'body', 3, { belly: { fill: 'extra', depth: 0.3 } }, el('base', -28, -150, 58, 38, -22)),
    pc('wing', 'wingN', 4, ...wing([6, -170], [-96, -128], 44, 4)),
    px(
      'legs',
      'legFN',
      5,
      { role: 'feature' },
      ...leg([0, -132], [38, -96], [90, -118], 10, -12, 44, 5, 38, 'base', 3),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'matte' },
      ...head(
        [
          [10, -170, 18],
          [30, -196, 14],
          [38, -212, 15],
        ],
        [44, -214],
        26,
        1.05,
      ),
      ...scarBrow('second', [60, -217], 17),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [48, -218],
      [60, -219],
    ],
    size: 22,
  },
  head: [44, -214],
  mouth: [96, -206],
  center: [-28, -150],
  motion: motion('bob', 'strike', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a dramatic crest of seven black quills and a gaitered leg chambered mid-kick',
  k: 0.85,
  dx: -8,
});

export default {
  provenance: provenance('content/families/gaitling/brief.ts', 'P05', 1),
  arts: [gaitling, gaitstride, gaitstomp],
} satisfies FormArtModule;
