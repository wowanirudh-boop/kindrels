import type { EyeStyle, FormArtModule, PaletteSlot as S } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  type FormSpec,
  feathers,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
  tuft,
} from '../../art/plans/kit';

const family = 'twillow';
/** Slate-blue swift, cream throat, sooty coverts; the accent is the branch's type colour. */
const pal = (base: string, accent: string, second = '#EFE6D2') => ({
  base,
  second,
  accent,
  extra: '#2C3A4E',
});
const r = Math.round;
const D = Math.PI / 180;
type XY = [number, number];
const fur = { surface: 'fur' } as const;
const eye = (style: EyeStyle, x1: number, y1: number, x2: number, y2: number, size: number, iris?: S) => ({
  style,
  at: [
    [x1, y1],
    [x2, y2],
  ] as XY[],
  size,
  ...(iris ? { iris } : {}),
});
const bird = (o: Omit<FormSpec, 'family' | 'plan'>) => form({ ...o, family, plan: 'avian', batch: 'P14' });

/** A scythe wing: a long blade to the tip, n primaries fanning off its trailing edge, sooty coverts. */
const wing = (x: number, y: number, tx: number, ty: number, w: number, n = 3, sp = 14, cv: S = 'extra') => {
  const a = Math.atan2(ty - y, tx - x) / D;
  const len = Math.hypot(tx - x, ty - y);
  const at = (t: number): XY => [r(x + (tx - x) * t), r(y + (ty - y) * t)];
  return [
    lf('base', x, y, tx, ty, w, -6),
    ...feathers('base', at(0.3), a + sp, a + sp * 0.15, n, len * 0.68, w * 0.5, { shrink: 0.18 }),
    sub(lf(cv, x, y, ...at(0.5), w * 0.8, 0), 0.5),
  ];
};

/** The forked tail: two long outer streamers and short centre feathers. */
const fork = (x: number, y: number, a: number, len: number, sp: number, w: number, f: S = 'base') => [
  ...feathers(f, [x, y], a - sp, a + sp, 2, len, w),
  sub(
    lf(f, x, y, r(x + Math.cos(a * D) * len * 0.42), r(y + Math.sin(a * D) * len * 0.42), w * 1.4, 0),
    0.45,
  ),
];

/** A round swift head with the cream throat patch, a wide short bill and its gape line. */
const head = (cx: number, cy: number, q: number, f: S = 'base') => [
  ci(f, cx, cy, q),
  mk(el('second', r(cx + q * 0.4), r(cy + q * 0.62), r(q * 0.55), r(q * 0.38), -20)),
  sub(
    po(
      'extra',
      r(cx + q * 0.76),
      r(cy - q * 0.16),
      r(cx + q * 1.42),
      r(cy + q * 0.14),
      r(cx + q * 0.8),
      r(cy + q * 0.42),
    ),
    0.5,
  ),
  lw(`M${r(cx + q * 1.28)} ${r(cy + q * 0.15)}L${r(cx + q * 0.6)} ${r(cy + q * 0.22)}`, 0.8),
];

/** Tiny swift feet: toe pad, hooked claw. */
const toes = (x: number, y = 0) => [
  sub(el('extra', x, y - 6, 12, 6), 0.5),
  ...claws('extra', [[x + 9, y - 6]], 11, 30, 0.4),
];

const twillow = bird({
  id: 'twillow',
  k: 0.88,
  dx: 14,
  dy: -3,
  cls: 's',
  palette: pal('#4F6A8A', '#8FD0F0'),
  surface: 'fur',
  pieces: [
    px('tail', 'tail1', 1, { role: 'hook' }, ...fork(-50, -72, 170, 104, 20, 22)),
    pc('feet', 'legFN', 2, ...toes(-14), ...toes(18)),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      el('base', -4, -72, 62, 52, -8),
      sub(tuft('base', [-40, -112], [-62, -132], 3, 30), 0.45),
      lw('M30 -40Q40 -30 52 -34', 0.6),
    ),
    px(
      'wing',
      'wingN',
      4,
      fur,
      ...wing(2, -102, -92, -74, 28, 3, 16),
      mk(lf('accent', 4, -112, -82, -86, 16, -6)),
    ),
    px('head', 'head', 5, fur, ...head(54, -124, 42), sub(tuft('base', [42, -160], [30, -192], 3, 30), 0.45)),
  ],
  eyes: eye('round', 50, -132, 76, -134, 30, 'accent'),
  head: [54, -124],
  mouth: [110, -120],
  center: [-4, -80],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a big swallow-forked tail on a fluffy sooty swift chick',
});

