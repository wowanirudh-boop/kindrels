import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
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

const family = 'noctkit';
/** Near-black indigo coat, dusky muzzle, electric-yellow rosettes, cyan spark tips. */
const palette = { base: '#2E2F4C', second: '#5E5F8C', accent: '#FFD83A', extra: '#7FE8FF' };
type XY = [number, number];
const coat = {
  surface: 'fur',
  role: 'hook',
  belly: { fill: 'second', depth: 0.22 },
} as const;

const P = (x: number, y: number) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;

/** A circular arc as one cubic (span ≤ 90°), from the current point; angles in radians. */
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const t = (4 / 3) * Math.tan((a1 - a0) / 4);
  const [c0, s0, c1, s1] = [Math.cos(a0), Math.sin(a0), Math.cos(a1), Math.sin(a1)];
  return `C${P(cx + r * (c0 - t * s0), cy + r * (s0 + t * c0))} ${P(cx + r * (c1 + t * s1), cy + r * (s1 - t * c1))} ${P(cx + r * c1, cy + r * s1)}`;
};

/** A closed disc path (centre of a rosette). */
const disc = (x: number, y: number, r: number) =>
  `M${P(x + r, y)}${arc(x, y, r, 0, Math.PI / 2)}${arc(x, y, r, Math.PI / 2, Math.PI)}${arc(x, y, r, Math.PI, 1.5 * Math.PI)}${arc(x, y, r, 1.5 * Math.PI, 2 * Math.PI)}Z`;

/**
 * Jaguar rosettes: each a broken ring of three short yellow arcs around a dusky open centre.
 * All arcs form one clipped mark and all centres another (two marks in all).
 */
function rosettes(at: [number, number, number][], w: number) {
  let ring = '';
  let core = '';
  for (const [x, y, r] of at) {
    const turn = ((x * 7 + y * 3) % 60) * (Math.PI / 180);
    for (let i = 0; i < 3; i++) {
      const a0 = turn + (i * 2 * Math.PI) / 3;
      const a1 = a0 + (88 * Math.PI) / 180;
      const ri = r - w;
      ring += `M${P(x + r * Math.cos(a0), y + r * Math.sin(a0))}${arc(x, y, r, a0, a1)}L${P(x + ri * Math.cos(a1), y + ri * Math.sin(a1))}${arc(x, y, ri, a1, a0)}Z`;
    }
    core += disc(x, y, Math.max(5, r - w - 1.5));
  }
  return [mk(pa('second', core)), mk(pa('accent', ring))];
}

/** A ringed tail: a smooth tube with glowing rings (marks) across it at the given points. */
function tail(pts: [number, number, number][], at: number[]) {
  const rings = at.map((i) => {
    const [x, y, r] = pts[i] as [number, number, number];
    const a = pts[i - 1] as [number, number, number];
    const b = pts[Math.min(pts.length - 1, i + 1)] as [number, number, number];
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    return mk(el('accent', x, y, 6.5, r + 3, ang));
  });
  return [pa('base', tube(pts)), ...rings];
}

/**
 * A cat leg: a haunch sub-part, a tapering shin to the wrist or hock, a sloped pastern (or
 * metatarsus) down to a round paw with two toe seams. `fx` is the paw centre, `pr` its height half.
 */
