import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  el,
  form,
  limb,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'bogwhelp';
/** Wine scales, cream belly and jaw, teal plate ridge and frill, gold tongue and eyes. */
const palette = { base: '#8E3446', second: '#EBD5BC', accent: '#2E9C93', extra: '#F2C14E' };
type XY = [number, number];
type T3 = [number, number, number];
const r = Math.round;

/**
 * A ridge of keeled osteoderm plates along the dorsal line `pts` (tail to head): each plate a
 * short leaf raked back from the line by `h`, overlapping the one behind with a fine seam, and a
 * keel line on every second plate.
 */
function ridge(pts: XY[], h: number[], w: number) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i] as XY;
    const a = pts[Math.max(0, i - 1)] as XY;
    const b = pts[Math.min(pts.length - 1, i + 1)] as XY;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const tx = (b[0] - a[0]) / l;
    const ty = (b[1] - a[1]) / l;
    const hh = h[i] ?? h[h.length - 1] ?? 12;
    const tip: XY = [r(p[0] + ty * hh - tx * hh * 0.45), r(p[1] - tx * hh - ty * hh * 0.45)];
    const base: XY = [r(p[0] + tx * w * 0.5), r(p[1] + ty * w * 0.5)];
    const back: XY = [r(p[0] - tx * w * 0.6), r(p[1] - ty * w * 0.6)];
    const plate = po(
      'accent',
      back[0],
      back[1],
      tip[0],
      tip[1],
      base[0],
      base[1],
      r(p[0] - ty * 3),
      r(p[1] + tx * 3),
    );
    out.push(i === 0 ? plate : sub(plate, 0.45));
    if (i % 2 === 1)
      out.push(
        lw(`M${base[0]} ${base[1]}L${r((base[0] + tip[0] * 2) / 3)} ${r((base[1] + tip[1] * 2) / 3)}`, 0.6),
      );
  }
  return out;
}

/** A long tail: a tube with a cream underside band and scale seams. */
const tail = (pts: T3[]) => {
  const b = tubeBelly(
    pts.filter((p) => p[2] >= 12),
    0.3,
    2,
  );
  return [pa('base', tube(pts)), sub(pa('second', tube(b.band)), 0.4), ...b.scutes.map((s) => lw(s, 0.6))];
};

/** A forked tongue flicking out from the snout tip. */
const tongue = (x: number, y: number, len: number) =>
  pa(
    'extra',
    `M${x} ${y - 3}L${x + len} ${y - 5}L${x + len + 12} ${y - 12}L${x + len + 6} ${y - 1}L${x + len + 13} ${y + 8}L${x + len} ${y + 3}L${x} ${y + 4}Z`,
  );

/** A sprawling lizard leg: haunch, bent shin and a clawed sole. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: r(t * 0.62),
    shin: r(t * 0.75),
    haunch: false,
    fill: 'base',
    foot: 'paw',
    footFill: 'base',
    toes: 3,
    claws: 'second',
    footLen: r(t * 2.3),
    dir,
  });

/** A monitor head: skull, long snout with a nostril, a cream jaw and the mouth line. */
const head = (cx: number, cy: number, s: number, jaw: number) => [
  el('base', cx, cy, r(26 * s), r(19 * s), -6),
  ca('base', r(cx + 8 * s), r(cy + 2 * s), r(cx + 42 * s), r(cy + 8 * s), r(15 * s), r(10 * s)),
  sub(
    pa(
      'second',
      `M${r(cx - 18 * s)} ${r(cy + 10 * s)}Q${r(cx + 10 * s)} ${r(cy + 14 * s)} ${r(cx + 46 * s)} ${r(cy + 14 * s)}Q${r(cx + 30 * s)} ${r(cy + (20 + jaw) * s)} ${r(cx - 6 * s)} ${r(cy + (20 + jaw) * s)}Q${r(cx - 20 * s)} ${r(cy + 18 * s)} ${r(cx - 18 * s)} ${r(cy + 10 * s)}Z`,
    ),
    0.5,
  ),
  lw(
    `M${r(cx - 8 * s)} ${r(cy + 10 * s)}Q${r(cx + 20 * s)} ${r(cy + 13 * s)} ${r(cx + 48 * s)} ${r(cy + 11 * s)}`,
    1,
  ),
];

