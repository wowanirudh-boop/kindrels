import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  claws,
  el,
  form,
  jointLeg,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'bilgewig';
/** Mahogany chitin, sand legs and underside, amber forceps and wing covers, dark umber tips. */
const palette = { base: '#8A3E36', second: '#E6D5B8', accent: '#D58A44', extra: '#3B2824' };
type XY = [number, number];
type P3 = [number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;
const shell = { surface: 'chitin' } as const;

/**
 * A banded abdomen along a centre line of [x, y, radius] points (front first): a tube for the
 * silhouette, then one overlapping tergite per segment, drawn tail first so each front plate laps
 * over the one behind it.
 */
function abdomen(c: P3[]): Prim[] {
  const out: Prim[] = [pa('base', tube(c))];
  for (let i = c.length - 2; i >= 0; i--) {
    const a = c[i] as P3;
    const b = c[i + 1] as P3;
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    out.push(
      sub(
        el('base', r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2), r1(len * 0.62), r1(a[2] * 0.96), r1(ang)),
        0.5,
      ),
    );
  }
  return out;
}

/**
 * The forceps: two tapering arms from `base` to `tip`, each bowed `bulge` units out from the axis on
 * its own side and ending `gap` units off it, so straight prongs diverge in a V (bulge 0) and bowed
 * ones open like calipers with incurved tips. Returns the far arm and the near arm.
 */
function forceps(base: XY, tip: XY, bulge: number, gap: number, r: number): [Prim[], Prim[]] {
  const ax = tip[0] - base[0];
  const ay = tip[1] - base[1];
  const l = Math.hypot(ax, ay) || 1;
  const nx = -ay / l;
  const ny = ax / l;
  const side = (s: number): Prim[] => {
    const pts: P3[] = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const b = s * (Math.sin(Math.PI * t) * bulge + r * 0.7 * (1 - t) + gap * t);
      return [r1(base[0] + ax * t + nx * b), r1(base[1] + ay * t + ny * b), r1(r * (1 - 0.6 * t))];
    });
    return [pa('accent', tube(pts))];
  };
  return [side(-1), side(1)];
}

/** A beaded antenna: a chain of short segments with a dark tip. */
const antenna = (pts: XY[], r: number): Prim[] => {
  const t = pts[pts.length - 1] as XY;
  return [...jointLeg('base', pts, r), sub(el('extra', t[0], t[1], r * 1.2, r * 1.1), 0.45)];
};

/** Three jointed legs of one side (hip, knee, foot), each with a tarsal hook. */
const legs = (hips: XY[], knees: XY[], feet: XY[], r: number) =>
  hips.flatMap((h, i) => jointLeg('second', [h, knees[i] as XY, feet[i] as XY], r, { hook: 'second' }));

/**
 * The hind wing unfurled: a half-round fan of `n` pleats around `p`, between angles a0 and a1
 * (degrees, 0 = forward, 90 = up). Every other pleat is a mahogany gore; each rib is a line.
 */
function fan(p: XY, R: number, a0: number, a1: number, n: number): Prim[] {
  const e = (a: number, r = R): XY => [
    r1(p[0] + r * Math.cos((a * Math.PI) / 180)),
    r1(p[1] - r * Math.sin((a * Math.PI) / 180)),
  ];
  const step = (a1 - a0) / n;
  let d = `M${p[0]} ${p[1]}L${e(a0).join(' ')}`;
  for (let i = 0; i < n; i++) {
    const m = e(a0 + step * (i + 0.5), R * 1.08);
    d += `Q${m.join(' ')} ${e(a0 + step * (i + 1)).join(' ')}`;
  }
  const out: Prim[] = [pa('second', `${d}Z`)];
  for (let i = 1; i < n; i += 2) {
    const a = a0 + step * i;
    const m = e(a + step / 2, R * 1.06);
    out.push(
      sub(
        pa(
          'base',
          `M${p[0]} ${p[1]}L${e(a, R * 0.98).join(' ')}Q${m.join(' ')} ${e(a + step, R * 0.98).join(' ')}Z`,
        ),
        0.35,
      ),
    );
  }
  for (let i = 1; i < n; i += 2)
    out.push(lw(`M${p[0]} ${p[1]}L${e(a0 + step * i, R * 0.94).join(' ')}`, 0.5));
  return out;
}

