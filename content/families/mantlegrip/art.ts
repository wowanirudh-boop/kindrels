import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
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
/**
 * Charcoal-slate basalt hide (lifted from near-black so the shape holds at 48 px), ash-grey belly,
 * bands and claws, lava-orange seams, yellow molten core.
 */
const palette = { base: '#575362', second: '#A89C96', accent: '#FF7A1F', extra: '#FFD04A' };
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

/** A sprawling hind leg, knee raised high as a striding monitor's: haunch, shin and a long clawed sole. */
const hind = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(t * 0.62, 21),
    fill: 'base',
    foot: 'sole',
    footLen: t * 2.6,
    toes: 3,
    claws: 'second',
  });

/** A long wrestler's foreleg, elbow bowed out: upper arm, forearm and a broad clawed hand. */
const fore = (sh: XY, elb: XY, wr: XY, t: number): Prim[] => [
  ca('base', sh[0], sh[1], elb[0], elb[1], t, t * 0.85),
  sub(ca('base', elb[0], elb[1], wr[0], wr[1], t * 0.85, t * 0.7), 0.5),
  sub(el('base', wr[0] + 10, -10, t * 1.25, 10), 0.5),
  ...claws(
    'second',
    [
      [wr[0] + 26, -11],
      [wr[0] + 16, -9],
    ],
    15,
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
    // Far limbs: the hind foot stepping back, the foreleg planted under the chest.
    px(
      'legF',
      'legBF',
      1,
      {},
      ...hind([-96, -52], [-128, -62], [-146, -22], 18),
      ...fore([58, -100], [48, -62], [44, -22], 17),
    ),
    // A long, heavy tail tapering far behind, with ash-grey bands.
    px(
      'tail',
      'tail1',
      2,
      {},
      pa(
        'base',
        tube([
          [-70, -50, 32],
          [-124, -36, 28],
          [-170, -26, 22],
          [-208, -28, 13],
          [-236, -46, 7],
        ]),
      ),
      ...[-118, -170].map((x, i) => mk(el('second', x, -30 + i * 3, 12, 30 - i * 5, 72))),
    ),
    px(
      'body',
      'body',
      3,
      { role: 'hook', belly: { fill: 'second', depth: 0.28 } },
      pa(
        'base',
        tube([
          [-96, -46, 32],
          [-40, -58, 42],
          [20, -76, 42],
          [70, -102, 32],
        ]),
      ),
      sub(
        pa(
          'accent',
          tube([
            [-100, -60, 20],
            [-40, -80, 28],
            [18, -98, 28],
            [64, -122, 20],
          ]),
        ),
        0.35,
      ),
      sub(
        pa(
          'extra',
          tube([
            [-60, -84, 8],
            [-10, -96, 11],
            [36, -112, 8],
          ]),
        ),
        0.3,
      ),
      ...plates([-104, -50], [76, -126], [6, 5], [-24, 0], 12),
    ),
    // A long neck rising from the reared shoulders.
    px(
      'neck',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.32 } },
      pa(
        'base',
        tube([
          [60, -100, 32],
          [88, -140, 25],
          [108, -176, 22],
          [122, -192, 22],
        ]),
      ),
      hex(78, -126, 12, -55),
      hex(96, -158, 11, -60),
    ),
    // Near limbs: the hind knee raised high mid-stride, the foreleg reaching forward.
    px('leg', 'legBN', 5, {}, ...hind([-62, -46], [-4, -60], [-14, -22], 17)),
    px(
      'arm',
      'legFN',
      6,
      {},
      ...fore([76, -96], [118, -70], [124, -22], 19),
      lw('M72 -104c5 0 5 -8 0 -8s-10 5 -10 8s6 11 15 10', 1),
    ),
    px(
      'head',
      'head',
      7,
      { surface: 'glossy' },
      // A long, flat monitor skull: low crown tapering to a rounded snout.
      pa(
        'base',
        'M104 -200C114 -228 164 -232 198 -222C222 -215 234 -204 232 -194L124 -180C106 -180 98 -188 104 -200Z',
      ),
      // The heavy jowled lower jaw.
      sub(
        pa(
          'base',
          'M112 -188C150 -190 200 -196 232 -194C230 -176 200 -166 158 -166C132 -166 112 -174 112 -188Z',
        ),
        0.55,
      ),
      lw('M168 -176Q196 -176 224 -186', 0.6),
      lw('M218 -212l5 -2', 0.8),
      // Heavy brow plate (wrestler's scarred brow).
      sub(ca('base', 128, -222, 172, -214, 11, 10), 0.45),
      lw('M152 -226L156 -212', 1.3),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [146, -206],
      [164, -208],
    ],
    size: 36,
    iris: 'extra',
    lid: 0.2,
  },
  head: [164, -198],
  mouth: [228, -190],
  center: [-10, -78],
  motion: motion('breathe', 'lunge', 0.3, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
  hook: 'molten seams glowing between low basalt plates across the back of a long, reared, striding monitor',
  batch: 'ART2-C',
  k: 0.5,
  dx: 4,
});

export default {
  provenance: provenance('content/families/mantlegrip/brief.ts', 'ART2-C', 2),
  arts: growingStages([mantlegrip], ['clingtide', 0, 1, -2, 0, 'm'], ['mantlet', 0, 1, -2, -15, 'xs']),
} satisfies FormArtModule;
