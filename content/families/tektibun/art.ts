import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, limb, lw, motion, pa, pc, po, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'tektibun';
const batch = 'T23d';
/** Night-indigo crust quills, cream face and belly, molten orange seams and crest, deep navy pits and nose. */
const palette = { base: '#2F3A66', second: '#F2E6D8', accent: '#FF8A3A', extra: '#1E2240' };
type XY = [number, number];
const r = (v: number) => Math.round(v * 10) / 10;

/**
 * The quill mantle: a spiky dome over the back, from angle a0 (front) to a1 (rear), degrees
 * counter-clockwise from facing right. The mantle is molten orange underneath; crust plates of
 * quills lie over it with a gap between them, so the seams glow. Each plate ends in `per` quills
 * `len` long, leaning `sweep` degrees towards the rear. `pits` adds a crater pit to each plate.
 */
function mantle(
  c: XY,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  plates: number,
  per: number,
  len: number,
  sweep: number,
  gap = 5,
  pits = true,
): Prim[] {
  const P = (a: number, k: number, l = 0): string => {
    const t = (a * Math.PI) / 180;
    return `${r(c[0] + Math.cos(t) * (rx * k + l))} ${r(c[1] - Math.sin(t) * (ry * k + l))}`;
  };
  const edge = (b0: number, b1: number, n: number): string[] => {
    const out: string[] = [P(b0, 1)];
    const step = (b1 - b0) / n;
    for (let i = 0; i < n; i++) {
      out.push(P(b0 + step * (i + 0.5) + sweep, 1, len * (0.75 + 0.25 * Math.sin((Math.PI * (i + 0.5)) / n))));
      out.push(P(b0 + step * (i + 1), 1));
    }
    return out;
  };
  const all = edge(a0, a1, plates * per);
  const out: Prim[] = [pa('accent', `M${P(a1, 0.2)}L${P(a0, 0.2)}L${all.join('L')}Z`)];
  const span = (a1 - a0) / plates;
  for (let i = 0; i < plates; i++) {
    const b0 = a0 + span * i + (i ? gap / 2 : 0);
    const b1 = a0 + span * (i + 1) - (i < plates - 1 ? gap / 2 : 0);
    const e = edge(b0, b1, per);
    out.push(sub(pa('base', `M${P(b1, 0.36)}L${P(b0, 0.36)}L${e.join('L')}Z`), 0.5));
    if (pits) {
      const m = ((b0 + b1) / 2) * (Math.PI / 180);
      out.push(sub(ci('extra', r(c[0] + Math.cos(m) * rx * 0.72), r(c[1] - Math.sin(m) * ry * 0.72), 6), 0.4));
    }
  }
  return out;
}

/** A hedgehog face: cream cheek, tapering snout and a dark nose button, with a mouth seam. */
function face(c: XY, rx: number, ry: number, tip: XY, nose: number): Prim[] {
  return [
    el('second', c[0], c[1], rx, ry),
    sub(pa('second', `M${r(c[0] + rx * 0.3)} ${r(c[1] - ry * 0.75)}Q${r(tip[0] - 8)} ${r(tip[1] - nose * 0.9)} ${tip[0]} ${tip[1]}Q${r(tip[0] - 8)} ${r(tip[1] + nose * 1.2)} ${r(c[0] + rx * 0.3)} ${r(c[1] + ry * 0.7)}Z`), 0.5),
    sub(ci('extra', tip[0], tip[1], nose), 0.4),
    lw(`M${r(tip[0] - nose * 1.4)} ${r(tip[1] + nose * 0.9)}Q${r(tip[0] - nose * 3.4)} ${r(tip[1] + nose * 1.9)} ${r(c[0] + rx * 0.45)} ${r(c[1] + ry * 0.35)}`, 0.7),
  ];
}

/** A small rounded hedgehog ear. */
const ear = (x: number, y: number, s: number) => [el('second', x, y, r(11 * s), r(12 * s), -20), sub(el('extra', r(x + 1), r(y + 2), r(5.5 * s), r(6.5 * s), -20), 0.4)];

/** The comet crest: swept forehead quills glowing molten, a pale-hot core in the middle lock. */
function crest(base: XY, tip: XY, w: number): Prim[] {
  const mid: XY = [r(base[0] + (tip[0] - base[0]) * 0.15), r(base[1] + (tip[1] - base[1]) * 0.15)];
  return [tuft('accent', base, tip, 3, w), sub(lf('second', mid[0], mid[1], r(base[0] + (tip[0] - base[0]) * 0.72), r(base[1] + (tip[1] - base[1]) * 0.72), r(w * 0.3), 0), 0.4)];
}