interface Wig {
  id: string;
  cls: 'xs' | 's' | 'm';
  head: [number, number, number, number, number];
  pronotum: [number, number, number, number, number];
  covers?: [number, number, number, number, number];
  abd: P3[];
  /** Forceps base, tip, bulge, tip gap and base radius. */
  forceps: [XY, XY, number, number, number];
  ant: [XY[], XY[]];
  antR: number;
  legsN: [XY[], XY[], XY[]];
  legsF: [XY[], XY[], XY[]];
  legR: number;
  fan?: [XY, number, number, number, number];
  eyes: XY[];
  eye: number;
  center: XY;
  anatomy: ('legs' | 'jaws' | 'tail' | 'wings')[];
  hook: string;
  attack: 'pounce' | 'strike';
  dx?: number;
  k?: number;
}

function wig(o: Wig) {
  const [hx, hy, hrx, hry, ha] = o.head;
  const [px0, py0, prx, pry, pa0] = o.pronotum;
  const [fFar, fNear] = forceps(...o.forceps);
  const pieces: ArtPiece[] = [
    pc('legsF', 'legFF', 1, ...legs(o.legsF[0], o.legsF[1], o.legsF[2], o.legR)),
    pc('antennaF', 'earF', 2, ...antenna(o.ant[0], o.antR)),
  ];
  if (o.fan) {
    const [p, R, a0, a1, n] = o.fan;
    pieces.push(px('fan', 'wingF', 3, { surface: 'matte', role: 'feature' }, ...fan(p, R, a0, a1, n)));
  }
  pieces.push(
    px('forcepsF', 'tail2', 4, { surface: 'glossy' }, ...fFar),
    px('abdomen', 'tail1', 5, { ...shell, belly: { fill: 'second', depth: 0.26 } }, ...abdomen(o.abd)),
    px(
      'thorax',
      'body',
      6,
      { ...shell, belly: { fill: 'second', depth: 0.3 } },
      el('base', px0, py0, prx, pry, pa0),
      lw(
        `M${r1(px0 - prx * 0.1)} ${r1(py0 - pry * 0.95)}Q${r1(px0 - prx * 0.4)} ${r1(py0)} ${r1(px0 - prx * 0.2)} ${r1(py0 + pry * 0.7)}`,
        0.6,
      ),
    ),
  );
  if (o.covers) {
    const [cx, cy, rx, ry, a] = o.covers;
    pieces.push(
      px(
        'covers',
        'body',
        7,
        { surface: 'matte' },
        el('accent', cx, cy, rx, ry, a),
        lw(
          `M${r1(cx + rx * 0.7)} ${r1(cy - ry * 0.85)}Q${r1(cx)} ${r1(cy - ry * 0.2)} ${r1(cx - rx * 0.95)} ${r1(cy)}`,
          0.6,
        ),
      ),
    );
  }
  pieces.push(
    px('forceps', 'tail2', 8, { surface: 'glossy', role: 'hook' }, ...fNear),
    px(
      'head',
      'head',
      9,
      shell,
      el('base', hx, hy, hrx, hry, ha),
      sub(el('second', r1(hx + hrx * 0.55), r1(hy + hry * 0.6), r1(hrx * 0.38), r1(hry * 0.26), ha), 0.45),
      ...claws('extra', [[r1(hx + hrx * 0.82), r1(hy + hry * 0.55)]], 11, 70, 0.5),
      lw(
        `M${r1(hx - hrx * 0.5)} ${r1(hy - hry * 0.7)}Q${r1(hx - hrx * 0.15)} ${r1(hy)} ${r1(hx - hrx * 0.4)} ${r1(hy + hry * 0.8)}`,
        0.6,
      ),
    ),
    pc('antenna', 'earN', 10, ...antenna(o.ant[1], o.antR)),
    pc('legs', 'legFN', 11, ...legs(o.legsN[0], o.legsN[1], o.legsN[2], o.legR)),
  );
  return form({
    id: o.id,
    family,
    plan: 'insect',
    batch: 'P01',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces,
    eyes: { style: 'bead', at: o.eyes, size: o.eye },
    head: [hx, hy],
    mouth: [r1(hx + hrx * 0.85), r1(hy + hry * 0.5)],
    center: o.center,
    k: o.k,
    dx: o.dx,
    motion: motion('bob', o.attack, 0.6, 0.03),
    anatomy: o.anatomy,
    hook: o.hook,
  });
}

