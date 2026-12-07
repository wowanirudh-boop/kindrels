import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { el, form, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'bullfry';
/** Silver-blue body, a pale belly, gold fins and irises, navy back bars. */
const palette = { base: '#5BA6C9', second: '#EEF4F2', accent: '#FFC857', extra: '#23324D' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Scale rows: staggered rows of separate scale edges, each a small arc bulging towards the tail,
 * one interior line per row (each scale is its own subpath).
 */
const scales = (rows: [number, number, number][], n: number, r: number) =>
  rows.map(([x0, x1, y], j) => {
    const step = (x1 - x0) / (n - 1);
    let d = '';
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step + (j % 2 ? step / 2 : 0);
      if (x > x1) continue;
      d += `M${r1(x)} ${r1(y - r)}Q${r1(x - r * 0.9)} ${y} ${r1(x)} ${r1(y + r)}`;
    }
    return lw(d, 0.55);
  });

/** Fin rays: straight lines from a root towards each tip. */
const rays = (root: XY, tips: XY[], w = 0.55) =>
  tips.map(([x, y]) => lw(`M${root[0]} ${root[1]}L${x} ${y}`, w));

/** Bars: navy stripes tapering down from the back. */
const bars = (n: number, area: [number, number, number, number]) =>
  ({ kind: 'stripes', fill: 'extra', n, size: 0.13, angle: -8, area }) as const;

/** A forked, rayed tail fan from the peduncle (x, y) back to x - len. */
function tailFan(x: number, y: number, len: number, h: number): Prim[] {
  const t = x - len;
  return [
    pa('base', `M${x} ${y - 8}L${t} ${y - h}Q${t + len * 0.3} ${y} ${t} ${y + h}L${x} ${y + 8}Z`),
    sub(
      pa(
        'accent',
        `M${t + 2} ${y - h + 4}Q${t + len * 0.22} ${y - h * 0.5} ${t + len * 0.26} ${y - 4}L${t + len * 0.12} ${y - 4}Q${t + 6} ${y - h * 0.5} ${t + 2} ${y - h + 4}Z`,
      ),
      0.4,
    ),
    ...rays(
      [x, y],
      [
        [t + 8, y - h + 8],
        [t + len * 0.3, y],
        [t + 8, y + h - 8],
      ],
    ),
  ];
}

/**
 * A pectoral fin rooted in the flank: a fleshy base lobe over the body, then a gold fan sweeping
 * back from it with a scalloped trailing edge and rays.
 */
function pectoral(x: number, y: number, len: number, spread: number): Prim[] {
  const t = x - len;
  return [
    pa(
      'accent',
      `M${x} ${y - 7}Q${x - len * 0.4} ${y - spread * 0.6} ${t} ${y - spread * 0.42}Q${t - 6} ${y - spread * 0.12} ${t + 3} ${y}Q${t - 3} ${y + spread * 0.25} ${t + len * 0.18} ${y + spread * 0.45}Q${x - len * 0.45} ${y + spread * 0.42} ${x} ${y + 7}Z`,
    ),
    ...rays(
      [x - 10, y],
      [
        [t + 4, y - spread * 0.36],
        [t + 4, y],
        [t + len * 0.22, y + spread * 0.38],
      ],
      0.5,
    ),
  ];
}

/** A small pelvic fin under the belly. */
const pelvic = (x: number, y: number, s: number) =>
  pc(
    'pelvic',
    'wingN',
    2.5,
    pa('accent', `M${x} ${y}L${x - s * 1.6} ${y + s * 1.1}L${x - s * 0.5} ${y + s * 0.4}Z`),
    lw(`M${x - 2} ${y + 2}L${x - s * 1.3} ${y + s * 0.9}`, 0.5),
  );

const bullfry = form({
  id: 'bullfry',
  family,
  plan: 'swimmer',
  batch: 'P01',
  cls: 'xs',
  palette,
  surface: 'glossy',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFan(-52, -76, 50, 44)),
    pc(
      'dorsal',
      'crest',
      2,
      pa('base', 'M8 -126Q-22 -164 -50 -120Z'),
      ...rays(
        [-18, -120],
        [
          [-16, -144],
          [-34, -134],
        ],
      ),
    ),
    pelvic(4, -26, 14),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.36 }, marking: bars(3, [0.12, 0, 0.78, 0.72]) },
      el('base', -6, -76, 58, 60),
      ...scales(
        [
          [-44, 8, -102],
          [-52, 8, -80],
        ],
        4,
        8,
      ),
      lw('M-58 -78Q-20 -66 14 -68', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      { role: 'hook', belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M10 -118C50 -128 92 -116 106 -94L90 -84C74 -66 48 -50 20 -42C4 -66 2 -98 10 -118Z'),
      sub(pa('second', 'M26 -46C58 -50 94 -68 114 -102L106 -104L90 -86C74 -70 50 -60 28 -58Z'), 0.5),
      lw('M18 -114Q2 -80 20 -44', 0.9),
      lw('M30 -108Q20 -88 28 -64', 0.6),
    ),
    px('fin', 'wingN', 3.6, { role: 'feature' }, ...pectoral(22, -64, 72, 48)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [56, -98],
      [76, -100],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [44, -84],
  mouth: [104, -92],
  center: [-10, -72],
  dy: 8,
  motion: motion('swim', 'lunge', 0.5, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a jutting upturned spout jaw under a huge eye',
});

const bullspout = form({
  id: 'bullspout',
  family,
  plan: 'swimmer',
  batch: 'P01',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFan(-84, -74, 31, 38)),
    px(
      'dorsal',
      'crest',
      2,
      { role: 'feature' },
      pa('base', 'M-20 -104L-40 -134L-64 -126L-84 -84L-54 -92Z'),
      ...rays(
        [-38, -100],
        [
          [-40, -128],
          [-60, -122],
          [-76, -94],
        ],
      ),
    ),
    pc(
      'anal',
      'tail1',
      2,
      pa('base', 'M-20 -44L-42 -16L-64 -22L-84 -64L-54 -56Z'),
      ...rays(
        [-38, -48],
        [
          [-42, -20],
          [-62, -26],
        ],
      ),
    ),
    pelvic(10, -42, 14),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.4 }, marking: bars(4, [0.1, 0, 0.74, 0.66]) },
      pa('base', 'M84 -92C64 -108 30 -112 -20 -108C-60 -104 -82 -90 -92 -74C-82 -58 -60 -44 -20 -40C30 -38 64 -50 84 -66Z'),
      ...scales(
        [
          [-60, 20, -96],
          [-66, 20, -80],
          [-56, 14, -64],
        ],
        6,
        7,
      ),
      lw('M-76 -76Q-30 -70 24 -76', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      { role: 'hook', belly: { fill: 'second', depth: 0.32 } },
      pa('base', 'M18 -108C58 -114 98 -102 114 -86L98 -78C82 -62 58 -48 32 -42C14 -60 10 -90 18 -108Z'),
      sub(pa('second', 'M30 -38C66 -40 104 -58 124 -98L112 -102L96 -88C80 -76 56 -66 32 -62Z'), 0.5),
      lw('M26 -104Q12 -76 34 -44', 0.9),
      lw('M38 -98Q28 -80 36 -60', 0.6),
    ),
    px('fin', 'wingN', 3.6, {}, ...pectoral(34, -68, 72, 40)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [70, -90],
      [86, -92],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [62, -80],
  mouth: [118, -94],
  center: [-6, -74],
  dy: 6,
  motion: motion('swim', 'lunge', 0.45, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a long upturned spout jaw on a sleek, flat-backed archer body',
});

