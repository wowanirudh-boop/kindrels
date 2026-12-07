import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lf, lw, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'rheokit';
/** Verdigris-teal hide, copper rib-fans, dewlap and mast, cyan-white charge, pale stone belly. */
const palette = { base: '#3D7A72', second: '#C7773F', accent: '#C9F7FF', extra: '#D4D6CD' };
/** Branch: soot-black hide, ember-orange grille fans, white-hot glow, forge-red belly and spike. */
const blaze = { base: '#2F2B2A', second: '#E8622A', accent: '#FFD45A', extra: '#B5372B' };
type XY = [number, number];
const rd = (v: number) => Math.round(v * 10) / 10;
const P = (p: XY) => `${rd(p[0])} ${rd(p[1])}`;
const hide = { surface: 'glossy' } as const;
const belly = { ...hide, belly: { fill: 'extra', depth: 0.32 } } as const;

/** Maps a local point (head frame: +x towards the snout) to the world. */
const at = (o: XY, s: number, rot: number) => {
  const a = (rot * Math.PI) / 180;
  const c = Math.cos(a);
  const n = Math.sin(a);
  return (x: number, y: number): XY => [rd(o[0] + (x * c - y * n) * s), rd(o[1] + (x * n + y * c) * s)];
};

/** A four-point spark. */
const spark = (x: number, y: number, r: number) =>
  sub(
    po(
      'accent',
      ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => {
        const a = (i * Math.PI) / 4 - Math.PI / 2;
        const l = i % 2 ? r * 0.36 : r;
        return [rd(x + Math.cos(a) * l), rd(y + Math.sin(a) * l)];
      }),
    ),
    0.4,
  );

/** A charge vein: a zig-zag of thin cyan-white capsules through the points. */
const vein = (pts: XY[], r = 6.6) =>
  pts.slice(1).map((b, i) => {
    const a = pts[i] as XY;
    return sub(ca('accent', a[0], a[1], b[0], b[1], r, r), 0.35);
  });

/**
 * A pointed lizard head at `o`, turned `rot` degrees: a narrow wedge skull, a mouth seam, one short
 * copper rod spike on the snout and a throat dewlap flag hanging under the jaw (`flag` scales it).
 */
function lizHead(o: XY, s: number, rot: number, flag: number, spike: 'second' | 'extra' = 'second') {
  const L = at(o, s, rot);
  const skull = `M${P(L(-26, -4))}Q${P(L(-22, -22))} ${P(L(2, -20))}Q${P(L(30, -16))} ${P(L(64, 2))}Q${P(L(32, 16))} ${P(L(0, 18))}Q${P(L(-24, 16))} ${P(L(-26, -4))}Z`;
  const flagPath = `M${P(L(-14, 12))}Q${P(L(10, 18))} ${P(L(30, 12))}Q${P(L(4, 12 + 40 * flag))} ${P(L(-8, 18 + 58 * flag))}Q${P(L(-10, 24))} ${P(L(-14, 12))}Z`;
  const tip = L(-8, 18 + 58 * flag);
  return {
    flag: [
      pa(spike, flagPath),
      lw(`M${P(L(-4, 16))}Q${P(L(-2, 20 + 30 * flag))} ${P(L(-7, 14 + 50 * flag))}`, 0.6),
    ],
    tip,
    eyes: [L(4, -4), L(18, -6)] as [number, number][],
    head: [
      pa('base', skull),
      lw(`M${P(L(58, 4))}Q${P(L(30, 10))} ${P(L(4, 8))}`, 0.8),
      sub(lf(spike, ...L(40, -6), ...L(52, -30), 15, 0), 0.45),
    ],
  };
}

/** A slender climbing limb: upper and lower capsules, then three long toes fanning from `c`. */
function climb(a: XY, b: XY, c: XY, r: number, toes: number[], tl: number, fill: 'base' | 'extra' = 'base') {
  const out = [
    ca(fill, a[0], a[1], b[0], b[1], r, r * 0.85),
    sub(ca(fill, b[0], b[1], c[0], c[1], r * 0.85, Math.max(6.6, r * 0.7)), 0.5),
  ];
  for (const ang of toes) {
    const t = (ang * Math.PI) / 180;
    out.push(
      sub(ca(fill, c[0], c[1], rd(c[0] + Math.cos(t) * tl), rd(c[1] + Math.sin(t) * tl), 6.8, 6.6), 0.4),
    );
  }
  return out;
}

