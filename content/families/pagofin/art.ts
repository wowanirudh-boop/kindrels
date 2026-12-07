import type { FormArtModule } from '../../../src/contracts/art';
import { el, form, lw, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'pagofin';
/** Ghost-white clear-blooded skin, ice-blue fin membranes, pale cyan hex ice, slate spines and teeth line. */
const palette = { base: '#E4ECEF', second: '#86B8D0', accent: '#CDF3FF', extra: '#2E4A5E' };
type XY = [number, number];
const r = (v: number) => Math.round(v);

/** A flat hexagon of ice centred at (x, y), radius s, as a sub-part. */
const hex = (x: number, y: number, s: number) => {
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const t = (Math.PI / 3) * i + Math.PI / 6;
    pts.push(r(x + Math.cos(t) * s), r(y + Math.sin(t) * s));
  }
  return sub(po('accent', ...pts), 0.4);
};

/**
 * A spiny fan fin from a root (a, b) out through spine tips; the membrane between tips is scalloped
 * back by `cut`, a spine line runs to every tip, and `cells` places hex ice facets on the membrane.
 */
function fan(a: XY, b: XY, tips: XY[], cut: number, cells: [number, number, number][] = []) {
  const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const t0 = tips[0] as XY;
  let d = `M${a[0]} ${a[1]}L${t0[0]} ${t0[1]}`;
  for (let i = 1; i < tips.length; i++) {
    const p = tips[i - 1] as XY;
    const q = tips[i] as XY;
    const nx = (p[0] + q[0]) / 2;
    const ny = (p[1] + q[1]) / 2;
    d += `Q${r(nx + (m[0] - nx) * cut)} ${r(ny + (m[1] - ny) * cut)} ${q[0]} ${q[1]}`;
  }
  const out = [pa('second', `${d}L${b[0]} ${b[1]}Z`)];
  for (const [x, y, s] of cells) out.push(hex(x, y, s));
  for (const [x, y] of tips)
    out.push(lw(`M${r(m[0])} ${r(m[1])}L${r(m[0] + (x - m[0]) * 0.92)} ${r(m[1] + (y - m[1]) * 0.92)}`, 0.6));
  return out;
}

/** A row of fine teeth along a jaw line: a zigzag interior line. */
function teeth(x0: number, y0: number, x1: number, y1: number, n: number, h: number) {
  let d = `M${x0} ${y0}`;
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = y0 + ((y1 - y0) * i) / n;
    d += `L${r(x - (x1 - x0) / n / 2)} ${r(y - (y1 - y0) / n / 2 + h)}L${r(x)} ${r(y)}`;
  }
  return lw(d, 0.6);
}

const pagofin = form({
  id: 'pagofin',
  family,
  batch: 'T23c',
  plan: 'swimmer',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'tail',
      'tail2',
      1,
      ...fan(
        [-74, -132],
        [-86, -118],
        [
          [-98, -176],
          [-124, -168],
          [-138, -144],
          [-134, -118],
        ],
        0.3,
      ),
    ),
    pc(
      'dorsal',
      'crest',
      2,
      ...fan(
        [10, -124],
        [-22, -118],
        [
          [4, -160],
          [-14, -164],
          [-32, -150],
        ],
        0.35,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'gel', belly: { fill: 'second', depth: 0.18 } },
      pa(
        'base',
        tube([
          [-80, -126, 10],
          [-54, -104, 18],
          [-16, -90, 28],
          [26, -94, 34],
        ]),
      ),
      el('base', 48, -100, 44, 36),
      pa('base', 'M76 -118L122 -110Q130 -102 122 -94L80 -86Z'),
      teeth(82, -100, 122, -102, 4, 6),
      lw('M30 -128Q20 -100 32 -72', 0.8),
    ),
    pc(
      'fin',
      'wingN',
      4,
      ...fan(
        [32, -96],
        [36, -80],
        [
          [-6, -66],
          [-10, -46],
          [8, -34],
        ],
        0.3,
        [[12, -64, 7]],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [54, -114],
      [72, -116],
    ],
    size: 32,
    iris: 'extra',
  },
  head: [56, -104],
  mouth: [110, -98],
  center: [0, -100],
  motion: motion('swim', 'lunge', 0.5, 0.04),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'clear ice-blue fan fins whose membranes freeze into hexagonal facets',
  k: 0.9,
  dx: 4,
});

