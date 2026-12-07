import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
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

/** A crouched hind leg: a big haunch over the body and a long cream sole with toe seams. */
const hind = (x: number, t: number) =>
  limb({
    hip: [x, -50],
    knee: [x + t * 0.9, -30],
    ankle: [x - t * 0.2, -12],
    thigh: t,
    shin: t * 0.5,
    fill: 'base',
    foot: 'sole',
    footFill: 'second',
    footLen: t * 2.4,
    toes: 3,
  });

const digbun = form({
  id: 'digbun',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(4, -196, 22)),
    pc('pawF', 'armF', 1, ...forepaw(46, -70, 62, -28, 13)),
    px(
      'body',
      'body',
      2,
      { ...fur, belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M-96 -10C-112 -60 -100 -150 -34 -172C20 -188 72 -164 82 -112C90 -66 68 -10 30 -6L-86 -6Z'),
      pebble(-56, -148, 14, 10),
      pebble(-22, -166, 12, 40),
      pebble(-84, -108, 13, 25),
      pebble(-48, -116, 10, 0),
      sub(tuft('base', [-92, -40], [-112, -30], 3, 26), 0.45),
    ),
    pc('feet', 'legBN', 3, ...hind(-56, 26)),
    px(
      'head',
      'head',
      4,
      fur,
      ci('base', 46, -130, 50),
      ...muzzle('second', 86, -112, 20, 15, { nose: 'extra', rot: -6 }),
      sub(tuft('base', [30, -92], [24, -70], 3, 24), 0.45),
    ),
    pc('ear', 'earN', 5, ...ear(24, -184, 24)),
    px('paw', 'armN', 6, { ...fur, role: 'hook' }, ...forepaw(52, -76, 74, -30, 17)),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -140],
      [78, -142],
    ],
    size: 24,
  },
  head: [46, -130],
  mouth: [94, -106],
  center: [-10, -96],
  motion: motion('bob', 'pounce', 0.55, 0.04),
  anatomy: ['legs', 'claws', 'jaws'],
  hook: 'big forward digging forepaws with long ochre claws under a round pebbled body',
  k: 0.96,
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
    pc('earF', 'earF', 1, ...ear(40, -150, 19)),
    pc('pawF', 'armF', 1, ...forepaw(58, -46, 72, -28, 15)),
    px(
      'body',
      'body',
      2,
      { ...fur, belly: { fill: 'second', depth: 0.24 } },
      pa('base', 'M-114 -8C-128 -80 -94 -146 -22 -150C40 -154 88 -116 94 -70C98 -36 84 -8 50 -6Z'),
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
    pc('feet', 'legBN', 4, ...hind(-70, 30)),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 64, -92, 48),
      ...muzzle('second', 102, -76, 20, 15, { nose: 'extra', rot: -6 }),
      sub(tuft('base', [46, -50], [40, -28], 3, 24), 0.45),
    ),
    pc('ear', 'earN', 6, ...ear(54, -134, 21)),
    px('paw', 'armN', 7, { ...fur, role: 'hook' }, ...forepaw(70, -56, 92, -30, 18)),
    px('hay', 'jaw', 8, { role: 'feature' }, ...hay(96, -66)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [74, -102],
      [94, -104],
    ],
    size: 22,
    lidFill: 'base',
  },
  head: [64, -88],
  mouth: [104, -66],
  center: [-14, -76],
  motion: motion('bob', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'claws', 'jaws', 'shell'],
  hook: 'big digging forepaws with long ochre claws under a stone-plated boulder of a back',
  k: 0.86,
  dx: -10,
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/digbun/brief.ts', 'p03', 1),
  arts: [digbun, digboulder],
} satisfies FormArtModule;
