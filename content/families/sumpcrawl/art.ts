import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lf, lw, motion, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'sumpcrawl';
/** Acid green segments, sludge-violet legs and seams, violet glands, pale bile drips. */
const palette = { base: '#B8C83A', second: '#4A3550', accent: '#9A5CC8', extra: '#E9F0A8' };

/** A body segment: centre x, y and radius; `lean` tilts the segment (degrees). */
type Seg = [number, number, number, number?];
type XY = [number, number];

interface Crawler {
  segs: Seg[];
  /** Leg radius (legs stay above the 10-unit line floor). */
  legR: number;
  /** Segments above this y hold their legs forward instead of standing on them. */
  legTop: number;
  /** Indices of segments carrying a gland bulb. */
  glands: number[];
  /** Gland radius as a share of the segment radius. */
  gland: number;
  /** Indices of glands that drip. */
  drips?: number[];
}

const r1 = (v: number) => Math.round(v * 10) / 10;

/** A two-part jointed leg (femur and tibia), the tibia a sub-part with a fine knee seam. */
const jleg = (fill: 'base' | 'second' | 'extra', hip: XY, knee: XY, foot: XY, r: number) => [
  ca(fill, r1(hip[0]), r1(hip[1]), r1(knee[0]), r1(knee[1]), r, r),
  sub(ca(fill, r1(knee[0]), r1(knee[1]), r1(foot[0]), r1(foot[1]), r, r), 0.45),
];

/** A long segmented antenna: a chain of short capsules. */
const antenna = (r: number, ...pts: XY[]) =>
  pts.slice(1).map(([x, y], i) => {
    const [x0, y0] = pts[i] as XY;
    const c = ca('second', x0, y0, x, y, r, r);
    return i === 0 ? c : sub(c, 0.4);
  });

const dorsal = (lean = 0): XY => [Math.sin((lean * Math.PI) / 180), -Math.cos((lean * Math.PI) / 180)];

/** Body, jointed legs, tergite seams and glands for a chain of segments, tail first. */
function crawler(c: Crawler): ArtPiece[] {
  const { segs } = c;
  const body = segs.map(([x, y, r, lean = 0], i) => {
    const e = el('base', x, y, r * 1.3, r * 0.84, lean);
    return i === 0 ? e : sub(e, 0.55);
  });
  const near: Prim[] = [];
  const far: Prim[] = [];
  for (const [x, y, r] of segs) {
    if (y > c.legTop) {
      near.push(...jleg('base', [x, y + r * 0.5], [x - r * 0.75, y + r + 14], [x - r * 1.2, -7], c.legR));
      far.push(...jleg('second', [x + r * 0.4, y], [x + r * 0.95, y + r + 12], [x + r * 1.25, -8], c.legR));
    } else {
      near.push(
        ...jleg(
          'base',
          [x + r * 0.3, y + r * 0.4],
          [x + r * 1.2, y + r * 0.7],
          [x + r * 1.7, y + r * 0.2],
          c.legR,
        ),
      );
    }
  }
  // Tergite edges: a dark seam along the rear rim of every segment after the first.
  const seam = segs
    .slice(1)
    .map(([x, y, r, lean = 0]) => {
      const [nx, ny] = dorsal(lean);
      const tx = -ny;
      const ty = nx;
      const P = (u: number, v: number) =>
        `${Math.round(x + tx * u + nx * v)} ${Math.round(y + ty * u + ny * v)}`;
      return `M${P(-r * 0.75, r * 0.72)}Q${P(-r * 1.15, 0)} ${P(-r * 0.75, -r * 0.72)}`;
    })
    .join('');
  const glands = c.glands.map((i) => {
    const [x, y, r, lean] = segs[i] as Seg;
    const [nx, ny] = dorsal(lean);
    return ci('accent', r1(x + nx * r * 0.95), r1(y + ny * r * 0.95), r1(Math.max(7, r * c.gland)));
  });
  const drips = (c.drips ?? []).map((i) => {
    const [x, y, r, lean] = segs[i] as Seg;
    const [nx, ny] = dorsal(lean);
    const gx = x + nx * r * 0.95 + 4;
    const gy = y + ny * r * 0.95;
    return sub(lf('extra', r1(gx), r1(gy), r1(gx + 3), r1(gy + r * 0.9), 13, 0), 0.4);
  });
  return [
    pc('legsF', 'legBF', 1, ...far),
    pc('legs', 'legFN', 2, ...near.filter((_, i) => i < c.segs.filter(([, y]) => y > c.legTop).length * 2)),
    px('body', 'body', 3, { surface: 'chitin' }, ...body, lw(seam, 1.2)),
    px('glands', 'body', 4, { surface: 'glossy', role: 'hook' }, ...glands, ...drips),
    ...(near.length > c.segs.filter(([, y]) => y > c.legTop).length * 2
      ? [pc('held', 'armN', 5, ...near.slice(c.segs.filter(([, y]) => y > c.legTop).length * 2))]
      : []),
  ];
}

