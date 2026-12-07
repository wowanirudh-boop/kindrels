import type { FormArtModule } from '../../../src/contracts/art';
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
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'mindstomp';
/** Lilac-grey plumage, black trousers and quills, orange face and legs, magenta glyph ink. */
const palette = { base: '#A7A3C9', second: '#2A2433', accent: '#F08A3C', extra: '#D04FE0' };
const plume = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A stilt leg: black feathered trouser over the thigh, an orange scaled shank, toes and claws. */
const leg = (hip: XY, knee: XY, foot: XY, t: number) => [
  ca('accent', knee[0], knee[1], foot[0], foot[1], 7.2, 6.8),
  sub(lf('accent', foot[0] - 4, foot[1] - 4, foot[0] + 26, foot[1] + 1, 13.6, 2), 0.45),
  sub(lf('accent', foot[0] + 2, foot[1] - 4, foot[0] - 18, foot[1] + 1, 13.6, -2), 0.45),
  ...claws('second', [[foot[0] + 22, foot[1] - 2]], 10, 30, 0.3),
  sub(tuft('second', [hip[0], hip[1] - 4], [knee[0], knee[1] + 6], 4, t), 0.45),
];

/** Head: neck, skull, orange bare face, hooked dark beak. */
const head = (x: number, y: number, r: number, neck: [number, number, number][]) => [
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

const mindstomp = form({
  id: 'mindstomp',
  family,
  batch: 'P09',
  plan: 'wader',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legF', 'legFF', 1, ...leg([-26, -112], [-32, -62], [-22, -6], 30)),
    px('tail', 'tail1', 1, plume, ...feathers('second', [-70, -124], 160, 172, 2, 54, 14)),
    px('crest', 'crest', 2, { role: 'hook' }, ...crest([40, -200], [42, -228], 170, 222, 4, 74, 50)),
    px('body', 'body', 3, plume, el('base', -20, -130, 60, 36, -12)),
    pc('leg', 'legFN', 4, ...leg([4, -110], [36, -78], [58, -40], 32)),
    px('wing', 'wingN', 5, plume, ...wing(14, -142, 92)),
    px(
      'head',
      'head',
      6,
      plume,
      ...head(52, -212, 20, [
        [22, -144, 16],
        [34, -172, 12],
        [46, -200, 13],
      ]),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [52, -216],
      [62, -217],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [52, -212],
  mouth: [86, -206],
  center: [-20, -130],
  motion: motion('bob', 'strike', 0.4, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  k: 0.88,
  dx: 18,
  hook: 'a crest of black quill-pen feathers behind the head, tipped with glowing glyphs',
});

const mindquill = form({
  id: 'mindquill',
  family,
  batch: 'P09',
  plan: 'wader',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('legF', 'legFF', 1, ...leg([-24, -128], [-30, -70], [-20, -6], 34)),
    px('tail', 'tail1', 1, plume, ...feathers('second', [-74, -142], 156, 170, 2, 62, 15)),
    px('crest', 'crest', 2, { role: 'hook' }, ...crest([38, -218], [44, -252], 160, 256, 7, 92, 58)),
    px('body', 'body', 3, plume, el('base', -18, -150, 70, 44, -14)),
    pc('leg', 'legFN', 4, ...leg([6, -126], [40, -88], [66, -46], 36)),
    px('wing', 'wingN', 5, plume, ...wing(16, -160, 100)),
    px(
      'head',
      'head',
      6,
      plume,
      ...head(50, -232, 21, [
        [22, -162, 17],
        [36, -192, 13],
        [44, -220, 14],
      ]),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [50, -236],
      [60, -237],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [50, -232],
  mouth: [86, -226],
  center: [-20, -148],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  k: 0.74,
  dx: 24,
  hook: 'a full fan of long quill-pen feathers behind the head, every tip a glowing glyph',
});

export default {
  provenance: provenance('content/families/mindstomp/brief.ts', 'P09', 1),
  arts: [mindstomp, mindquill],
} satisfies FormArtModule;
