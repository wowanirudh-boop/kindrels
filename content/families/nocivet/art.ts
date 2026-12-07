import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ci,
  el,
  form,
  lf,
  limb,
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

const family = 'nocivet';
/** Smoky slate fur, lavender-grey underparts and spots, silver-white moons and bands, lilac eyes. */
const palette = { base: '#5D586C', second: '#C4BED0', accent: '#EEF1F8', extra: '#A47CC8' };
const fur = { surface: 'fur' } as const;
type T = [number, number, number];
type XY = [number, number];
const r = (v: number) => Math.round(v);

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'paw', toes: 3 });

/** A ringed tail: a tube with pale ring bands set across it at each listed point index (fractional). */
function tail(pts: T[], at: number[], ring: 'second' | 'accent'): Prim[] {
  const out: Prim[] = [pa('base', tube(pts))];
  for (const t of at) {
    const i = Math.floor(t);
    const f = t - i;
    const a = pts[i] as T;
    const b = pts[Math.min(pts.length - 1, i + 1)] as T;
    const x = a[0] + (b[0] - a[0]) * f;
    const y = a[1] + (b[1] - a[1]) * f;
    const rad = a[2] + (b[2] - a[2]) * f;
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    out.push(sub(el(ring, r(x), r(y), Math.max(7.5, r(rad * 0.45)), r(rad), r(ang)), 0.4));
  }
  return out;
}

/** A crescent moon patch of radius R, opening towards `deg` (0 = right, 90 = down). */
function crescent(cx: number, cy: number, R: number, deg: number): Prim {
  const a = (deg * Math.PI) / 180;
  const u: [number, number] = [Math.cos(a), Math.sin(a)];
  const P = (x: number, y: number) => `${r(x)} ${r(y)}`;
  const p1 = P(cx - u[1] * R, cy + u[0] * R);
  const p2 = P(cx + u[1] * R, cy - u[0] * R);
  return mk(
    pa(
      'accent',
      `M${p1}Q${P(cx - u[0] * R * 2, cy - u[1] * R * 2)} ${p2}Q${P(cx - u[0] * R * 0.3, cy - u[1] * R * 0.3)} ${p1}Z`,
    ),
  );
}

/** A tall rounded genet ear with a lilac inner ear. */
const ear = (b: XY, t: XY, w: number, bend = 0) => [
  lf('base', b[0], b[1], t[0], t[1], w, bend),
  sub(
    lf(
      'second',
      r(b[0] + (t[0] - b[0]) * 0.2),
      r(b[1] + (t[1] - b[1]) * 0.2),
      t[0],
      r(t[1] + 6),
      r(w * 0.55),
      bend,
    ),
    0.4,
  ),
];

/** A narrow pointed genet head: skull, a long snout with a pale lip, a pale patch under the eye. */
const head = (x: number, y: number, s: number) => [
  el('base', x, y, r(32 * s), r(27 * s), -8),
  ...muzzle('second', r(x + 30 * s), r(y + 12 * s), r(24 * s), r(13 * s), { rot: -10 }),
  sub(el('extra', r(x + 46 * s), r(y + 6 * s), 9, 7.5), 0.4),
  sub(el('second', r(x + 4 * s), r(y + 14 * s), r(14 * s), r(10 * s), -20), 0.4),
  sub(el('second', r(x + 22 * s), r(y - 22 * s), r(11 * s), r(8 * s), -10), 0.4),
];

const nocivet = form({
  id: 'nocivet',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([84, -132], [100, -180], 30, -4)),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([26, -56], [28, -32], [28, -12], 13, 11),
      ...leg([-50, -56], [-38, -34], [-52, -12], 17, 11),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...tail(
        [
          [-54, -66, 14],
          [-92, -70, 13],
          [-118, -96, 12],
          [-120, -134, 11],
          [-104, -160, 10],
          [-84, -160, 10],
        ],
        [0.8, 1.5, 2.2, 2.9, 3.6, 4.3],
        'second',
      ),
    ),
    px(
      'body',
      'body',
      3,
      {
        surface: 'fur',
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'spots', fill: 'second', n: 6, size: 0.17, seed: 5, area: [0.1, 0.1, 0.75, 0.55] },
      },
      el('base', -8, -64, 60, 36, -6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([40, -58], [44, -32], [44, -12], 14, 11),
      ...leg([-34, -58], [-22, -34], [-36, -12], 19, 11),
    ),
    px('head', 'head', 5, fur, ...head(70, -108, 1.2), sub(tuft('base', [42, -90], [28, -72], 3, 24), 0.45)),
    pc('ear', 'earN', 6, ...ear([58, -132], [42, -186], 36, 6)),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -118],
      [96, -120],
    ],
    size: 32,
    iris: 'extra',
  },
  head: [70, -108],
  mouth: [112, -90],
  center: [-8, -64],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a long pale-ringed tail curling up behind a spotted kitten',
  batch: 'pilot-b',
  k: 0.88,
});