/**
 * A rib-fan (patagium): rib struts rising from roots spaced along the flank, front to back, to their
 * tips; the membrane is scalloped between the tips. `ribs` draws the struts as fine seams, or as
 * thick bars in that slot (the forge grille).
 */
function ribFan(roots: XY[], tips: XY[], fill: 'second' | 'accent', ribs?: 'base') {
  let d = `M${P(roots[0] as XY)}`;
  for (const r of roots.slice(1)) d += `L${P(r)}`;
  const rev = [...tips].reverse();
  d += `L${P(rev[0] as XY)}`;
  for (let i = 1; i < rev.length; i++) {
    const a = rev[i - 1] as XY;
    const b = rev[i] as XY;
    const ri = roots[roots.length - 1 - i] as XY;
    const ra = roots[roots.length - i] as XY;
    const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const rm: XY = [(ri[0] + ra[0]) / 2, (ri[1] + ra[1]) / 2];
    d += `Q${P([m[0] + (rm[0] - m[0]) * 0.14, m[1] + (rm[1] - m[1]) * 0.14])} ${P(b)}`;
  }
  const out = [pa(fill, `${d}Z`)];
  tips.forEach((t, i) => {
    const r = roots[i] as XY;
    if (ribs) out.push(sub(ca(ribs, r[0], r[1], t[0], t[1], 7, 6.6), 0.45));
    else out.push(lw(`M${P(r)}L${P(t)}`, i === 0 ? 1.1 : 0.7));
  });
  return out;
}

