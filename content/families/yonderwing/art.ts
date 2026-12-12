import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'yonderwing';
/** Sky-teal plumage, cloud-white face and breast, horn-gold beak and legs, storm-navy feather bands. */
const palette = { base: '#5FA8C8', second: '#EEF6F8', accent: '#E8B04A', extra: '#2B3F66' };

/** A tail streamer: a long curved feather with a shaft, its tip banded in storm navy. */
const streamer = (x1: number, y1: number, x2: number, y2: number, w: number, bend: number): Prim[] => [
  sub(lf('base', x1, y1, x2, y2, w, bend), 0.45),
  sub(lf('extra', x1 + (x2 - x1) * 0.74, y1 + (y2 - y1) * 0.74, x2, y2, w * 0.8, bend * 0.25), 0.4),
  lw(
    `M${x1} ${y1}Q${(x1 + x2) / 2 + bend * 0.4} ${(y1 + y2) / 2 + bend * 0.6} ${x1 + (x2 - x1) * 0.72} ${y1 + (y2 - y1) * 0.72}`,
    0.6,
  ),
];

/** A scaly bird leg: feathered thigh, horn-gold shank and toes, storm-navy talons. */
const leg = (hip: [number, number], knee: [number, number], ankle: [number, number]) => [
  ...limb({
    hip,
    knee,
    ankle,
    thigh: 20,
    shin: 13,
    fill: 'accent',
    foot: 'sole',
    footLen: 40,
    toes: 3,
    claws: 'extra',
    haunch: false,
  }),
  sub(tuft('base', [hip[0] - 4, hip[1] - 8], [knee[0] - 4, knee[1] + 6], 3, 34), 0.45),
];

type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const P = (p: XY) => `${r1(p[0])} ${r1(p[1])}`;

/**
 * A wing spread high: the arm from shoulder `s` to the wing bend `w` (two clawed fingers there),
 * `n` primaries fanning from the bend between angles a0 and a1 with storm-navy tips, and the
 * secondaries' trailing edge sweeping back to `e`.
 */
function spread(s: XY, w: XY, a0: number, a1: number, n: number, len: number, e: XY, near: boolean): Prim[] {
  const rad = (d: number) => (d * Math.PI) / 180;
  const pBase: XY = [w[0] + Math.cos(rad(a0)) * len * 0.42, w[1] + Math.sin(rad(a0)) * len * 0.42];
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const a = rad(a0 + (a1 - a0) * t);
    const l = len * (1 - 0.3 * t);
    const tip: XY = [w[0] + Math.cos(a) * l, w[1] + Math.sin(a) * l];
    out.push(sub(lf('base', r1(w[0]), r1(w[1]), r1(tip[0]), r1(tip[1]), 20, 2), 0.45));
    if (near) {
      const m: XY = [w[0] + Math.cos(a) * l * 0.74, w[1] + Math.sin(a) * l * 0.74];
      out.push(sub(lf('extra', r1(m[0]), r1(m[1]), r1(tip[0]), r1(tip[1]), 15, 1), 0.4));
    }
  }
  const mid: XY = [(s[0] + w[0]) / 2 + 8, (s[1] + w[1]) / 2 - 4];
  out.unshift(
    pa(
      'base',
      `M${P(s)}Q${P(mid)} ${P(w)}L${P(pBase)}Q${P([(pBase[0] + e[0]) / 2, (pBase[1] + e[1]) / 2 + 14])} ${P(e)}Q${P([(e[0] + s[0]) / 2, e[1] + 6])} ${P(s)}Z`,
    ),
  );
  if (near) {
    out.push(
      lw(
        `M${P([w[0] + (s[0] - w[0]) * 0.2, w[1] + (s[1] - w[1]) * 0.2])}L${P([(pBase[0] + e[0]) / 2, (pBase[1] + e[1]) / 2 + 6])}`,
        0.6,
      ),
    );
    out.push(
      ...claws(
        'accent',
        [
          [r1(w[0] + 2), r1(w[1] - 2)],
          [r1(w[0] + 8), r1(w[1] + 2)],
        ],
        14,
        -30,
        0.35,
      ),
    );
  }
  return out;
}

const yonderwing = form({
  id: 'yonderwing',
  family,
  plan: 'avian',
  batch: 'p15',
  cls: 'xl',
  palette,
  surface: 'fur',
  pieces: [
    // The far wing, raised high behind the head.
    pc('wingF', 'wingF', 1, ...spread([30, -146], [70, -210], 286, 336, 4, 84, [74, -152], false)),
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook' },
      ...streamer(-8, -92, -120, -100, 24, 12),
      ...streamer(-12, -74, -126, -66, 24, 12),
      ...streamer(-8, -56, -116, -30, 24, 12),
    ),
    pc('legF', 'legFN', 2, ...leg([-4, -60], [-16, -38], [-10, -16])),
    px(
      'body',
      'body',
      3,
      {},
      el('base', 6, -104, 50, 64, 24),
      mk(el('second', 30, -100, 26, 48, 22)),
      lw('M22 -128Q32 -122 42 -128', 0.7),
      lw('M18 -104Q30 -96 42 -104', 0.7),
      lw('M16 -80Q28 -72 38 -80', 0.7),
      ca('base', 34, -142, 52, -172, 26, 24),
      mk(ca('second', 46, -140, 62, -168, 12, 12)),
    ),
    pc('leg', 'legFN', 4, ...leg([18, -58], [12, -36], [22, -16])),
    px(
      'wing',
      'wingN',
      5,
      { role: 'feature' },
      ...spread([12, -132], [-38, -202], 168, 238, 5, 98, [-58, -112], true),
    ),
    px(
      'crest',
      'crest',
      6,
      { role: 'feature' },
      ...feathers('second', [56, -204], 184, 210, 3, 96, 18, { shrink: 0.3, bend: -8 }),
    ),
    px(
      'head',
      'head',
      7,
      {},
      ci('base', 66, -186, 30),
      mk(el('second', 74, -176, 22, 18)),
      sub(tuft('base', [48, -164], [40, -148], 3, 24), 0.45),
    ),
    px(
      'beak',
      'jaw',
      8,
      { surface: 'glossy' },
      pa('accent', 'M86 -200Q112 -204 118 -182Q120 -166 108 -160Q110 -172 100 -176Q92 -172 86 -170Z'),
      lw('M88 -182Q100 -182 108 -176', 0.7),
      sub(el('accent', 90, -196, 8, 6.5), 0.4),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [66, -192],
      [84, -194],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [66, -186],
  mouth: [112, -170],
  center: [6, -104],
  k: 0.82,
  dx: 4,
  dy: -2,
  motion: motion('bob', 'swoop', 0.3, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  hook: 'long layered sky-teal tail streamers banded in storm navy, behind an ancient bird with clawed fingers on its wing bend',
});

export default {
  provenance: provenance('content/families/yonderwing/brief.ts', 'p15', 1),
  arts: growingStages(
    [yonderwing],
    ['farplume', 19, 0.988, -14, 1, 'm'],
    ['yondlet', 17, 0.9966, -5, 1, 'xs'],
  ),
} satisfies FormArtModule;
