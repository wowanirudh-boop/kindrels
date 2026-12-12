import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'echolet';
/** Mauve-grey fur, pale rose cream, dusky plum membranes; the accent is the branch's type colour. */
const base = '#8A7484';
const second = '#F2DCCB';
const extra = '#5A4658';
const fur = { surface: 'fur' } as const;
const r = Math.round;

/** A huge rounded ear pointing `deg` degrees (0 = forward, 90 = up), with a cream inner ear. */
const ear = (cx: number, cy: number, len: number, wid: number, deg: number, inner = true) => {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  const out = [el('base', cx, cy, len, wid, -deg)];
  if (inner)
    out.push(mk(el('second', cx + c * len * 0.12, cy - s * len * 0.12, len * 0.72, wid * 0.58, -deg)));
  return out;
};

/**
 * A scalloped membrane wing from the wrist (x0, y0) to three finger tips, with the trailing edge
 * scalloping back to the body at (x1, y1). `dir` is 1 for a wing reaching right, -1 for left.
 * Returns the membrane, the finger bones as fine lines and a thumb claw at the wrist.
 */
function membrane(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  span: number,
  lift: number,
  dir: 1 | -1,
  bones = true,
) {
  const tx = x0 + dir * span;
  const ty = y0 - lift;
  const f2x = x0 + dir * span * 0.92;
  const f2y = y0 + span * 0.3;
  const f3x = x0 + dir * span * 0.55;
  const f3y = y0 + span * 0.5;
  const out = [
    pa(
      'extra',
      `M${x0} ${y0}L${r(tx)} ${r(ty)}Q${r(tx - dir * span * 0.14)} ${r((ty + f2y) / 2)} ${r(f2x)} ${r(f2y)}Q${r(f2x - dir * span * 0.24)} ${r(f2y)} ${r(f3x)} ${r(f3y)}Q${r((f3x + x1) / 2)} ${r((f3y + y1) / 2 - 6)} ${x1} ${y1}Z`,
    ),
  ];
  if (bones) {
    out.push(lw(`M${x0} ${y0}L${r(f2x - dir * 4)} ${r(f2y - 4)}`, 0.7));
    out.push(lw(`M${x0} ${y0}L${r(f3x - dir * 2)} ${r(f3y - 6)}`, 0.7));
    out.push(
      ...claws('second', [[x0 + dir * 2, y0 - 4]], 12, dir === 1 ? -60 : -120, dir === 1 ? 0.3 : -0.3),
    );
  }
  return out;
}

const echolet = form({
  id: 'echolet',
  family,
  plan: 'chiropter',
  cls: 'xs',
  palette: { base, second, accent: '#E07F6A', extra },
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(-50, -172, 60, 44, 122, false)),
    pc('wingF', 'wingF', 1, ...membrane(-50, -98, -30, -70, 62, 30, -1, false)),
    px('wing', 'wingN', 2, { role: 'feature' }, ...membrane(56, -104, 52, -70, 70, 30, 1)),
    pc(
      'feet',
      'legFN',
      2,
      el('second', -30, -12, 22, 10),
      el('second', 30, -12, 22, 10),
      lw('M40 -18L42 -6', 0.6),
      lw('M-20 -18L-18 -6', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      ci('base', 0, -84, 78),
      mk(el('second', 16, -48, 46, 30)),
      sub(tuft('base', [-6, -156], [-10, -176], 3, 30), 0.45),
    ),
    px('face', 'head', 5, fur, ...muzzle('base', 40, -62, 20, 13, { nose: 'accent', rot: -4 })),
    px('ear', 'earN', 6, { role: 'hook' }, ...ear(56, -180, 60, 44, 58)),
  ],
  eyes: {
    style: 'round',
    at: [
      [0, -100],
      [44, -102],
    ],
    size: 40,
  },
  head: [10, -92],
  mouth: [50, -58],
  center: [0, -84],
  k: 0.95,
  motion: motion('bob', 'pounce', 0.55, 0.05),
  anatomy: ['legs', 'wings'],
  hook: 'huge cream-lined ears on a round furry ball, with two small scalloped bat wings',
});