const shadivet = form({
  id: 'shadivet',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([136, -106], [154, -142], 30, -4)),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([44, -74], [52, -42], [50, -12], 13, 13),
      ...leg([-84, -80], [-62, -46], [-84, -12], 19, 13),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...tail(
        [
          [-90, -92, 16],
          [-128, -110, 15],
          [-144, -146, 14],
          [-140, -184, 13],
          [-120, -206, 12],
          [-98, -204, 11],
        ],
        [0.7, 1.4, 2.1, 2.8, 3.5, 4.2],
        'second',
      ),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.3 } },
      el('base', -16, -86, 88, 36, 4),
      el('base', 62, -84, 34, 28, 20),
      crescent(-64, -98, 16, 225),
      crescent(-26, -100, 17, 225),
      crescent(12, -92, 16, 225),
      crescent(-44, -76, 14, 225),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...limb({
        hip: [72, -80],
        knee: [96, -60],
        ankle: [100, -36],
        thigh: 14,
        shin: 13,
        fill: 'base',
        foot: 'paw',
        toes: 3,
        ground: -26,
      }),
      ...leg([-64, -82], [-40, -48], [-62, -12], 21, 13),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ...head(124, -92, 1.05),
      sub(tuft('base', [102, -78], [90, -60], 3, 20), 0.45),
    ),
    pc('ear', 'earN', 6, ...ear([118, -110], [112, -156], 32, 5)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [124, -102],
      [146, -104],
    ],
    size: 27,
    iris: 'extra',
  },
  head: [124, -92],
  mouth: [158, -78],
  center: [-16, -86],
  motion: motion('sway', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a long pale-ringed tail rising in a hook over a low, stalking, crescent-spotted body',
  batch: 'pilot-b',
  k: 0.7,
});

const C: [number, number] = [-96, -196];
const loop = (deg: number, rad: number, w: number): T => [
  r(C[0] + Math.cos((deg * Math.PI) / 180) * rad),
  r(C[1] + Math.sin((deg * Math.PI) / 180) * rad),
  w,
];

/**
 * Stage 3 sits up on its haunches like a watcher on a branch: front legs straight, the head high
 * and turned to the foe, a silver-white crescent on the haunch and shoulder, and the silver-banded
 * tail raised behind it and coiled into a full moon-circle. A soft lavender ruff tipped in lilac
 * frames the throat.
 */
const umbrivet = form({
  id: 'umbrivet',
  family,
  plan: 'quadruped',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([60, -238], [62, -290], 38, -6)),
    px(
      'moon',
      'tail1',
      0,
      { surface: 'glossy', role: 'feature' },
      ci('second', C[0], C[1], 40),
      sub(ci('extra', C[0] + 6, C[1] - 4, 30), 0.35),
      sub(ci('second', C[0] + 14, C[1] - 10, 25), 0.35),
    ),
    px(
      'tail',
      'tail1',
      1,
      { role: 'hook' },
      ...tail(
        [
          [-60, -34, 17],
          [-104, -46, 16],
          [-138, -86, 15],
          loop(110, 52, 14),
          loop(160, 52, 13),
          loop(215, 52, 12),
          loop(270, 52, 12),
          loop(325, 52, 11),
          loop(20, 46, 11),
          loop(70, 36, 10),
        ],
        [0.6, 1.3, 2.0, 2.7, 3.4, 4.1, 4.8, 5.5, 6.2, 6.9, 7.6, 8.3],
        'accent',
      ),
    ),
    pc('legsF', 'legFF', 2, ...leg([30, -120], [30, -60], [32, -12], 14, 12)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.28 } },
      pa(
        'base',
        'M-78 -40C-92 -96 -60 -150 -6 -186C24 -206 62 -206 70 -176C78 -146 64 -100 58 -60C52 -22 20 -8 -20 -8C-58 -8 -74 -20 -78 -40Z',
      ),
      crescent(-20, -132, 16, 200),
      crescent(14, -158, 13, 200),
      mk(el('second', -30, -96, 10, 9)),
      mk(el('second', 4, -112, 9, 8)),
      mk(el('second', 30, -128, 9, 8)),
    ),
    pc(
      'legsB',
      'legBN',
      4,
      sub(el('base', -36, -52, 46, 42, -15), 0.55),
      crescent(-44, -60, 18, 200),
      sub(el('base', 2, -11, 34, 11), 0.5),
    ),
    pc('legs', 'legFN', 5, ...leg([48, -120], [52, -60], [56, -12], 15, 13)),
    px(
      'ruff',
      'body',
      6,
      { role: 'feature' },
      tuft('second', [52, -200], [86, -150], 5, 46),
      sub(tuft('second', [58, -178], [84, -134], 4, 32), 0.45),
    ),
    px('head', 'head', 7, fur, ...head(70, -224, 1.15)),
    pc('ear', 'earN', 8, ...ear([46, -244], [30, -298], 42, 6)),
  ],
  eyes: {
    style: 'glow',
    at: [
      [72, -234],
      [98, -236],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [70, -224],
  mouth: [112, -206],
  center: [-10, -110],
  motion: motion('sway', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a silver-banded tail raised high and coiled into a full moon-circle behind a sitting genet',
  batch: 'pilot-b',
  k: 0.72,
  dx: 6,
});

export default {
  provenance: provenance('content/families/nocivet/brief.ts', 'pilot-b', 2),
  arts: [nocivet, shadivet, umbrivet],
} satisfies FormArtModule;
