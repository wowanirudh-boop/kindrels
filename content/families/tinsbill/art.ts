import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  el,
  feathers,
  form,
  jointLeg,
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
} from '../../art/plans/kit';

const family = 'tinsbill';
/** Pale gold plumage, white face and plumes, cyan glow, navy cap, back and bill. */
const palette = { base: '#DEC06A', second: '#FBF7EA', accent: '#7FD8F0', extra: '#3B4A6B' };
type P3 = [number, number, number];
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** The lure: an eight-point radiant star with a white-hot core. */
const lure = (x: number, y: number, r: number): Prim[] => {
  const d: number[] = [];
  for (let i = 0; i < 16; i++) {
    const a = ((-90 + i * 22.5) * Math.PI) / 180;
    const rr = i % 2 ? r * 0.42 : i % 4 ? r * 0.72 : r;
    d.push(r1(x + Math.cos(a) * rr), r1(y + Math.sin(a) * rr));
  }
  return [po('accent', ...d), sub(ci('second', x, y, r1(r * 0.4)), 0.4)];
};
const plume = (pts: P3[]): Prim => pa('second', tube(pts));

/** A stilt leg: feathered tibia, bare tarsus, three splayed toes and a hind toe. */
const leg = (hip: XY, ankle: XY, foot: XY, r: number, toe: number, w: number): Prim[] => [
  ...jointLeg('base', [hip, ankle, foot], r, { knees: true }),
  sub(lf('base', foot[0], foot[1] + 2, foot[0] + toe, -w * 0.4, w), 0.45),
  sub(lf('base', foot[0], foot[1] + 2, foot[0] - toe * 0.6, -w * 0.4, w), 0.45),
];

/** Head: cap, face, throat pouch, dagger bill with a gape seam. */
const head = (x: number, y: number, R: number, bill: number, bw: number, tilt = 0): Prim[] => [
  ci('base', x, y, R),
  mk(el('extra', x - R * 0.15, y - R * 0.55, R * 1.05, R * 0.6, -8)),
  mk(el('second', x + R * 0.35, y + R * 0.35, R * 0.7, R * 0.5, -10)),
  sub(el('accent', r1(x + R * 0.55), r1(y + R * 0.85), r1(R * 0.46), r1(R * 0.36), -15), 0.5),
  lw(
    `M${r1(x + R * 0.15)} ${r1(y + R * 1.05)}Q${r1(x + R * 0.5)} ${r1(y + R * 1.3)} ${r1(x + R * 0.9)} ${r1(y + R * 0.95)}`,
    0.6,
  ),
  lf('extra', r1(x + R * 0.7), r1(y + R * 0.05), r1(x + R * 0.7 + bill), r1(y + R * 0.05 + tilt), bw, 1),
  lw(
    `M${r1(x + R * 0.8)} ${r1(y + R * 0.18)}L${r1(x + R * 0.7 + bill * 0.7)} ${r1(y + R * 0.08 + tilt * 0.7)}`,
    0.7,
  ),
];

/** Folded wing: navy-edged layered flight feathers over a covert patch. */
const wing = (x: number, y: number, len: number, w: number, a0: number, a1: number): Prim[] => [
  ...feathers('base', [x, y], a0, a1, 4, len, w, { shrink: 0.2, bend: 3 }),
  sub(el('second', r1(x - len * 0.2), r1(y + w * 0.1), r1(len * 0.36), r1(w * 0.85), a0 - 180), 0.5),
  lw(
    `M${r1(x - len * 0.42)} ${r1(y - w * 0.3)}Q${r1(x - len * 0.2)} ${r1(y + w * 0.4)} ${r1(x + len * 0.02)} ${r1(y - w * 0.2)}`,
    0.6,
  ),
];