/** An icicle streamer: a long pale blade with a faceted tip and a seam. */
/** An icicle streamer: a tapering shaft arcing up then drooping, frost barbs, an icicle tip. */
const icicle = (x: number, y: number, tx: number, ty: number, w: number, bend = 20) => {
  const q = (t: number, a: number, c: number, b: number) =>
    r((1 - t) ** 2 * a + 2 * t * (1 - t) * c + t * t * b);
  const cy = (y + ty) / 2 - (bend + w) * 0.5;
  return [
    lf('accent', x, y, tx, ty, w, bend),
    ...[0.4, 0.68].map((t) => {
      const bx = q(t, x, (x + tx) / 2, tx);
      const by = q(t, y, cy, ty);
      return sub(lf('second', bx, by + 2, bx - 10, by + 11, 10, 0), 0.4);
    }),
    sub(lf('accent', tx + 4, ty - 4, tx - 6, ty + 14, 10, 0), 0.45),
  ];
};

const tundrillow = bird({
  id: 'tundrillow',
  dx: 44,
  dy: -3,
  cls: 'm',
  palette: pal('#A8C0DA', '#BFE8F6', '#F8F6F0'),
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { surface: 'glossy', role: 'hook' },
      ...icicle(-88, -86, -156, -84, 13),
      ...icicle(-84, -62, -148, -56, 13),
      ...fork(-36, -84, 168, 60, 12, 18),
    ),
    pc(
      'feet',
      'legFN',
      2,
      ca('extra', 6, -46, 2, -8, 5),
      ca('extra', 28, -46, 26, -8, 5),
      ...toes(2),
      ...toes(28),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', 2, -112, 50, 74, -18),
      lw('M-20 -150Q-6 -140 8 -150', 0.6),
      lw('M-28 -128Q-12 -118 4 -128', 0.6),
      lw('M30 -126Q40 -112 40 -96', 0.6),
    ),
    px('wing', 'wingN', 4, {}, ...wing(-4, -150, -96, -62, 26, 3, -14, 'second')),
    px(
      'head',
      'head',
      5,
      {},
      ...head(32, -190, 32),
      sub(tuft('second', [8, -210], [-22, -222], 3, 20), 0.45),
    ),
  ],
  eyes: eye('keen', 30, -196, 50, -198, 22, 'accent'),
  head: [32, -190],
  mouth: [76, -186],
  center: [0, -112],
  motion: motion('bob', 'swoop', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'tail'],
  hook: 'long icicle streamers hanging from a frosted swallow tail',
});

/** The crest fan: plumes from one root, each with a violet eye-spot. */
const fan = (x: number, y: number, n: number, len: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (-160 + (i * 120) / (n - 1)) * D;
    const ex = r(x + Math.cos(a) * len * 0.78);
    const ey = r(y + Math.sin(a) * len * 0.78);
    return [
      sub(lf('base', x, y, r(x + Math.cos(a) * len), r(y + Math.sin(a) * len), 20, 0), 0.45),
      sub(ci('accent', ex, ey, 10), 0.4),
      sub(ci('extra', ex, ey, 5), 0.35),
    ];
  }).flat();

const trancillow = bird({
  id: 'trancillow',
  dx: 19,
  dy: 30,
  cls: 'm',
  palette: pal('#56648E', '#B07AD8'),
  pieces: [
    pc('wingF', 'wingF', 1, ...wing(-8, -132, -92, -240, 26, 3, 14), mk(el('accent', -86, -228, 26, 30))),
    pc('tail', 'tail1', 2, ...fork(-58, -100, 160, 74, 14, 18)),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.3 } }, el('base', -10, -112, 58, 40, -14)),
    pc('wing', 'wingN', 4, ...wing(8, -128, -64, -252, 28, 4, 16), mk(el('accent', -58, -238, 28, 34))),
    pc('head', 'head', 5, ...head(46, -150, 32)),
    px('crest', 'crest', 6, { role: 'hook' }, ...fan(40, -178, 5, 70)),
  ],
  eyes: eye('keen', 44, -156, 64, -158, 22, 'accent'),
  head: [46, -150],
  mouth: [90, -146],
  center: [-10, -112],
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['beak', 'wings', 'floating'],
  hook: 'a fan crest of violet eye-spotted plumes over a hovering swift',
});

