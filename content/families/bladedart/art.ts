import type { FormArtModule } from '../../../src/contracts/art';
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
function blade(root: XY, tip: XY, w: number, up: 1 | -1, detail = true) {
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
const head = (x: number, y: number, s: number) => {
  const P = (dx: number, dy: number) => `${r1(x + dx * s)} ${r1(y + dy * s)}`;
  return [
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
    px('wingF', 'wingF', 1, steel, ...blade([14, -124], [34, -198], 30, -1, false)),
    px('wingFH', 'tail2', 1, steel, ...blade([2, -120], [-58, -186], 32, -1, false)),
    px(
      'abdomen',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.2, angle: 8 } },
      ...abdomen([-18, -96], [-84, -86], 17, 12, 4),
      sub(lf('extra', -86, -86, -102, -94, 12, 3), 0.45),
    ),
    pc('legs', 'legFF', 3, ...legs(8, -74, 1)),
    px(
      'thorax',
      'body',
      4,
      { marking: { kind: 'stripes', fill: 'extra', n: 2, size: 0.16, angle: 32 } },
      el('base', 4, -96, 34, 30, -28),
    ),
    px('wingH', 'wingN', 5, { ...steel, role: 'hook' }, ...blade([-6, -114], [-90, -158], 36, -1)),
    px('wing', 'wingN', 6, { ...steel, role: 'hook' }, ...blade([2, -120], [-16, -200], 34, -1)),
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
  hook: 'a big-eyed young dragonfly hovering on four stubby steel blade wings with brass spots',
});

const bladehawker = form({
  id: 'bladehawker',
  family,
  batch: 'P01',
  plan: 'insect',
  cls: 's',
  palette,
  pieces: [
    px('wingF', 'wingF', 1, steel, ...blade([40, -146], [50, -228], 30, -1, false)),
    px('wingFH', 'tail3', 1, steel, ...blade([28, -140], [-66, -222], 32, -1, false)),
    px(
      'abdomen',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'extra', n: 6, size: 0.14, angle: 8 } },
      ...abdomen([12, -116], [-108, -92], 15, 9, 7),
    ),
    px(
      'shears',
      'tail2',
      2,
      { ...steel, role: 'feature' },
      lf('second', -100, -100, -120, -128, 15, -5),
      lf('second', -100, -88, -120, -62, 15, 5),
      sub(ci('extra', -104, -93, 6), 0.45),
    ),
    pc('legs', 'legFF', 3, ...legs(40, -98, 1)),
    px(
      'thorax',
      'body',
      4,
      { marking: { kind: 'stripes', fill: 'extra', n: 2, size: 0.16, angle: 32 } },
      el('base', 36, -120, 36, 30, -28),
    ),
    px('wingH', 'wingN', 5, { ...steel, role: 'hook' }, ...blade([24, -136], [-104, -176], 38, -1)),
    px('wing', 'wingN', 6, { ...steel, role: 'hook' }, ...blade([32, -144], [-16, -226], 34, -1)),
    px('head', 'head', 7, { surface: 'glossy' }, ...head(84, -130, 0.66)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [72, -151],
      [96, -138],
    ],
    size: 18,
  },
  head: [84, -130],
  mouth: [116, -106],
  center: [10, -118],
  dx: 2,
  motion: motion('hover', 'swoop', 0.6, 0.03),
  anatomy: ['legs', 'jaws', 'wings', 'tail'],
  hook: 'a long dragonfly hovering on four long swept steel blade wings with brass spots, its tail forked into shears',
});

export default {
  provenance: provenance('content/families/bladedart/brief.ts', 'P01', 1),
  arts: [bladedart, bladehawker],
} satisfies FormArtModule;