const pagofloe = form({
  id: 'pagofloe',
  family,
  batch: 'T23c',
  plan: 'swimmer',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'tail',
      'tail2',
      1,
      ...fan(
        [-108, -96],
        [-108, -84],
        [
          [-132, -126],
          [-150, -110],
          [-152, -78],
          [-136, -56],
        ],
        0.3,
      ),
    ),
    pc(
      'dorsal2',
      'tail1',
      2,
      ...fan(
        [-14, -122],
        [-96, -100],
        [
          [-22, -146],
          [-50, -144],
          [-78, -130],
          [-100, -112],
        ],
        0.3,
      ),
    ),
    pc(
      'dorsal',
      'crest',
      2,
      ...fan(
        [36, -128],
        [4, -124],
        [
          [22, -186],
          [0, -190],
          [-18, -168],
        ],
        0.3,
        [[8, -156, 8]],
      ),
    ),
    pc(
      'jaw',
      'head',
      2,
      pa('base', 'M64 -96L132 -78Q136 -70 128 -70L60 -82Z'),
      teeth(70, -90, 128, -76, 5, -6),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'gel', belly: { fill: 'second', depth: 0.2 } },
      pa(
        'base',
        tube([
          [-110, -90, 9],
          [-70, -96, 18],
          [-20, -104, 26],
          [30, -108, 30],
          [62, -108, 26],
        ]),
      ),
      lw('M40 -132Q30 -108 40 -84', 0.8),
    ),
    pc(
      'snout',
      'head',
      4,
      pa('base', 'M56 -132Q96 -126 140 -108Q142 -98 134 -96L64 -94Q54 -110 56 -132Z'),
      teeth(70, -98, 134, -98, 6, 6),
    ),
    pc(
      'fin',
      'wingN',
      4,
      ...fan(
        [42, -100],
        [46, -86],
        [
          [-10, -88],
          [-30, -70],
          [-26, -48],
          [0, -50],
        ],
        0.3,
        [[0, -70, 8]],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -116],
      [86, -118],
    ],
    size: 26,
    lid: 0.3,
    iris: 'extra',
  },
  head: [70, -116],
  mouth: [120, -96],
  center: [-10, -104],
  motion: motion('swim', 'lunge', 0.55, 0.035),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'clear ice-blue fan fins whose membranes freeze into hexagonal facets',
  k: 0.82,
  dx: 4,
});

const pagorime = form({
  id: 'pagorime',
  family,
  batch: 'T23c',
  plan: 'swimmer',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'tail',
      'tail2',
      1,
      ...fan(
        [-100, -84],
        [-100, -66],
        [
          [-126, -116],
          [-148, -96],
          [-150, -62],
          [-132, -36],
        ],
        0.3,
      ),
    ),
    px(
      'sail2',
      'tail1',
      2,
      { role: 'hook' },
      ...fan(
        [-6, -118],
        [-92, -92],
        [
          [-16, -196],
          [-46, -204],
          [-76, -180],
          [-100, -130],
        ],
        0.25,
        [
          [-40, -162, 10],
          [-62, -150, 9],
          [-30, -138, 8],
        ],
      ),
    ),
    px(
      'sail',
      'crest',
      2,
      { role: 'hook' },
      ...fan(
        [50, -124],
        [6, -120],
        [
          [44, -224],
          [22, -240],
          [0, -226],
          [-12, -186],
        ],
        0.25,
        [
          [22, -200, 11],
          [26, -164, 10],
          [4, -150, 8],
        ],
      ),
    ),
    pc(
      'horns',
      'head',
      1,
      pa('extra', 'M64 -118Q62 -146 56 -166Q76 -150 80 -120Z'),
      pa('extra', 'M84 -116Q84 -140 82 -160Q100 -142 98 -114Z'),
    ),
    pc(
      'jaw',
      'head',
      2,
      pa('base', 'M70 -84L136 -50Q140 -40 130 -40L62 -66Z'),
      teeth(76, -76, 132, -48, 5, -6),
    ),
    px(
      'body',
      'body',
      3,
      { surface: 'gel', belly: { fill: 'second', depth: 0.2 } },
      pa(
        'base',
        tube([
          [-102, -76, 11],
          [-64, -82, 28],
          [-10, -90, 44],
          [40, -94, 46],
          [70, -96, 38],
        ]),
      ),
      lw('M46 -132Q34 -100 46 -64', 0.8),
    ),
    pc(
      'snout',
      'head',
      4,
      pa('base', 'M60 -128Q104 -120 146 -94Q148 -84 140 -82L70 -82Q56 -100 60 -128Z'),
      teeth(76, -86, 140, -84, 6, 6),
    ),
    pc(
      'fin',
      'wingN',
      4,
      ...fan(
        [48, -84],
        [54, -66],
        [
          [-14, -72],
          [-34, -46],
          [-26, -14],
          [6, -16],
          [26, -34],
        ],
        0.3,
        [
          [-4, -50, 9],
          [16, -38, 8],
        ],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [74, -110],
      [90, -112],
    ],
    size: 28,
    lid: 0.45,
    iris: 'extra',
  },
  head: [78, -108],
  mouth: [126, -76],
  center: [-6, -96],
  motion: motion('swim', 'slam', 0.35, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws', 'horns'],
  hook: 'two tall sail fins of hexagonal ice raised along the back',
  k: 0.79,
  dx: 2,
  dy: 0,
});

export default {
  provenance: provenance('content/families/pagofin/brief.ts', 'T23c', 2),
  arts: [pagofin, pagofloe, pagorime],
} satisfies FormArtModule;
