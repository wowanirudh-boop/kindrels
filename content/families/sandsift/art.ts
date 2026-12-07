import type { FormArtModule } from '../../../src/contracts/art';
import { ci, el, form, ln, mk, motion, pa, pc, provenance } from '../../art/plans/kit';

const family = 'sandsift';
const palette = { base: '#E6B96E', second: '#A0603A', accent: '#4C59C9', extra: '#FFF1D2' };

type P = [number, number, number];
/** The upper half of a body tube: a stripe along the back (drawn as a mark, clipped to the body). */
const band = (pts: P[]): P[] => pts.map(([x, y, r]) => [x, y - r * 0.55, Math.max(6, r * 0.4)]);
const mo = motion('slither', 'strike', 0.5, 0.04);

/** A tube along a smooth (Catmull-Rom) centre line through [x, y, radius] points. */
function tube(pts: [number, number, number][]): string {
  const c: [number, number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)] as [number, number, number];
    const p1 = pts[i] as [number, number, number];
    const p2 = pts[i + 1] as [number, number, number];
    const p3 = pts[Math.min(pts.length - 1, i + 2)] as [number, number, number];
    for (let j = 0; j < 6; j++) {
      const t = j / 6;
      const cr = (a: number, b: number, d: number, e: number) =>
        0.5 *
        (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
      c.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1]), p1[2] + (p2[2] - p1[2]) * t]);
    }
  }
  c.push(pts[pts.length - 1] as [number, number, number]);
  const left: string[] = [];
  const right: string[] = [];
  const f = (v: number) => Math.round(v);
  for (let i = 0; i < c.length; i++) {
    const [x, y, r] = c[i] as [number, number, number];
    const [ax, ay] = c[Math.max(0, i - 1)] as [number, number, number];
    const [bx, by] = c[Math.min(c.length - 1, i + 1)] as [number, number, number];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / len;
    const ny = (bx - ax) / len;
    left.push(`${f(x + nx * r)} ${f(y + ny * r)}`);
    right.push(`${f(x - nx * r)} ${f(y - ny * r)}`);
  }
  return `M${left.join('L')}L${right.reverse().join('L')}Z`;
}

const SAND: P[] = [
  [-98, -8, 7],
  [-66, -16, 15],
  [-30, -22, 21],
  [8, -23, 23],
  [40, -28, 23],
  [58, -60, 22],
  [44, -94, 21],
  [50, -112, 20],
];
const sandsift = form({
  id: 'sandsift',
  family,
  plan: 'serpent',
  cls: 's',
  palette,
  pieces: [
    pc(
      'body',
      'body',
      1,
      pa('base', tube(SAND)),
      mk(ci('second', -40, -30, 11)),
      mk(ci('second', 54, -70, 11)),
    ),
    pc(
      'head',
      'head',
      2,
      el('base', 76, -128, 50, 38, -6),
      mk(el('extra', 92, -102, 40, 13, -6)),
      ln('M98 -112Q108 -106 118 -114'),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -136],
      [100, -139],
    ],
    size: 28,
  },
  head: [76, -128],
  mouth: [116, -112],
  center: [0, -40],
  motion: mo,
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a raised S-curve neck over a short sand body',
  k: 0.98,
  dx: -3,
});

const LOOP: P[] = [
  [-52, -58, 7],
  [-76, -78, 10],
  [-106, -58, 13],
  [-104, -22, 16],
  [-70, -17, 18],
  [-26, -21, 21],
  [16, -22, 22],
  [50, -30, 22],
  [72, -72, 21],
  [54, -112, 20],
  [60, -142, 19],
];
const duneloop = form({
  id: 'duneloop',
  family,
  plan: 'serpent',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'body',
      'body',
      1,
      pa('base', tube(LOOP)),
      mk(ci('second', -104, -40, 11)),
      mk(ci('second', -12, -28, 11)),
      mk(ci('second', 66, -80, 11)),
    ),
    pc(
      'head',
      'head',
      2,
      el('base', 86, -156, 42, 30, -8),
      mk(el('extra', 98, -136, 34, 11, -8)),
      ln('M104 -142Q112 -137 121 -143'),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [84, -164],
      [106, -167],
    ],
    size: 23,
  },
  head: [86, -156],
  mouth: [120, -142],
  center: [-10, -50],
  motion: mo,
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'a raised S-curve neck and a tail curled into a loop',
  k: 0.92,
  dx: -2,
});

const STAR: P[] = [
  [-40, -73, 8],
  [-60, -99, 11],
  [-100, -91, 15],
  [-108, -47, 19],
  [-80, -24, 21],
  [-36, -26, 23],
  [8, -29, 24],
  [40, -49, 24],
  [50, -99, 23],
  [28, -143, 22],
  [36, -187, 20],
  [62, -207, 19],
];
const starwinder = form({
  id: 'starwinder',
  family,
  plan: 'serpent',
  cls: 'l',
  palette,
  pieces: [
    pc('body', 'body', 1, pa('base', tube(STAR)), mk(pa('accent', tube(band(STAR))))),
    pc(
      'stars',
      'crest',
      2,
      { ...ci('extra', -100, -64, 8), noOutline: true },
      { ...ci('extra', -50, -36, 8), noOutline: true },
      { ...ci('extra', 14, -42, 8), noOutline: true },
      { ...ci('extra', 36, -112, 8), noOutline: true },
    ),
    pc(
      'head',
      'head',
      3,
      el('base', 88, -212, 44, 30, -8),
      mk(el('accent', 80, -228, 34, 14, -8)),
      ln('M108 -196Q116 -191 125 -197'),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [86, -216],
      [108, -219],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [88, -212],
  mouth: [124, -198],
  center: [-10, -60],
  motion: motion('slither', 'strike', 0.4, 0.03),
  anatomy: ['noLegs', 'jaws', 'tail'],
  hook: 'rears tall; a night-blue stripe with pale stars runs down its back',
  k: 0.9,
  dx: 2,
});

export default {
  provenance: provenance('content/families/sandsift/brief.ts'),
  arts: [sandsift, duneloop, starwinder],
} satisfies FormArtModule;
