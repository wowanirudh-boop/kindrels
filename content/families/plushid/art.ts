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
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'plushid';
/** Lavender-white wax wool, a dusky violet body, sap-green cornicles, dark plum joints. */
const palette = { base: '#ECE8F2', second: '#7E6A9E', accent: '#9CCB5E', extra: '#4B3B63' };
const wool = { surface: 'fur' } as const;
const shell = { surface: 'chitin' } as const;
const r = (v: number) => Math.round(v);
type XY = [number, number];

/** A wool cloud: an ellipse whose rim is `n` round bumps (wax wool puffs). */
function cloud(cx: number, cy: number, rx: number, ry: number, n: number, bump = 0.28, rot = 0): string {
  const a0 = (rot * Math.PI) / 180;
  const at = (t: number, k: number): XY => {
    const x = Math.cos(t) * rx * k;
    const y = Math.sin(t) * ry * k;
    return [cx + x * Math.cos(a0) - y * Math.sin(a0), cy + x * Math.sin(a0) + y * Math.cos(a0)];
  };
  const p0 = at(0, 1);
  let d = `M${r(p0[0])} ${r(p0[1])}`;
  for (let i = 0; i < n; i++) {
    const t0 = (i / n) * Math.PI * 2;
    const t1 = ((i + 1) / n) * Math.PI * 2;
    const c1 = at(t0 + (t1 - t0) * 0.15, 1 + bump);
    const c2 = at(t0 + (t1 - t0) * 0.85, 1 + bump);
    const p = at(t1, 1);
    d += `C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(p[0])} ${r(p[1])}`;
  }
  return `${d}Z`;
}

/** Wool curl seams: short arcs across the wool. */
const curls = (pts: [number, number, number][]) =>
  pts.map(([x, y, s]) => lw(`M${x - s} ${y}Q${x} ${y - s * 0.9} ${x + s} ${y}`, 0.6));

/** A banded leg: jointed segments with dark knee rings and a tarsal hook. */
const leg = (pts: XY[], w: number, fill: 'second' | 'extra' = 'second') => [
  ...jointLeg(fill, pts, w, { hook: 'extra' }),
  ...pts.slice(1, -1).map(([x, y]) => sub(ci('extra', x, y, Math.max(5.5, w * 0.95)), 0.45)),
];

/** A banded antenna: thin jointed segments with dark rings. */
const antenna = (pts: XY[], w: number) => [
  ...jointLeg('second', pts, w),
  ...pts.slice(1).map(([x, y]) => sub(ci('extra', x, y, Math.max(5.5, w)), 0.45)),
];

/** A wax filament: a long curved lock of wool. */
const strand = (x1: number, y1: number, x2: number, y2: number, w: number, bend: number) =>
  sub(lf('base', x1, y1, x2, y2, w, bend), 0.45);

/** Segment seams across an abdomen: arcs bowing back. */
const segs = (xs: number[], y0: number, y1: number, bow: number) =>
  xs.map((x) => lw(`M${x} ${y0}Q${x - bow} ${(y0 + y1) / 2} ${x} ${y1}`, 0.7));

const plushid = form({
  id: 'plushid',
  family,
  batch: 'P11',
  plan: 'insect',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [26, -70],
          [44, -48],
          [44, -5],
        ],
        5,
      ),
      ...leg(
        [
          [-26, -60],
          [-48, -42],
          [-66, -5],
        ],
        5,
      ),
    ),
    pc(
      'antennaF',
      'earF',
      1,
      ...antenna(
        [
          [44, -114],
          [42, -146],
          [62, -168],
        ],
        5,
      ),
    ),
    pc(
      'cornicles',
      'tail1',
      2,
      ca('accent', -84, -84, -110, -96, 6, 5),
      ca('accent', -78, -96, -100, -118, 6, 5),
    ),
    px(
      'abdomen',
      'body',
      3,
      { ...shell, belly: { fill: 'extra', depth: 0.12 } },
      el('second', -40, -70, 62, 46, 8),
      ...segs([-78, -56, -32, -8], -40, -96, 8),
      el('second', 16, -80, 28, 26),
    ),
    px(
      'wool',
      'crest',
      4,
      { ...wool, role: 'hook' },
      pa('base', cloud(-46, -114, 60, 34, 9, 0.32, 10)),
      sub(tuft('base', [-98, -96], [-118, -66], 3, 26), 0.45),
      ...curls([
        [-60, -118, 9],
        [-30, -126, 9],
        [-48, -100, 8],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg(
        [
          [34, -66],
          [58, -46],
          [62, -5],
        ],
        6,
      ),
      ...leg(
        [
          [4, -58],
          [14, -36],
          [6, -5],
        ],
        6,
      ),
      ...leg(
        [
          [-22, -50],
          [-46, -34],
          [-50, -5],
        ],
        6,
      ),
    ),
    px(
      'head',
      'head',
      6,
      shell,
      ci('second', 50, -94, 30),
      ca('extra', 70, -76, 80, -56, 5.5, 5),
      ...antenna(
        [
          [60, -114],
          [72, -146],
          [98, -160],
        ],
        5.5,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -100],
      [66, -101],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [50, -92],
  mouth: [76, -66],
  center: [-30, -76],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'jaws'],
  hook: 'a puff of white wax wool on the back of a small segmented aphid',
});

