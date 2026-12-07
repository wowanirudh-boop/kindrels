import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'poxpuff';
/** Acid chartreuse cap, pale cream flesh, violet spores, dark olive warts and pore rim. */
const palette = { base: '#A9C23F', second: '#F0E6C4', accent: '#8E4FBF', extra: '#5C6A1C' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Conical warts standing on the cap: chartreuse cones with dark olive tips. */
const warts = (pts: [number, number, number, number][]) =>
  pts.flatMap(([x, y, r, a]) => {
    const t = (a * Math.PI) / 180;
    const tx = r1(x + Math.cos(t) * r * 1.5);
    const ty = r1(y + Math.sin(t) * r * 1.5);
    return [sub(lf('base', x, y, tx, ty, r * 1.4, 0), 0.45)];
  });

/** Dark pores dotted over the cap. */
const pores = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => sub(el('extra', x, y, r, r * 0.85), 0.4));

/**
 * The spore puff: the cap's pore (a dark rim with a violet throat) and a violet cloud of spore
 * bubbles rising from it, each bubble touching the next.
 */
function puff(x: number, y: number, s: number, lean = 1) {
  return [
    sub(el('extra', x, y, s * 0.9, s * 0.42), 0.5),
    sub(el('accent', x, y - s * 0.05, s * 0.55, s * 0.28), 0.4),
    sub(ci('accent', r1(x + lean * s * 0.75), r1(y - s * 0.95), s * 0.5), 0.45),
    sub(ci('accent', r1(x - lean * s * 0.7), r1(y - s * 0.85), s * 0.48), 0.45),
    sub(ci('accent', x, r1(y - s * 1.15), s * 0.66), 0.45),
    sub(ci('accent', r1(x + lean * s * 1.35), r1(y - s * 1.7), s * 0.3), 0.45),
  ];
}

/** A poison drip hanging from the cap rim. */
const drip = (x: number, y: number, s: number) =>
  sub(
    pa(
      'accent',
      `M${x - s * 0.45} ${y}Q${x - s * 0.6} ${y + s * 1.2} ${x} ${y + s * 1.5}Q${x + s * 0.6} ${y + s * 1.2} ${x + s * 0.45} ${y}Z`,
    ),
    0.45,
  );

/** Stubby feet with two toe seams each. */
const feet = (pts: [number, number, number][]) =>
  pts.flatMap(([x, w, h]) => [
    sub(el('second', x, -h / 2, w, h / 2), 0.5),
    lw(
      `M${r1(x + w * 0.4)} ${r1(-h * 0.92)}Q${r1(x + w * 0.47)} ${r1(-h * 0.5)} ${r1(x + w * 0.43)} -1`,
      0.6,
    ),
    lw(
      `M${r1(x + w * 0.02)} ${r1(-h * 0.98)}Q${r1(x + w * 0.09)} ${r1(-h * 0.5)} ${r1(x + w * 0.05)} -1`,
      0.6,
    ),
  ]);

/** A nub arm with two finger seams at the tip. */
const nub = (x: number, y: number, len: number, w: number, deg: number) => {
  const t = (deg * Math.PI) / 180;
  const tx = r1(x + Math.cos(t) * len);
  const ty = r1(y + Math.sin(t) * len);
  return [
    ca('second', x, y, tx, ty, w, w * 0.9),
    lw(`M${r1(tx - w * 0.5)} ${r1(ty + w * 0.2)}L${r1(tx - w * 0.1)} ${r1(ty + w * 0.85)}`, 0.6),
  ];
};

