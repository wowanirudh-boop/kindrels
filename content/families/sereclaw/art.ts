import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, claws, form, jointLeg, lf, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

type P = [number, number];
const family = 'sereclaw';
const palette = { base: '#7A3B4E', second: '#D9A27A', accent: '#2B1B2E', extra: '#B8687A' };
const rd = (v: number) => Math.round(v);
const pairs = (d: number[]): P[] => d.flatMap((v, i) => (i % 2 ? [] : [[v, d[i + 1] as number] as P]));

/** A veined dead leaf from a to b: blade, midrib and side veins. */
const leaf = (fill: 'base' | 'second' | 'extra', a: P, b: P, w: number, bend: number, veins = 2): Prim[] => {
  const out: Prim[] = [lf(fill, a[0], a[1], b[0], b[1], w, bend)];
  const m = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const [mx, my] = m(0.5);
  out.push(lw(`M${a[0]} ${a[1]}Q${rd(mx + bend * 0.5)} ${rd(my)} ${rd(m(0.86)[0])} ${rd(m(0.86)[1])}`, 0.6));
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  for (let i = 1; i <= veins; i++) {
    const [px1, py1] = m(0.18 + (0.5 * i) / veins);
    const s = i % 2 ? 1 : -1;
    const [qx, qy] = m(0.32 + (0.5 * i) / veins);
    out.push(lw(`M${rd(px1)} ${rd(py1)}L${rd(qx + nx * s * w * 0.32)} ${rd(qy + ny * s * w * 0.32)}`, 0.5));
  }
  return out;
};

/** Raptorial foreleg: coxa, a crescent femur with dark spines, and a dark hooked tibia (s, k, t, e). */
const raptor = (d: number[], w: number): Prim[] => {
  const [s, k, t, e] = pairs(d) as [P, P, P, P];
  const sp = [0.4, 0.68].map((f): P => [k[0] + (t[0] - k[0]) * f, k[1] + (t[1] - k[1]) * f + w * 0.28]);
  return [
    ca('base', s[0], s[1], k[0], k[1], w * 0.42, w * 0.36),
    ...claws('accent', sp, 12, 100, -0.4),
    sub(lf('base', k[0], k[1], t[0], t[1], w, -w * 0.4), 0.5),
    sub(lf('accent', t[0], t[1], e[0], e[1], w * 0.55, w * 0.3), 0.5),
    ...claws('accent', [e], 14, Math.atan2(e[1] - t[1], e[0] - t[0]) * 57.3 + 50, 0.6),
  ];
};

/** Triangular mantis head: wide at the bulging eyes, tapering to the mouthparts. */
const head = (x: number, y: number, s: number): Prim[] => [
  po('base', x - 22 * s, y - 12 * s, x, y - 22 * s, x + 24 * s, y - 14 * s, x + 12 * s, y + 22 * s),
  sub(po('second', x + 6 * s, y + 10 * s, x + 16 * s, y + 8 * s, x + 12 * s, y + 21 * s), 0.45),
  ca('base', x - 4 * s, y - 18 * s, x - 30 * s, y - 34 * s, 5.2, 5),
  sub(ca('base', x - 30 * s, y - 34 * s, x - 54 * s, y - 32 * s, 5, 5), 0.4),
];

/** Walking legs, near or far: thin jointed legs with tarsal hooks. */
const walk = (fill: 'base' | 'second', ls: number[][], r: number): Prim[] =>
  ls.flatMap((d) => jointLeg(fill, pairs(d), r, { hook: fill === 'second' ? 'accent' : undefined }));

const sereclaw = form({
  id: 'sereclaw',
  family,
  plan: 'mantid',
  cls: 's',
  surface: 'matte',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...walk(
        'base',
        [
          [14, -84, 50, -104, 80, -6],
          [-18, -86, -58, -106, -96, -6],
        ],
        5.6,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'feature', marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.14, angle: 60 } },
      ...leaf('base', [-8, -88], [-92, -152], 52, 22, 3),
      sub(lf('base', -46, -100, -88, -92, 26, -6), 0.5),
      sub(lf('base', -72, -136, -112, -128, 24, -4), 0.5),
    ),
    pc('thorax', 'body', 3, ca('base', -4, -86, 30, -150, 12, 10)),
    pc(
      'legsN',
      'legFN',
      4,
      ...walk(
        'second',
        [
          [8, -82, 40, -100, 62, -6],
          [-12, -84, -46, -102, -76, -6],
        ],
        6,
      ),
    ),
    px('shield', 'crest', 5, { role: 'feature' }, ...leaf('base', [-2, -86], [36, -164], 40, -6, 2)),
    pc('head', 'head', 6, ...head(48, -176, 1.25)),
    px('arm', 'armN', 7, { role: 'hook' }, ...raptor([30, -150, 58, -110, 96, -146, 70, -118], 24)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [26, -190],
      [60, -194],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [48, -176],
  mouth: [62, -150],
  center: [-10, -110],
  motion: motion('sway', 'strike', 0.4, 0.025),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'crescent raptorial forelegs with dark hooks under a leaf-shaped neck shield; abdomen curled up like a dry leaf',
  batch: 'pilot-b',
});

const sereblade = form({
  id: 'sereblade',
  family,
  plan: 'mantid',
  cls: 'm',
  surface: 'matte',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...walk(
        'base',
        [
          [14, -92, 52, -114, 84, -6],
          [-22, -94, -62, -116, -96, -6],
        ],
        6,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 4, size: 0.14, angle: 70 } },
      ...leaf('base', [-6, -98], [-112, -100], 50, -10, 3),
    ),
    px('wing', 'wingF', 3, { role: 'feature' }, ...leaf('second', [0, -114], [-112, -126], 40, -14, 3)),
    px(
      'crest',
      'crest',
      4,
      { role: 'feature' },
      ...leaf('base', [10, -112], [6, -232], 66, 10, 4),
      sub(lf('base', -14, -150, -40, -132, 24, 4), 0.5),
      sub(lf('base', -10, -186, -36, -176, 22, 4), 0.5),
    ),
    pc('thorax', 'body', 5, ca('base', -4, -96, 32, -168, 13, 11)),
    pc(
      'legsN',
      'legFN',
      6,
      ...walk(
        'second',
        [
          [6, -92, 42, -110, 66, -6],
          [-14, -94, -52, -112, -82, -6],
        ],
        6.5,
      ),
    ),
    pc('head', 'head', 7, ...head(50, -192, 1.3)),
    px('arm', 'armN', 8, { role: 'hook' }, ...raptor([32, -166, 60, -132, 96, -178, 114, -146], 26)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [28, -206],
      [62, -210],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [50, -192],
  mouth: [66, -166],
  center: [-10, -120],
  dx: 0,
  motion: motion('sway', 'strike', 0.35, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'larger crescent blades raised to strike under a hooded leaf crest; folded leaf wings',
  batch: 'pilot-b',
});

export default {
  provenance: provenance('content/families/sereclaw/brief.ts', 'pilot-b', 1),
  arts: [sereclaw, sereblade],
} satisfies FormArtModule;
