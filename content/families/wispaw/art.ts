import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'wispaw';
const fur = { surface: 'fur' } as const;
type P = [number, number, number];
const r = (v: number) => Math.round(v);

/** A transverse ring band across the tail at point i (a mark, clipped to the tail). */
const ring = (pts: P[], i: number, fill: 'accent' | 'extra', half = 7) => {
  const a = pts[i - 1] as P;
  const b = pts[i + 1] as P;
  const p = pts[i] as P;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  return mk(
    pa(
      fill,
      tube([
        [r(p[0] - ux * half), r(p[1] - uy * half), p[2] + 5],
        [r(p[0] + ux * half), r(p[1] + uy * half), p[2] + 5],
      ]),
    ),
  );
};

type XY = [number, number];
/** The ringed tail curled into a spiral; its fur frays into pale mist streaming back off the curl. */
const tail = (pts: P[], rings: number[], mist: [XY, XY, number][], glow?: number) => [
  pa('base', tube(pts)),
  ...rings.map((i) => ring(pts, i, 'accent', 12)),
  ...(glow ? [ring(pts, glow, 'extra', 15)] : []),
  ...mist.map(([b, t, w]) => sub(tuft('second', b, t, 3, w), 0.45)),
];

/** A long climbing arm: upper arm, forearm (fine seam at the elbow) and a hand with finger seams. */
const arm = (s: [number, number], e: [number, number], w: [number, number], t: number, fill: 'base') => [
  ca(fill, s[0], s[1], e[0], e[1], t, t * 0.85),
  sub(ca(fill, e[0], e[1], w[0], w[1], t * 0.85, t * 0.7), 0.45),
  sub(el(fill, w[0] + t * 0.6, w[1] + 6, t * 1.4, 9), 0.5),
  lw(`M${r(w[0] + t * 1.2)} ${w[1] - 1}L${r(w[0] + t * 1.4)} ${w[1] + 13}`, 0.6),
  lw(`M${r(w[0] + t * 0.4)} ${w[1] - 1}L${r(w[0] + t * 0.6)} ${w[1] + 13}`, 0.6),
];

const wispaw = form({
  id: 'wispaw',
  family,
  plan: 'climber',
  cls: 's',
  palette: { base: '#A8B8D8', second: '#EEF0F8', accent: '#6C5A9E', extra: '#3E3C5C' },
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { ...fur, role: 'hook' },
      ...tail(
        [
          [-36, -62, 14],
          [-72, -54, 14],
          [-102, -76, 13],
          [-112, -116, 12],
          [-98, -154, 12],
          [-66, -166, 11],
          [-44, -146, 10],
          [-50, -118, 9],
          [-72, -112, 8],
        ],
        [2, 4, 6],
        [
          [[-112, -104], [-128, -82], 22],
          [[-108, -142], [-128, -144], 18],
        ],
      ),
    ),
    pc('earF', 'earF', 1, ...earLeaf('base', 'second', [26, -184], [6, -206], 22, -4)),
    pc(
      'legsF',
      'legBF',
      2,
      ...limb({
        hip: [-38, -68],
        knee: [-8, -46],
        ankle: [-20, -16],
        thigh: 20,
        shin: 10,
        fill: 'base',
        foot: 'paw',
        footLen: 30,
      }),
    ),
    pc('armF', 'armF', 2, ...arm([20, -118], [32, -72], [40, -22], 11, 'base')),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -6, -92, 46, 56, -16),
      sub(tuft('base', [-46, -80], [-62, -66], 3, 26), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-24, -64],
        knee: [8, -42],
        ankle: [-4, -16],
        thigh: 22,
        shin: 11,
        fill: 'base',
        foot: 'paw',
        footLen: 34,
      }),
    ),
    px('arm', 'armN', 5, { ...fur, role: 'feature' }, ...arm([36, -122], [56, -72], [62, -22], 12, 'base')),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 46, -158, 40),
      sub(tuft('second', [24, -138], [2, -118], 3, 34), 0.45),
      sub(tuft('base', [36, -192], [44, -214], 3, 24), 0.45),
      ...muzzle('second', 84, -146, 22, 12, { nose: 'extra', rot: 8 }),
    ),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [54, -186], [44, -216], 24, 4)),
  ],
  eyes: {
    style: 'round',
    at: [
      [42, -164],
      [68, -166],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [46, -158],
  mouth: [86, -140],
  center: [-6, -92],
  k: 0.98,
  dx: 10,
  motion: motion('sway', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a big-eyed ghost lemur crouched on long arms, its violet-ringed tail curled into a spiral that frays into mist',
});

const wispectre = form({
  id: 'wispectre',
  family,
  plan: 'climber',
  cls: 'l',
  palette: { base: '#A8B8D8', second: '#EEF0F8', accent: '#6C5A9E', extra: '#F2D58A' },
  surface: 'fur',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      { ...fur, role: 'hook' },
      ...tail(
        [
          [-30, -104, 15],
          [-72, -96, 15],
          [-104, -122, 14],
          [-116, -168, 13],
          [-102, -212, 12],
          [-66, -232, 12],
          [-38, -212, 11],
          [-42, -180, 10],
          [-66, -170, 9],
        ],
        [2, 6],
        [
          [[-118, -150], [-136, -126], 24],
          [[-114, -192], [-136, -196], 20],
        ],
        4,
      ),
    ),
    pc('earF', 'earF', 1, ...earLeaf('base', 'second', [14, -238], [-8, -262], 24, -4)),
    pc(
      'legsF',
      'legBF',
      2,
      ...limb({
        hip: [-30, -104],
        knee: [-2, -62],
        ankle: [-22, -18],
        thigh: 22,
        shin: 11,
        fill: 'base',
        foot: 'paw',
        footLen: 36,
      }),
    ),
    pc(
      'armF',
      'armF',
      2,
      ...arm([14, -178], [40, -112], [50, -30], 12, 'base'),
      ...claws('second', [[64, -18]], 15, 24, 0.3),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -8, -146, 44, 70, -14),
      sub(tuft('base', [-48, -120], [-66, -102], 3, 30), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-18, -100],
        knee: [12, -58],
        ankle: [-6, -18],
        thigh: 24,
        shin: 12,
        fill: 'base',
        foot: 'paw',
        footLen: 40,
      }),
    ),
    px(
      'arm',
      'armN',
      5,
      { ...fur, role: 'feature' },
      ...arm([30, -182], [64, -112], [78, -30], 13, 'base'),
      ...claws(
        'second',
        [
          [96, -24],
          [92, -19],
          [86, -15],
        ],
        18,
        24,
        0.35,
      ),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 38, -214, 38),
      sub(tuft('second', [16, -196], [-10, -176], 4, 40), 0.45),
      sub(tuft('base', [26, -246], [30, -270], 3, 26), 0.45),
      ...muzzle('second', 76, -200, 23, 12, { nose: 'accent', rot: 10 }),
    ),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [46, -242], [38, -274], 24, 4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [34, -220],
      [58, -222],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [38, -214],
  mouth: [80, -194],
  center: [-8, -146],
  k: 0.8,
  dx: 6,
  motion: motion('sway', 'swoop', 0.35, 0.035),
  anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
  hook: 'a tall spectral lemur on long clawed arms, its ringed spiral tail lit by a lantern-gold ring and fraying into mist',
});

export default {
  provenance: provenance('content/families/wispaw/brief.ts', 'p15', 1),
  arts: [wispaw, wispectre],
} satisfies FormArtModule;