const poxpuff = form({
  id: 'poxpuff',
  family,
  plan: 'fungus',
  cls: 's',
  palette,
  surface: 'matte',
  pieces: [
    pc('armF', 'armF', 1, ...nub(-46, -68, 24, 12, 135)),
    pc(
      'feet',
      'legFN',
      2,
      ...feet([
        [-26, 24, 22],
        [34, 26, 22],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      {},
      el('second', 6, -64, 62, 58),
      sub(pa('extra', 'M16 -64Q34 -38 56 -62Q36 -54 16 -64Z'), 0.5),
      drip(22, -58, 9),
      lw('M-30 -40Q-20 -26 -4 -22', 0.6),
    ),
    px(
      'cap',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      pa(
        'base',
        'M-100 -112C-124 -162 -84 -218 -4 -216C76 -214 120 -170 102 -112C94 -98 72 -98 62 -106Q2 -94 -58 -106C-72 -98 -94 -98 -100 -112Z',
      ),
      lw('M-58 -108Q2 -94 62 -108', 0.8),
      ...warts([
        [-96, -140, 11, 190],
        [-80, -184, 11, 225],
        [-40, -210, 11, 255],
        [64, -202, 11, 295],
        [96, -164, 11, 330],
        [100, -124, 9, 5],
      ]),
      ...pores([
        [-50, -156, 8],
        [-14, -180, 8],
        [44, -170, 8],
        [70, -138, 8],
        [-74, -128, 8],
        [10, -138, 8],
      ]),
      ...puff(14, -212, 30, -1),
      drip(-62, -104, 11),
    ),
    pc('arm', 'armN', 5, ...nub(58, -70, 26, 13, 55)),
  ],
  eyes: {
    style: 'round',
    at: [
      [12, -84],
      [46, -82],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [28, -84],
  mouth: [36, -54],
  center: [0, -96],
  k: 0.86,
  motion: motion('sway', 'slam', 0.4, 0.04),
  anatomy: ['legs', 'hands'],
  hook: 'a warty chartreuse puffball cap puffing a violet spore cloud from its pore',
  batch: 'P11',
});

const poxbellow = form({
  id: 'poxbellow',
  family,
  plan: 'fungus',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    pc('armF', 'armF', 1, ...nub(-60, -72, 32, 14, 242)),
    pc(
      'feet',
      'legFN',
      2,
      ...feet([
        [-40, 30, 26],
        [44, 32, 26],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      {},
      el('second', 4, -62, 74, 58),
      sub(pa('extra', 'M18 -64Q24 -50 30 -46Q46 -34 62 -50Q66 -56 66 -62Q42 -50 18 -64Z'), 0.5),
      drip(28, -54, 10),
      lw('M-44 -36Q-30 -20 -10 -16', 0.6),
    ),
    px(
      'cap',
      'crest',
      4,
      { role: 'hook', surface: 'glossy' },
      pa(
        'base',
        'M-106 -108C-126 -116 -130 -138 -114 -146C-134 -160 -128 -184 -104 -190C-108 -216 -62 -234 -2 -234C58 -234 106 -216 102 -190C126 -184 132 -160 116 -146C132 -138 128 -116 108 -108C94 -98 70 -100 60 -104Q2 -94 -58 -104C-74 -98 -94 -98 -106 -108Z',
      ),
      lw('M-112 -146Q0 -126 114 -146', 0.9),
      lw('M-102 -190Q0 -172 100 -190', 0.9),
      lw('M-58 -106Q2 -94 60 -106', 0.8),
      ...warts([
        [-118, -128, 10, 180],
        [-116, -170, 10, 195],
        [-60, -226, 11, 250],
        [56, -226, 11, 290],
        [120, -166, 10, 345],
        [120, -126, 10, 0],
      ]),
      ...pores([
        [-60, -160, 8],
        [-20, -200, 8],
        [40, -204, 8],
        [64, -160, 8],
        [0, -150, 8],
        [-74, -122, 8],
      ]),
      ...puff(6, -230, 32, 1),
      drip(-66, -104, 12),
      drip(80, -104, 11),
    ),
    pc('arm', 'armN', 5, ...nub(66, -72, 32, 15, -62)),
  ],
  eyes: {
    style: 'round',
    at: [
      [16, -80],
      [54, -78],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [34, -80],
  mouth: [42, -48],
  center: [0, -110],
  k: 0.8,
  motion: motion('sway', 'slam', 0.35, 0.05),
  anatomy: ['legs', 'hands'],
  hook: 'a bloated pleated bellows cap, squeezed by both arms to blast violet spores',
  batch: 'P11',
});

/** Star rays: the split outer skin, peeled back around the spire, pointed tips curling down. */
const rays = (cx: number, cy: number, specs: [number, number, number, number][]) =>
  specs.map(([dx, dy, w, bend]) => lf('base', cx, cy, cx + dx, cy + dy, w, bend));

const poxspire = form({
  id: 'poxspire',
  family,
  plan: 'fungus',
  cls: 'l',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'rays',
      'crest',
      1,
      { belly: { fill: 'extra', depth: 0.35 } },
      ...rays(0, -132, [
        [-122, 10, 40, 10],
        [-104, 62, 36, 12],
        [122, 10, 40, -10],
        [104, 62, 36, -12],
        [-70, -40, 36, -4],
        [70, -40, 36, 4],
      ]),
    ),
    pc('armF', 'armF', 2, ...nub(-46, -96, 40, 12, 200)),
    pc(
      'legs',
      'legFN',
      3,
      ca('second', -26, -60, -30, -20, 17, 15),
      ca('second', 30, -60, 34, -20, 17, 15),
      ...feet([
        [-30, 28, 24],
        [40, 30, 24],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      {},
      el('second', 4, -90, 58, 46),
      sub(pa('extra', 'M14 -76Q20 -64 26 -60Q40 -50 52 -64Q56 -70 56 -74Q34 -66 14 -76Z'), 0.5),
      drip(24, -66, 9),
    ),
    px(
      'sac',
      'crest',
      5,
      { role: 'hook', surface: 'glossy' },
      pa('base', 'M-56 -122C-76 -166 -38 -206 -4 -244C30 -206 76 -166 58 -122Q0 -108 -56 -122Z'),
      lw('M-50 -124Q0 -112 52 -124', 0.8),
      ...warts([
        [-62, -156, 10, 200],
        [-40, -196, 10, 225],
        [36, -200, 10, 315],
        [62, -158, 10, 340],
      ]),
      ...pores([
        [-24, -150, 8],
        [20, -160, 8],
        [-6, -188, 8],
        [28, -132, 8],
      ]),
      ...puff(-4, -240, 26, 1),
    ),
    pc('arm', 'armN', 6, ...nub(56, -94, 40, 13, -30)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [14, -96],
      [48, -94],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [30, -96],
  mouth: [36, -62],
  center: [0, -120],
  k: 0.8,
  dy: 0,
  motion: motion('sway', 'slam', 0.3, 0.04),
  anatomy: ['legs', 'hands'],
  hook: 'a star of split outer skin around a tall warty spire that breathes violet spores',
  batch: 'P11',
});

export default {
  provenance: provenance('content/families/poxpuff/brief.ts', 'P11', 1),
  arts: [poxpuff, poxbellow, poxspire],
} satisfies FormArtModule;
