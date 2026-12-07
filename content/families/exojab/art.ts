import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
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
  tube,
} from '../../art/plans/kit';

const family = 'exojab';
/** Red-orange chitin, cream club pads, dark umber wings and spines, lime compound eyes. */
const palette = { base: '#C8502E', second: '#F0DCB8', accent: '#4A2A22', extra: '#9BC94A' };
/** Exohook: a mid tawny accent, so its folded wings read as wings rather than a dark slab. */
const hookPalette = { ...palette, accent: '#9C6A48' };
/** Exogust: the same red-orange body, pale sky-white wings and pads, slate wing veins. */
const galePalette = { base: '#CC5A32', second: '#DCEBF2', accent: '#3E5670', extra: '#9BC94A' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Abdomen: a tapering tube through [x, y, r] points with a segment seam at every inner point. */
function abdomen(pts: [number, number, number][], belly = true) {
  const out = [pa('base', tube(pts))];
  if (belly) {
    const band = pts.map(([x, y, r], i) => {
      const a = pts[Math.max(0, i - 1)] as [number, number, number];
      const b = pts[Math.min(pts.length - 1, i + 1)] as [number, number, number];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l;
      const ny = (b[0] - a[0]) / l;
      return [r1(x - nx * r * 0.45), r1(y - ny * r * 0.45), r1(Math.max(5, r * 0.55))] as [
        number,
        number,
        number,
      ];
    });
    out.push(sub(pa('second', tube(band)), 0.4));
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1] as [number, number, number];
    const b = pts[i + 1] as [number, number, number];
    const [x, y, r] = pts[i] as [number, number, number];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (-(b[1] - a[1]) / l) * r * 0.8;
    const ny = ((b[0] - a[0]) / l) * r * 0.8;
    const tx = ((b[0] - a[0]) / l) * r * 0.25;
    const ty = ((b[1] - a[1]) / l) * r * 0.25;
    out.push(lw(`M${r1(x + nx)} ${r1(y + ny)}Q${r1(x + tx)} ${r1(y + ty)} ${r1(x - nx)} ${r1(y - ny)}`, 0.7));
  }
  return out;
}

/**
 * A raptorial foreleg: coxa and femur (with a row of umber spines on its underside), a folded
 * tibia, and the padded club (a mantis-shrimp dactyl club) with two knuckle seams and a spur.
 */
function raptor(sh: XY, el0: XY, wr: XY, r: number, clubR: number, pad: 'second' = 'second') {
  const [ex, ey] = el0;
  const [wx, wy] = wr;
  const dx = ex - sh[0];
  const dy = ey - sh[1];
  const l = Math.hypot(dx, dy) || 1;
  const spine: XY[] = [0.35, 0.6, 0.85].map((t) => [
    r1(sh[0] + dx * t + (dy / l) * r * 0.7),
    r1(sh[1] + dy * t - (dx / l) * r * 0.7),
  ]);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const cx = wx + (wx - ex) * 0.15;
  const cy = wy + (wy - ey) * 0.15;
  return [
    ...claws('accent', spine, Math.max(10, r * 1.05), ang + 90, -0.1),
    ca('base', sh[0], sh[1], ex, ey, r, r * 0.85),
    sub(ca('base', ex, ey, wx, wy, r * 0.8, r * 0.7), 0.45),
    sub(el(pad, r1(cx), r1(cy), clubR, r1(clubR * 0.86), ang), 0.5),
    lw(
      `M${r1(cx + clubR * 0.55)} ${r1(cy - clubR * 0.6)}Q${r1(cx + clubR * 0.15)} ${r1(cy)} ${r1(cx + clubR * 0.55)} ${r1(cy + clubR * 0.6)}`,
      0.7,
    ),
    lw(
      `M${r1(cx + clubR * 0.05)} ${r1(cy - clubR * 0.78)}Q${r1(cx - clubR * 0.35)} ${r1(cy)} ${r1(cx + clubR * 0.05)} ${r1(cy + clubR * 0.78)}`,
      0.6,
    ),
    ...claws('accent', [[r1(cx - clubR * 0.6), r1(cy + clubR * 0.55)]], Math.max(11, clubR * 0.6), 120, 0.3),
  ];
}

