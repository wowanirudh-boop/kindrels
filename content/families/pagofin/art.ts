import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'pagofin';
/** Pale ice-blue body, slate-blue flippers and saddle, white frost facets, dark nose and nails. */
const palette = { base: '#BFE0EE', second: '#46688A', accent: '#EAF8FF', extra: '#25364C' };
const r = (v: number) => Math.round(v * 10) / 10;

/**
 * A frost plate: a flat hexagon lying on the back contour (squashed across the back, turned to the
 * back's slope `ang`), with two facet seams. Plates overlap front over back into a crust.
 */
function plate(x: number, y: number, s: number, ang: number, seams = true, lift = 6) {
  const a = (ang * Math.PI) / 180;
  const cx = r(x + Math.sin(a) * lift);
  const cy = r(y - Math.cos(a) * lift);
  const T = (u: number, v: number) => [
    r(cx + u * Math.cos(a) - v * Math.sin(a)),
    r(cy + u * Math.sin(a) + v * Math.cos(a)),
  ];
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const t = (60 * i * Math.PI) / 180;
    pts.push(...T(Math.cos(t) * s, Math.sin(t) * s * 0.5));
  }
  const out = [sub(po('accent', ...pts), 0.4)];
  if (seams) {
    const [x0, y0] = T(-s * 0.5, -s * 0.43);
    const [x1, y1] = T(0, 0);
    const [x2, y2] = T(s * 0.5, -s * 0.43);
    out.push(lw(`M${x0} ${y0}L${x1} ${y1}L${x2} ${y2}`, 0.5));
  }
  return out;
}

/** A short faceted ice spike rising from the nape (the frosted mane), with a ridge seam. */
const spike = (x: number, y: number, h: number, lean: number) => [
  sub(
    po('accent', x - 7, y, x + 7, y, x + 4 + lean, y - h * 0.75, x + lean, y - h, x - 4 + lean, y - h * 0.8),
    0.45,
  ),
  lw(`M${x + 1} ${y - 3}L${r(x + lean)} ${r(y - h * 0.9)}`, 0.5),
];

/** A flipper: a long leaf with digit seams and small dark nails at its tip. */
function flipper(x1: number, y1: number, x2: number, y2: number, w: number, bend: number, nails = true) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const out = [
    lf('second', x1, y1, x2, y2, w, bend),
    lw(`M${r(x1 + dx * 0.3)} ${r(y1 + dy * 0.3)}L${r(x1 + dx * 0.82 - w * 0.12)} ${r(y1 + dy * 0.82)}`, 0.6),
  ];
  if (nails) {
    const a = (Math.atan2(dy, dx) * 180) / Math.PI;
    out.push(
      ...claws(
        'extra',
        [
          [r(x1 + dx * 0.8), r(y1 + dy * 0.8 - 4)],
          [r(x1 + dx * 0.72), r(y1 + dy * 0.72 + 2)],
        ],
        11,
        a,
        0.2,
      ),
    );
  }
  return out;
}

/** Fanned hind flippers at the tail. */
const hind = (x: number, y: number, len: number, w: number) => [
  ...flipper(x, y, x - len, y - len * 0.55, w, 4, false),
  ...flipper(x, y + 2, x - len, y + len * 0.4, w * 0.9, -4, false),
];

/** A seal muzzle: two round whisker pads, a dark nose on top and a mouth seam. */
const snout = (x: number, y: number, s: number, fill: 'base' | 'accent' = 'base') => [
  sub(el(fill, x, y + s * 0.2, s, s * 0.72, -8), 0.5),
  sub(el('extra', r(x + s * 0.55), r(y - s * 0.5), Math.max(7, s * 0.38), Math.max(5.5, s * 0.27), -8), 0.4),
  lw(
    `M${r(x + s * 0.2)} ${r(y - s * 0.25)}Q${r(x + s * 0.1)} ${r(y + s * 0.4)} ${r(x - s * 0.1)} ${r(y + s * 0.55)}`,
    0.6,
  ),
  lw(
    `M${r(x + s * 0.9)} ${r(y + s * 0.5)}Q${r(x + s * 0.4)} ${r(y + s * 0.95)} ${r(x - s * 0.5)} ${r(y + s * 0.75)}`,
    0.7,
  ),
];

const pagofin = form({
  id: 'pagofin',
  family,
  batch: 'P11',
  plan: 'pinniped',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(18, -30, 50, -6, 20, 4)),
    pc('tail', 'tail1', 2, ...hind(-86, -26, 34, 20)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'accent', depth: 0.14 } },
      pa(
        'base',
        tube([
          [-92, -26, 16],
          [-60, -40, 38],
          [-14, -54, 50],
          [26, -76, 44],
          [46, -104, 32],
        ]),
      ),
      sub(tuft('base', [-70, -72], [-96, -84], 3, 26), 0.45),
      sub(tuft('base', [-30, -96], [-44, -118], 3, 30), 0.45),
      sub(tuft('base', [30, -48], [52, -36], 3, 24), 0.45),
      sub(tuft('base', [-84, -36], [-104, -50], 3, 22), 0.45),
      sub(tuft('base', [10, -86], [-6, -100], 3, 22), 0.45),
      lw('M-60 -40Q-50 -30 -36 -30', 0.6),
    ),
    px(
      'frost',
      'crest',
      4,
      { role: 'hook' },
      ...plate(-50, -86, 16, -30),
      ...plate(-24, -100, 18, -24),
      ...plate(2, -112, 16, -32, false),
    ),
    pc('flipper', 'legFN', 5, ...flipper(30, -52, 76, -10, 26, 6)),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      ci('base', 60, -122, 40),
      sub(tuft('base', [36, -156], [40, -176], 3, 26), 0.45),
      ...snout(96, -108, 20),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [56, -128],
      [84, -130],
    ],
    size: 30,
    iris: 'second',
  },
  head: [60, -122],
  mouth: [104, -96],
  center: [-14, -54],
  dy: 2,
  motion: motion('breathe', 'slam', 0.4, 0.04),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'a small crust of flat hexagonal frost plates on the shoulders of a fluffy seal pup',
});

