import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
  lf,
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

const family = 'dashember';
/** Russet coat, dark brown legs, ember gold rings and flame, a white face mask. */
const palette = { base: '#D9572B', second: '#3A2320', accent: '#FFB23C', extra: '#F7EEDF' };
const fur = { surface: 'fur' } as const;
type P3 = [number, number, number];
const rd = Math.round;

const mix = (a: P3, b: P3, t: number): P3 => [
  rd(a[0] + (b[0] - a[0]) * t),
  rd(a[1] + (b[1] - a[1]) * t),
  rd(a[2] + (b[2] - a[2]) * t),
];

/** A bushy tail along `pts` with glowing ember rings (every other point) and a flame tip. */
function tail(pts: P3[], flame: [number, number, number, number, number]) {
  const out = [pa('base', tube(pts))];
  for (let i = 1; i < pts.length - 1; i += 2) {
    const p = pts[i] as P3;
    const ring = [mix(pts[i - 1] as P3, p, 0.55), p, mix(p, pts[i + 1] as P3, 0.45)];
    out.push(sub(pa('accent', tube(ring)), 0.45));
  }
  const [x1, y1, x2, y2, w] = flame;
  out.push(lf('accent', x1, y1 + 6, x2, y2, w, -8));
  out.push(sub(lf('extra', x1, y1, x1 + (x2 - x1) * 0.6, y1 + (y2 - y1) * 0.6, w * 0.45, -4), 0.4));
  return out;
}

/** A dark leg with a broad paw and pale claws. */
const leg = (hip: [number, number], knee: [number, number], ankle: [number, number], t: number, h = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.68,
    fill: 'second',
    foot: 'paw',
    claws: 'extra',
    haunch: h,
  });

/** The masked head: russet skull, white muzzle and cheek patch, tear stripe, brow tuft. */
const head = (x: number, y: number, r: number, rot = 0) => [
  ci('base', x, y, r),
  mk(el('extra', x + r * 0.18, y + r * 0.5, r * 0.5, r * 0.32, rot)),
  ...muzzle('extra', x + r * 0.78, y + r * 0.38, r * 0.46, r * 0.34, { nose: 'second', rot: rot - 6 }),
  lw(`M${rd(x + r * 0.3)} ${rd(y + r * 0.02)}Q${rd(x + r * 0.22)} ${rd(y + r * 0.4)} ${rd(x + r * 0.42)} ${rd(y + r * 0.62)}`, 0.7),
  sub(tuft('base', [x - r * 0.7, y + r * 0.35], [x - r * 1.05, y + r * 0.7], 3, r * 0.6), 0.45),
];

const ears = (a: [number, number], b: [number, number], c: [number, number], d: [number, number], w: number) => [
  ...earLeaf('extra', 'second', a, b, w),
  ...earLeaf('extra', 'second', c, d, w),
];

const dashember = form({
  id: 'dashember',
  family,
  plan: 'quadruped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([30, -58], [36, -34], [32, -14], 12), ...leg([-52, -58], [-62, -34], [-54, -14], 14)),
    px(
      'tail',
      'tail1',
      2,
      { ...fur, role: 'hook' },
      ...tail(
        [
          [-56, -80, 14],
          [-84, -90, 20],
          [-104, -112, 24],
          [-112, -140, 25],
          [-104, -168, 23],
          [-88, -186, 19],
        ],
        [-88, -184, -66, -228, 30],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.32 } },
      el('base', -12, -70, 62, 34, -4),
      sub(tuft('base', [36, -46], [30, -26], 3, 24), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([46, -56], [52, -32], [48, -12], 14),
      ...leg([-34, -60], [-48, -34], [-40, -12], 18),
    ),
    pc('earF', 'earF', 5, ...earLeaf('extra', 'second', [44, -130], [30, -160], 24, 4)),
    px('head', 'head', 6, fur, ...head(62, -106, 36)),
    pc('ear', 'earN', 7, ...earLeaf('extra', 'second', [72, -136], [84, -166], 24, -4)),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -114],
      [90, -116],
    ],
    size: 22,
  },
  head: [62, -106],
  mouth: [100, -88],
  center: [-12, -70],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a bushy tail ringed with glowing embers, curled high with a flame tip',
  k: 0.92,
  dx: 12,
  dy: -1.5,
  batch: 'p03',
});

/** A raised forearm ending in a broad dark paw with claws pointing up. */
const guard = (s: [number, number], e: [number, number], w: [number, number], t: number) => [
  ca('base', s[0], s[1], e[0], e[1], t, t * 0.9),
  sub(ca('second', e[0], e[1], w[0], w[1], t * 0.9, t * 0.85), 0.5),
  sub(el('second', w[0] + 2, w[1] - 6, t * 1.25, t * 1.1), 0.5),
  lw(`M${w[0] - 4} ${w[1] - 14}L${w[0] - 2} ${w[1] - 2}`, 0.7),
  lw(`M${w[0] + 6} ${w[1] - 15}L${w[0] + 6} ${w[1] - 3}`, 0.7),
  ...claws(
    'extra',
    [
      [w[0] - 8, w[1] - 14],
      [w[0] + 2, w[1] - 18],
      [w[0] + 12, w[1] - 14],
    ],
    12,
    -80,
    0.3,
  ),
];

const dashbrawler = form({
  id: 'dashbrawler',
  family,
  plan: 'quadruped',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...guard([-6, -150], [-36, -168], [-30, -206], 13)),
    pc('legsF', 'legFF', 1, ...leg([-26, -66], [-40, -38], [-34, -12], 18)),
    px(
      'tail',
      'tail1',
      2,
      { ...fur, role: 'hook' },
      ...tail(
        [
          [-30, -76, 15],
          [-58, -60, 21],
          [-88, -62, 25],
          [-110, -84, 26],
          [-114, -114, 24],
          [-104, -140, 20],
        ],
        [-104, -136, -88, -194, 32],
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.26 } },
      el('base', -2, -108, 42, 62, 10),
      sub(tuft('base', [-36, -138], [-56, -124], 3, 26), 0.45),
    ),
    pc('legs', 'legFN', 4, ...leg([4, -66], [24, -40], [12, -12], 22)),
    pc('earF', 'earF', 5, ...earLeaf('extra', 'second', [4, -194], [-10, -222], 22, 4)),
    px('head', 'head', 6, fur, ...head(22, -170, 32)),
    pc('ear', 'earN', 7, ...earLeaf('extra', 'second', [30, -198], [40, -226], 22, -4)),
    pc('arm', 'armN', 8, ...guard([24, -136], [62, -140], [74, -176], 14)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [28, -178],
      [46, -180],
    ],
    size: 19,
  },
  head: [22, -170],
  mouth: [56, -154],
  center: [-2, -108],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
  hook: 'rears in a boxing guard with dark clawed fists raised, its ember-ringed tail flaring behind',
  k: 0.98,
  dx: 22,
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/dashember/brief.ts', 'p03', 1),
  arts: [dashember, dashbrawler],
} satisfies FormArtModule;