const bullarcher = form({
  id: 'bullarcher',
  family,
  plan: 'swimmer',
  batch: 'P01',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('tail', 'tail2', 1, ...tailFan(-86, -84, 32, 50)),
    px(
      'dorsal',
      'crest',
      2,
      { role: 'feature' },
      pa(
        'base',
        'M14 -140L10 -210L-6 -146L-20 -218L-34 -142L-48 -208L-58 -134L-74 -186L-88 -110L-40 -122Z',
      ),
      sub(lf2(10, -206), 0.4),
      sub(lf2(-20, -214), 0.4),
      sub(lf2(-48, -204), 0.4),
      ...rays(
        [-30, -128],
        [
          [8, -196],
          [-18, -204],
          [-46, -194],
          [-70, -178],
        ],
        0.5,
      ),
    ),
    pc(
      'anal',
      'tail1',
      2,
      pa('base', 'M-24 -34L-46 -8L-68 -14L-90 -64L-54 -50Z'),
      ...rays(
        [-42, -38],
        [
          [-46, -12],
          [-66, -18],
        ],
      ),
    ),
    pelvic(0, -30, 16),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.36 }, marking: bars(5, [0.08, 0, 0.74, 0.64]) },
      pa('base', 'M60 -128C40 -152 0 -154 -32 -142C-70 -128 -88 -108 -94 -86C-86 -60 -62 -28 -20 -24C24 -20 56 -40 70 -70Z'),
      ...scales(
        [
          [-62, 14, -122],
          [-72, 14, -102],
          [-70, 14, -82],
          [-58, 6, -62],
        ],
        6,
        8,
      ),
      lw('M-82 -86Q-34 -80 20 -92', 0.6),
    ),
    px(
      'head',
      'head',
      4,
      { role: 'hook', belly: { fill: 'second', depth: 0.25 } },
      pa('base', 'M-2 -146C36 -162 78 -142 102 -112L90 -102C76 -86 52 -70 24 -60C2 -84 -6 -120 -2 -146Z'),
      sub(
        pa('second', 'M12 -72C10 -46 28 -28 58 -32C88 -38 108 -72 120 -122L110 -124L90 -104C74 -88 46 -78 12 -72Z'),
        0.5,
      ),
      lw('M22 -60Q60 -58 96 -92', 0.7),
      lw('M26 -48Q66 -46 104 -84', 0.7),
      lw('M38 -36Q74 -38 108 -70', 0.7),
      lw('M6 -142Q-8 -104 14 -66', 0.9),
      lw('M20 -132Q8 -108 18 -84', 0.6),
    ),
    px('fin', 'wingN', 3.6, {}, ...pectoral(22, -84, 80, 52)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [58, -120],
      [76, -122],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [54, -104],
  mouth: [116, -120],
  center: [-10, -84],
  dy: 4,
  motion: motion('swim', 'lunge', 0.4, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a long jutting spout jaw over a ribbed throat pouch, behind a humped nape',
});

/** A gold spine tip. */
function lf2(x: number, y: number): Prim {
  return pa('accent', `M${x - 5} ${y + 14}L${x} ${y - 2}L${x + 5} ${y + 14}Z`);
}

export default {
  provenance: provenance('content/families/bullfry/brief.ts', 'P01', 1),
  arts: [bullfry, bullspout, bullarcher],
} satisfies FormArtModule;
