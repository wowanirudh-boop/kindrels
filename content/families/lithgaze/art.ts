import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  ln,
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

const family = 'lithgaze';
/** Rose-grey scales, pale belly, violet glyphs, pale runestone. */
const palette = { base: '#9E7B82', second: '#EED9D4', accent: '#B463D6', extra: '#C9BDB7' };
/** Lithmurk: the same mauve scales and runestones, darkened; acid-green glyphs and venom. */
const murkPal = { base: '#765866', second: '#DCC6C4', accent: '#9BD43A', extra: '#A3949A' };
type XY = [number, number];
type T = [number, number, number];

/** A sprawling leg: haunch, shin and a clawed five-toed foot. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, dir: 1 | -1 = 1) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.68,
    fill: 'base',
    foot: 'paw',
    footLen: t * 2.4,
    toes: 3,
    claws: 'second',
    dir,
    ground: -1.5,
  });

/** A tail tube with a few scale-ring seams. */
function tail(pts: T[]): Prim[] {
  const out: Prim[] = [pa('base', tube(pts))];
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y, r] = pts[i] as T;
    out.push(lw(`M${x + 3} ${y - r}Q${x - 4} ${y} ${x + 3} ${y + r}`, 0.6));
  }
  return out;
}

/** A runestone scute: an angular slab leaning back, with a carved stave and a round violet glyph. */
function stone(x: number, y: number, w: number, h: number, lean = -6): Prim[] {
  const top = y - h;
  return [
    sub(
      po(
        'extra',
        x - w / 2,
        y,
        x - w / 2 + lean * 0.6,
        top + h * 0.35,
        x + lean - w * 0.05,
        top,
        x + w / 2 + lean * 0.5,
        top + h * 0.22,
        x + w / 2,
        y,
      ),
      0.5,
    ),
    lw(
      `M${x + lean * 0.75} ${top + 8}L${x + 1} ${y - 3}M${x + lean * 0.5 - w * 0.28} ${top + h * 0.42}L${x + lean * 0.5} ${top + h * 0.3}`,
      0.7,
    ),
    sub(ci('accent', x + lean * 0.25 + 1, top + h * 0.66, Math.max(6.5, w * 0.2)), 0.45),
  ];
}

/** Scale rows on the flank: short arcs. */
const scales = (pts: XY[]) => pts.map(([x, y]) => lw(`M${x - 7} ${y}Q${x} ${y + 6} ${x + 7} ${y}`, 0.6));

/** The head: a pointed wedge with a pale lip line, a brow ridge, a nostril and a mouth line. */
function head(x: number, y: number, s: number, rot: number): Prim[] {
  const r = (rot * Math.PI) / 180;
  const P = (u: number, v: number) =>
    `${Math.round(x + (u * Math.cos(r) - v * Math.sin(r)) * s)} ${Math.round(y + (u * Math.sin(r) + v * Math.cos(r)) * s)}`;
  return [
    pa(
      'base',
      `M${P(-30, -6)}C${P(-24, -26)} ${P(8, -26)} ${P(22, -14)}Q${P(36, -6)} ${P(42, 4)}Q${P(34, 12)} ${P(10, 14)}C${P(-10, 18)} ${P(-30, 16)} ${P(-30, -6)}Z`,
    ),
    sub(
      pa(
        'second',
        `M${P(-24, 6)}Q${P(10, 2)} ${P(38, 2)}Q${P(32, 14)} ${P(8, 17)}Q${P(-14, 19)} ${P(-24, 6)}Z`,
      ),
      0.4,
    ),
    sub(
      po('base', ...[P(-24, -8), P(-10, -27), P(14, -22), P(8, -6)].join(' ').split(' ').map(Number)),
      0.45,
    ),
    ln(`M${P(-14, 7)}Q${P(10, 9)} ${P(38, 5)}`),
    lw(`M${P(30, -6)}L${P(33, -4)}`, 0.8),
  ];
}

const lithgaze = form({
  id: 'lithgaze',
  family,
  batch: 'P08',
  plan: 'saurian',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([40, -48], [60, -38], [62, -12], 11),
      ...leg([-46, -48], [-68, -38], [-64, -12], 11, -1),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ...tail([
        [-50, -50, 19],
        [-84, -38, 14],
        [-108, -44, 10],
        [-116, -66, 7.5],
        [-104, -84, 6],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.35 } },
      el('base', -6, -52, 62, 28, -6),
      ...scales([
        [-40, -52],
        [-16, -56],
        [8, -58],
      ]),
    ),
    px(
      'stones',
      'crest',
      4,
      { surface: 'stone', role: 'hook' },
      ...stone(-42, -70, 24, 30),
      ...stone(-12, -76, 28, 40),
      ...stone(18, -78, 24, 32),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([28, -44], [50, -30], [52, -12], 12),
      ...leg([-36, -44], [-58, -30], [-52, -12], 13, -1),
    ),
    px('head', 'head', 6, {}, ca('base', 34, -60, 56, -80, 20, 17), ...head(74, -88, 1.05, -10)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [66, -98],
      [86, -102],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [74, -88],
  mouth: [110, -86],
  k: 0.97,
  dx: 2,
  center: [-6, -52],
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'three carved runestone scutes with violet glyphs along the back',
});