const choirwing = form({
  id: 'choirwing',
  family,
  plan: 'chiropter',
  cls: 'm',
  palette: { base, second, accent: '#B07AD8', extra },
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { role: 'hook' },
      ...membrane(-14, -128, -10, -86, 104, 52, -1),
      mk(po('accent', -118, -180, -96, -150, -104, -124)),
    ),
    pc('earF', 'earF', 1, ...ear(-18, -220, 52, 30, 112, false)),
    pc(
      'wisp',
      'legFN',
      2,
      lf('accent', 4, -58, -10, -8, 28, 8),
      sub(lf('accent', 10, -50, 20, -14, 16, -4), 0.45),
    ),
    px('body', 'body', 3, fur, el('base', 2, -100, 42, 52), mk(el('second', 10, -84, 26, 32))),
    px(
      'wing',
      'wingN',
      4,
      { role: 'hook' },
      ...membrane(20, -122, 14, -82, 104, 50, 1),
      mk(po('accent', 124, -172, 104, -144, 114, -120)),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 10, -156, 42),
      lf('accent', 4, -194, -6, -226, 20, -8),
      ...muzzle('base', 38, -140, 16, 11, { nose: 'accent', rot: -4 }),
      sub(tuft('base', [-12, -130], [-30, -118], 3, 26), 0.45),
    ),
    px('ear', 'earN', 6, { role: 'feature' }, ...ear(38, -222, 52, 30, 72)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [6, -160],
      [32, -162],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [10, -156],
  mouth: [38, -136],
  center: [4, -110],
  k: 0.9,
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['floating', 'wings'],
  hook: 'wide scalloped wings with violet tips spread under two huge ears, hovering on a violet wisp',
});

/**
 * A folded wing walked on: the upper arm rises from the shoulder to an elbow just above the back, the
 * forearm comes down to the wrist on the ground (a foreleg), a thumb claw points forward, and the
 * folded membrane trails back along the flank.
 */
const foldedWing = (sx: number, sy: number, ex: number, ey: number, wx: number, back: number, t: number) => [
  pa(
    'extra',
    `M${sx} ${sy}L${ex} ${ey - 6}Q${r(ex - 20)} ${r(ey + 20)} ${r(back)} ${r(sy - 6)}Q${r((sx + back) / 2)} ${r(sy + 8)} ${sx} ${r(sy + 10)}Z`,
  ),
  ca('base', sx, sy, ex, ey, t, t * 0.8),
  sub(ca('base', ex, ey, wx, -12, t * 0.8, t * 0.6), 0.45),
  sub(el('second', wx + 6, -8, t * 1.2, 8), 0.45),
  ...claws('second', [[wx + 10, -16]], 14, -20, 0.4),
];

const hushfang = form({
  id: 'hushfang',
  family,
  plan: 'chiropter',
  cls: 'm',
  palette: { base, second, accent: '#2A2233', extra },
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(52, -134, 34, 15, 140, false)),
    px('wingF', 'wingF', 1, fur, ...foldedWing(4, -86, -24, -114, 18, -84, 12)),
    pc(
      'legsF',
      'legBF',
      2,
      ...limb({
        hip: [-62, -60],
        knee: [-92, -42],
        ankle: [-86, -14],
        thigh: 14,
        shin: 10,
        fill: 'base',
        foot: 'paw',
        footFill: 'second',
        claws: 'second',
        dir: 1,
      }),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -14, -68, 66, 36, -4),
      sub(tuft('base', [-76, -76], [-104, -70], 3, 26), 0.45),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-44, -56],
        knee: [-70, -36],
        ankle: [-62, -12],
        thigh: 16,
        shin: 11,
        fill: 'base',
        foot: 'paw',
        footFill: 'second',
        claws: 'second',
      }),
    ),
    px('wing', 'wingN', 5, { ...fur, role: 'hook' }, ...foldedWing(24, -80, -4, -120, 44, -74, 13)),
    px(
      'head',
      'head',
      6,
      { ...fur, role: 'feature' },
      el('base', 82, -84, 44, 36),
      mk(el('accent', 92, -94, 44, 16)),
      ...muzzle('base', 118, -70, 16, 13, { nose: 'extra', rot: 6 }),
      po('second', 104, -60, 112, -58, 108, -40),
      po('second', 120, -60, 128, -62, 124, -44),
      sub(tuft('base', [60, -56], [50, -34], 3, 26), 0.45),
    ),
    px('ear', 'earN', 7, fur, ...ear(44, -128, 36, 16, 156)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [86, -94],
      [110, -96],
    ],
    size: 24,
    iris: 'second',
  },
  head: [82, -84],
  mouth: [116, -60],
  center: [-10, -80],
  k: 0.92,
  dx: -2,
  motion: motion('breathe', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a low stalker that walks on its folded wings, the plum membranes laid along its back like a mantle, with two cream fangs',
});

export default {
  provenance: provenance('content/families/echolet/brief.ts', 'pilot-b', 4),
  arts: growingStages([echolet, choirwing, hushfang], ['echowing', 9, 0.9798, -7, 1, 'm']),
} satisfies FormArtModule;