/** The triangular head: a wide brow between the compound eyes, tapering to cream mouthparts. */
function head(cx: number, cy: number, s: number, antL: number) {
  const P = (x: number, y: number): [number, number] => [r1(cx + x * s), r1(cy + y * s)];
  return [
    po('base', ...P(-34, -14), ...P(-4, -36), ...P(32, -30), ...P(26, 12), ...P(10, 32), ...P(-14, 18)),
    sub(po('second', ...P(0, 20), ...P(20, 14), ...P(12, 36)), 0.45),
    sub(lf('base', ...P(-6, -12), ...P(14, -12), 12 * s, 0), 0.45),
    // Antennae swept back over the thorax, inside the art bounds (lines do not widen the rig frame).
    lw(`M${P(-2, -26).join(' ')}Q${P(-26, -27).join(' ')} ${P(-52 - antL * 0.2, -20).join(' ')}`, 1),
    lw(`M${P(10, -26).join(' ')}Q${P(-8, -28).join(' ')} ${P(-28 - antL * 0.2, -24).join(' ')}`, 1),
  ];
}

/** Exojab: a squat nymph crouched low on short legs, oversized head, abdomen curled over its back. */
const exojab = form({
  id: 'exojab',
  family,
  plan: 'mantid',
  cls: 'xs',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'base',
        [
          [-16, -54],
          [-50, -40],
          [-62, -4],
        ],
        6,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [4, -58],
          [30, -40],
          [36, -4],
        ],
        6,
        { hook: 'accent' },
      ),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ...abdomen([
        [-8, -60, 22],
        [-42, -68, 26],
        [-72, -92, 26],
        [-82, -126, 22],
        [-68, -154, 16],
        [-44, -160, 11],
      ]),
    ),
    pc('armF', 'armF', 3, ...raptor([10, -92], [36, -74], [58, -86], 9, 17)),
    pc(
      'body',
      'body',
      4,
      ca('base', -8, -58, 8, -104, 22, 15),
      sub(lf('base', -2, -86, 16, -114, 17, 0), 0.45),
      lw('M-16 -74Q-2 -70 12 -78', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...jointLeg(
        'base',
        [
          [-8, -54],
          [-32, -32],
          [-40, -4],
        ],
        7,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [10, -58],
          [44, -36],
          [54, -4],
        ],
        7,
        { hook: 'accent' },
      ),
    ),
    pc('head', 'head', 6, ...head(32, -140, 1.35, 30)),
    px('clubs', 'armN', 7, { role: 'hook' }, ...raptor([18, -96], [54, -108], [72, -86], 10, 22)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [4, -157],
      [58, -164],
    ],
    size: 34,
    iris: 'extra',
  },
  head: [32, -140],
  mouth: [46, -100],
  center: [-14, -84],
  motion: motion('bob', 'strike', 0.6, 0.03),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'small cream padded clubs tucked under the chin of a squat nymph with a curled abdomen',
  dy: -2,
});

/** Folded wings over the abdomen: an umber tegmen with two vein seams. */
const folded = (x0: number, y0: number, x1: number, y1: number, w: number, bend: number, more = false) => [
  lf('accent', x0, y0, x1, y1, w, bend),
  ...(more
    ? [
        lw(
          `M${r1(x0 * 0.85 + x1 * 0.15)} ${r1(y0 * 0.85 + y1 * 0.15 - w * 0.22)}Q${r1(x0 * 0.45 + x1 * 0.55)} ${r1(y0 * 0.45 + y1 * 0.55 - w * 0.3)} ${r1(x0 * 0.1 + x1 * 0.9)} ${r1(y0 * 0.1 + y1 * 0.9 - w * 0.08)}`,
          0.6,
        ),
        lw(
          `M${r1(x0 * 0.4 + x1 * 0.6)} ${r1(y0 * 0.4 + y1 * 0.6 - w * 0.28)}L${r1(x0 * 0.3 + x1 * 0.7)} ${r1(y0 * 0.3 + y1 * 0.7 + w * 0.12)}`,
          0.5,
        ),
      ]
    : []),
  lw(`M${x0 - 6} ${y0 + 4}Q${r1((x0 + x1) / 2)} ${r1((y0 + y1) / 2 - bend - 2)} ${x1 + 14} ${y1}`, 0.6),
  lw(
    `M${r1(x0 * 0.6 + x1 * 0.4)} ${r1(y0 * 0.6 + y1 * 0.4 + w * 0.3)}L${r1(x0 * 0.2 + x1 * 0.8)} ${r1(y0 * 0.2 + y1 * 0.8 + w * 0.15)}`,
    0.6,
  ),
];