const neck: [number, number, number][] = [
  [0, -128, 30],
  [36, -152, 23],
  [52, -184, 21],
  [70, -210, 19],
];
const nb = tubeBelly(neck, 0.45, 1);
const talon = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: 11,
    fill: 'base',
    foot: 'paw',
    footFill: 'extra',
    claws: 'extra',
  });

const twyrmillow = bird({
  id: 'twyrmillow',
  k: 0.77,
  dx: 24,
  dy: -2,
  cls: 'l',
  palette: pal('#4A6088', '#6A5ACD'),
  pieces: [
    pc('wingF', 'wingF', 1, ...wing(-30, -140, -130, -232, 30, 3, 14)),
    pc('legF', 'legFF', 1, ...talon([-44, -96], [-26, -58], [-40, -16], 18)),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-80, -110, 16],
          [-120, -92, 11],
          [-150, -104, 8],
        ]),
      ),
      ...fork(-146, -104, 180, 44, 24, 16),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.32 } }, el('base', -30, -108, 72, 56, -10)),
    pc('leg', 'legFN', 4, ...talon([-14, -94], [8, -56], [-6, -16], 20)),
    pc('wing', 'wingN', 5, ...wing(-12, -138, -100, -258, 34, 4, 14)),
    px(
      'neck',
      'crest',
      6,
      { role: 'hook', surface: 'glossy' },
      pa('base', tube(neck)),
      sub(pa('second', tube(nb.band)), 0.4),
      ...nb.scutes.map((d) => lw(d, 0.6)),
      ...[
        [22, -158],
        [38, -182],
        [54, -206],
      ].map(([x = 0, y = 0]) => sub(lf('accent', x, y, x - 18, y + 4, 15, 0), 0.4)),
      sub(lf('accent', 74, -232, 26, -258, 16, -6), 0.45),
      sub(lf('accent', 88, -236, 58, -270, 16, -6), 0.45),
    ),
    pc('head', 'head', 7, ...head(84, -214, 28)),
  ],
  eyes: eye('keen', 84, -220, 102, -222, 24, 'accent'),
  head: [84, -214],
  mouth: [122, -210],
  center: [-30, -120],
  motion: motion('bob', 'lunge', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'tail', 'horns'],
  hook: 'a long scaled wyvern neck with horn-like crest feathers, on a swift with a forked whip tail',
});

const typhillow = bird({
  id: 'typhillow',
  k: 0.82,
  dx: 16,
  dy: 6,
  cls: 'l',
  palette: pal('#4F6A8A', '#8FD0F0'),
  pieces: [
    pc('wingF', 'wingF', 1, ...wing(-10, -116, -146, -30, 50, 4, -12)),
    pc('tail', 'tail1', 2, ...fork(-70, -112, 180, 92, 13, 24)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.36 } },
      el('base', -4, -118, 80, 40, -4),
      lw('M-50 -100Q-10 -92 40 -98', 0.6),
    ),
    px(
      'wing',
      'wingN',
      4,
      { role: 'hook' },
      ...wing(4, -128, -146, -256, 58, 5, 16),
      mk(lf('accent', 4, -140, -112, -238, 14, -6)),
    ),
    pc('head', 'head', 5, ...head(78, -124, 34)),
  ],
  eyes: eye('keen', 78, -132, 100, -134, 26, 'accent'),
  head: [78, -124],
  mouth: [124, -120],
  center: [-4, -118],
  motion: motion('hover', 'swoop', 0.35, 0.04),
  anatomy: ['beak', 'wings', 'floating'],
  hook: 'huge scythe wings spread in a storm crescent, sky-blue on the leading edge',
});

/** Stone-plate coverts along the wing from (x, y) along (vx, vy): pointed plates, tip rows first. */
const plates = (x: number, y: number, vx: number, vy: number, q: number) => {
  const l = Math.hypot(vx, vy);
  const [ux, uy, nx, ny] = [vx / l, vy / l, vy / l, -vx / l];
  const out = [];
  for (const t of [0.72, 0.58, 0.44, 0.3, 0.16])
    for (const o of [-0.7, 0.7]) {
      const cx = x + vx * t + nx * o * q;
      const cy = y + vy * t + ny * o * q;
      const P = [-1, -0.75, 0.5, -0.85, 1.3, 0, 0.5, 0.85, -1, 0.75].map((v, i, a) =>
        i % 2
          ? r(cy + uy * (a[i - 1] as number) * q + ny * v * q)
          : r(cx + ux * v * q + nx * (a[i + 1] as number) * q),
      );
      out.push(sub(po('accent', ...P), 0.45));
    }
  return out;
};

