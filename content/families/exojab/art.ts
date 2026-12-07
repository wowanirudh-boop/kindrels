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
          [-20, -66],
          [-52, -48],
          [-66, -4],
        ],
        6,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [4, -70],
          [28, -46],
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
        [-8, -74, 24],
        [-44, -84, 28],
        [-74, -108, 27],
        [-86, -142, 22],
        [-74, -172, 16],
        [-50, -182, 11],
      ]),
    ),
    pc('armF', 'armF', 3, ...raptor([8, -110], [36, -86], [70, -84], 10, 19)),
    pc(
      'body',
      'body',
      4,
      ca('base', -8, -70, 8, -124, 22, 14),
      sub(lf('base', -4, -102, 16, -136, 18, 0), 0.45),
      lw('M-14 -86Q-2 -82 12 -90', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...jointLeg(
        'base',
        [
          [-8, -66],
          [-28, -38],
          [-40, -4],
        ],
        7,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [10, -70],
          [42, -42],
          [56, -4],
        ],
        7,
        { hook: 'accent' },
      ),
    ),
    pc('head', 'head', 6, ...head(28, -158, 1.15, 40)),
    px('clubs', 'armN', 7, { role: 'hook' }, ...raptor([18, -112], [62, -136], [86, -112], 11, 25)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [4, -173],
      [50, -179],
    ],
    size: 30,
    iris: 'extra',
  },
  head: [28, -158],
  mouth: [42, -124],
  center: [-14, -100],
  motion: motion('bob', 'strike', 0.6, 0.03),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'raptorial forelegs ending in cream padded clubs, raised like a boxer’s guard',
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
          [-30, -82],
          [-64, -60],
          [-84, -4],
        ],
        7,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [0, -84],
          [26, -54],
          [36, -4],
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
        [-10, -88, 24],
        [-48, -92, 28],
        [-86, -86, 26],
        [-116, -72, 18],
        [-132, -60, 10],
      ]),
    ),
    px('wings', 'wingF', 3, { role: 'feature' }, ...folded(-6, -118, -122, -84, 32, 6, true)),
    pc('armF', 'armF', 4, ...raptor([12, -138], [44, -120], [78, -112], 10, 22)),
    pc(
      'body',
      'body',
      5,
      ca('base', -12, -84, 18, -150, 24, 14),
      sub(lf('base', 0, -116, 24, -160, 18, 0), 0.45),
      lw('M-18 -98Q-4 -92 12 -102', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...jointLeg(
        'base',
        [
          [-18, -82],
          [-42, -46],
          [-58, -4],
        ],
        7,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [10, -86],
          [48, -50],
          [62, -4],
        ],
        7,
        { hook: 'accent' },
      ),
    ),
    pc('head', 'head', 7, ...head(42, -184, 1.0, 44)),
    px('clubs', 'armN', 8, { role: 'hook' }, ...raptor([22, -140], [64, -168], [90, -138], 11, 28)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [20, -195],
      [60, -201],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [42, -184],
  mouth: [54, -152],
  center: [-30, -110],
  motion: motion('bob', 'strike', 0.5, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'bigger padded clubs held in a hooking guard; folded umber wings over a straight abdomen',
  k: 0.9,
  dx: 4,
  dy: -2,
});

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
          [-26, -92],
          [-64, -70],
          [-80, -4],
        ],
        7,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [0, -94],
          [30, -62],
          [38, -4],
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
        [-14, -100, 28],
        [-52, -94, 32],
        [-86, -74, 28],
        [-104, -46, 19],
        [-108, -26, 11],
      ]),
    ),
    px('wings', 'wingF', 3, { role: 'feature' }, ...folded(-10, -136, -104, -58, 34, 10)),
    pc('armF', 'armF', 4, ...raptor([-6, -168], [36, -146], [70, -124], 12, 28)),
    pc(
      'body',
      'body',
      5,
      ca('base', -8, -94, 2, -168, 34, 24),
      lw('M-30 -116Q-8 -108 18 -118', 0.7),
      lw('M-28 -140Q-6 -134 18 -142', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...jointLeg(
        'base',
        [
          [-18, -92],
          [-44, -52],
          [-58, -4],
        ],
        8,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [12, -96],
          [52, -56],
          [64, -4],
        ],
        8,
        { hook: 'accent' },
      ),
    ),
    pc('head', 'head', 7, ...head(16, -214, 0.95, 40)),
    px(
      'shoulders',
      'crest',
      8,
      { role: 'feature' },
      po('base', -58, -168, -30, -200, 40, -204, 64, -172, 40, -150, -34, -146),
      sub(po('base', -54, -168, -28, -196, -2, -198, -4, -150, -32, -150), 0.5),
      sub(po('accent', -58, -168, -34, -146, -48, -150), 0.4),
      sub(po('accent', 64, -172, 40, -150, 56, -156), 0.4),
      lw('M14 -200L18 -152', 0.7),
      lw('M-20 -176Q2 -182 34 -178', 0.6),
    ),
    px('clubs', 'armN', 9, { role: 'hook' }, ...raptor([26, -174], [70, -196], [96, -158], 14, 34)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [-4, -225],
      [34, -229],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [16, -214],
  mouth: [24, -186],
  center: [-14, -130],
  motion: motion('bob', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'huge padded clubs raised high under broad trapezoid shoulder plates; it stands upright',
  k: 0.92,
  dx: 2,
  dy: -2,
});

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
      ...kite('base', [-8, -150], [-96, -248], 50, -14, 3),
    ),
    pc(
      'legsF',
      'legBF',
      2,
      ...jointLeg(
        'base',
        [
          [-26, -96],
          [-58, -72],
          [-76, -4],
        ],
        7,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [0, -98],
          [24, -66],
          [32, -4],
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
        [-8, -104, 18],
        [-44, -104, 21],
        [-80, -98, 18],
        [-110, -88, 12],
        [-130, -80, 7],
      ]),
    ),
    px('wingN', 'wingN', 4, { surface: 'glossy' }, ...kite('second', [-14, -140], [-132, -186], 52, 12, 3)),
    pc('armF', 'armF', 5, ...raptor([12, -154], [42, -136], [72, -128], 9, 18)),
    pc(
      'body',
      'body',
      6,
      ca('base', -10, -100, 14, -164, 18, 11),
      sub(lf('base', 0, -134, 18, -170, 14, 0), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      7,
      ...jointLeg(
        'base',
        [
          [-16, -98],
          [-38, -56],
          [-50, -4],
        ],
        7,
        { hook: 'accent' },
      ),
      ...jointLeg(
        'base',
        [
          [8, -100],
          [44, -58],
          [58, -4],
        ],
        7,
        { hook: 'accent' },
      ),
    ),
    pc('head', 'head', 8, ...head(36, -194, 0.95, 52)),
    px('clubs', 'armN', 9, { role: 'hook' }, ...raptor([18, -156], [58, -180], [84, -152], 10, 22)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [16, -205],
      [54, -211],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [36, -194],
  mouth: [46, -164],
  center: [-20, -130],
  motion: motion('hover', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'slim padded clubs under long pale kite wings swept up behind it',
  k: 0.92,
  dx: 8,
  dy: -2,
});

export default {
  provenance: provenance('content/families/exojab/brief.ts', 'p16', 1),
  arts: [exojab, exohook, exopummel, exogust],
} satisfies FormArtModule;
