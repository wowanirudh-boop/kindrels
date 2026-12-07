import type { FormArtModule } from '../../../src/contracts/art';
import {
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

const family = 'noctkit';
/** Near-black indigo coat, dusky muzzle, electric-yellow rosettes, cyan spark tips. */
const palette = { base: '#2E2F4C', second: '#5E5F8C', accent: '#FFD83A', extra: '#7FE8FF' };
type XY = [number, number];
const coat = {
  surface: 'fur',
  role: 'hook',
  belly: { fill: 'second', depth: 0.22 },
} as const;

/** A dot as a closed cubic circle (path data). */
const dot = (x: number, y: number, r: number) => {
  const c = r * 0.552;
  return `M${x + r} ${y}C${x + r} ${y + c} ${x + c} ${y + r} ${x} ${y + r}C${x - c} ${y + r} ${x - r} ${y + c} ${x - r} ${y}C${x - r} ${y - c} ${x - c} ${y - r} ${x} ${y - r}C${x + c} ${y - r} ${x + r} ${y - c} ${x + r} ${y}Z`;
};

/** Jaguar rosettes: broken rings of glowing dots around an open centre, as one clipped mark. */
function rosettes(at: [number, number, number][], dr: number) {
  let d = '';
  for (const [x, y, r] of at)
    for (let i = 0; i < 4; i++) {
      const a = ((i * 90 + 20 + x * 2) * Math.PI) / 180;
      d += dot(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), dr);
    }
  return mk(pa('accent', d));
}

/** A ringed tail: a smooth tube with glowing rings (marks) across it at the given points. */
function tail(pts: [number, number, number][], at: number[]) {
  const rings = at.map((i) => {
    const [x, y, r] = pts[i] as [number, number, number];
    const a = pts[i - 1] as [number, number, number];
    const b = pts[Math.min(pts.length - 1, i + 1)] as [number, number, number];
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    return mk(el('accent', x, y, 6, r + 3, ang));
  });
  return [pa('base', tube(pts)), ...rings];
}

/** A cat leg: haunch, shin and a round paw with toe seams. */
const paw = (hip: XY, knee: XY, ankle: XY, t: number, s: number) =>
  limb({ hip, knee, ankle, thigh: t, shin: s, fill: 'base', foot: 'paw', footLen: s * 2.9, toes: 3 });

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
      ...paw([26, -66], [30, -40], [28, -14], 13, 10),
      ...paw([-50, -70], [-38, -40], [-50, -14], 18, 10),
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
      rosettes(
        [
          [-50, -100, 14],
          [-8, -104, 14],
          [26, -88, 12],
        ],
        5.6,
      ),
      lw('M-56 -100Q-62 -84 -54 -66', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...paw([42, -66], [46, -40], [46, -14], 14, 11),
      ...paw([-34, -70], [-22, -40], [-34, -14], 19, 11),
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
      ...paw([40, -98], [50, -54], [44, -14], 14, 10),
      ...paw([-64, -104], [-46, -58], [-68, -14], 20, 10),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'fur' },
      ...tail(
        [
          [-80, -120, 12],
          [-106, -132, 11],
          [-118, -158, 10],
          [-108, -184, 10],
          [-88, -186, 10],
        ],
        [1, 2, 3],
      ),
    ),
    px(
      'ruff',
      'crest',
      2,
      { surface: 'fur', role: 'feature' },
      sub(tuft('second', [36, -136], [30, -172], 5, 58, false), 0.5),
      sub(tuft('base', [40, -130], [38, -162], 4, 44, false), 0.5),
      ...claws(
        'extra',
        [
          [16, -162],
          [44, -170],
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
        'M-88 -114C-86 -138 -52 -142 -12 -136C28 -132 56 -142 74 -122C88 -102 76 -80 50 -76C22 -74 -2 -86 -30 -86C-62 -86 -88 -88 -88 -114Z',
      ),
      rosettes(
        [
          [-66, -116, 14],
          [-24, -118, 14],
          [14, -110, 14],
          [-2, -84, 12],
          [44, -116, 11],
        ],
        6.1,
      ),
      lw('M-66 -128Q-76 -110 -66 -92', 0.6),
      lw('M36 -126Q48 -108 42 -84', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...paw([58, -98], [70, -54], [64, -14], 15, 11),
      ...paw([-46, -104], [-24, -58], [-48, -14], 21, 11),
    ),
    px('head', 'head', 6, { surface: 'fur' }, ...head(98, -124, 33, 30)),
  ],
  eyes: {
    style: 'slit',
    at: [
      [104, -132],
      [124, -133],
    ],
    size: 22,
    iris: 'accent',
    lid: 0.25,
  },
  head: [98, -124],
  mouth: [124, -108],
  center: [-8, -110],
  motion: motion('breathe', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'crackling rosette rings along the flank and a long ringed tail',
  batch: 'P10',
  k: 0.9,
  dx: 2,
});

export default {
  provenance: provenance('content/families/noctkit/brief.ts', 'P10', 1),
  arts: [noctkit, noctvolt],
} satisfies FormArtModule;
