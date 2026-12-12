import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  scarBrow,
  sub,
  tube,
  tuft,
  wraps,
} from '../../art/plans/kit';

const family = 'mindstomp';
/** Lilac-grey plumage, black trousers and quills, orange face and legs, magenta glyph ink. */
const palette = { base: '#A7A3C9', second: '#2A2433', accent: '#F08A3C', extra: '#D04FE0' };
const plume = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * A stilt leg: black feathered trouser over the thigh, an orange scaled shank bound with dark
 * fighting wraps, toes and claws. `toe` turns the foot (0 flat, positive tips the toes down).
 */
const leg = (hip: XY, knee: XY, foot: XY, t: number, o: { wrap?: number; toe?: number } = {}) => {
  const a = ((o.toe ?? 0) * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const at = (u: number, v: number): [number, number] => [
    r1(foot[0] + u * c - v * s),
    r1(foot[1] + u * s + v * c),
  ];
  return [
    ca('accent', knee[0], knee[1], foot[0], foot[1], 7.2, 6.8),
    ...(o.wrap ? wraps('second', knee, foot, 7, { n: o.wrap, from: 0.3, to: 0.62, band: 9 }) : []),
    sub(lf('accent', ...at(-4, -4), ...at(26, 1), 13.6, 2), 0.45),
    sub(lf('accent', ...at(2, -4), ...at(-18, 1), 13.6, -2), 0.45),
    ...claws('second', [at(22, -2)], 10, 30 + (o.toe ?? 0), 0.3),
    sub(tuft('second', [hip[0], hip[1] - 4], [knee[0], knee[1] + 6], 4, t), 0.45),
  ];
};

/** Head: neck, skull, orange bare face, hooked dark beak, a heavy scarred fighter's brow. */
const head = (x: number, y: number, r: number, neck: [number, number, number][], brow = true) => [
  pa('base', tube(neck)),
  ci('base', x, y, r),
  mk(el('accent', x + r * 0.35, y - r * 0.05, r * 0.62, r * 0.48, -8)),
  sub(
    pa(
      'second',
      `M${r1(x + r * 0.72)} ${r1(y - r * 0.45)}Q${r1(x + r * 1.9)} ${r1(y - r * 0.5)} ${r1(x + r * 1.95)} ${r1(y + r * 0.45)}Q${r1(x + r * 1.6)} ${r1(y + r * 0.05)} ${r1(x + r * 0.75)} ${r1(y + r * 0.35)}Z`,
    ),
    0.5,
  ),
  lw(`M${r1(x + r * 0.8)} ${r1(y + r * 0.02)}L${r1(x + r * 1.5)} ${r1(y + r * 0.02)}`, 0.6),
  ...(brow ? scarBrow('second', [x + r * 0.32, y - r * 0.05], 16) : []),
];

/**
 * The quill crest: loose dark quills swept back from along the nape (`r0` to `r1`), the lower ones
 * longer and flatter, each tipped with a glowing glyph diamond.
 */
const crest = (r0: XY, r1_: XY, a0: number, a1: number, n: number, l0: number, l1: number) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const l = l0 + (l1 - l0) * t;
    const rx = r0[0] + (r1_[0] - r0[0]) * t;
    const ry = r0[1] + (r1_[1] - r0[1]) * t;
    const x = rx + Math.cos(a) * l;
    const y = ry + Math.sin(a) * l;
    out.push(sub(lf('second', r1(rx), r1(ry), r1(x), r1(y), 13.6, i % 2 ? 3 : -3), 0.45));
    const s = 7.5;
    out.push(sub(po('extra', r1(x), r1(y - s), r1(x + s), r1(y), r1(x), r1(y + s), r1(x - s), r1(y)), 0.4));
  }
  return out;
};

/** Folded wing: lilac coverts over black primaries. */
const wing = (x: number, y: number, len: number) => [
  ...feathers('second', [x, y], 160, 172, 3, len, 18, { shrink: 0.1 }),
  lf('base', x + 10, y - 6, x - len * 0.62, y + 8, 40, 6),
  lw(
    `M${r1(x - len * 0.1)} ${r1(y - 8)}Q${r1(x - len * 0.3)} ${r1(y + 6)} ${r1(x - len * 0.5)} ${r1(y + 6)}`,
    0.6,
  ),
];