const plushdrift = form({
  id: 'plushdrift',
  family,
  batch: 'P11',
  plan: 'insect',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [30, -96],
          [56, -66],
          [56, -5],
        ],
        6,
      ),
      ...leg(
        [
          [-22, -88],
          [-46, -60],
          [-64, -5],
        ],
        6,
      ),
    ),
    pc(
      'antennaF',
      'earF',
      1,
      ...antenna(
        [
          [48, -146],
          [40, -180],
          [56, -206],
          [80, -214],
        ],
        5,
      ),
    ),
    px(
      'plume',
      'tail1',
      2,
      { ...wool, role: 'hook' },
      pa('base', cloud(-74, -166, 34, 21, 7, 0.32, -24)),
      sub(pa('base', cloud(-96, -190, 23, 15, 6, 0.34, -30)), 0.45),
      sub(pa('base', cloud(-106, -210, 13, 10, 5, 0.36, -36)), 0.45),
      strand(-96, -150, -118, -128, 12, 4),
    ),
    pc(
      'cornicles',
      'tail2',
      3,
      ca('accent', -82, -102, -108, -108, 6, 5),
      ca('accent', -78, -112, -104, -126, 6, 5),
    ),
    px(
      'abdomen',
      'body',
      4,
      { ...shell, belly: { fill: 'extra', depth: 0.12 } },
      el('second', -34, -98, 58, 40, 6),
      ...segs([-70, -48, -24, 0], -70, -122, 8),
      el('second', 20, -108, 28, 25),
    ),
    px(
      'wool',
      'crest',
      5,
      { ...wool, role: 'hook' },
      pa('base', cloud(-40, -140, 54, 28, 8, 0.3, -6)),
      ...curls([
        [-58, -142, 9],
        [-26, -150, 9],
        [-44, -126, 8],
        [-12, -132, 7],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg(
        [
          [38, -94],
          [70, -64],
          [74, -5],
        ],
        7,
      ),
      ...leg(
        [
          [8, -86],
          [22, -52],
          [10, -5],
        ],
        7,
      ),
      ...leg(
        [
          [-18, -80],
          [-48, -54],
          [-46, -5],
        ],
        7,
      ),
    ),
    px(
      'head',
      'head',
      7,
      shell,
      ci('second', 56, -122, 27),
      ca('extra', 76, -106, 88, -86, 5.5, 5),
      sub(tuft('base', [44, -144], [36, -164], 3, 22), 0.45),
      ...antenna(
        [
          [66, -146],
          [74, -182],
          [94, -204],
          [110, -206],
        ],
        5.5,
      ),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [54, -128],
      [72, -129],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [56, -122],
  mouth: [84, -94],
  center: [-26, -104],
  motion: motion('sway', 'pounce', 0.45, 0.04),
  anatomy: ['legs', 'jaws'],
  hook: 'long white wax streamers swept back and up from a wool puff, like a drifting plume',
});

const plushfleece = form({
  id: 'plushfleece',
  family,
  batch: 'P11',
  plan: 'insect',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg(
        [
          [40, -70],
          [62, -48],
          [62, -7],
        ],
        8,
      ),
      ...leg(
        [
          [-30, -62],
          [-56, -44],
          [-72, -7],
        ],
        8,
      ),
    ),
    pc(
      'antennaF',
      'earF',
      1,
      ...antenna(
        [
          [64, -128],
          [70, -160],
          [96, -176],
        ],
        6,
      ),
    ),
    px(
      'abdomen',
      'body',
      2,
      { ...shell, belly: { fill: 'extra', depth: 0.12 } },
      el('second', -26, -66, 84, 48, 2),
      ...segs([-78, -50, -22, 6], -26, -70, 8),
      el('second', 42, -80, 34, 32),
    ),
    pc(
      'cornicles',
      'tail1',
      3,
      ca('accent', -88, -112, -104, -148, 8, 7),
      sub(ci('extra', -104, -148, 7), 0.45),
    ),
    px(
      'fleece',
      'crest',
      4,
      { ...wool, role: 'hook' },
      pa('base', cloud(-14, -104, 78, 48, 11, 0.3, 2)),
      sub(pa('base', cloud(-46, -124, 34, 22, 6, 0.3, 0)), 0.45),
      sub(pa('base', cloud(10, -128, 30, 20, 6, 0.3, 0)), 0.45),
      sub(tuft('base', [-90, -80], [-100, -52], 3, 28), 0.45),
      ...curls([
        [-80, -108, 11],
        [42, -112, 10],
        [-62, -88, 11],
        [-24, -96, 12],
        [14, -92, 10],
      ]),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg(
        [
          [52, -62],
          [80, -42],
          [84, -7],
        ],
        9,
      ),
      ...leg(
        [
          [10, -50],
          [26, -30],
          [16, -7],
        ],
        9,
      ),
      ...leg(
        [
          [-34, -46],
          [-60, -30],
          [-58, -7],
        ],
        9,
      ),
    ),
    px(
      'head',
      'head',
      6,
      shell,
      ci('second', 86, -92, 35),
      ca('extra', 106, -76, 116, -54, 6.5, 5.5),
      sub(tuft('base', [66, -118], [92, -132], 4, 30), 0.45),
      ...antenna(
        [
          [94, -122],
          [108, -154],
          [100, -184],
          [80, -190],
        ],
        6,
      ),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [86, -98],
      [108, -99],
    ],
    size: 26,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [84, -94],
  mouth: [112, -62],
  center: [-20, -80],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws'],
  hook: 'a heavy curled fleece with a scalloped hem over a stout segmented herd bug',
});

export default {
  provenance: provenance('content/families/plushid/brief.ts', 'P11', 1),
  arts: [plushid, plushdrift, plushfleece],
} satisfies FormArtModule;