/** A short hedgehog leg with a dark clawed paw. */
const leg = (hip: XY, ankle: XY, t: number, ground?: number) =>
  limb({
    hip,
    knee: [r((hip[0] + ankle[0]) / 2 + 3), r((hip[1] + ankle[1]) / 2)],
    ankle,
    thigh: t,
    shin: r(t * 0.8),
    fill: 'second',
    foot: 'paw',
    footFill: 'extra',
    toes: 3,
    claws: 'second',
    footLen: r(t * 2.4),
    ...(ground === undefined ? {} : { ground }),
  });

const tektibun = form({
  id: 'tektibun',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'stone',
  pieces: [
    pc('legsF', 'legBN', 1, ...leg([-30, -36], [-34, -12], 13)),
    px('body', 'body', 2, {}, el('second', 10, -62, 76, 56)),
    px('quills', 'body', 3, { role: 'hook' }, ...mantle([-8, -82], 78, 72, 62, 228, 5, 2, 24, 6)),
    px('crest', 'crest', 4, { role: 'feature' }, ...crest([34, -146], [-22, -196], 30)),
    px('head', 'head', 5, {}, ...ear(40, -104, 1), ...face([62, -64], 38, 32, [112, -54], 9)),
    pc('legs', 'legFN', 6, ...leg([54, -36], [60, -12], 13)),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -82],
      [86, -84],
    ],
    size: 20,
  },
  head: [62, -70],
  mouth: [108, -48],
  center: [0, -82],
  k: 1,
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'a hoglet curled under a dome of pitted indigo crust quills split by molten seams, a comet crest on its brow',
  batch,
});

const tektiflare = form({
  id: 'tektiflare',
  family,
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'stone',
  pieces: [
    pc('legsF', 'legBN', 1, ...leg([-56, -48], [-78, -12], 15), ...leg([80, -46], [104, -12], 14)),
    px('body', 'body', 2, {}, el('second', 10, -66, 104, 44, 0)),
    px('quills', 'body', 3, { role: 'hook' }, ...mantle([-14, -74], 108, 58, 28, 196, 6, 2, 34, 16)),
    px('crest', 'crest', 4, { role: 'feature' }, ...crest([76, -116], [-6, -178], 34)),
    px('head', 'head', 5, {}, ...ear(80, -100, 1.1), ...face([102, -76], 38, 30, [156, -64], 10)),
    pc('legs', 'legFN', 6, ...leg([-36, -44], [-28, -12], 16), ...leg([62, -44], [52, -12], 15)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [114, -92],
      [128, -94],
    ],
    size: 22,
  },
  head: [102, -80],
  mouth: [150, -56],
  center: [-10, -74],
  k: 0.82,
  dx: -8,
  motion: motion('bob', 'pounce', 0.5, 0.04),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'charging low on four legs, its crust quills swept back like a comet trail and the molten crest streaming off its brow',
  batch,
});

const tektiforge = form({
  id: 'tektiforge',
  family,
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'metal',
  pieces: [
    pc('legsF', 'legBN', 1, ...leg([-46, -40], [-58, -12], 17)),
    px('body', 'body', 2, {}, el('second', 20, -60, 74, 48)),
    px('quills', 'body', 3, { role: 'hook' }, ...mantle([-6, -104], 84, 76, 18, 250, 7, 2, 40, 0, 4, false)),
    px('crest', 'crest', 4, { role: 'feature' }, ...crest([50, -150], [74, -204], 28)),
    px('head', 'head', 5, {}, ...face([66, -50], 34, 30, [104, -26], 9), po('base', 34, -84, 94, -74, 92, -60, 40, -64)),
    pc('legs', 'legFN', 6, ...leg([-20, -38], [-24, -12], 18), ...leg([66, -30], [72, -12], 16)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [70, -60],
      [84, -58],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [66, -52],
  mouth: [100, -22],
  center: [-6, -104],
  k: 0.92,
  motion: motion('bob', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'claws', 'tail'],
  hook: 'braced on its feet, head tucked under an iron brow, every forged quill bristling out into a spiked star, ember tips on its brow quills',
  batch,
});

export default {
  provenance: provenance('content/families/tektibun/brief.ts', 'T23d', 2),
  arts: [tektibun, tektiflare, tektiforge],
} satisfies FormArtModule;
