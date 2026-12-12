import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'bladedart';
/** Periwinkle body, pale steel wings, brass wing spots, navy stripes and bands. */
const palette = { base: '#5D79C8', second: '#DCE4EE', accent: '#E9B949', extra: '#26305A' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const steel = { surface: 'metal' } as const;

/**
 * A blade wing from `root` to `tip`, `w` wide: a straight leading edge (on the `up` side), a
 * curved trailing edge, a fuller groove along the blade and a brass wing spot near the tip.
 * `detail` false draws the blade alone (far wings).
 */
function blade(root: XY, tip: XY, w: number, up: 1 | -1, detail = true, saw = false) {
  const dx = tip[0] - root[0];
  const dy = tip[1] - root[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  // Normal towards the leading edge.
  const nx = -uy * up;
  const ny = ux * up;
  const at = (t: number, o: number): XY => [r1(root[0] + dx * t + nx * o), r1(root[1] + dy * t + ny * o)];
  const P = (p: XY) => `${p[0]} ${p[1]}`;
  const a = at(0.02, w * 0.22);
  const b = at(0.8, w * 0.32);
  const c = at(0.45, -w * 0.62);
  const d = at(0.08, -w * 0.3);
  const out = [pa('second', `M${P(a)}L${P(b)}L${P(tip)}Q${P(c)} ${P(d)}L${P(at(0, 0))}Z`)];
  if (detail) {
    out.push(lw(`M${P(at(0.08, w * 0.04))}L${P(at(0.84, w * 0.12))}`, 0.7));
    out.push(lw(`M${P(at(0.3, -w * 0.08))}Q${P(at(0.5, -w * 0.3))} ${P(at(0.72, -w * 0.12))}`, 0.6));
    const s0 = at(0.66, w * 0.3);
    const s1 = at(0.8, w * 0.32);
    const s2 = at(0.8, w * 0.02);
    const s3 = at(0.66, w * 0.02);
    out.push(sub(po('accent', ...s0, ...s1, ...s2, ...s3), 0.4));
  }
  if (saw) {
    // The grown blade: a navy tempered tip and saw teeth along the trailing edge.
    out.push(sub(lf('extra', ...at(0.86, w * 0.1), ...tip, r1(w * 0.34), 0), 0.4));
    const q = (t: number): XY => {
      const u = 1 - t;
      return [
        r1(u * u * tip[0] + 2 * u * t * c[0] + t * t * d[0]),
        r1(u * u * tip[1] + 2 * u * t * c[1] + t * t * d[1]),
      ];
    };
    for (const t of [0.22, 0.42, 0.62]) {
      const a0 = q(t - 0.08);
      const a1 = q(t + 0.08);
      const m = q(t);
      const tp: XY = [r1(m[0] - nx * w * 0.42 - ux * w * 0.18), r1(m[1] - ny * w * 0.42 - uy * w * 0.18)];
      out.unshift(pa('second', `M${P(a0)}L${P(tp)}L${P(a1)}Z`));
    }
  }
  return out;
}

/** A segmented abdomen from a to b (radius r0 to r1) with seams every segment and a tip. */
function abdomen(a: XY, b: XY, ra: number, rb: number, n: number) {
  const out = [ca('base', a[0], a[1], b[0], b[1], ra, rb)];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    const r = (ra + (rb - ra) * t) * 0.95;
    out.push(lw(`M${r1(x + 2)} ${r1(y - r)}Q${r1(x - 3)} ${r1(y)} ${r1(x + 2)} ${r1(y + r)}`, 0.6));
  }
  return out;
}

/** Three small legs tucked forward under the thorax, with tarsal hooks. */
const legs = (x: number, y: number, s: number) => [
  ...jointLeg(
    'base',
    [
      [x + 14 * s, y],
      [x + 26 * s, y + 22 * s],
      [x + 40 * s, y + 30 * s],
    ],
    5,
    { hook: 'extra' },
  ),
  ...jointLeg(
    'base',
    [
      [x, y + 2 * s],
      [x + 4 * s, y + 28 * s],
      [x + 18 * s, y + 40 * s],
    ],
    5,
    { hook: 'extra' },
  ),
  ...jointLeg(
    'base',
    [
      [x - 14 * s, y + 2 * s],
      [x - 20 * s, y + 28 * s],
      [x - 8 * s, y + 44 * s],
    ],
    5,
  ),
];

/**
 * A dragonfly head of radius 46·s at (x, y): two amber compound-eye domes wrapping the crown and
 * front (the far one peeking over the top), facet lines across the near dome, and a small pale
 * face plate with a mouth line below them.
 */
const head = (x: number, y: number, s: number, jaws = false) => {
  const P = (dx: number, dy: number) => `${r1(x + dx * s)} ${r1(y + dy * s)}`;
  const J = (dx: number, dy: number): XY => [r1(x + dx * s), r1(y + dy * s)];
  // The grown hunter's jaws: two wide steel sickles hooking forward and in under the face.
  const sickles = jaws
    ? [
        lf('extra', ...J(2, 38), ...J(52, 90), r1(24 * s), 18),
        sub(lf('second', ...J(12, 46), ...J(45, 83), 10, 12), 0.4),
        lf('extra', ...J(28, 26), ...J(70, 72), r1(24 * s), -18),
        sub(lf('second', ...J(35, 32), ...J(63, 66), 10, -12), 0.4),
      ]
    : [];
  return [
    ...sickles,
    ci('base', x, y, r1(46 * s)),
    sub(el('accent', r1(x - 20 * s), r1(y - 32 * s), r1(26 * s), r1(18 * s), -20), 0.5),
    sub(el('accent', r1(x + 8 * s), r1(y - 14 * s), r1(40 * s), r1(32 * s), -20), 0.55),
    lw(`M${P(-22, -18)}Q${P(4, -2)} ${P(38, -12)}`, 0.5),
    lw(`M${P(-12, -38)}Q${P(12, -22)} ${P(44, -30)}`, 0.5),
    lw(`M${P(2, -44)}Q${P(-4, -14)} ${P(6, 14)}`, 0.5),
    lw(`M${P(24, -42)}Q${P(18, -14)} ${P(28, 12)}`, 0.5),
    sub(
      el('second', r1(x + 36 * s), r1(y + 30 * s), r1(Math.max(12, 14 * s)), r1(Math.max(7, 9 * s)), -30),
      0.45,
    ),
    lw(`M${P(26, 38)}Q${P(36, 38)} ${P(46, 28)}`, 0.7),
  ];
};

const bladedart = form({
  id: 'bladedart',
  family,
  batch: 'P01',
  plan: 'insect',
  cls: 'xs',
  palette,
  pieces: [
    px('wingF', 'wingF', 1, steel, ...blade([14, -124], [44, -220], 30, -1, false)),
    px('wingFH', 'tail2', 1, steel, ...blade([2, -120], [-44, -194], 32, -1, false)),
    px(
      'abdomen',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.2, angle: 8 } },
      ...abdomen([-16, -96], [-70, -64], 18, 13, 4),
      sub(lf('extra', -72, -62, -82, -46, 12, 3), 0.45),
    ),
    pc('legs', 'legFF', 3, ...legs(8, -74, 1)),
    px(
      'thorax',
      'body',
      4,
      { marking: { kind: 'stripes', fill: 'extra', n: 2, size: 0.16, angle: 32 } },
      el('base', 4, -96, 34, 30, -28),
    ),
    px('wingH', 'wingN', 5, { ...steel, role: 'hook' }, ...blade([-6, -114], [-70, -176], 36, -1)),
    px('wing', 'wingN', 6, { ...steel, role: 'hook' }, ...blade([2, -120], [-10, -228], 34, -1)),
    px('head', 'head', 7, { surface: 'glossy' }, ...head(58, -106, 1)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [42, -140],
      [80, -118],
    ],
    size: 18,
  },
  head: [58, -106],
  mouth: [100, -76],
  center: [-6, -96],
  motion: motion('hover', 'swoop', 0.7, 0.03),
  anatomy: ['legs', 'jaws', 'wings', 'tail'],
  hook: 'a big-eyed young dragonfly hovering on four steel blade wings held upright, its short tail curled down',
});

