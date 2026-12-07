import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  limb,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'bogwhelp';
/** Wine scales, cream belly and jaw, teal sail and frill, gold tongue and eyes. */
const palette = { base: '#8E3446', second: '#EBD5BC', accent: '#2E9C93', extra: '#F2C14E' };
type XY = [number, number];
type T3 = [number, number, number];
const r = Math.round;

/**
 * A fin-ray sail: a teal membrane from `a` to `b` along the back, stretched over rays rising to
 * the `tips`; the top edge dips between the tips, each ray a fine line from the back.
 */
function sail(a: XY, b: XY, tips: XY[]) {
  let d = `M${a[0]} ${a[1]}`;
  let prev = a;
  for (const t of tips) {
    d += `Q${r((prev[0] + t[0]) / 2)} ${r(Math.max(prev[1], t[1]) - 2)} ${t[0]} ${t[1]}`;
    prev = t;
  }
  d += `Q${r((prev[0] + b[0]) / 2)} ${r((prev[1] + b[1]) / 2 + 4)} ${b[0]} ${b[1]}Z`;
  const n = tips.length;
  return [
    pa('accent', d),
    ...tips.map((t, i) => {
      const bx = r(a[0] + ((b[0] - a[0]) * (i + 1)) / (n + 1));
      const by = r(a[1] + ((b[1] - a[1]) * (i + 1)) / (n + 1));
      return lw(`M${bx} ${by + 4}L${t[0]} ${t[1] + 3}`, 0.8);
    }),
  ];
}

/** A long tail: a tube with a cream underside band and scale seams. */
const tail = (pts: T3[]) => {
  const b = tubeBelly(pts, 0.35, 2);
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
    thigh: r(t * 0.8),
    shin: r(t * 0.64),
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
      ...leg([30, -62], [52, -44], [46, -14], 13),
      ...leg([-50, -62], [-28, -44], [-34, -14], 14),
    ),
    px(
      'sail',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...sail(
        [-48, -76],
        [36, -78],
        [
          [-42, -122],
          [-24, -148],
          [-4, -162],
          [14, -150],
          [30, -116],
        ],
      ),
    ),
    pc(
      'tail',
      'tail1',
      3,
      ...tail([
        [-112, -4, 5],
        [-122, -14, 8],
        [-110, -34, 12],
        [-86, -52, 17],
        [-54, -62, 22],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.32 },
        marking: { kind: 'spots', fill: 'second', n: 6, size: 0.06, seed: 3, area: [0.1, 0, 0.9, 0.5] },
      },
      el('base', -10, -66, 58, 28, -4),
      pa(
        'base',
        tube([
          [30, -70, 20],
          [46, -94, 17],
          [56, -120, 15],
        ]),
      ),
      lw('M40 -80Q50 -86 54 -78', 0.6),
      lw('M48 -98Q58 -104 62 -96', 0.6),
    ),
    px('head', 'head', 5, {}, ...head(66, -134, 1, 4), tongue(108, -122, 4)),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([40, -60], [62, -40], [56, -12], 15),
      ...leg([-40, -62], [-16, -40], [-24, -12], 16),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [64, -140],
      [82, -142],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [68, -134],
  mouth: [110, -122],
  center: [-10, -66],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a teal sail of five fin-rays along a monitor back',
  batch: 'P01',
  k: 0.92,
  dx: 6,
  dy: -2,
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
      ...leg([30, -84], [44, -50], [40, -14], 17),
      ...leg([-60, -84], [-44, -50], [-52, -14], 18),
    ),
    px(
      'sail',
      'crest',
      2,
      { surface: 'gel', role: 'hook' },
      ...sail(
        [-72, -100],
        [28, -116],
        [
          [-70, -140],
          [-52, -170],
          [-30, -190],
          [-8, -196],
          [12, -178],
          [26, -150],
        ],
      ),
    ),
    pc(
      'tail',
      'tail1',
      3,
      ...tail([
        [-120, -10, 9],
        [-124, -34, 12],
        [-112, -60, 16],
        [-90, -80, 21],
        [-62, -92, 27],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.32 },
        marking: { kind: 'spots', fill: 'second', n: 7, size: 0.06, seed: 3, area: [0.1, 0, 0.9, 0.5] },
      },
      el('base', -18, -94, 64, 38, -8),
      pa(
        'base',
        tube([
          [28, -108, 28],
          [48, -132, 22],
          [58, -150, 20],
        ]),
      ),
    ),
    px(
      'frill',
      'earN',
      5,
      { surface: 'gel', role: 'feature' },
      pa(
        'accent',
        'M44 -126Q20 -146 26 -178Q30 -196 42 -204Q52 -186 58 -184Q64 -204 78 -206Q80 -190 86 -184Q100 -198 110 -190Q100 -172 96 -160Q88 -130 66 -122Z',
      ),
      lw('M60 -150L34 -176', 0.8),
      lw('M62 -152L50 -196', 0.8),
      lw('M66 -152L76 -198', 0.8),
      lw('M70 -150L102 -186', 0.8),
    ),
    px('head', 'head', 6, {}, ...head(72, -150, 1.25, 8), tongue(124, -136, 0)),
    pc(
      'legs',
      'legFN',
      7,
      ...leg([40, -86], [58, -52], [52, -12], 19),
      ...leg([-46, -88], [-28, -50], [-36, -12], 20),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [72, -160],
      [94, -162],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [76, -152],
  mouth: [124, -136],
  center: [-18, -94],
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a tall teal fin-ray sail on a heavy monitor drake with a deep jaw and a ribbed neck frill',
  batch: 'P01',
  k: 0.86,
  dx: -4,
});

export default {
  provenance: provenance('content/families/bogwhelp/brief.ts', 'P01', 1),
  arts: [bogwhelp, bogdragoon],
} satisfies FormArtModule;
