import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rr,
  scarBrow,
  sub,
  tuft,
  wraps,
} from '../../art/plans/kit';

const family = 'outcrag';
/**
 * Weathered red-granite fur (warm, so it stays apart from the cool slate-blue heavy beasts at
 * 48 px), charcoal skin, pale sandstone plates, a silver saddle on the final.
 */
const palette = { base: '#8A6E5E', second: '#2E2729', accent: '#E2B67C', extra: '#D2CDC6' };
const fur = { surface: 'fur' } as const;
const stone = { surface: 'stone' } as const;
type XY = [number, number];

/** A knuckle-walking arm: deltoid, upper arm, elbow tuft, forearm and a curled fist. */
const arm = (sh: XY, elb: XY, wr: XY, r: number, gy = 0, bound = 2) => [
  ca('base', sh[0], sh[1], elb[0], elb[1], r, r * 0.88),
  sub(el('base', sh[0] + r * 0.1, sh[1] + r * 0.6, r * 1.05, r * 1.2, 20), 0.5),
  sub(ca('base', elb[0], elb[1], wr[0], wr[1], r * 0.88, r * 0.8), 0.5),
  // Fighting cue: the forearm taped in two broad silver wraps above the fist.
  ...wraps('extra', elb, wr, r * 0.85, { n: bound, from: 0.3, to: 0.72, band: Math.max(12, r * 0.6) }),
  sub(tuft('base', [elb[0] - r * 0.4, elb[1] - 4], [elb[0] - r * 1.4, elb[1] + 10], 3, r * 1.1), 0.45),
  sub(el('base', wr[0] + r * 0.35, gy - r * 0.8, r * 1.1, r * 0.8, -6), 0.5),
  lw(
    `M${wr[0] + r * 0.6} ${gy - r * 0.5}Q${wr[0] + r * 0.9} ${gy - r * 0.2} ${wr[0] + r * 1.2} ${gy - r * 0.4}`,
    0.6,
  ),
];

/** Sandstone knuckle plates (the hook): three angular shards over the fist, with seams. */
function knuckles(wr: XY, r: number, s = 1, gy = 0) {
  const x = wr[0];
  const q = r * s;
  const P = (...v: number[]) => v.map((t, i) => (i % 2 ? gy + t * q : x + t * q));
  return [
    po('accent', ...P(-0.1, -1.25, 0.4, -2.05, 0.92, -1.4, 0.5, -0.92)),
    po('accent', ...P(0.55, -1.35, 1.15, -2.15, 1.65, -1.25, 1.12, -0.78)),
    po('accent', ...P(1.2, -1.05, 1.9, -1.6, 2.05, -0.6, 1.45, -0.42)),
    lw(`M${x + q * 0.42} ${gy - q * 1.9}L${x + q * 0.55} ${gy - q * 1.1}`, 0.6),
    lw(`M${x + q * 1.15} ${gy - q * 2}L${x + q * 1.2} ${gy - q * 1}`, 0.6),
  ];
}

/** A short plantigrade hind leg with a broad sole and toe seams. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.62,
    fill: 'base',
    foot: 'sole',
    footLen: t * 2.4,
    footFill: 'second',
    toes: 3,
    dir: 1,
  });

/** The head: crest dome and skull, a charcoal face under a furred brow shelf, muzzle, nostrils, mouth. */
const head = (x: number, y: number, r: number, crest: number, eye: XY) => [
  ci('base', x - r * 0.4, y - r * 0.6, crest),
  ci('base', x, y, r),
  sub(el('second', x + r * 0.5, y + r * 0.22, r * 0.56, r * 0.56, -6), 0.5),
  sub(el('base', x + r * 0.4, y - r * 0.44, r * 0.8, r * 0.24, -8), 0.5),
  sub(el('second', x + r * 0.72, y + r * 0.5, r * 0.46, r * 0.36, -4), 0.5),
  lw(`M${x + r * 0.78} ${y + r * 0.32}Q${x + r * 0.9} ${y + r * 0.26} ${x + r * 1.02} ${y + r * 0.34}`, 0.7),
  lw(`M${x + r * 0.4} ${y + r * 0.72}Q${x + r * 0.76} ${y + r * 0.84} ${x + r * 1.1} ${y + r * 0.64}`, 0.8),
  sub(ci('second', x - r * 0.62, y + r * 0.05, r * 0.24), 0.45),
  // Fighting cue: a heavy scarred brow frowning over the near eye.
  ...scarBrow('base', eye, r * 0.48),
  // Signature: a flat sandstone slab grown over the brow ridge, jutting past the face.
  sub(
    po(
      'accent',
      x - r * 0.2,
      y - r * 0.56,
      x + r * 0.25,
      y - r * 0.86,
      x + r * 1.28,
      y - r * 0.7,
      x + r * 1.2,
      y - r * 0.4,
      x + r * 0.1,
      y - r * 0.36,
    ),
    0.5,
  ),
  lw(`M${x + r * 0.6} ${y - r * 0.8}L${x + r * 0.66} ${y - r * 0.4}`, 0.6),
];