/**
 * Bladehawker: grown into a long hawker in full flight, stretched out level: the banded abdomen
 * fully extended far behind and forked into steel shears, all four saw-edged blade wings spread
 * wide and flat (far pair up, near pair down), the same gold-domed head now small at the front with
 * wide sickle jaws, the legs tucked up under the thorax.
 */
const bladehawker = form({
  id: 'bladehawker',
  family,
  batch: 'P01',
  plan: 'insect',
  cls: 's',
  palette,
  pieces: [
    px('wingF', 'wingF', 1, steel, ...blade([38, -132], [100, -198], 30, 1, false)),
    px('wingFH', 'tail3', 1, steel, ...blade([22, -130], [-62, -200], 32, -1, false)),
    px(
      'abdomen',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 5, size: 0.2, angle: 80 } },
      ...abdomen([8, -122], [-98, -116], 17, 12, 7),
    ),
    px(
      'shears',
      'tail2',
      2,
      { ...steel, role: 'feature' },
      // The tail tip forks into two steel shear blades.
      lf('second', -94, -122, -118, -142, 16, -6),
      lf('second', -94, -110, -118, -92, 16, 6),
      sub(lf('extra', -107, -133, -118, -142, 11, -3), 0.4),
      sub(lf('extra', -107, -101, -118, -92, 11, 3), 0.4),
      sub(ci('extra', -98, -116, 6), 0.45),
    ),
    pc('legs', 'legFF', 3, ...legs(36, -110, 0.6)),
    px(
      'thorax',
      'body',
      4,
      { marking: { kind: 'stripes', fill: 'extra', n: 2, size: 0.16, angle: 32 } },
      el('base', 30, -122, 32, 24, -8),
    ),
    px('wingH', 'wingN', 5, { ...steel, role: 'hook' }, ...blade([20, -114], [-64, -48], 36, 1, true, true)),
    px('wing', 'wingN', 6, { ...steel, role: 'hook' }, ...blade([36, -114], [100, -50], 34, -1, true, true)),
    px('head', 'head', 7, { surface: 'glossy' }, ...head(74, -128, 0.6, true)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [64, -148],
      [87, -135],
    ],
    size: 18,
  },
  head: [74, -128],
  mouth: [96, -88],
  center: [-10, -120],
  dx: 6,
  motion: motion('hover', 'swoop', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'wings', 'tail'],
  hook: 'a long hawker in full flight, its banded tail stretched far behind into steel shears, four saw-edged blade wings spread wide and flat, wide sickle jaws',
});

export default {
  provenance: provenance('content/families/bladedart/brief.ts', 'P01', 1),
  arts: growingStages([bladedart, bladehawker], ['bladestreak', 3, 1, -11, 25, 's']),
} satisfies FormArtModule;