const bilgewig = wig({
  id: 'bilgewig',
  cls: 'xs',
  head: [58, -58, 34, 30, -10],
  pronotum: [24, -52, 22, 24, 0],
  abd: [
    [4, -50, 24],
    [-20, -52, 28],
    [-44, -58, 26],
    [-62, -70, 21],
    [-74, -84, 16],
  ],
  forceps: [[-76, -90], [-106, -118], 0, 9, 7],
  ant: [
    [
      [60, -84],
      [72, -126],
      [82, -142],
    ],
    [
      [72, -82],
      [100, -114],
      [112, -122],
    ],
  ],
  antR: 5.5,
  legsN: [
    [
      [38, -36],
      [16, -34],
      [-8, -36],
    ],
    [
      [56, -28],
      [20, -20],
      [-26, -26],
    ],
    [
      [66, -5],
      [22, -5],
      [-36, -5],
    ],
  ],
  legsF: [
    [
      [32, -42],
      [10, -40],
      [-14, -42],
    ],
    [
      [48, -36],
      [6, -30],
      [-32, -34],
    ],
    [
      [54, -8],
      [2, -8],
      [-52, -8],
    ],
  ],
  legR: 6.5,
  eyes: [
    [60, -66],
    [76, -66],
  ],
  eye: 22,
  center: [-10, -54],
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'two small straight amber forceps on the upturned tip of a short banded abdomen',
  attack: 'pounce',
});

const barbwig = wig({
  id: 'barbwig',
  cls: 's',
  head: [98, -104, 31, 27, -18],
  pronotum: [66, -98, 24, 23, -8],
  covers: [36, -102, 30, 21, -8],
  abd: [
    [14, -96, 28],
    [-12, -102, 31],
    [-36, -114, 29],
    [-54, -132, 24],
    [-64, -150, 17],
  ],
  forceps: [[-66, -158], [-108, -194], 13, 8, 8.5],
  ant: [
    [
      [96, -126],
      [110, -170],
      [122, -184],
    ],
    [
      [108, -124],
      [132, -158],
      [144, -168],
    ],
  ],
  antR: 7.1,
  legsN: [
    [
      [72, -82],
      [46, -84],
      [18, -84],
    ],
    [
      [98, -56],
      [52, -44],
      [-10, -56],
    ],
    [
      [106, -5],
      [54, -5],
      [-22, -5],
    ],
  ],
  legsF: [
    [
      [66, -88],
      [40, -90],
      [12, -90],
    ],
    [
      [86, -64],
      [38, -54],
      [-20, -64],
    ],
    [
      [94, -8],
      [30, -8],
      [-40, -8],
    ],
  ],
  legR: 7.1,
  eyes: [
    [96, -112],
    [112, -114],
  ],
  eye: 21,
  center: [10, -100],
  k: 0.88,
  dx: -18,
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'long bowed amber forceps like calipers on a raised, lifted abdomen',
  attack: 'pounce',
});

const bannerwig = wig({
  id: 'bannerwig',
  cls: 'm',
  head: [112, -96, 30, 26, -20],
  pronotum: [80, -100, 24, 22, -14],
  covers: [48, -110, 32, 22, -14],
  fan: [[34, -122], 100, 60, 170, 7],
  abd: [
    [16, -102, 26],
    [-14, -98, 29],
    [-46, -102, 28],
    [-72, -118, 25],
    [-86, -144, 21],
    [-88, -170, 16],
  ],
  forceps: [[-88, -176], [-60, -258], 26, 13, 11],
  ant: [
    [
      [110, -118],
      [130, -172],
      [146, -190],
    ],
    [
      [122, -116],
      [160, -150],
      [180, -154],
    ],
  ],
  antR: 8.1,
  legsN: [
    [
      [86, -84],
      [58, -86],
      [26, -84],
    ],
    [
      [120, -60],
      [66, -44],
      [-4, -56],
    ],
    [
      [130, -9],
      [70, -9],
      [-30, -9],
    ],
  ],
  legsF: [
    [
      [80, -90],
      [52, -92],
      [20, -90],
    ],
    [
      [106, -66],
      [50, -54],
      [-16, -64],
    ],
    [
      [116, -8],
      [42, -8],
      [-54, -8],
    ],
  ],
  legR: 8.1,
  eyes: [
    [110, -104],
    [126, -106],
  ],
  eye: 24,
  center: [10, -110],
  k: 0.77,
  dx: -27,
  anatomy: ['legs', 'jaws', 'tail', 'wings'],
  hook: 'huge open amber forceps raised over the back in front of a pleated fan wing',
  attack: 'strike',
});

export default {
  provenance: provenance('content/families/bilgewig/brief.ts', 'P01', 2),
  arts: [bilgewig, barbwig, bannerwig],
} satisfies FormArtModule;