const outcrag = form({
  id: 'outcrag',
  family,
  plan: 'heavy',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...hind([-64, -88], [-44, -50], [-64, -18], 22)),
    pc('armF', 'legFF', 1, ...arm([14, -132], [30, -76], [36, -32], 19), ...knuckles([36, -32], 17)),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-100 -84C-104 -108 -76 -128 -30 -152C14 -190 74 -192 86 -146C90 -108 70 -80 40 -70L-64 -58C-88 -60 -100 -70 -100 -84Z',
      ),
      mk(el('second', 46, -100, 30, 34, -20)),
      sub(tuft('base', [-86, -110], [-112, -100], 3, 26), 0.45),
      lw('M-20 -156Q0 -170 22 -170', 0.6),
    ),
    pc('legs', 'legBN', 4, ...hind([-42, -84], [-20, -46], [-40, -18], 24)),
    px('head', 'head', 5, fur, ...head(90, -120, 35, 20, [108, -110])),
    px('arm', 'legFN', 6, fur, ...arm([42, -144], [62, -78], [68, -34], 22)),
    px(
      'plates',
      'legFN',
      7,
      { ...stone, role: 'hook' },
      ...knuckles([68, -34], 22, 1.3),
      sub(po('accent', 24, -150, 44, -172, 66, -160, 62, -132, 34, -128), 0.5),
      lw('M44 -168L48 -132', 0.6),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [102, -124],
      [121, -126],
    ],
    size: 21,
    iris: 'accent',
    lidFill: 'base',
  },
  head: [90, -120],
  mouth: [124, -94],
  center: [-14, -120],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'angular sandstone plates armouring the knuckles',
  batch: 'ART2-C',
  k: 0.96,
  dx: -4,
});

/** A ridge of crumbling ruin blocks across the shoulders, each a stone block with a seam. */
const ruin = (blocks: [number, number, number, number, number][]) =>
  blocks.map(([x, y, w, h, a]) => sub(rr('accent', x, y, w, h, 3, a), 0.55));

const outbastion = form({
  id: 'outbastion',
  family,
  plan: 'heavy',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legBF', 1, ...hind([-70, -92], [-50, -52], [-70, -18], 24)),
    pc(
      'armF',
      'legFF',
      1,
      ...arm([10, -150], [28, -84], [34, -36], 22, 0, 1),
      ...knuckles([34, -36], 20, 1.2),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      pa(
        'base',
        'M-108 -100C-112 -134 -76 -170 -16 -196C36 -218 84 -200 90 -156C94 -120 74 -86 42 -74L-70 -64C-96 -66 -108 -80 -108 -100Z',
      ),
      mk(el('second', 50, -106, 32, 36, -20)),
      mk(pa('extra', 'M-104 -108C-100 -140 -66 -166 -24 -184L-30 -118C-60 -108 -86 -102 -104 -108Z')),
      sub(tuft('base', [-94, -130], [-120, -118], 3, 26), 0.45),
    ),
    px(
      'ridge',
      'crest',
      4,
      { ...stone, role: 'feature' },
      ...ruin([
        [-28, -198, 30, 24, -14],
        [2, -212, 32, 28, -6],
        [34, -212, 30, 26, 4],
        [60, -194, 24, 22, 14],
      ]),
      lw('M2 -224L4 -200', 0.6),
      lw('M34 -222L36 -200', 0.6),
    ),
    pc('legs', 'legBN', 4, ...hind([-46, -88], [-22, -48], [-44, -18], 26)),
    // Guard: the near fist cocked high over the head, the far fist braced on the ground.
    px('arm', 'legFN', 6, fur, ...arm([40, -150], [90, -140], [114, -228], 25, -206, 2)),
    px('plates', 'legFN', 7, { ...stone, role: 'hook' }, ...knuckles([114, -228], 25, 1.2, -206)),
    px('head', 'head', 8, fur, ...head(88, -134, 36, 26, [110, -124])),
  ],
  eyes: {
    style: 'stern',
    at: [
      [100, -138],
      [120, -140],
    ],
    size: 24,
    iris: 'accent',
    lidFill: 'base',
  },
  head: [88, -134],
  mouth: [124, -106],
  center: [-14, -130],
  motion: motion('breathe', 'slam', 0.25, 0.02),
  anatomy: ['legs', 'jaws', 'hands'],
  hook: 'huge stone knuckles under a shoulder ridge of crumbling ruin blocks',
  batch: 'ART2-C',
  k: 0.76,
  dx: -16,
});

export default {
  provenance: provenance('content/families/outcrag/brief.ts', 'ART2-C', 1),
  arts: growingStages([outcrag, outbastion], ['outcrop', 2, 0.9215, -7, -1, 'm']),
} satisfies FormArtModule;
