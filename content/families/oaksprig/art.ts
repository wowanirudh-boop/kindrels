import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lf, limb, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';
import { earLeaf } from '../../art/plans/kit';

const family = 'oaksprig';
/** Leaf-green hide, dark pine legs, snout and frond blades, bright steel edges, cream calf stripes. */
const palette = { base: '#62A944', second: '#2E4636', accent: '#CFD8E0', extra: '#EDE3B4' };
type XY = [number, number];
type Frond = [XY, XY, number, number];
const r = Math.round;
const hide = { surface: 'matte' } as const;

/**
 * A steel-edged frond: a dark pine leaf blade from `a` to `b` (width w, bend) over a steel blade
 * that shows as a bright bevel along its upper edge, with a midrib seam.
 */
function frond([a, b, w, bend]: Frond, rib = true) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = (b[1] - a[1]) / len;
  const ny = -(b[0] - a[0]) / len;
  const off = w * 0.18;
  const out = [
    lf('accent', a[0], a[1], b[0], b[1], w, bend),
    sub(lf('second', r(a[0] - nx * off), r(a[1] - ny * off), r(b[0] - nx * off * 1.4), r(b[1] - ny * off * 1.4), r(w * 0.72), bend), 0.45),
  ];
  if (rib) {
    const mx = (a[0] + b[0]) / 2 + nx * bend * 0.5 - nx * off;
    const my = (a[1] + b[1]) / 2 + ny * bend * 0.5 - ny * off;
    out.push(lw(`M${a[0]} ${a[1]}Q${r(mx)} ${r(my)} ${r(a[0] + (b[0] - a[0]) * 0.82)} ${r(a[1] + (b[1] - a[1]) * 0.82)}`, 0.6));
  }
  return out;
}

/** A sturdy tapir leg: haunch, shin and a round three-toed foot with steel toenails. */
const leg = ([hip, knee, ankle, t]: [XY, XY, XY, number], haunch = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'second',
    foot: 'paw',
    footFill: 'second',
    toes: 3,
    footLen: t * 2.2,
    haunch,
  });

interface TapirSpec {
  id: string;
  cls: 's' | 'm' | 'l';
  body: [number, number, number, number, number];
  /** Head centre, radii and tilt. */
  head: [number, number, number, number, number];
  /** Snout as a tapered capsule (or a curled trunk path). */
  snout: [number, number, number, number, number, number];
  trunk?: string;
  ear: [XY, XY, number];
  legsN: [XY, XY, XY, number][];
  legsF: [XY, XY, XY, number][];
  fronds: Frond[];
  frondsF: Frond[];
  tail: [number, number, number, number, number];
  eyes: XY[];
  eye: number;
  stripes?: boolean;
  hook: string;
  k: number;
  dx: number;
}

function tapir(s: TapirSpec) {
  const [hx, hy] = s.head;
  const [sx0, sy0, sx1, sy1, sr0, sr1] = s.snout;
  return form({
    id: s.id,
    family,
    plan: 'quadruped',
    cls: s.cls,
    palette,
    surface: 'matte',
    pieces: [
      pc('legsF', 'legFF', 1, ...s.legsF.flatMap((l) => leg(l, false))),
      px('frondsF', 'tail1', 1, { surface: 'metal' }, ...s.frondsF.flatMap((f) => frond(f, false))),
      pc('tail', 'tail1', 2, ca('base', ...s.tail)),
      px(
        'body',
        'body',
        3,
        s.stripes
          ? { ...hide, marking: { kind: 'stripes', fill: 'extra', n: 5, size: 0.07, angle: 8 } }
          : { ...hide, belly: { fill: 'second', depth: 0.22 } },
        el('base', ...s.body),
      ),
      pc('legs', 'legFN', 4, ...s.legsN.flatMap((l) => leg(l))),
      px('fronds', 'body', 5, { surface: 'metal', role: 'hook' }, ...s.fronds.flatMap((f) => frond(f))),
      px(
        'head',
        'head',
        6,
        hide,
        el('base', ...s.head),
        s.trunk ? sub(pa('second', s.trunk), 0.55) : sub(ca('second', sx0, sy0, sx1, sy1, sr0, sr1), 0.55),
        lw(`M${r(sx0 - 2)} ${r(sy0 + sr0 * 0.9)}Q${r(sx0 + 8)} ${r(sy0 + sr0 * 1.3)} ${r(sx0 + 18)} ${r(sy0 + sr0 * 0.8)}`, 0.8),
        lw(`M${r(sx0 + (sx1 - sx0) * 0.4)} ${r(sy0 + (sy1 - sy0) * 0.4 - sr0 * 0.9)}l3 ${r(sr0 * 1.2)}`, 0.6),
      ),
      pc('ear', 'earN', 7, ...earLeaf('base', 'extra', s.ear[0], s.ear[1], s.ear[2], 4)),
    ],
    eyes: { style: 'gentle', at: s.eyes, size: s.eye, iris: 'second', lidFill: 'base' },
    head: [hx, hy],
    mouth: [sx1, sy1 + 4],
    center: [s.body[0], s.body[1]],
    motion: motion('breathe', s.cls === 'l' ? 'slam' : 'lunge', 0.4, 0.03),
    anatomy: ['legs', 'tail', 'jaws'],
    hook: s.hook,
    batch: 'P10',
    k: s.k,
    dx: s.dx,
  });
}

const oaksprig = tapir({
  id: 'oaksprig',
  cls: 's',
  body: [-14, -84, 76, 46, -4],
  head: [74, -96, 38, 32, 18],
  snout: [100, -84, 128, -64, 15, 11],
  ear: [[58, -118], [50, -146], 22],
  legsN: [
    [[40, -64], [44, -34], [44, -14], 16],
    [[-58, -66], [-64, -36], [-60, -14], 18],
  ],
  legsF: [
    [[24, -64], [26, -34], [26, -14], 14],
    [[-74, -66], [-80, -36], [-76, -14], 15],
  ],
  fronds: [
    [[-14, -124], [-56, -186], 28, -6],
    [[-4, -124], [16, -166], 22, 4],
  ],
  frondsF: [],
  tail: [-86, -96, -98, -86, 7, 5.5],
  eyes: [
    [78, -106],
    [96, -104],
  ],
  eye: 21,
  stripes: true,
  hook: 'a single steel-edged leaf sprig on the back of a striped calf',
  k: 0.96,
  dx: -10,
});

export default {
  provenance: provenance('content/families/oaksprig/brief.ts', 'P10', 1),
  arts: [oaksprig],
} satisfies FormArtModule;