const tinsbill = form({
  id: 'tinsbill',
  family,
  plan: 'wader',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([14, -84], [4, -46], [20, -10], 7, 30, 12)),
    px(
      'plume',
      'crest',
      2,
      { role: 'hook', surface: 'glossy' },
      plume([
        [36, -204, 7.5],
        [50, -240, 6.5],
        [86, -256, 6],
        [118, -240, 6],
        [128, -218, 6],
      ]),
      ...lure(130, -200, 28),
    ),
    pc('tail', 'tail1', 2, ...feathers('second', [-58, -100], 150, 175, 3, 46, 18, { line: 0.45 })),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.26 } },
      el('base', -6, -110, 64, 46, -16),
      mk(el('extra', -24, -146, 60, 22, -16)),
    ),
    pc('legs', 'legFN', 4, ...leg([-8, -80], [-22, -44], [-6, -10], 7.5, 32, 12)),
    pc('wing', 'wingN', 5, ...wing(20, -124, 82, 22, 172, 196)),
    px('head', 'head', 6, {}, ca2(28, -132, 46, -160, 26), ...head(50, -176, 34, 62, 18, 8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -184],
      [68, -182],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [50, -176],
  mouth: [100, -170],
  center: [-6, -110],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a crest plume arching over the bill to a glowing star lure',
  k: 0.9,
  dx: -16,
});

function ca2(x1: number, y1: number, x2: number, y2: number, r: number): Prim {
  return pa(
    'base',
    tube([
      [x1, y1, r],
      [x2, y2, r * 0.9],
    ]),
  );
}

const SK = 0.56;
const tinselstilt = form({
  id: 'tinselstilt',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([18, -150], [36, -86], [30, -14], 10.5, 44, 19)),
    px(
      'plume',
      'crest',
      2,
      { role: 'hook', surface: 'glossy' },
      plume([
        [56, -346, 10],
        [48, -380, 9.5],
        [58, -404, 9.5],
      ]),
      plume([
        [66, -350, 10.5],
        [84, -392, 10],
        [124, -412, 10],
        [154, -392, 9.5],
        [160, -366, 9.5],
      ]),
      ...lure(162, -342, 32),
      ...lure(62, -412, 24),
    ),
    px(
      'aigrettes',
      'tail1',
      2,
      { surface: 'glossy', role: 'feature' },
      sub(lf('second', -30, -210, -186, -116, 28, -12), 0.45),
      sub(lf('second', -36, -202, -172, -74, 26, -8), 0.45),
      sub(lf('second', -40, -192, -146, -44, 24, -4), 0.45),
      lw('M-64 -192Q-110 -170 -164 -124', 0.6),
      lw('M-66 -180Q-104 -146 -146 -94', 0.6),
    ),
    pc('tail', 'tail1', 2, ...feathers('second', [-80, -170], 150, 170, 3, 54, 20)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.26 } },
      el('base', -20, -184, 86, 52, -14),
      mk(el('extra', -40, -220, 74, 24, -14)),
    ),
    pc('legs', 'legFN', 4, ...leg([-12, -152], [-34, -86], [-12, -14], 10.5, 46, 19)),
    pc('wing', 'wingN', 5, ...wing(16, -202, 116, 30, 168, 194)),
    px(
      'head',
      'head',
      6,
      {},
      pa(
        'base',
        tube([
          [28, -206, 24],
          [60, -246, 17],
          [48, -284, 16],
          [64, -312, 18],
        ]),
      ),
      ...head(78, -322, 30, 84, 19, 12),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [80, -330],
      [94, -328],
    ],
    size: 31,
    iris: 'accent',
  },
  head: [78, -322],
  mouth: [140, -308],
  center: [-20, -184],
  motion: motion('bob', 'strike', 0.3, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'two star lures on arching crest plumes over a stretched S-neck',
  k: SK,
  dx: -2,
});

export default {
  provenance: provenance('content/families/tinsbill/brief.ts', 'P14', 1),
  arts: [tinsbill, tinselstilt],
} satisfies FormArtModule;
