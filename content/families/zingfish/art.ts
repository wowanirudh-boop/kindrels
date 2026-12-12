import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'zingfish';
/** Kingfisher blue, orange breast, spark-cyan zigzag stripe and crest, a dark dagger bill. */
const palette = { base: '#2F8FD0', second: '#F08A2E', accent: '#8EF2FF', extra: '#22303F' };
const plumage = { surface: 'glossy' } as const;
type XY = [number, number];
const r = Math.round;

/** A zigzag band through `pts`, half-width tapering from w0 to w1, mitred at each turn. */
function zig(fill: 'accent' | 'base', pts: XY[], w0: number, w1: number): Prim {
  const L: number[] = [];
  const R: number[] = [];
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)] as XY;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = (w0 + ((w1 - w0) * i) / (pts.length - 1)) / 2;
    L.push(r(x - ((by - ay) / l) * w), r(y + ((bx - ax) / l) * w));
    R.unshift(r(y - ((bx - ax) / l) * w));
    R.unshift(r(x + ((by - ay) / l) * w));
  });
  return po(fill, ...L, ...R);
}

/** A dagger bill from the gape (x, y) of length `len`, `h` deep at the base, tilted `a` degrees. */
function bill(x: number, y: number, len: number, h: number, a = 0): Prim[] {
  const t = (a * Math.PI) / 180;
  const P = (u: number, v: number) => [
    r(x + u * Math.cos(t) - v * Math.sin(t)),
    r(y + u * Math.sin(t) + v * Math.cos(t)),
  ];
  return [
    po('extra', ...P(-6, -h / 2), ...P(len - 12, -5), ...P(len, 1), ...P(len - 12, 6), ...P(-6, h / 2)),
    lw(`M${P(0, 1).join(' ')}L${P(len - 14, 1).join(' ')}`, 0.7),
  ];
}

const zingfish = form({
  id: 'zingfish',
  family,
  plan: 'avian',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'feet',
      'legFN',
      1,
      ca('second', -6, -30, -4, -10, 6, 5),
      ca('second', 12, -30, 16, -10, 6, 5),
      sub(lf('second', -14, -6, 12, -6, 11), 0.45),
      sub(lf('second', 6, -6, 32, -6, 11), 0.45),
    ),
    pc('tail', 'tail1', 1, ...feathers('base', [-44, -66], 128, 140, 2, 40, 22)),
    px(
      'body',
      'body',
      2,
      { ...plumage, belly: { fill: 'second', depth: 0.55 } },
      el('base', -4, -76, 46, 56, 24),
    ),
    px(
      'wing',
      'wingN',
      3,
      plumage,
      lf('base', 14, -112, -48, -36, 40, -6),
      mk(
        zig(
          'accent',
          [
            [10, -112],
            [-6, -98],
            [6, -86],
            [-20, -70],
            [-10, -60],
            [-36, -40],
          ],
          16,
          10,
        ),
      ),
      ...feathers('base', [-20, -64], 118, 128, 2, 36, 18),
      lw('M-30 -52Q-40 -40 -46 -30', 0.6),
      lw('M8 -100Q-2 -86 -12 -82', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      plumage,
      ci('base', 22, -144, 44),
      sub(tuft('base', [-10, -170], [-38, -178], 3, 30), 0.45),
      mk(el('second', 30, -122, 30, 12, -6)),
      lw('M-4 -170L8 -162', 0.6),
      lw('M4 -116Q14 -110 24 -112', 0.6),
    ),
    px('bill', 'jaw', 5, { surface: 'glossy', role: 'hook' }, ...bill(56, -140, 76, 24, 4)),
  ],
  eyes: {
    style: 'round',
    at: [
      [30, -152],
      [48, -154],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [22, -144],
  mouth: [126, -134],
  center: [-4, -76],
  dx: -6,
  motion: motion('bob', 'swoop', 0.55, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a big-headed blue kingfisher chick with a long dark dagger bill and a spark-cyan zigzag down its back',
});

/** Hover-dive pose: author level (facing right, origin at the body centre), then pitch `A` degrees nose-down. */
const A = 30;
const [CX, CY] = [-12, -112];
const [co, si] = [Math.cos((A * Math.PI) / 180), Math.sin((A * Math.PI) / 180)];
const R = (x: number, y: number): XY => [r(CX + x * co - y * si), r(CY + x * si + y * co)];
const S = R(16, -26);

/** A raised wing from the shoulder S: a broad arm leaf and primaries fanning at the tip. */
const raised = (dx: number, dy: number, w: number, a0: number, a1: number) => [
  lf('base', S[0], S[1], S[0] + dx, S[1] + dy, w, 8),
  ...feathers('base', [S[0] + dx * 0.55, S[1] + dy * 0.55], a0, a1, 3, Math.hypot(dx, dy) * 0.6, 18),
];

const zingspear = form({
  id: 'zingspear',
  family,
  plan: 'avian',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('wingF', 'wingN', 1, ...raised(24, -120, 40, -84, -64).slice(0, 3)),
    pc('tail', 'tail1', 1, ...feathers('base', R(-56, 0), 180 + A + 14, 180 + A - 14, 4, 50, 22)),
    pc('feet', 'legFN', 2, sub(el('second', ...R(-6, 32), 14, 8, A), 0.45)),
    px(
      'body',
      'body',
      3,
      { ...plumage, belly: { fill: 'second', depth: 0.45 } },
      el('base', CX, CY, 62, 34, A),
      mk(zig('accent', [R(44, -30), R(24, -18), R(4, -32), R(-16, -18), R(-36, -32), R(-62, -12)], 20, 13)),
    ),
    px(
      'crest',
      'crest',
      4,
      { ...plumage, role: 'feature' },
      zig('accent', [R(52, -40), R(30, -52), R(38, -66), R(6, -80)], 16, 10),
      zig('base', [R(40, -34), R(14, -44), R(16, -58), R(-12, -60)], 15, 10),
    ),
    px('head', 'head', 5, plumage, ci('base', ...R(66, -8), 44), mk(el('second', ...R(76, 14), 28, 11, A))),
    px('bill', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...bill(...R(92, 0), 92, 26, A)),
    px(
      'wing',
      'wingN',
      7,
      {
        ...plumage,
        marking: { kind: 'spots', fill: 'accent', n: 6, size: 0.07, seed: 5, area: [0.3, 0.3, 1, 1] },
      },
      ...raised(-72, -106, 54, -130, -102),
      lw(`M${S[0] - 12} ${S[1] - 10}Q${S[0] - 30} ${S[1] - 40} ${S[0] - 34} ${S[1] - 70}`, 0.6),
    ),
  ],
  eyes: { style: 'keen', at: [R(70, -16), R(86, -16)], size: 22, iris: 'extra' },
  head: R(64, -6),
  mouth: R(170, 0),
  center: [CX, CY],
  k: 0.9,
  dx: -14,
  motion: motion('hover', 'swoop', 0.45, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a spear-straight dagger bill pointed down at the water as it hovers, wings raised, a zigzag spark crest',
});

export default {
  provenance: provenance('content/families/zingfish/brief.ts', 'pilot-b', 1),
  arts: growingStages([zingfish, zingspear], ['zingfin', 3, 1, -23, 0, 's']),
} satisfies FormArtModule;
