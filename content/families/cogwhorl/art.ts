import type { FormArtModule, PaletteSlot, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, lw, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'cogwhorl';
/** Pale rose shell, plum hood and stripes, brass cogs, cream glow. */
const palette = { base: '#E9AEBF', second: '#7C4A76', accent: '#D9A441', extra: '#FFF1DE' };

const r1 = (v: number) => Math.round(v * 10) / 10;
type T = [number, number, number];

/**
 * Brass cog-teeth around the shell keel: a gear rim (centre, radius) from angle a0 to a1 (degrees,
 * 0 = right, -90 = up) with n straight-edged teeth `h` tall. Drawn behind the shell so only the
 * teeth show.
 */
function cogs(cx: number, cy: number, r: number, a0: number, a1: number, n: number, h: number): Prim {
  const d: number[] = [];
  const step = (a1 - a0) / n;
  const P = (a: number, rr: number) => {
    const t = (a * Math.PI) / 180;
    d.push(r1(cx + Math.cos(t) * rr), r1(cy + Math.sin(t) * rr));
  };
  P(a0, r - 6);
  for (let i = 0; i < n; i++) {
    const a = a0 + step * i;
    P(a + step * 0.18, r - 2);
    P(a + step * 0.3, r + h);
    P(a + step * 0.7, r + h);
    P(a + step * 0.82, r - 2);
  }
  P(a1, r - 6);
  P((a0 + a1) / 2, r * 0.4);
  return po('accent', ...d);
}

/** A coiled shell: the outer whorl, inner whorls as nested rings, and the glowing eye-spot. */
function shell(cx: number, cy: number, r: number): Prim[] {
  return [
    ci('base', cx, cy, r),
    sub(ci('base', r1(cx - r * 0.12), r1(cy + r * 0.06), r1(r * 0.66)), 0.55),
    sub(ci('base', r1(cx - r * 0.18), r1(cy + r * 0.08), r1(r * 0.4)), 0.5),
    sub(ci('extra', r1(cx - r * 0.2), r1(cy + r * 0.08), r1(Math.max(9, r * 0.2))), 0.45),
    sub(ci('second', r1(cx - r * 0.2), r1(cy + r * 0.08), r1(Math.max(5.5, r * 0.09))), 0.4),
  ];
}

/** A tentacle: a tube tapering to a curled tip. */
const tentacle = (pts: T[], fill: PaletteSlot = 'base', inner = true): Prim[] => {
  const [x, y, r] = pts[pts.length - 1] as T;
  const t = pa(fill, tube(pts));
  return [inner ? sub(t, 0.45) : t, sub(ci(fill, x, y, r), 0.3)];
};

/** A plum hood over the head, with a fine fold seam. */
/**
 * The hood: the fleshy top of the head, growing back into the shell aperture. (x, y) is the head
 * centre and s its radius; the hood's lower edge sits just above the eyes.
 */
const hood = (x: number, y: number, s: number): Prim[] => {
  const P = (u: number, v: number) => `${r1(x + u * s)} ${r1(y + v * s)}`;
  return [
    sub(
      pa(
        'second',
        `M${P(-1.25, 0.55)}C${P(-1.45, -0.6)} ${P(-0.5, -1.3)} ${P(0.45, -1.12)}C${P(1.05, -1)} ${P(1.25, -0.55)} ${P(1.08, -0.3)}C${P(0.5, -0.42)} ${P(-0.3, -0.4)} ${P(-0.8, 0.6)}Z`,
      ),
      0.55,
    ),
    lw(`M${P(-0.9, -0.55)}Q${P(-0.2, -1.05)} ${P(0.7, -0.82)}`, 0.6),
  ];
};

/** A brass chamber band across the outer whorl at angle a. */
const band = (cx: number, cy: number, r: number, a: number): Prim => {
  const t = (a * Math.PI) / 180;
  return sub(
    ca(
      'accent',
      r1(cx + Math.cos(t) * r * 0.68),
      r1(cy + Math.sin(t) * r * 0.68),
      r1(cx + Math.cos(t) * r * 0.97),
      r1(cy + Math.sin(t) * r * 0.97),
      6,
      7,
    ),
    0.45,
  );
};

const cogwhorl = form({
  id: 'cogwhorl',
  family,
  plan: 'shelled',
  cls: 'xs',
  palette,
  batch: 'P02',
  pieces: [
    pc(
      'beardF',
      'legFF',
      1,
      ...tentacle(
        [
          [62, -66, 7],
          [74, -44, 6],
          [88, -30, 5.5],
          [100, -34, 5],
        ],
        'base',
        false,
      ),
      ...tentacle([
        [44, -64, 7],
        [38, -38, 6],
        [42, -14, 5.5],
        [54, -10, 5],
      ]),
    ),
    px('cogs', 'tail1', 2, { role: 'hook' }, cogs(-30, -104, 72, 150, 395, 5, 16)),
    px(
      'shell',
      'body',
      3,
      { surface: 'glossy', marking: { kind: 'stripes', fill: 'second', n: 4, size: 0.09, angle: -30 } },
      ...shell(-30, -104, 72),
      sub(el('accent', 30, -84, 12, 34, -16), 0.45),
    ),
    pc('head', 'head', 4, el('base', 50, -86, 31, 28, -10), ...hood(50, -86, 30)),
    pc(
      'beard',
      'legFN',
      5,
      ...tentacle(
        [
          [34, -66, 7.5],
          [24, -42, 6.5],
          [22, -18, 6],
          [34, -8, 5.5],
        ],
        'base',
        false,
      ),
      ...tentacle([
        [48, -62, 7.5],
        [50, -36, 6.5],
        [56, -14, 6],
        [70, -10, 5.5],
      ]),
      ...tentacle([
        [62, -64, 7],
        [76, -46, 6],
        [92, -42, 5.5],
        [100, -52, 5],
      ]),
      lw('M34 -62Q46 -56 60 -60', 0.6),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [50, -92],
      [72, -94],
    ],
    size: 26,
    iris: 'second',
  },
  head: [52, -88],
  mouth: [74, -68],
  center: [-26, -100],
  dx: 6,
  dy: 3,
  motion: motion('bob', 'slam', 0.4, 0.03),
  anatomy: ['shell', 'tentacles'],
  hook: 'a coiled rose shell with five brass cog-teeth on its keel',
});

const cogchamber = form({
  id: 'cogchamber',
  family,
  plan: 'shelled',
  cls: 's',
  palette,
  batch: 'P02',
  pieces: [
    pc(
      'beardF',
      'legFF',
      1,
      ...tentacle(
        [
          [66, -72, 7],
          [84, -52, 6],
          [104, -46, 5.5],
          [114, -58, 5],
        ],
        'base',
        false,
      ),
      ...tentacle([
        [48, -66, 7],
        [44, -40, 6],
        [52, -16, 5.5],
        [66, -14, 5],
      ]),
    ),
    px('cogs', 'tail1', 2, { role: 'hook' }, cogs(-30, -108, 74, 140, 405, 9, 14)),
    px(
      'shell',
      'body',
      3,
      { surface: 'glossy', marking: { kind: 'stripes', fill: 'second', n: 5, size: 0.08, angle: -30 } },
      ...shell(-30, -108, 74),
      band(-30, -108, 74, 200),
      band(-30, -108, 74, 250),
      band(-30, -108, 74, 300),
      sub(el('accent', 30, -88, 12, 36, -16), 0.45),
    ),
    pc('head', 'head', 4, el('base', 54, -90, 27, 25, -10), ...hood(54, -90, 27)),
    pc(
      'beard',
      'legFN',
      5,
      ...tentacle(
        [
          [34, -72, 7.5],
          [20, -48, 6.5],
          [16, -22, 6],
          [26, -8, 5.5],
          [40, -10, 5],
        ],
        'base',
        false,
      ),
      ...tentacle([
        [48, -68, 7.5],
        [52, -40, 6.5],
        [62, -18, 6],
        [78, -12, 5.5],
        [88, -20, 5],
      ]),
      ...tentacle([
        [62, -72, 7],
        [80, -56, 6],
        [100, -56, 5.5],
        [112, -70, 5],
        [106, -82, 5],
      ]),
      lw('M34 -68Q46 -62 60 -66', 0.6),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [54, -96],
      [72, -98],
    ],
    size: 22,
    iris: 'second',
  },
  head: [54, -94],
  mouth: [76, -74],
  center: [-30, -108],
  dx: 4,
  motion: motion('bob', 'slam', 0.35, 0.03),
  anatomy: ['shell', 'tentacles'],
  hook: 'a coiled rose shell ringed with brass cog-teeth and brass chamber bands',
});

/** The halo: a brass ring arc standing behind the shell, studded with pale beads. */
function halo(cx: number, cy: number, r: number): Prim[] {
  const pts: T[] = [];
  for (let a = 170; a <= 370; a += 12.5) {
    const t = (a * Math.PI) / 180;
    pts.push([r1(cx + Math.cos(t) * r), r1(cy + Math.sin(t) * r), 6]);
  }
  const out: Prim[] = [pa('accent', tube(pts))];
  for (const a of [195, 232, 270, 308, 345]) {
    const t = (a * Math.PI) / 180;
    out.push(sub(ci('extra', r1(cx + Math.cos(t) * r), r1(cy + Math.sin(t) * r), 8), 0.45));
  }
  return out;
}

const cogoracle = form({
  id: 'cogoracle',
  family,
  plan: 'shelled',
  cls: 'm',
  palette,
  batch: 'P02',
  pieces: [
    px('halo', 'crest', 0, { role: 'feature' }, ...halo(-26, -120, 92)),
    pc(
      'beardF',
      'legFF',
      1,
      ...tentacle(
        [
          [66, -80, 7],
          [88, -70, 6],
          [110, -78, 5.5],
          [118, -96, 5],
        ],
        'base',
        false,
      ),
      ...tentacle([
        [48, -72, 7],
        [42, -44, 6],
        [50, -18, 5.5],
        [64, -14, 5],
      ]),
    ),
    px('cogs', 'tail1', 2, { role: 'hook' }, cogs(-26, -120, 68, 140, 405, 9, 13)),
    px(
      'shell',
      'body',
      3,
      { surface: 'glossy', marking: { kind: 'stripes', fill: 'second', n: 5, size: 0.08, angle: -30 } },
      ...shell(-26, -120, 68),
      band(-26, -120, 68, 200),
      band(-26, -120, 68, 250),
      band(-26, -120, 68, 300),
      sub(el('accent', 28, -100, 11, 32, -16), 0.45),
    ),
    pc('head', 'head', 4, el('base', 52, -102, 24, 22, -10), ...hood(52, -102, 24)),
    pc(
      'beard',
      'legFN',
      5,
      ...tentacle(
        [
          [32, -80, 8],
          [16, -56, 7],
          [10, -28, 6.5],
          [20, -8, 6],
          [36, -8, 5.5],
        ],
        'base',
        false,
      ),
      ...tentacle([
        [46, -76, 8],
        [50, -48, 7],
        [60, -22, 6.5],
        [78, -12, 6],
        [90, -20, 5.5],
      ]),
      ...tentacle([
        [60, -80, 7.5],
        [80, -66, 6.5],
        [100, -70, 6],
        [110, -88, 5.5],
        [102, -102, 5],
      ]),
      lw('M32 -76Q44 -70 58 -74', 0.6),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [52, -106],
      [68, -108],
    ],
    size: 19,
    iris: 'second',
  },
  head: [52, -104],
  mouth: [74, -84],
  center: [-30, -118],
  dx: 4,
  motion: motion('hover', 'slam', 0.3, 0.025),
  anatomy: ['shell', 'tentacles'],
  hook: 'a cog-ringed rose shell under a symmetric brass halo',
});

export default {
  provenance: provenance('content/families/cogwhorl/brief.ts', 'P02', 1),
  arts: [cogwhorl, cogchamber, cogoracle],
} satisfies FormArtModule;