/** The ribbed teal neck frill around a head centred at (cx, cy). */
const frill = (cx: number, cy: number) => {
  const dx = cx - 72;
  const dy = cy + 150;
  const P = (x: number, y: number) => `${x + dx} ${y + dy}`;
  return [
    pa(
      'accent',
      `M${P(44, -126)}Q${P(20, -146)} ${P(26, -178)}Q${P(30, -196)} ${P(42, -204)}Q${P(52, -186)} ${P(58, -184)}Q${P(64, -204)} ${P(78, -206)}Q${P(80, -190)} ${P(86, -184)}Q${P(100, -198)} ${P(110, -190)}Q${P(100, -172)} ${P(96, -160)}Q${P(88, -130)} ${P(66, -122)}Z`,
    ),
    lw(`M${P(60, -150)}L${P(34, -176)}`, 0.8),
    lw(`M${P(62, -152)}L${P(50, -196)}`, 0.8),
    lw(`M${P(66, -152)}L${P(76, -198)}`, 0.8),
    lw(`M${P(70, -150)}L${P(102, -186)}`, 0.8),
  ];
};

const bogwhelp = form({
  id: 'bogwhelp',
  family,
  plan: 'drake',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([26, -44], [50, -60], [56, -12], 10),
      ...leg([-46, -44], [-70, -60], [-80, -12], 10),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ...tail([
        [-124, -146, 4],
        [-108, -148, 5],
        [-96, -128, 6],
        [-100, -98, 8],
        [-110, -70, 10],
        [-100, -44, 13],
        [-74, -34, 16],
        [-44, -40, 20],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'spots', fill: 'second', n: 6, size: 0.07, seed: 3, area: [0.1, 0, 0.9, 0.5] },
      },
      el('base', -2, -40, 56, 24, -3),
      pa(
        'base',
        tube([
          [36, -46, 20],
          [54, -88, 15],
          [64, -128, 13],
        ]),
      ),
      lw('M44 -64Q54 -70 58 -62', 0.6),
      lw('M52 -88Q62 -94 66 -86', 0.6),
    ),
    px(
      'ridge',
      'crest',
      4,
      { surface: 'stone', role: 'hook' },
      ...ridge(
        [
          [-62, -56],
          [-42, -62],
          [-22, -65],
          [-2, -65],
          [18, -62],
          [36, -60],
          [46, -80],
          [54, -106],
          [60, -128],
        ],
        [15, 18, 19, 19, 18, 16, 14, 13, 12],
        16,
      ),
    ),
    px('head', 'head', 5, {}, ...head(76, -144, 0.95, 4), tongue(119, -132, 4)),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([36, -38], [62, -58], [70, -10], 11),
      ...leg([-34, -38], [-60, -60], [-58, -10], 12),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [74, -146],
      [90, -148],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [78, -144],
  mouth: [120, -132],
  center: [-6, -44],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a teal ridge of keeled osteoderm plates from neck to tail on a low sprawling monitor',
  batch: 'P01',
  k: 0.9,
  dx: 0,
  dy: -1,
});

const bogdragoon = form({
  id: 'bogdragoon',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([22, -54], [50, -76], [56, -14], 15),
      ...leg([-52, -54], [-78, -78], [-90, -14], 15),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ...tail([
        [-126, -132, 5],
        [-110, -142, 6],
        [-98, -122, 8],
        [-104, -92, 11],
        [-116, -64, 14],
        [-102, -36, 18],
        [-72, -28, 22],
        [-44, -48, 27],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'spots', fill: 'second', n: 7, size: 0.06, seed: 3, area: [0.1, 0, 0.9, 0.5] },
      },
      el('base', -6, -54, 62, 32, -3),
      pa(
        'base',
        tube([
          [34, -62, 26],
          [48, -96, 21],
          [56, -128, 19],
        ]),
      ),
      lw('M42 -82Q54 -90 60 -80', 0.6),
    ),
    px(
      'ridge',
      'crest',
      4,
      { surface: 'stone', role: 'hook' },
      ...ridge(
        [
          [-72, -66],
          [-50, -80],
          [-28, -84],
          [-6, -85],
          [16, -82],
          [34, -80],
          [42, -102],
          [48, -124],
        ],
        [18, 21, 23, 23, 22, 19, 16, 14],
        19,
      ),
    ),
    px('frill', 'earN', 5, { surface: 'gel', role: 'feature' }, ...frill(68, -146)),
    px('head', 'head', 6, {}, ...head(76, -150, 1.2, 10), tongue(132, -136, 0)),
    pc(
      'legs',
      'legFN',
      7,
      ...leg([34, -48], [66, -76], [74, -12], 17),
      ...leg([-40, -48], [-70, -78], [-66, -12], 18),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [74, -158],
      [96, -160],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [78, -150],
  mouth: [132, -136],
  center: [-10, -56],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a teal ridge of keeled osteoderm plates on a heavy monitor drake with a deep jaw and a ribbed neck frill',
  batch: 'P01',
  k: 0.85,
  dx: -8,
});

export default {
  provenance: provenance('content/families/bogwhelp/brief.ts', 'P01', 1),
  arts: growingStages([bogwhelp, bogdragoon], ['boghowl', 0, 1, -5, -1, 'm']),
} satisfies FormArtModule;