/** The harp saddle: a slate crescent band along the back. */
const saddle = (d: string) => mk(pa('second', d));

const pagofloe = form({
  id: 'pagofloe',
  family,
  batch: 'P11',
  plan: 'pinniped',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(30, -40, 66, -6, 22, 4)),
    pc('tail', 'tail1', 2, ...hind(-100, -20, 32, 20)),
    px(
      'body',
      'body',
      3,
      {},
      pa(
        'base',
        tube([
          [-104, -20, 12],
          [-70, -32, 30],
          [-20, -48, 42],
          [24, -80, 38],
          [44, -118, 28],
        ]),
      ),
      lw('M30 -96Q40 -84 52 -82', 0.7),
      lw('M24 -76Q36 -66 50 -66', 0.7),
      lw('M-80 -26Q-40 -20 4 -30', 0.6),
      lw('M-40 -42Q-34 -56 -40 -66', 0.6),
      saddle('M-96 -34Q-60 -84 -10 -92Q26 -100 34 -126Q50 -112 36 -88Q10 -56 -40 -58Q-72 -50 -96 -34Z'),
    ),
    px(
      'frost',
      'crest',
      4,
      { role: 'hook' },
      ...plate(-84, -48, 15, -24, true, 7),
      ...plate(-60, -64, 17, -28, true, 7),
      ...plate(-34, -80, 18, -30, true, 7),
      ...plate(-8, -94, 18, -36, true, 7),
      ...plate(14, -110, 16, -48, false, 7),
    ),
    pc('flipper', 'legFN', 5, ...flipper(42, -58, 92, -10, 26, 6)),
    pc('head', 'head', 6, ci('base', 64, -142, 32), ...snout(94, -130, 18)),
  ],
  eyes: {
    style: 'wide',
    at: [
      [62, -148],
      [84, -150],
    ],
    size: 24,
    iris: 'second',
  },
  head: [64, -142],
  mouth: [100, -118],
  center: [-20, -48],
  k: 0.96,
  dx: 6,
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['fins', 'jaws', 'tail'],
  hook: 'a crust of flat hexagonal frost plates along a slate harp-shaped saddle on a sleek seal',
});

/** A faceted ice tusk: a long tapering hexagonal prism with a ridge seam and a growth ring. */
const tusk = (x: number, y: number, len: number, w: number, lean: number) => [
  sub(
    po(
      'accent',
      x - w,
      y,
      x + w,
      y,
      x + w * 0.6 + lean,
      y + len * 0.7,
      x + lean * 1.3,
      y + len,
      x - w * 0.6 + lean,
      y + len * 0.7,
    ),
    0.5,
  ),
  lw(`M${x} ${y + 2}L${r(x + lean * 1.2)} ${r(y + len * 0.92)}`, 0.5),
];

const pagorime = form({
  id: 'pagorime',
  family,
  batch: 'P11',
  plan: 'pinniped',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc('flipperF', 'legFF', 1, ...flipper(24, -42, 62, -6, 26, 4)),
    pc('tail', 'tail1', 2, ...hind(-96, -22, 30, 22)),
    px(
      'body',
      'body',
      3,
      {},
      pa(
        'base',
        tube([
          [-100, -22, 14],
          [-66, -38, 40],
          [-16, -58, 56],
          [26, -86, 52],
          [42, -114, 40],
        ]),
      ),
      saddle('M-90 -40Q-56 -100 -4 -112Q24 -118 30 -140Q46 -124 34 -100Q8 -72 -40 -70Q-68 -60 -90 -40Z'),
      lw('M-30 -40Q-20 -60 -24 -84', 0.7),
      lw('M0 -46Q12 -70 6 -96', 0.7),
    ),
    px(
      'frost',
      'crest',
      4,
      { role: 'hook' },
      ...plate(-82, -62, 14, -28),
      ...plate(-58, -80, 16, -30),
      ...plate(-32, -98, 17, -30),
      ...plate(-6, -112, 17, -36, false),
      ...spike(10, -124, 30, -8),
      ...spike(24, -138, 34, -6),
      ...spike(38, -152, 30, -4),
    ),
    pc('flipper', 'legFN', 5, ...flipper(40, -60, 94, -10, 30, 6)),
    pc(
      'head',
      'head',
      6,
      ci('base', 68, -134, 34),
      ...snout(98, -118, 24),
      sub(el('base', 82, -112, 16, 14), 0.45),
    ),
    px('tusks', 'jaw', 7, { role: 'feature' }, ...tusk(90, -104, 70, 7.5, 6), ...tusk(108, -104, 66, 7, 10)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [62, -142],
      [84, -144],
    ],
    size: 22,
    iris: 'second',
  },
  head: [68, -134],
  mouth: [110, -104],
  center: [-16, -58],
  k: 0.95,
  dx: 4,
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'jaws', 'tail', 'horns'],
  hook: 'faceted ice tusks, a mane of short ice spikes and a frost-plate crust on a heavy walrus-like bull',
});

export default {
  provenance: provenance('content/families/pagofin/brief.ts', 'P11', 1),
  arts: [pagofin, pagofloe, pagorime],
} satisfies FormArtModule;