const stout = (x: number, n: boolean) =>
  pc(
    n ? 'leg' : 'legF',
    n ? 'legFN' : 'legFF',
    n ? 4 : 2,
    ...limb({
      hip: [x, -64],
      knee: [x + 6, -36],
      ankle: [x + 2, -12],
      thigh: 18,
      shin: 11,
      fill: 'base',
      foot: 'paw',
      footFill: 'extra',
      claws: 'second',
    }),
  );

const terrillow = bird({
  id: 'terrillow',
  dy: -2,
  cls: 'm',
  palette: pal('#6C6E78', '#B08A5A'),
  pieces: [
    pc('tail', 'tail1', 1, ...fork(-44, -78, 156, 76, 16, 22)),
    stout(-10, false),
    stout(24, true),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.32 } },
      el('base', 0, -112, 62, 74, -8),
      lw('M40 -70Q48 -56 44 -44', 0.6),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'stone', role: 'hook' },
      ...wing(-8, -164, -94, -42, 42, 3, -14),
      ...plates(-8, -164, -86, 122, 11),
    ),
    pc(
      'head',
      'head',
      6,
      ...head(32, -190, 34),
      sub(po('accent', 14, -203, 38, -213, 64, -206, 62, -198, 38, -203, 16, -196), 0.45),
    ),
  ],
  eyes: eye('stern', 30, -196, 52, -198, 22),
  head: [32, -190],
  mouth: [80, -186],
  center: [0, -112],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'stone-plate feathers shingled over the wings of a heavy upright cliff swift',
});

const shank = (x: number, k: number, hook: boolean) =>
  px(
    hook ? 'legs' : 'legsF',
    hook ? 'legFN' : 'legFF',
    hook ? 4 : 2,
    hook ? { role: 'hook' } : {},
    ...limb({
      hip: [x, -100],
      knee: [x + k, -58],
      ankle: [x + 2, -16],
      thigh: 18,
      shin: 8,
      fill: 'base',
      foot: 'paw',
      footLen: 30,
      footFill: 'extra',
    }),
    ...claws(
      'second',
      [
        [x + 26, -12],
        [x + 18, -10],
        [x + 10, -9],
      ],
      20,
      8,
      0.4,
    ),
  );

const taupillow = bird({
  id: 'taupillow',
  k: 0.93,
  dy: -1,
  cls: 'm',
  palette: pal('#363844', '#2A2233'),
  pieces: [
    pc('tail', 'tail1', 1, ...fork(-24, -108, 128, 50, 12, 16)),
    shank(-12, -10, false),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        marking: { kind: 'spots', fill: 'second', n: 7, size: 0.07, seed: 3, area: [0.45, 0.3, 1, 0.9] },
      },
      el('base', 4, -140, 54, 60, -4),
      sub(tuft('base', [36, -96], [44, -78], 3, 40), 0.45),
    ),
    shank(10, 10, true),
    pc('wing', 'wingN', 5, ...wing(2, -170, -54, -92, 22, 3, -12)),
    px(
      'head',
      'head',
      6,
      {},
      ...head(18, -208, 38),
      mk(el('second', 30, -208, 32, 30)),
      mk(pa('accent', 'M-4 -222Q26 -238 60 -220Q52 -200 30 -204Q10 -200 -4 -222Z')),
    ),
  ],
  eyes: eye('stern', 20, -216, 44, -218, 24, 'second'),
  head: [18, -208],
  mouth: [72, -204],
  center: [0, -140],
  motion: motion('bob', 'lunge', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'long digging legs under an upright burrowing swift with a dark crescent mask',
});

export default {
  provenance: provenance('content/families/twillow/brief.ts', 'P14', 1),
  arts: growingStages(
    [twillow, tundrillow, trancillow, twyrmillow, typhillow, terrillow, taupillow],
    ['twibough', 0, 1, 3, 0, 'm'],
  ),
} satisfies FormArtModule;