function leg(hip: XY, knee: XY, hock: XY, fx: number, thigh: number, shin: number, pr: number) {
  const len = Math.hypot(knee[0] - hip[0], knee[1] - hip[1]);
  const ang = (Math.atan2(knee[1] - hip[1], knee[0] - hip[0]) * 180) / Math.PI;
  const front = fx + pr * 1.3;
  return [
    ca('base', knee[0], knee[1], hock[0], hock[1], shin, shin * 0.8),
    sub(el('base', (hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2, len / 2 + thigh * 0.45, thigh, ang), 0.55),
    sub(ca('base', hock[0], hock[1], fx - pr * 0.3, -pr, shin * 0.8, shin * 0.75), 0.45),
    sub(el('base', fx, -pr, pr * 1.3, pr), 0.5),
    lw(`M${P(front - pr * 0.55, -pr * 1.85)}Q${P(front - pr * 0.4, -pr)} ${P(front - pr * 0.55, -1)}`, 0.7),
    lw(`M${P(front - pr * 1.05, -pr * 1.95)}Q${P(front - pr * 0.9, -pr)} ${P(front - pr * 1.05, -1)}`, 0.7),
  ];
}

/** The head: skull, cheek ruffs swept back, muzzle with nose, ears with dusky inner ears. */
function head(x: number, y: number, r: number, ear: number) {
  return [
    ...earLeaf(
      'base',
      'second',
      [x - r * 0.62, y - r * 0.62],
      [x - r * 0.72, y - r * 0.62 - ear],
      ear * 0.8,
      -4,
    ),
    ci('base', x, y, r),
    sub(tuft('base', [x - r * 0.35, y + r * 0.45], [x - r * 1.05, y + r * 0.75], 3, r * 0.6), 0.45),
    ...muzzle('second', x + r * 0.66, y + r * 0.36, r * 0.46, r * 0.34, { nose: 'base', rot: -6 }),
    ...earLeaf(
      'base',
      'second',
      [x + r * 0.05, y - r * 0.82],
      [x + r * 0.18, y - r * 0.82 - ear],
      ear * 0.85,
      4,
    ),
  ];
}

const noctkit = form({
  id: 'noctkit',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([26, -70], [24, -42], [30, -22], 38, 12, 8, 12),
      ...leg([-50, -74], [-40, -48], [-54, -28], -44, 17, 8, 12),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'fur' },
      ...tail(
        [
          [-62, -86, 12],
          [-94, -102, 11],
          [-106, -136, 11],
          [-92, -164, 10],
          [-70, -164, 10],
        ],
        [2, 3],
      ),
    ),
    px(
      'body',
      'body',
      3,
      coat,
      pa(
        'base',
        'M-74 -80C-78 -114 -40 -128 2 -124C40 -122 60 -104 58 -80C56 -56 30 -46 0 -46C-42 -46 -72 -54 -74 -80Z',
      ),
      ...rosettes(
        [
          [-54, -96, 13],
          [-24, -110, 13],
          [8, -108, 13],
          [36, -94, 12],
          [-24, -80, 12],
          [6, -80, 12],
        ],
        6.5,
      ),
      lw('M-56 -100Q-62 -84 -54 -66', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([42, -70], [40, -42], [46, -22], 56, 13, 8, 13),
      ...leg([-32, -74], [-20, -48], [-36, -28], -26, 18, 8, 13),
    ),
    px('head', 'head', 6, { surface: 'fur' }, ...head(72, -120, 44, 40)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [76, -128],
      [104, -130],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [72, -120],
  mouth: [106, -98],
  center: [-8, -86],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'glowing electric-yellow rosettes on the dark coat',
  batch: 'P10',
  k: 0.97,
});

const noctvolt = form({
  id: 'noctvolt',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([36, -98], [28, -58], [40, -26], 50, 14, 8.6, 11),
      ...leg([-74, -102], [-54, -68], [-86, -40], -72, 20, 8.6, 11),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'fur' },
      ...tail(
        [
          [-88, -112, 11],
          [-114, -110, 10],
          [-128, -134, 10],
          [-124, -162, 9.5],
          [-106, -178, 9.5],
          [-90, -174, 9.5],
        ],
        [2, 4],
      ),
    ),
    px(
      'ruff',
      'crest',
      2,
      { surface: 'fur', role: 'feature' },
      sub(tuft('second', [52, -118], [50, -152], 5, 54, false), 0.5),
      sub(tuft('base', [56, -114], [58, -142], 4, 40, false), 0.5),
      ...claws(
        'extra',
        [
          [36, -142],
          [62, -150],
        ],
        12,
        -100,
        0.1,
      ),
    ),
    px(
      'body',
      'body',
      3,
      coat,
      pa(
        'base',
        'M-98 -106C-96 -128 -62 -140 -20 -138C20 -136 54 -126 72 -110C86 -96 76 -74 50 -72C20 -70 -4 -80 -34 -80C-66 -80 -98 -84 -98 -106Z',
      ),
      ...rosettes(
        [
          [-80, -108, 12],
          [-54, -122, 13],
          [-22, -124, 13],
          [10, -120, 13],
          [40, -108, 12],
          [-40, -96, 12],
          [-8, -98, 12],
          [24, -92, 11],
          [-68, -88, 10],
        ],
        6.5,
      ),
      lw('M-74 -124Q-84 -104 -74 -86', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([56, -98], [50, -56], [66, -26], 76, 15, 8.6, 12),
      ...leg([-54, -102], [-30, -66], [-62, -38], -48, 21, 8.6, 12),
    ),
    px('head', 'head', 6, { surface: 'fur' }, ...head(106, -100, 31, 32)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [112, -108],
      [130, -109],
    ],
    size: 23,
    iris: 'accent',
    lid: 0.3,
  },
  head: [106, -100],
  mouth: [132, -86],
  center: [-10, -106],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'crackling rosette rings along the flank and a long ringed tail',
  batch: 'P10',
  k: 0.8,
  dx: -4,
});

export default {
  provenance: provenance('content/families/noctkit/brief.ts', 'P10', 1),
  arts: [noctkit, noctvolt],
} satisfies FormArtModule;
