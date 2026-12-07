import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'mantlegrip';
/** Basalt charcoal hide, ash-grey bands and claws, lava orange seams, yellow molten core. */
const palette = { base: '#3D3740', second: '#B3A39C', accent: '#FF7A1F', extra: '#FFD04A' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A basalt osteoderm: a low hexagonal plate over the molten hide. */
function hex(x: number, y: number, r: number, rot = 0): Prim {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((rot + 30 + i * 60) * Math.PI) / 180;
    pts.push(r1(x + Math.cos(a) * r), r1(y + Math.sin(a) * r * 0.85));
  }
  return sub(po('base', ...pts), 0.55);
}

/** Plates in staggered rows along the back from a to b; `offs` shift each row along the normal. */
function plates(a: XY, b: XY, n: number[], offs: number[], r: number): Prim[] {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy);
  const [nx, ny] = [dy / l, -dx / l];
  const rot = (Math.atan2(dy, dx) * 180) / Math.PI;
  return offs.flatMap((o, row) =>
    Array.from({ length: n[row] ?? 0 }, (_, i) => {
      const t = (i + (row % 2 ? 0.5 : 0) + 0.5) / (n[0] ?? 1);
      return hex(r1(a[0] + dx * t + nx * o), r1(a[1] + dy * t + ny * o), r * (1 - row * 0.1), rot);
    }),
  );
}

/** A sprawling hind leg: haunch, shin and a long clawed sole. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(t * 0.7, 21),
    fill: 'base',
    foot: 'sole',
    footLen: t * 2.3,
    toes: 3,
    claws: 'second',
    dir,
  });

/** A pillar forearm planted on the ground: thick upper arm, forearm and a broad clawed hand. */
const pillar = (sh: XY, elb: XY, wr: XY, t: number): Prim[] => [
  ca('base', sh[0], sh[1], elb[0], elb[1], t, t * 0.9),
  sub(ca('base', elb[0], elb[1], wr[0], wr[1], t * 0.9, t * 0.8), 0.5),
  sub(el('base', wr[0] + 8, -11, t * 1.15, 11), 0.5),
  ...claws(
    'second',
    [
      [wr[0] + 24, -12],
      [wr[0] + 15, -10],
      [wr[0] + 6, -9],
    ],
    16,
    -6,
    0.25,
  ),
];

const mantlegrip = form({
  id: 'mantlegrip',
  family,
  plan: 'saurian',
  cls: 'xl',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'tail',
      'tail1',
      1,
      {},
      pa(
        'base',
        tube([
          [-60, -44, 32],
          [-116, -26, 24],
          [-160, -20, 17],
          [-196, -22, 11],
        ]),
      ),
      ...[-112, -156].map((x, i) => mk(el('second', x, -20 + i * 3, 10, 22 - i * 4, 70))),
    ),
    px('legF', 'legBF', 2, {}, ...hind([-70, -50], [-98, -38], [-88, -20], 24)),
    px('armF', 'legFF', 2, {}, ...pillar([80, -104], [104, -64], [100, -24], 24)),
    px(
      'body',
      'body',
      3,
      { role: 'hook', belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        tube([
          [-80, -40, 32],
          [-30, -52, 42],
          [20, -72, 46],
          [64, -104, 40],
        ]),
      ),
      sub(
        pa(
          'accent',
          tube([
            [-84, -54, 20],
            [-30, -76, 32],
            [18, -96, 34],
            [62, -122, 26],
          ]),
        ),
        0.35,
      ),
      sub(
        pa(
          'extra',
          tube([
            [-44, -86, 10],
            [0, -100, 14],
            [40, -116, 10],
          ]),
        ),
        0.3,
      ),
      ...plates([-84, -46], [74, -122], [5, 4, 3], [-26, -2, 20], 14),
    ),
    px(
      'neck',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [54, -102, 40],
          [84, -138, 33],
          [104, -160, 29],
        ]),
      ),
      hex(70, -140, 15, -45),
    ),
    px('leg', 'legBN', 5, {}, ...hind([-44, -44], [-12, -38], [-22, -20], 28)),
    px(
      'arm',
      'legFN',
      6,
      {},
      ...pillar([60, -94], [86, -56], [78, -26], 30),
      lw('M62 -96c5 0 5 -8 0 -8s-10 5 -10 8s6 11 15 10', 1),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'glossy' },
      // A broad, blunt monitor skull: flat crown, deep cheeks, a squared rounded snout.
      pa(
        'base',
        'M90 -178C104 -204 160 -208 198 -196C216 -190 224 -176 218 -164L120 -154C98 -152 84 -162 90 -178Z',
      ),
      // The heavy lower jaw with jowls.
      sub(
        pa(
          'base',
          'M100 -158C140 -160 188 -164 216 -162C214 -144 182 -132 140 -134C116 -136 98 -146 100 -158Z',
        ),
        0.55,
      ),
      sub(lf('base', 122, -190, 172, -194, 20, -4), 0.5),
      sub(el('base', 204, -180, 10.5, 10, 0), 0.45),
      lw('M146 -142Q170 -138 196 -144', 0.6),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [136, -178],
      [152, -180],
    ],
    size: 34,
    iris: 'extra',
    lid: 0.25,
  },
  head: [150, -170],
  mouth: [212, -160],
  center: [0, -76],
  motion: motion('breathe', 'lunge', 0.3, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
  hook: 'molten seams glowing between low basalt plates across the back of a massive, blunt-headed monitor',
  batch: 'T23d',
  k: 0.54,
  dx: -12,
});

export default {
  provenance: provenance('content/families/mantlegrip/brief.ts', 'T23d', 2),
  arts: [mantlegrip],
} satisfies FormArtModule;