const lithglyph = form({
  id: 'lithglyph',
  family,
  batch: 'P08',
  plan: 'saurian',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([44, -84], [58, -50], [62, -12], 14),
      ...leg([-52, -62], [-76, -42], [-70, -12], 14, -1),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ...tail([
        [-58, -62, 22],
        [-90, -40, 16],
        [-114, -30, 11],
        [-132, -32, 8],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.35 } },
      el('base', -8, -72, 70, 32, -16),
      ...scales([
        [-44, -64],
        [-16, -74],
        [12, -84],
      ]),
    ),
    px(
      'stones',
      'crest',
      4,
      { surface: 'stone', role: 'hook' },
      ...stone(-56, -82, 24, 36, -8),
      ...stone(-28, -94, 28, 56, -8),
      ...stone(2, -104, 28, 60, -8),
      ...stone(30, -112, 24, 42, -6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([34, -82], [48, -48], [50, -12], 15),
      ...leg([-42, -60], [-68, -36], [-58, -12], 17, -1),
    ),
    px(
      'head',
      'head',
      6,
      {},
      ca('base', 40, -94, 66, -130, 22, 18),
      ...head(90, -142, 1.15, -12),
      sub(po('extra', 62, -160, 70, -176, 96, -180, 108, -166), 0.5),
      sub(ci('accent', 86, -172, 6.5), 0.45),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [82, -152],
      [104, -156],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [92, -144],
  mouth: [124, -146],
  center: [-8, -72],
  motion: motion('breathe', 'lunge', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'four tall carved standing stones along the back and a third-eye brow stone',
  k: 0.88,
  dx: 2,
});

/**
 * A darkened runestone whose tip has grown into a hooked crescent spine curling back (Dark), its
 * glyph turned acid green (Poison).
 */
const hookStone = (x: number, y: number, w: number, h: number): Prim[] => [
  ...stone(x, y, w, h, -10),
  ...claws('extra', [[x - 9, y - h + 7]], h * 0.6, -140, -0.7),
];

/** Venom fangs with a hanging drip. */
const fangs = (x: number, y: number): Prim[] => [
  ...claws(
    'second',
    [
      [x, y],
      [x - 14, y - 1],
    ],
    12,
    95,
    0.2,
  ),
  sub(pa('accent', `M${x - 4} ${y + 10}Q${x} ${y + 30} ${x + 4} ${y + 10}Z`), 0.45),
];

const lithmurk = form({
  id: 'lithmurk',
  family,
  batch: 'P08',
  plan: 'saurian',
  cls: 'm',
  palette: murkPal,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([40, -40], [62, -62], [72, -12], 12),
      ...leg([-48, -40], [-74, -62], [-80, -12], 13, -1),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ...tail([
        [-56, -38, 18],
        [-88, -34, 13],
        [-108, -52, 10],
        [-110, -82, 7.5],
        [-96, -100, 6.5],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.32 } },
      el('base', -6, -40, 70, 24, -2),
      ...scales([
        [-40, -40],
        [-14, -42],
        [12, -42],
      ]),
    ),
    px(
      'spines',
      'crest',
      4,
      { surface: 'glossy', role: 'hook' },
      ...hookStone(-42, -54, 24, 34),
      ...hookStone(-12, -58, 28, 44),
      ...hookStone(18, -58, 24, 36),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([28, -38], [54, -58], [60, -12], 13),
      ...leg([-36, -38], [-64, -58], [-66, -12], 14, -1),
    ),
    px(
      'head',
      'head',
      6,
      {},
      ca('base', 38, -46, 66, -78, 19, 17),
      ...head(88, -92, 1.1, 8),
      ...fangs(110, -78),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -102],
      [100, -100],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [88, -92],
  mouth: [122, -82],
  center: [-6, -40],
  motion: motion('breathe', 'lunge', 0.4, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'its runestone scutes darkened, each tip hooked into a crescent spine, and venom dripping from the fangs',
  k: 0.92,
  dx: 2,
});

export default {
  provenance: provenance('content/families/lithgaze/brief.ts', 'P08', 1),
  arts: growingStages([lithgaze, lithglyph, lithmurk], ['lithwatch', 0, 1, 1, 0, 'm']),
} satisfies FormArtModule;