const kitHead = lizHead([12, -206], 1.32, -60, 0.4);
const rheokit = form({
  id: 'rheokit',
  family,
  plan: 'drake',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'mast',
      'root',
      0,
      { surface: 'metal' },
      po('second', -58, 0, -40, 0, -41, -150, -57, -150),
      sub(el('extra', -49, -152, 18, 8), 0.45),
      sub(el('extra', -49, -70, 14, 6.6), 0.45),
    ),
    px('wingF', 'wingF', 1, hide, sub(lf('second', -36, -74, -30, -160, 18, 3), 0.5)),
    px(
      'legsF',
      'legFF',
      2,
      hide,
      ...climb([-14, -160], [-6, -176], [-34, -132], 8, [170, 200], 18),
      ...climb([-22, -76], [-8, -56], [-34, -44], 9, [165, 195], 18),
    ),
    px(
      'tail',
      'tail1',
      2,
      hide,
      pa(
        'base',
        tube([
          [-24, -70, 13],
          [-22, -36, 10],
          [-2, -14, 8],
          [30, -12, 7],
          [48, -30, 7],
          [40, -52, 6.8],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      belly,
      pa(
        'base',
        tube([
          [-24, -66, 18],
          [-18, -110, 24],
          [-14, -152, 21],
          [2, -188, 15],
        ]),
      ),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...hide, role: 'hook' },
      ...ribFan(
        [
          [-8, -150],
          [-6, -126],
          [-6, -102],
          [-10, -80],
        ],
        [
          [10, -146],
          [18, -122],
          [18, -98],
          [8, -74],
        ],
        'second',
      ),
      ...vein([
        [10, -138],
        [12, -114],
        [10, -88],
      ]),
    ),
    px(
      'legs',
      'legFN',
      5,
      hide,
      ...climb([-8, -152], [18, -158], [-30, -150], 9.5, [165, 192, 214], 20),
      ...climb([-16, -74], [20, -58], [-30, -60], 11, [160, 186, 210], 20),
    ),
    px(
      'head',
      'head',
      6,
      hide,
      ...kitHead.flag,
      spark(kitHead.tip[0] + 10, kitHead.tip[1] + 2, 12),
      ...kitHead.head,
    ),
  ],
  eyes: { style: 'round', at: kitHead.eyes, size: 24, iris: 'accent' },
  head: [16, -214],
  mouth: [44, -262],
  center: [-14, -110],
  k: 0.83,
  dx: 8,
  motion: motion('breathe', 'swoop', 0.45, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  hook: 'a hatchling clinging head-up to a mast stub, copper rib-fans folded along its flanks',
});

const wyrmHead = lizHead([74, -128], 1.08, 4, 0.5);
const rheowyrm = form({
  id: 'rheowyrm',
  family,
  plan: 'drake',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      hide,
      ...ribFan(
        [
          [24, -136],
          [2, -140],
          [-20, -142],
          [-42, -142],
          [-62, -138],
        ],
        [
          [4, -190],
          [-24, -210],
          [-56, -214],
          [-86, -200],
          [-104, -168],
        ],
        'second',
      ),
      ...vein([
        [-4, -184],
        [-30, -196],
        [-58, -198],
        [-84, -186],
      ]),
    ),
    px(
      'legsF',
      'legFF',
      1,
      hide,
      ...climb([30, -134], [50, -152], [72, -152], 8, [-30, 0], 18),
      ...climb([-60, -138], [-88, -152], [-112, -146], 8, [-170, 160], 18),
    ),
    px(
      'tail',
      'tail1',
      2,
      hide,
      pa(
        'base',
        tube([
          [-64, -130, 13],
          [-102, -136, 9.5],
          [-128, -154, 8],
          [-136, -182, 7],
          [-120, -202, 6.8],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      belly,
      pa(
        'base',
        tube([
          [-70, -130, 14],
          [-34, -128, 19],
          [6, -126, 19],
          [40, -126, 13],
          [60, -128, 11],
        ]),
      ),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...hide, role: 'hook' },
      ...ribFan(
        [
          [28, -116],
          [6, -112],
          [-16, -110],
          [-38, -112],
          [-60, -118],
        ],
        [
          [18, -52],
          [-12, -32],
          [-46, -28],
          [-80, -42],
          [-104, -76],
        ],
        'second',
      ),
      ...vein([
        [10, -60],
        [-14, -46],
        [-46, -42],
        [-74, -52],
        [-94, -78],
      ]),
    ),
    px(
      'legs',
      'legFN',
      5,
      hide,
      ...climb([36, -118], [54, -98], [78, -104], 9.5, [-20, 10, 40], 18),
      ...climb([-62, -122], [-92, -110], [-116, -114], 9.5, [180, 210, 150], 18),
    ),
    px(
      'head',
      'head',
      6,
      hide,
      ...wyrmHead.flag,
      spark(wyrmHead.tip[0] + 8, wyrmHead.tip[1] + 6, 13),
      ...wyrmHead.head,
    ),
  ],
  eyes: { style: 'slit', at: wyrmHead.eyes, size: 24, iris: 'accent' },
  head: [78, -128],
  mouth: [138, -124],
  center: [-20, -128],
  k: 0.83,
  dx: 4,
  motion: motion('hover', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  hook: 'mid-glide, copper rib-fans spread wide with cyan-white charge veins',
});

const stormHead = lizHead([40, -216], 1.1, -24, 1);
const rheostorm = form({
  id: 'rheostorm',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      hide,
      ...ribFan(
        [
          [-6, -176],
          [-12, -156],
          [-18, -136],
          [-24, -116],
          [-30, -98],
        ],
        [
          [-20, -246],
          [-56, -238],
          [-88, -214],
          [-108, -180],
          [-112, -140],
        ],
        'second',
      ),
      ...vein([
        [-28, -228],
        [-58, -220],
        [-82, -196],
        [-98, -166],
      ]),
      spark(-24, -254, 15),
    ),
    px(
      'legsF',
      'legFF',
      2,
      hide,
      ...climb([12, -168], [44, -172], [64, -196], 8, [-80, -50, -20], 18),
      ...climb([-30, -66], [-40, -34], [-28, -9], 10, [0, -14], 22),
    ),
    px(
      'tail',
      'tail1',
      2,
      hide,
      pa(
        'base',
        tube([
          [-34, -64, 17],
          [-58, -26, 12],
          [-96, -10, 9],
          [-136, -8, 7],
          [-160, -20, 7],
          [-158, -42, 6.8],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      3,
      belly,
      pa(
        'base',
        tube([
          [-30, -60, 22],
          [-14, -110, 26],
          [4, -158, 22],
          [24, -192, 14],
          [34, -208, 12],
        ]),
      ),
    ),
    px(
      'wing',
      'wingN',
      4,
      { ...hide, role: 'hook' },
      ...ribFan(
        [
          [-12, -164],
          [-18, -144],
          [-24, -122],
          [-30, -102],
          [-36, -84],
        ],
        [
          [-60, -236],
          [-96, -214],
          [-122, -176],
          [-128, -134],
          [-118, -96],
        ],
        'second',
      ),
      ...vein([
        [-62, -220],
        [-90, -200],
        [-108, -164],
        [-116, -128],
        [-108, -102],
      ]),
      spark(-128, -96, 13),
    ),
    px(
      'legs',
      'legFN',
      5,
      hide,
      ...climb([-14, -70], [14, -46], [6, -10], 13, [0, -14, 180], 24),
      ...climb([18, -158], [52, -146], [76, -164], 9, [-70, -40, -10], 20),
    ),
    px(
      'head',
      'head',
      6,
      hide,
      ...stormHead.flag,
      spark(stormHead.tip[0] - 2, stormHead.tip[1] + 10, 15),
      ...stormHead.head,
    ),
  ],
  eyes: { style: 'keen', at: stormHead.eyes, size: 22, iris: 'accent' },
  head: [44, -220],
  mouth: [94, -240],
  center: [-20, -120],
  k: 0.85,
  dx: 20,
  motion: motion('breathe', 'swoop', 0.3, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  hook: 'reared on hind legs and tail, rib-fans raised and crackling, dewlap flag flared',
});

const blazeHead = lizHead([80, -62], 1.12, 8, 0.3, 'extra');
const rheoblaze = form({
  id: 'rheoblaze',
  family,
  plan: 'drake',
  cls: 'l',
  palette: blaze,
  surface: 'glossy',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { surface: 'metal' },
      ...ribFan(
        [
          [34, -84],
          [12, -88],
          [-10, -90],
          [-32, -88],
          [-54, -82],
        ],
        [
          [58, -148],
          [28, -184],
          [-14, -196],
          [-56, -182],
          [-90, -140],
        ],
        'second',
        'base',
      ),
    ),
    px(
      'legsF',
      'legFF',
      1,
      hide,
      ...climb([30, -60], [58, -48], [62, -10], 13, [-10, 0], 20),
      ...climb([-60, -60], [-86, -46], [-92, -10], 13, [190, 180], 20),
    ),
    px(
      'tail',
      'tail1',
      2,
      hide,
      pa(
        'base',
        tube([
          [-70, -58, 18],
          [-104, -48, 13],
          [-128, -60, 9],
          [-136, -86, 7.5],
          [-124, -110, 6.8],
        ]),
      ),
      spark(-120, -128, 15),
    ),
    px(
      'body',
      'body',
      3,
      belly,
      pa(
        'base',
        tube([
          [-78, -58, 22],
          [-30, -64, 30],
          [20, -66, 30],
          [56, -64, 20],
          [72, -62, 15],
        ]),
      ),
    ),
    px('head', 'head', 4, hide, ...blazeHead.flag, ...blazeHead.head),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'metal', role: 'hook' },
      ...ribFan(
        [
          [34, -62],
          [12, -60],
          [-10, -58],
          [-32, -58],
          [-54, -60],
        ],
        [
          [46, -22],
          [20, -10],
          [-10, -8],
          [-40, -12],
          [-70, -28],
        ],
        'second',
        'base',
      ),
    ),
    px(
      'legs',
      'legFN',
      6,
      hide,
      ...climb([40, -56], [72, -40], [80, -11], 15, [-10, 0], 22),
      ...climb([-50, -56], [-74, -36], [-70, -11], 15, [-5, 5], 22),
    ),
  ],
  eyes: { style: 'stern', at: blazeHead.eyes, size: 24, iris: 'accent' },
  head: [84, -64],
  mouth: [146, -50],
  center: [-10, -64],
  k: 0.78,
  dx: 4,
  motion: motion('breathe', 'lunge', 0.3, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
  hook: 'crouched low and wide, its rib-fans glowing like hot forge grilles',
});

export default {
  provenance: provenance('content/families/rheokit/brief.ts', 'P12', 2),
  arts: [rheokit, rheowyrm, rheostorm, rheoblaze],
} satisfies FormArtModule;
