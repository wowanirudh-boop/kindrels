import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'digbun';
/** Warm grey fur, cream belly and inner ears, ochre digging claws and hay, slate pebbles. */
const palette = { base: '#B8B2A6', second: '#F1E9D8', accent: '#C2903F', extra: '#7D8590' };
const fur = { surface: 'fur' } as const;
const rd = Math.round;

/** A round pika ear with a cream inner ear. */
const ear = (x: number, y: number, r: number) => [
  ci('base', x, y, r),
  mk(ci('second', rd(x + r * 0.12), rd(y + r * 0.08), rd(r * 0.62))),
];

/** An angular slate pebble (or plate) of radius r, as a faceted sub-part. */
const pebble = (x: number, y: number, r: number, a = 0) => {
  const pts: number[] = [];
  const k = [1, 0.8, 1.05, 0.85, 0.95, 0.75];
  for (let i = 0; i < 6; i++) {
    const t = ((a + i * 60) * Math.PI) / 180;
    pts.push(rd(x + Math.cos(t) * r * (k[i] ?? 1)), rd(y + Math.sin(t) * r * (k[i] ?? 1)));
  }
  return sub(po('extra', ...pts), 0.45);
};

/** A big digging forepaw: forearm, broad paw with toe seams and three long ochre claws. */
const forepaw = (sx: number, sy: number, px0: number, py: number, t: number) => [
  sub(ca('base', sx, sy, px0, py, t * 1.35, t * 0.85), 0.55),
  sub(el('second', px0 + t * 0.5, py + t * 0.1, t * 1.25, t * 0.8), 0.5),
  lw(`M${rd(px0 + t * 0.9)} ${rd(py - t * 0.6)}L${rd(px0 + t * 1.05)} ${rd(py + t * 0.6)}`, 0.7),
  lw(`M${rd(px0 + t * 0.35)} ${rd(py - t * 0.7)}L${rd(px0 + t * 0.5)} ${rd(py + t * 0.7)}`, 0.7),
  ...claws(
    'accent',
    [
      [px0 + t * 1.5, py - t * 0.45],
      [px0 + t * 1.6, py + t * 0.1],
      [px0 + t * 1.4, py + t * 0.6],
    ],
    t * 1.4,
    12,
    0.4,
  ),
];

/** A subtle haunch (sub-part over the rear of the body) and a cream sole peeking under it. */
const haunch = (x: number, y: number, r: number) => [
  sub(el('base', x, y + r * 0.15, r * 1.1, r * 0.8, -25), 0.3),
  sub(el('second', x + r * 0.5, -9, r * 0.9, 9), 0.45),
  lw(`M${rd(x + r * 1.1)} -16L${rd(x + r * 1.15)} -2`, 0.6),
];

/**
 * The pika face on the front of the body (no separate head): a short rounded cream muzzle with a
 * dark nose, and a fur cheek tuft bridging the face and the chest.
 */
const face = (x: number, y: number, s: number) => [
  ...muzzle('second', x, y, 15 * s, 12 * s, { nose: 'extra', rot: -10 }),
  sub(tuft('base', [x - 40 * s, y + 4 * s], [x - 50 * s, y + 30 * s], 3, 30 * s), 0.45),
];

const digbun = form({
  id: 'digbun',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(2, -168, 20)),
    pc('pawF', 'armF', 1, ...forepaw(44, -58, 66, -26, 13)),
    px(
      'body',
      'body',
      2,
      { ...fur, belly: { fill: 'second', depth: 0.26 } },
      pa(
        'base',
        'M-98 -8C-114 -70 -92 -140 -36 -160C8 -176 56 -166 80 -136C96 -118 102 -104 92 -94C84 -84 80 -64 70 -36C64 -18 56 -8 40 -6Z',
      ),
      pebble(-60, -128, 14, 10),
      pebble(-28, -148, 12, 40),
      pebble(-84, -92, 13, 25),
      pebble(-48, -102, 10, 0),
      ...haunch(-58, -42, 26),
      ...face(84, -108, 1),
      lw('M10 -158Q20 -124 38 -98', 0.6),
    ),
    pc('ear', 'earN', 3, ...ear(30, -168, 22)),
    px('paw', 'armN', 4, { ...fur, role: 'hook' }, ...forepaw(50, -66, 78, -26, 17)),
  ],
  eyes: {
    style: 'round',
    at: [
      [50, -128],
      [70, -130],
    ],
    size: 22,
  },
  head: [50, -124],
  mouth: [92, -100],
  center: [-10, -90],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'big forward digging forepaws with long ochre claws under a round pebbled pika body',
  k: 0.98,
  batch: 'p03',
});

/** A faceted slate plate on the back, with a seam towards its centre. */
const plate = (x: number, y: number, r: number, a: number) => [
  pebble(x, y, r, a),
  lw(`M${rd(x - r * 0.5)} ${rd(y - r * 0.3)}L${rd(x + r * 0.2)} ${rd(y + r * 0.1)}`, 0.6),
];

/** A mouthful of hay: a sheaf of dry grass drooping from both sides of the jaw, with strands. */
const hay = (x: number, y: number) => [
  tuft('accent', [x - 4, y - 4], [x + 46, y + 12], 4, 34),
  sub(tuft('accent', [x - 6, y - 2], [x - 24, y + 22], 3, 18), 0.45),
  lw(`M${x + 4} ${y}Q${x + 22} ${y + 2} ${x + 36} ${y + 8}`, 0.6),
  lw(`M${x} ${y + 4}Q${x + 14} ${y + 10} ${x + 26} ${y + 16}`, 0.6),
];

const digboulder = form({
  id: 'digboulder',
  family,
  plan: 'round',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(26, -140, 19)),
    pc('pawF', 'armF', 1, ...forepaw(58, -42, 76, -26, 15)),
    px(
      'body',
      'body',
      2,
      { ...fur, belly: { fill: 'second', depth: 0.22 } },
      pa(
        'base',
        'M-114 -8C-128 -80 -94 -146 -22 -150C30 -154 70 -134 92 -104C104 -90 106 -78 96 -70C90 -60 86 -40 76 -24C70 -12 60 -8 46 -6Z',
      ),
      ...haunch(-70, -40, 30),
      ...face(92, -80, 1.05),
      lw('M30 -136Q36 -100 54 -72', 0.6),
      sub(tuft('base', [-106, -34], [-118, -22], 3, 24), 0.45),
    ),
    px(
      'plates',
      'crest',
      3,
      { surface: 'stone', role: 'feature' },
      ...plate(-100, -98, 21, 20),
      ...plate(-68, -130, 22, 0),
      ...plate(-26, -152, 24, 30),
      ...plate(14, -146, 20, 10),
      pebble(-64, -94, 12, 15),
      pebble(-30, -114, 11, 40),
    ),
    pc('ear', 'earN', 4, ...ear(50, -136, 21)),
    px('paw', 'armN', 5, { ...fur, role: 'hook' }, ...forepaw(64, -54, 90, -26, 18)),
    px('hay', 'jaw', 6, { role: 'feature' }, ...hay(94, -70)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [58, -106],
      [76, -108],
    ],
    size: 22,
    lidFill: 'base',
  },
  head: [56, -100],
  mouth: [100, -72],
  center: [-14, -76],
  motion: motion('bob', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'shell'],
  hook: 'big digging forepaws with long ochre claws under a stone-plated boulder of a back',
  k: 0.86,
  dx: -8,
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/digbun/brief.ts', 'p03', 1),
  arts: [digbun, digboulder],
} satisfies FormArtModule;
