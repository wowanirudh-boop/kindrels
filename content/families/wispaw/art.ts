import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
  hemBand,
  hollowEyes,
  lf,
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
  wispTrail,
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
    pc('earF', 'earF', 1, ...earLeaf('base', 'second', [20, -184], [-2, -208], 24, -4)),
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
      // Ghost cue: the rump trails off into broad mist lobes under the tail, pale at the hem.
      wispTrail('base', [-50, -96], [-2, -46], 66, { angle: 132, lobes: 3, curl: 0.8 }),
      hemBand('second', -140, 40, -52, 60, { n: 3, h: 8 }),
      el('base', -6, -84, 42, 48, -16),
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
      ci('base', 44, -150, 48),
      sub(tuft('second', [16, -126], [-6, -106], 3, 38), 0.45),
      sub(tuft('base', [34, -194], [42, -216], 3, 26), 0.45),
      ...muzzle('second', 88, -140, 18, 12, { nose: 'extra', rot: 8 }),
    ),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [56, -190], [48, -222], 26, 4)),
  ],
  eyes: hollowEyes({
    style: 'round',
    at: [
      [40, -156],
      [70, -158],
    ],
    size: 36,
    iris: 'accent',
  }),
  head: [44, -150],
  mouth: [90, -134],
  center: [-6, -92],
  k: 0.98,
  dx: 10,
  motion: motion('sway', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  hook: 'a big-eyed ghost lemur crouched on long arms, its violet-ringed tail curled into a spiral that frays into mist',
});

/** A leg that thins out below the knee and dissolves into a mist wisp instead of a foot. */
const mistLeg = (hip: XY, knee: XY, end: XY, t: number) => [
  sub(el('base', (hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2, t * 1.7, t, 50), 0.55),
  ca('base', knee[0], knee[1], end[0], end[1], t * 0.75, t * 0.55),
  sub(lf('second', end[0], end[1] - 6, end[0] - 34, end[1] + 30, t * 1.3, 10), 0.45),
  sub(lf('second', end[0] + 2, end[1] - 4, end[0] - 4, end[1] + 38, t, -8), 0.45),
];

/** A long reaching hand: forearm ends in a narrow palm with three long hooked fingers. */
const reach = (s0: XY, e: XY, w: XY, t: number, ang: number) => [
  ca('base', s0[0], s0[1], e[0], e[1], t, t * 0.85),
  sub(ca('base', e[0], e[1], w[0], w[1], t * 0.85, t * 0.65), 0.45),
  ...claws(
    'second',
    [
      [w[0] + 2, w[1] - 6],
      [w[0] + 4, w[1]],
      [w[0], w[1] + 6],
    ],
    30,
    ang,
    0.45,
  ),
];

const wispector = form({
  id: 'wispector',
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
          [-22, -118, 14],
          [-62, -112, 14],
          [-98, -132, 13],
          [-114, -176, 13],
          [-100, -220, 12],
          [-62, -236, 11],
          [-36, -210, 10],
          [-44, -178, 9],
          [-68, -172, 8],
        ],
        [2, 6],
        [
          [[-112, -150], [-136, -126], 26],
          [[-112, -196], [-138, -204], 22],
        ],
        4,
      ),
    ),
    pc('earF', 'earF', 1, ...earLeaf('base', 'second', [4, -262], [-16, -288], 24, -4)),
    pc('legsF', 'legBF', 2, ...mistLeg([-16, -102], [-2, -66], [-14, -46], 13)),
    pc('armF', 'armF', 2, ...reach([8, -200], [22, -140], [30, -88], 12, 80)),
    px(
      'body',
      'body',
      3,
      fur,
      // Ghost cue: below the hips the body trails off into long mist lobes, pale at the hem.
      wispTrail('base', [-34, -110], [30, -96], 104, { angle: 112, lobes: 3, curl: 0.8 }),
      hemBand('second', -150, 50, -44, 80, { n: 3, h: 8 }),
      el('base', 0, -158, 36, 68, -6),
      sub(tuft('second', [14, -204], [30, -178], 3, 30), 0.45),
      sub(tuft('base', [-34, -132], [-50, -112], 3, 26), 0.45),
    ),
    pc('legs', 'legBN', 4, ...mistLeg([2, -100], [24, -66], [14, -42], 14)),
    px('arm', 'armN', 5, { ...fur, role: 'feature' }, ...reach([24, -204], [66, -170], [104, -186], 13, 30)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 22, -238, 34),
      sub(tuft('second', [2, -220], [-18, -200], 3, 32), 0.45),
      sub(tuft('base', [14, -268], [18, -292], 3, 24), 0.45),
      ...muzzle('second', 58, -226, 22, 11, { nose: 'accent', rot: 10 }),
    ),
    pc('ear', 'earN', 7, ...earLeaf('base', 'second', [32, -266], [26, -296], 24, 4)),
  ],
  eyes: hollowEyes({
    style: 'keen',
    at: [
      [18, -244],
      [42, -246],
    ],
    size: 24,
    iris: 'accent',
  }),
  head: [22, -238],
  mouth: [62, -220],
  center: [0, -158],
  k: 0.8,
  dx: 8,
  dy: -6,
  motion: motion('hover', 'swoop', 0.35, 0.035),
  anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws', 'floating'],
  hook: 'a tall spectral lemur standing upright, long arm reaching with hooked fingers, its legs and ringed spiral tail fading into mist, one ring glowing like a lantern',
});

export default {
  provenance: provenance('content/families/wispaw/brief.ts', 'p15', 1),
  arts: [wispaw, wispector],
} satisfies FormArtModule;