/** A spread kite wing: a long swept leaf with vein seams fanning from the root. */
function kite(fill: 'second' | 'base', root: XY, tip: XY, w: number, bend: number, veins: number) {
  const out = [lf(fill, root[0], root[1], tip[0], tip[1], w, bend)];
  for (let i = 0; i < veins; i++) {
    const t = (i + 1) / (veins + 1);
    const a = Math.atan2(tip[1] - root[1], tip[0] - root[0]);
    const l = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
    const off = (t - 0.5) * w * 0.8;
    const ex = root[0] + Math.cos(a) * l * 0.82 - Math.sin(a) * off;
    const ey = root[1] + Math.sin(a) * l * 0.82 + Math.cos(a) * off;
    out.push(
      lw(
        `M${root[0]} ${root[1]}Q${r1((root[0] + ex) / 2)} ${r1((root[1] + ey) / 2 - bend * 0.4)} ${r1(ex)} ${r1(ey)}`,
        0.6,
      ),
    );
  }
  return out;
}

/** Exohook: a low forward lunge: the thorax leans in, the near club jabs straight out, the far club cocked. */
const exohook = form({
  id: 'exohook',
  family,
  plan: 'mantid',
  cls: 's',
  palette: hookPalette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'base',
        [
          [-4, -74],
          [-34, -54],
          [-56, -4],
        ],
        7,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [12, -78],
          [40, -56],
          [50, -4],
        ],
        7,
        { hook: 'accent' },
      ),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ...abdomen([
        [-8, -76, 22],
        [-44, -82, 26],
        [-80, -76, 24],
        [-108, -62, 16],
        [-124, -50, 9],
      ]),
    ),
    px('wings', 'wingF', 3, { role: 'feature' }, ...folded(-2, -100, -116, -70, 28, 4, true)),
    pc('armF', 'armF', 4, ...raptor([28, -112], [44, -88], [66, -98], 9, 20)),
    pc(
      'body',
      'body',
      5,
      ca('base', -6, -78, 34, -118, 22, 14),
      sub(lf('base', 12, -96, 46, -128, 17, 0), 0.45),
      lw('M-2 -96Q10 -84 22 -90', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...jointLeg(
        'base',
        [
          [-10, -72],
          [-46, -42],
          [-84, -4],
        ],
        7,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [16, -80],
          [52, -52],
          [70, -4],
        ],
        7,
        { hook: 'accent' },
      ),
    ),
    pc('head', 'head', 7, ...head(70, -136, 0.95, 40)),
    px('clubs', 'armN', 8, { role: 'hook' }, ...raptor([36, -116], [70, -108], [100, -104], 11, 24)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [50, -147],
      [88, -153],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [70, -136],
  mouth: [80, -106],
  center: [-30, -90],
  motion: motion('bob', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'a padded club thrown straight out in a lunging jab; folded umber wings over a level abdomen',
  k: 0.9,
  dx: 12,
  dy: -2,
});