/** Mantled wing, flared up and back for balance as it stamps: a fan of black primaries under lilac coverts. */
const flared = (x: number, y: number, len: number) => [
  ...feathers('second', [x, y], 186, 236, 5, len, 24, { shrink: 0.22, bend: 4 }),
  sub(lf('base', x + 8, y + 4, r1(x - len * 0.62), r1(y - len * 0.42), 52, -6), 0.5),
  lw(
    `M${r1(x - len * 0.06)} ${r1(y - 10)}Q${r1(x - len * 0.2)} ${r1(y - len * 0.3)} ${r1(x - len * 0.34)} ${r1(y - len * 0.42)}`,
    0.6,
  ),
];

/** Stage 1: a downy, big-headed juvenile standing upright, one leg cocked to stamp. */
const mindstomp = form({
  id: 'mindstomp',
  family,
  batch: 'P09',
  plan: 'wader',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legF', 'legFF', 1, ...leg([-14, -100], [-26, -54], [-14, -6], 30, { wrap: 2 })),
    px('tail', 'tail1', 1, plume, ...feathers('second', [-46, -116], 118, 136, 2, 46, 14)),
    px('crest', 'crest', 2, { role: 'hook' }, ...crest([28, -208], [36, -220], 200, 268, 5, 56, 44)),
    px('body', 'body', 3, plume, el('base', -6, -128, 44, 50, -28)),
    pc('leg', 'legFN', 4, ...leg([12, -100], [46, -86], [56, -46], 32, { wrap: 2, toe: 20 })),
    px('wing', 'wingN', 5, plume, ...wing(10, -138, 70)),
    px(
      'head',
      'head',
      6,
      plume,
      ...head(44, -196, 25, [
        [16, -150, 16],
        [28, -168, 14],
        [38, -186, 14],
      ]),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [46, -200],
      [57, -201],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [44, -196],
  mouth: [92, -190],
  center: [-6, -128],
  motion: motion('bob', 'strike', 0.4, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  k: 0.86,
  dx: 6,
  hook: 'a crest of black quill-pen feathers behind the head, tipped with glowing glyphs',
});

/** Stage 2: pitched forward over a stamping kick, wings mantled, the quill fan flared behind the head. */
const mindquill = form({
  id: 'mindquill',
  family,
  batch: 'P09',
  plan: 'wader',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('legF', 'legFF', 1, ...leg([-30, -122], [-52, -66], [-38, -6], 34, { wrap: 2 })),
    px('wingF', 'wingF', 1, plume, ...feathers('second', [-20, -158], 222, 246, 3, 84, 22, { shrink: 0.2 })),
    px('tail', 'tail1', 1, plume, ...feathers('second', [-76, -140], 170, 186, 2, 60, 15)),
    px('body', 'body', 3, plume, el('base', -14, -136, 70, 38, 8)),
    px('wing', 'wingN', 4, plume, ...flared(-8, -150, 104)),
    pc('leg', 'legFN', 5, ...leg([16, -118], [72, -116], [110, -52], 36, { wrap: 3, toe: 40 })),
    px('crest', 'crest', 6, { role: 'hook' }, ...crest([96, -160], [86, -156], 282, 196, 7, 78, 86)),
    px(
      'head',
      'head',
      7,
      plume,
      ...head(104, -142, 22, [
        [30, -144, 20],
        [62, -158, 14],
        [92, -150, 14],
      ]),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [106, -146],
      [116, -147],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [104, -142],
  mouth: [146, -136],
  center: [-14, -136],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  k: 0.84,
  dx: 2,
  hook: 'a full fan of long quill-pen feathers behind the head, every tip a glowing glyph',
});

export default {
  provenance: provenance('content/families/mindstomp/brief.ts', 'P09', 1),
  arts: growingStages([mindstomp, mindquill], ['mindstep', 0, 1, -6, -1, 'm']),
} satisfies FormArtModule;