/** Trailing tail legs (cerci) from the last segment, swept back. */
const cerci = (x: number, y: number, r: number): Prim[] => [
  ...jleg('second', [x, y], [x - 18, y - 6], [x - 32, y + 4], r),
];

/** A wedge-shaped head plate facing right, centred on (x, y), tilted by `tilt` degrees. */
function head(x: number, y: number, s: number, tilt: number, fang: number): Prim[] {
  const a = (tilt * Math.PI) / 180;
  const P = (u: number, v: number): [number, number] => [
    r1(x + (u * Math.cos(a) - v * Math.sin(a)) * s),
    r1(y + (u * Math.sin(a) + v * Math.cos(a)) * s),
  ];
  const poly = (...uv: [number, number][]) => uv.flatMap(([u, v]) => P(u, v));
  const [fx, fy] = P(26, 12);
  const [gx, gy] = P(6, 15);
  return [
    po('base', ...poly([-26, -12], [-4, -20], [28, -12], [38, 2], [24, 14], [-20, 16])),
    sub(po('second', ...poly([-25, -10], [-8, -17], [-2, -14], [-8, -4], [-20, -2])), 0.45),
    ...claws(
      'accent',
      [
        [fx, fy],
        [gx, gy],
      ],
      fang,
      tilt + 62,
      0.9,
    ),
    lw(`M${P(36, 4).join(' ')}Q${P(26, 10).join(' ')} ${P(14, 8).join(' ')}`, 0.6),
  ];
}

const sumpcrawl = form({
  id: 'sumpcrawl',
  family,
  plan: 'myriapod',
  cls: 's',
  palette,
  surface: 'chitin',
  pieces: [
    pc('cerci', 'tail1', 0, ...cerci(-96, -82, 6.5)),
    ...crawler({
      segs: [
        [-84, -84, 15],
        [-54, -88, 19],
        [-24, -90, 21],
        [6, -92, 22],
        [36, -94, 21],
        [62, -102, 19, -14],
      ],
      legR: 6.5,
      legTop: -110,
      glands: [0, 2, 4],
      gland: 0.5,
      drips: [2],
    }),
    px(
      'head',
      'head',
      6,
      { surface: 'chitin' },
      ...antenna(6.4, [98, -120], [110, -138], [124, -150], [140, -154]),
      ...antenna(6.4, [92, -122], [98, -144], [108, -162], [122, -172]),
      ...head(88, -108, 1, -10, 26),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [98, -114],
      [110, -114],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [88, -108],
  mouth: [112, -96],
  center: [-10, -86],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'violet gland bulbs on every other armoured acid-green segment, above a fringe of jointed legs',
  k: 0.82,
  dx: -6,
});

const sumpmaw = form({
  id: 'sumpmaw',
  family,
  plan: 'myriapod',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    pc('cerci', 'tail1', 0, ...cerci(-104, -62, 7)),
    ...crawler({
      segs: [
        [-96, -64, 16],
        [-66, -70, 21],
        [-34, -74, 23],
        [-2, -78, 24],
        [24, -88, 24, -26],
        [38, -106, 23, -50],
        [50, -130, 22, -65],
      ],
      legR: 7,
      legTop: -95,
      glands: [0, 2, 4, 6],
      gland: 0.44,
      drips: [2, 4],
    }),
    px(
      'head',
      'head',
      6,
      { surface: 'chitin' },
      ...antenna(6.6, [76, -174], [82, -200], [98, -218], [120, -224]),
      ...antenna(6.6, [68, -174], [64, -198], [72, -218], [86, -230]),
      ...head(74, -158, 1.35, -14, 38),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [90, -168],
      [106, -168],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [74, -158],
  mouth: [108, -136],
  center: [-20, -70],
  motion: motion('slither', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'violet gland bulbs, swollen and dripping, on a long armoured centipede rearing its front half',
  k: 0.84,
  dx: 4,
});

export default {
  provenance: provenance('content/families/sumpcrawl/brief.ts', 'P13', 1),
  arts: [sumpcrawl, sumpmaw],
} satisfies FormArtModule;
