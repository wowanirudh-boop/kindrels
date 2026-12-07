import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import { ca, ci, claws, el, form, lf, lw, motion, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'sumpcrawl';
/** Acid green segments, sludge-violet legs and seams, violet glands, pale bile drips. */
const palette = { base: '#B8C83A', second: '#4A3550', accent: '#9A5CC8', extra: '#E9F0A8' };

/** A body segment: centre x, y and radius; `lean` tilts the segment (degrees). */
type Seg = [number, number, number, number?];

interface Crawler {
  segs: Seg[];
  /** Gland radius as a share of the segment radius. */
  gland: number;
  /** Leg length below the segment centre to the ground. */
  legR: number;
  /** Segments above this y carry no legs (the raised neck). */
  legTop: number;
  /** Indices of segments that drip. */
  drips?: number[];
}

/** A segmented antenna: a chain of short capsules, each joint a fine seam. */
const beads = (...pts: [number, number][]) =>
  pts.slice(1).map(([x, y], i) => {
    const [px0, py0] = pts[i] as [number, number];
    const c = ca('second', px0, py0, x, y, 7, 6.4);
    return i === 0 ? c : sub(c, 0.45);
  });

/** Body, legs and glands for a chain of segments, tail first. */
function crawler(c: Crawler): ArtPiece[] {
  const { segs } = c;
  const body = segs.map(([x, y, r, lean = 0], i) => {
    const e = el('base', x, y, r * 1.28, r * 0.86, lean);
    return i === 0 ? e : sub(e, 0.5);
  });
  const near = segs
    .filter(([, y]) => y > c.legTop)
    .map(([x, y, r]) => ca('second', x + 2, y + r * 0.4, x - r * 1.3, -6, c.legR, c.legR * 0.8));
  const far = segs
    .filter(([, y]) => y > c.legTop)
    .map(([x, y, r]) => ca('second', x + r * 0.2, y + r * 0.3, x + r * 0.8, -9, c.legR, c.legR * 0.8));
  const held = segs
    .filter(([, y]) => y <= c.legTop)
    .map(([x, y, r]) =>
      ca('second', x + r * 0.5, y + r * 0.3, x + r * 1.45, y + r * 0.75, c.legR, c.legR * 0.8),
    );
  // Glands sit on the dorsal side of each segment, which turns with the segment's lean.
  const dorsal = (lean = 0): [number, number] => [
    Math.sin((lean * Math.PI) / 180),
    -Math.cos((lean * Math.PI) / 180),
  ];
  const glandN = segs.map(([x, y, r, lean]) => {
    const [nx, ny] = dorsal(lean);
    return ci('accent', x + r * 0.25 + nx * r * 0.9, y + ny * r * 0.9, Math.max(7, r * c.gland));
  });
  const glandF = segs.map(([x, y, r, lean]) => {
    const [nx, ny] = dorsal(lean);
    return ci('accent', x - r * 0.35 + nx * r * 1.05, y + ny * r * 1.05, Math.max(6.5, r * c.gland * 0.7));
  });
  const drips = (c.drips ?? []).map((i) => {
    const [x, y, r] = segs[i] as Seg;
    return sub(
      lf('extra', x + r * 0.55, y - r * 0.55, x + r * 0.7, y + r * 0.55, Math.max(12, r * 0.45), 0),
      0.4,
    );
  });
  const seam = segs
    .slice(1)
    .map(
      ([x, y, r]) =>
        `M${Math.round(x - r * 0.5)} ${Math.round(y + r * 0.2)}Q${Math.round(x)} ${Math.round(y + r * 0.55)} ${Math.round(x + r * 0.6)} ${Math.round(y + r * 0.25)}`,
    )
    .join('');
  return [
    pc('legsF', 'legBF', 1, ...far),
    pc('legs', 'legFN', 2, ...near, ...held),
    px('glandsF', 'body', 3, { surface: 'glossy' }, ...glandF),
    px('body', 'body', 4, { surface: 'chitin' }, ...body, lw(seam, 0.6)),
    px('glands', 'body', 5, { surface: 'glossy', role: 'hook' }, ...glandN, ...drips),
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
    ...crawler({
      segs: [
        [-108, -42, 16],
        [-82, -50, 21],
        [-52, -54, 24],
        [-20, -56, 25],
        [12, -58, 25],
        [42, -64, 24, -10],
        [66, -80, 22, -35],
      ],
      gland: 0.4,
      legR: 8,
      legTop: -75,
    }),
    px(
      'head',
      'head',
      6,
      { surface: 'chitin' },
      ...beads([90, -122], [96, -146], [110, -164], [128, -172], [146, -168]),
      ...beads([106, -122], [118, -138], [132, -146], [146, -144]),
      el('base', 94, -104, 32, 24, -20),
      sub(el('second', 88, -118, 24, 10, -20), 0.45),
      ...claws(
        'accent',
        [
          [114, -88],
          [102, -82],
        ],
        30,
        96,
        0.6,
      ),
      lw('M116 -96Q110 -90 102 -90', 0.6),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [96, -110],
      [112, -106],
    ],
    size: 23,
  },
  head: [94, -104],
  mouth: [112, -86],
  center: [-10, -56],
  motion: motion('slither', 'strike', 0.6, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'a row of paired violet gland bulbs on every acid-green segment',
  k: 0.82,
  dx: -8,
});

const sumpmaw = form({
  id: 'sumpmaw',
  family,
  plan: 'myriapod',
  cls: 'l',
  palette,
  surface: 'chitin',
  pieces: [
    ...crawler({
      segs: [
        [-116, -36, 16],
        [-94, -44, 21],
        [-66, -50, 25],
        [-34, -54, 27],
        [-2, -60, 28],
        [26, -76, 27, -30],
        [44, -104, 26, -62],
        [54, -136, 24, -78],
      ],
      gland: 0.4,
      legR: 8.5,
      legTop: -70,
      drips: [2, 4, 6],
    }),
    px(
      'head',
      'head',
      6,
      { surface: 'chitin' },
      ...beads([58, -182], [54, -204], [66, -222], [86, -230], [104, -224]),
      ...beads([80, -184], [90, -202], [108, -212], [124, -206]),
      el('base', 74, -164, 46, 28, -12),
      sub(el('second', 66, -182, 30, 11, -14), 0.45),
      ...claws(
        'accent',
        [
          [108, -146],
          [90, -140],
        ],
        38,
        104,
        0.8,
      ),
      lw('M110 -154Q98 -146 84 -148', 0.7),
    ),
  ],
  eyes: {
    style: 'bead',
    at: [
      [78, -172],
      [98, -168],
    ],
    size: 22,
    lid: 0.3,
    tilt: 0.3,
  },
  head: [74, -166],
  mouth: [100, -140],
  center: [-20, -70],
  motion: motion('slither', 'strike', 0.45, 0.025),
  anatomy: ['legs', 'jaws'],
  hook: 'paired violet gland bulbs on every segment, swollen and dripping, on a centipede rearing its front half',
  k: 0.86,
  dx: -2,
});

export default {
  provenance: provenance('content/families/sumpcrawl/brief.ts', 'P13', 1),
  arts: [sumpcrawl, sumpmaw],
} satisfies FormArtModule;