/** Exopummel: reared bolt upright on braced legs, abdomen hung down behind, both clubs high by the head. */
const exopummel = form({
  id: 'exopummel',
  family,
  plan: 'mantid',
  cls: 'm',
  palette,
  surface: 'chitin',
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...jointLeg(
        'base',
        [
          [-22, -96],
          [-66, -66],
          [-80, -4],
        ],
        9,
        { hook: 'accent', knees: true },
      ),
      ...jointLeg(
        'base',
        [
          [2, -98],
          [36, -62],
          [44, -4],
        ],
        9,
        { hook: 'accent', knees: true },
      ),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ...abdomen([
        [-16, -104, 28],
        [-48, -96, 30],
        [-70, -72, 26],
        [-76, -44, 18],
        [-66, -24, 10],
      ]),
    ),
    px('wings', 'wingF', 3, { role: 'feature' }, ...folded(-14, -140, -84, -54, 30, 12)),
    pc('armF', 'armF', 4, ...raptor([-6, -176], [-34, -150], [-40, -196], 11, 26)),
    pc(
      'body',
      'body',
      5,
      ca('base', -8, -96, 0, -176, 34, 25),
      lw('M-32 -118Q-8 -110 20 -120', 0.7),
      lw('M-30 -142Q-6 -136 20 -144', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...jointLeg(
        'base',
        [
          [-16, -94],
          [-46, -54],
          [-56, -4],
        ],
        10,
        { hook: 'accent', knees: true },
      ),
      ...jointLeg(
        'base',
        [
          [14, -98],
          [60, -58],
          [72, -4],
        ],
        10,
        { hook: 'accent', knees: true },
      ),
    ),
    pc('head', 'head', 7, ...head(14, -218, 0.95, 36)),
    px(
      'shoulders',
      'crest',
      8,
      { role: 'feature' },
      po('base', -62, -172, -34, -204, 42, -206, 68, -174, 42, -152, -38, -148),
      sub(po('base', -58, -172, -32, -198, -2, -200, -4, -152, -34, -152), 0.5),
      sub(po('accent', -62, -172, -38, -148, -52, -152), 0.4),
      sub(po('accent', 68, -174, 42, -152, 60, -158), 0.4),
      lw('M14 -202L18 -154', 0.7),
      lw('M-20 -180Q2 -186 34 -182', 0.6),
    ),
    px('clubs', 'armN', 9, { role: 'hook' }, ...raptor([34, -176], [76, -160], [82, -206], 14, 32)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [-4, -228],
      [32, -232],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [14, -218],
  mouth: [22, -190],
  center: [-14, -130],
  motion: motion('bob', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'huge padded clubs raised high on both sides of the head, under broad trapezoid shoulder plates',
  k: 0.92,
  dx: 2,
  dy: -4,
});

/** Exogust: airborne: the body tilts up between two wide-spread kite wings, legs trailing below. */
const exogust = form({
  id: 'exogust',
  family,
  plan: 'mantid',
  cls: 'm',
  palette: galePalette,
  surface: 'chitin',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { role: 'feature', surface: 'glossy' },
      ...kite('base', [-4, -148], [-40, -262], 48, -16, 3),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...jointLeg(
        'base',
        [
          [-18, -104],
          [-40, -80],
          [-62, -40],
        ],
        7,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [2, -108],
          [20, -82],
          [14, -44],
        ],
        7,
        { hook: 'accent' },
      ),
    ),
    pc(
      'tail',
      'tail1',
      3,
      ...abdomen([
        [-10, -112, 17],
        [-40, -100, 20],
        [-66, -80, 17],
        [-86, -56, 12],
        [-96, -36, 7],
      ]),
    ),
    px(
      'wingN',
      'wingN',
      4,
      { surface: 'glossy' },
      ...kite('second', [-14, -140], [-128, -224], 54, 14, 3),
    ),
    pc('armF', 'armF', 5, ...raptor([14, -158], [36, -140], [62, -150], 9, 17)),
    pc(
      'body',
      'body',
      6,
      ca('base', -10, -108, 20, -164, 18, 11),
      sub(lf('base', 6, -136, 28, -172, 14, 0), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...jointLeg(
        'base',
        [
          [-10, -104],
          [-26, -72],
          [-48, -36],
        ],
        7,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [10, -108],
          [36, -84],
          [34, -46],
        ],
        7,
        { hook: 'accent' },
      ),
    ),
    pc('head', 'head', 8, ...head(48, -192, 0.95, 52)),
    px('clubs', 'armN', 9, { role: 'hook' }, ...raptor([24, -160], [62, -168], [84, -146], 10, 21)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [28, -203],
      [66, -209],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [48, -192],
  mouth: [58, -162],
  center: [-20, -130],
  motion: motion('hover', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'slim padded clubs under long pale kite wings spread wide as it hovers',
  k: 0.92,
  dx: 12,
  dy: -2,
});

export default {
  provenance: provenance('content/families/exojab/brief.ts', 'p16', 1),
  arts: [exojab, exohook, exopummel, exogust],
} satisfies FormArtModule;
