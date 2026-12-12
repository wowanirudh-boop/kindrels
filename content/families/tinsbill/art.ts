import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
  tubeBelly,
  tuft,
} from '../../art/plans/kit';

const family = 'tinsbill';
/** Pale gold plumage, white face and plumes, cyan glow, navy cap, back and bill. */
const palette = { base: '#DEC06A', second: '#FBF7EA', accent: '#7FD8F0', extra: '#3B4A6B' };
type P3 = [number, number, number];
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** The lure: an eight-point radiant star with a white-hot core. */
const lure = (x: number, y: number, r: number, core = 0.3): Prim[] => {
  const d: number[] = [];
  for (let i = 0; i < 16; i++) {
    const a = ((-90 + i * 22.5) * Math.PI) / 180;
    const rr = i % 2 ? r * 0.36 : i % 4 ? r * 0.7 : r;
    d.push(r1(x + Math.cos(a) * rr), r1(y + Math.sin(a) * rr));
  }
  return [po('accent', ...d), sub(ci('second', x, y, r1(r * core)), 0.4)];
};
/** Nape plumes: long tapering white feathers from the back of the head, arching forward over the crown. */
const plumes = (root: XY, tips: [number, number, number, number][]): Prim[] =>
  tips.map(([x, y, w, bend]) => sub(lf('second', root[0], root[1], x, y, w, bend), 0.5));

/** A stilt leg: tibia, heel joint, bare tarsus, and long separate spread toes. */
const leg = (hip: XY, heel: XY, foot: XY, r: number, toe: number, w: number): Prim[] => [
  ...jointLeg('base', [hip, heel, foot], r, { knees: true }),
  sub(lf('base', foot[0], foot[1], foot[0] + toe, -2, w, -2), 0.45),
  sub(lf('base', foot[0], foot[1], foot[0] + toe * 0.55, -2, w, 2), 0.45),
  sub(lf('base', foot[0], foot[1], foot[0] - toe * 0.55, -2, w, 2), 0.45),
];

/** Head: cap, face, throat pouch, dagger bill with a gape seam. */
const head = (x: number, y: number, R: number, bill: number, bw: number, tilt = 0): Prim[] => [
  ci('base', x, y, R),
  mk(el('extra', x - R * 0.05, y - R * 0.7, R * 0.85, R * 0.42, -8)),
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
    pc('legsF', 'legFF', 1, ...leg([16, -110], [2, -64], [18, -22], 7.6, 38, 14)),
    px(
      'plume',
      'crest',
      2,
      { role: 'hook', surface: 'glossy' },
      ...plumes(
        [22, -206],
        [
          [54, -262, 13, -10],
          [88, -270, 14, -16],
          [128, -256, 15, -24],
        ],
      ),
      ...lure(132, -250, 32),
    ),
    pc('tail', 'tail1', 2, ...feathers('second', [-58, -124], 150, 178, 3, 42, 17, { line: 0.45 })),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.3 } }, el('base', -8, -140, 60, 42, -24)),
    pc('legs', 'legFN', 4, ...leg([-4, -108], [-22, -62], [-4, -22], 8, 40, 14)),
    pc('wing', 'wingN', 5, ...wing(18, -156, 80, 22, 165, 194)),
    px(
      'head',
      'head',
      6,
      {},
      ca2(24, -164, 40, -186, 26),
      sub(tuft('second', [30, -222], [22, -252], 4, 34), 0.45),
      sub(tuft('second', [52, -228], [60, -250], 3, 22), 0.45),
      ...head(48, -198, 32, 86, 14, 10),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [50, -206],
      [66, -204],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [48, -198],
  mouth: [110, -190],
  center: [-8, -140],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'white nape plumes arching over the crown to a glowing star lure',
  k: 0.82,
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

const SK = 0.53;
const neckPts: P3[] = [
  [24, -212, 24],
  [52, -252, 17],
  [84, -268, 15],
  [112, -250, 18],
];
const tinselstilt = form({
  id: 'tinselstilt',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([10, -150], [30, -86], [22, -24], 11.8, 58, 20)),
    px(
      'plume',
      'crest',
      2,
      { role: 'hook', surface: 'glossy' },
      ...plumes(
        [100, -262],
        [
          [120, -318, 20, -10],
          [166, -334, 21, -18],
          [222, -300, 22, -30],
        ],
      ),
      ...lure(224, -286, 42),
    ),
    px(
      'aigrettes',
      'tail1',
      2,
      { surface: 'glossy', role: 'feature' },
      sub(lf('second', -40, -210, -184, -112, 34, -12), 0.45),
      sub(lf('second', -46, -202, -172, -70, 32, -8), 0.45),
      sub(lf('second', -50, -192, -156, -44, 30, -4), 0.45),
      lw('M-74 -192Q-120 -170 -174 -124', 0.6),
      lw('M-76 -180Q-114 -146 -156 -94', 0.6),
    ),
    pc('tail', 'tail1', 2, ...feathers('second', [-90, -170], 150, 170, 3, 54, 20)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.26 } },
      el('base', -26, -186, 86, 50, -10),
      sub(el('second', 40, -198, 30, 40, -30), 0.5),
    ),
    pc('legs', 'legFN', 4, ...leg([-20, -150], [-42, -86], [-20, -24], 11.8, 60, 20)),
    pc('wing', 'wingN', 5, ...wing(6, -202, 116, 30, 170, 194)),
    px(
      'head',
      'head',
      6,
      {},
      pa('base', tube(neckPts)),
      mk(
        pa('second', tube(tubeBelly(neckPts, 0.45, 1).band.map(([x, y, r]): P3 => [x, y, Math.max(r, 10)]))),
      ),
      ...head(126, -240, 30, 66, 19, 34),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [128, -248],
      [142, -246],
    ],
    size: 35,
    iris: 'accent',
  },
  head: [126, -240],
  mouth: [170, -220],
  center: [-26, -186],
  motion: motion('bob', 'strike', 0.3, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'white nape plumes arching forward to a star lure dangling before the stabbing bill',
  k: SK,
  dx: -16,
});

export default {
  provenance: provenance('content/families/tinsbill/brief.ts', 'P14', 1),
  arts: growingStages([tinsbill, tinselstilt], ['tinstork', 0, 1, -10, 1, 'm']),
} satisfies FormArtModule;
