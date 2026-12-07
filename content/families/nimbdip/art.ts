import type { FormArtModule, MarkingSpec, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'nimbdip';
/**
 * A pied kingfisher: white plumage, black barring, crown, eye stripe and breast band, a charcoal
 * bill, and a thin river-teal accent (the water cue) on the racket tips and crest tips.
 */
const sky = { base: '#EEF0EB', second: '#24272C', accent: '#2FA3B0', extra: '#1B1E23' };
/** The storm final: the bill and crest slot turns storm slate. */
const storm = { ...sky, extra: '#4A5767' };
/** The burrow branch: the teal accent turns river clay (the terra cue). */
const clay = { ...sky, accent: '#A8683A' };
const r = Math.round;
/** Black barring across the white wing coverts. */
const spots: MarkingSpec = {
  kind: 'bands',
  fill: 'second',
  n: 3,
  size: 0.12,
  angle: 70,
  area: [0, 0, 0.85, 1],
};

/** The dagger bill from (x, y), `len` long and `d` deep at the base, tilted `ang` degrees down. */
function bill(x: number, y: number, len: number, d: number, ang: number): Prim[] {
  const c = Math.cos((ang * Math.PI) / 180);
  const s = Math.sin((ang * Math.PI) / 180);
  const P = (u: number, v: number) => `${r(x + c * u - s * v)} ${r(y + s * u + c * v)}`;
  return [
    pa(
      'extra',
      `M${P(-8, -d * 0.5)}Q${P(len * 0.5, -d * 0.42)} ${P(len, 0)}Q${P(len * 0.5, d * 0.5)} ${P(-8, d * 0.5)}Z`,
    ),
    lw(`M${P(0, d * 0.06)}L${P(len * 0.86, d * 0.02)}`, 0.8),
    lw(`M${P(len * 0.08, -d * 0.36)}Q${P(len * 0.3, -d * 0.3)} ${P(len * 0.5, -d * 0.22)}`, 0.6),
  ];
}

/** A folded wing: a covert leaf, primaries fanning past its tip, a scapular layer on top. */
function wing(rx: number, ry: number, tx: number, ty: number, w: number): Prim[] {
  const a = (Math.atan2(ty - ry, tx - rx) * 180) / Math.PI;
  const len = Math.hypot(tx - rx, ty - ry);
  const mx = rx + (tx - rx) * 0.45;
  const my = ry + (ty - ry) * 0.45;
  return [
    lf('base', rx, ry, r(rx + (tx - rx) * 0.8), r(ry + (ty - ry) * 0.8), w, -6),
    ...feathers('second', [mx, my], a - 6, a + 10, 3, len * 0.6, w * 0.5),
    sub(lf('base', rx + 4, ry + 6, r(mx), r(my), w * 0.75, -4), 0.5),
  ];
}

/** A small perching foot: a short shank, two forward toes and a hind toe with claws. */
const foot = (x: number, top: number): Prim[] => [
  ca('second', x, top, x + 2, -10, 7, 6.5),
  sub(ca('second', x - 2, -7, x + 20, -7, 7, 6.5), 0.5),
  sub(ca('second', x, -7, x - 12, -7, 6.5, 6.5), 0.5),
  ...claws('extra', [[x + 20, -8]], 10, 30, 0.3),
];

/** Round head with the house marks: a black crown cap and a black eye stripe from the bill base to the nape. */
const head = (x: number, y: number, h: number): Prim[] => [
  ci('base', x, y, h),
  mk(el('second', r(x - h * 0.15), r(y - h * 0.8), r(h * 0.95), r(h * 0.52), -8)),
  mk(
    pa(
      'second',
      `M${r(x + h * 0.95)} ${r(y + h * 0.08)}Q${r(x + h * 0.1)} ${r(y + h * 0.12)} ${r(x - h * 0.9)} ${r(y - h * 0.1)}Q${r(x - h * 0.2)} ${r(y + h * 0.5)} ${r(x + h * 0.95)} ${r(y + h * 0.42)}Z`,
    ),
  ),
  lw(
    `M${r(x - h * 0.5)} ${r(y + h * 0.66)}Q${r(x - h * 0.2)} ${r(y + h * 0.9)} ${r(x + h * 0.2)} ${r(y + h * 0.96)}`,
    0.6,
  ),
];

/** The shaggy crest: ragged locks raking back from the crown. */
const crest = (
  x: number,
  y: number,
  len: number,
  spread: number,
  n: number,
  fill: 'base' | 'second' | 'accent' = 'second',
): Prim[] => [
  tuft(fill, [x, y], [x - len, y - len * 0.45], n, spread),
  sub(tuft(fill, [x + len * 0.3, y - 4], [x - len * 0.35, y - len * 0.5], 3, spread * 0.6), 0.45),
];

/**
 * The storm crest: long storm-slate feathers swept back from the crown in two layers (the lower layer
 * longer, shaded darker underneath), each upper feather tipped in pale cloud white.
 */
function stormCrest(x: number, y: number, z = 1): Prim[] {
  const out: Prim[] = [...feathers('extra', [x, y + 12 * z], 168, 192, 3, 82 * z, 24 * z, { shrink: 0.15 })];
  out.push(...feathers('extra', [x + 8 * z, y], 186, 212, 3, 72 * z, 24 * z, { shrink: 0.2 }));
  for (let i = 0; i < 3; i++) {
    const a = ((186 + 13 * i) * Math.PI) / 180;
    const l = 72 * z * (1 - 0.1 * i);
    const c = Math.cos(a);
    const sn = Math.sin(a);
    out.push(
      sub(
        lf(
          'accent',
          r(x + 8 * z + c * l * 0.68),
          r(y + sn * l * 0.68),
          r(x + 8 * z + c * l * 1.04),
          r(y + sn * l * 1.04),
          r(18 * z),
          0,
        ),
        0.45,
      ),
    );
  }
  return out;
}

/** Heavy digging feet: a thick shank, three long splayed toes caked in clay, big blunt claws. */
const digFoot = (x: number, top: number): Prim[] => [
  ca('second', x, top, x + 4, -16, 10, 9),
  sub(ca('second', x - 4, -10, x + 30, -12, 9, 8), 0.5),
  sub(ca('second', x, -9, x + 26, -9, 8.5, 7.5), 0.5),
  sub(ca('second', x + 2, -9, x - 16, -9, 8, 7), 0.5),
  ...claws(
    'extra',
    [
      [x + 32, -13],
      [x + 28, -9],
    ],
    13,
    0,
    0.2,
  ),
];

/** Toes tucked up under the belly in flight. */
const tucked = (x: number, y: number): Prim[] => [
  ca('second', x, y, x - 18, y + 8, 9, 8),
  ...claws('extra', [[x - 18, y + 8]], 8, 150, 0.3),
];

/** Stage 1 perches leaning forward to watch the water: bill held level, tail cocked up behind. */
const nimbdip = form({
  id: 'nimbdip',
  family,
  plan: 'avian',
  cls: 'xs',
  palette: sky,
  surface: 'fur',
  pieces: [
    pc('tail', 'tail1', 1, ...feathers('second', [-58, -78], 214, 238, 3, 66, 20, { shrink: 0.1 })),
    pc('feet', 'legFN', 1, ...foot(-12, -30), ...foot(12, -30)),
    px(
      'body',
      'body',
      2,
      {},
      el('base', -4, -64, 66, 32, 10),
      mk(el('second', 40, -60, 12, 40, 10)),
    ),
    px('wing', 'wingN', 3, { marking: spots }, ...wing(10, -86, -66, -64, 30)),
    px('crest', 'crest', 4, { role: 'feature' }, ...crest(36, -134, 30, 28, 3)),
    px('head', 'head', 5, {}, ...head(50, -102, 40)),
    px('bill', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...bill(82, -100, 64, 24, 4)),
  ],
  eyes: {
    style: 'round',
    at: [
      [52, -108],
      [72, -110],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [50, -102],
  mouth: [146, -96],
  center: [-4, -64],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a dagger bill held level on a forward-leaning perched chick with its tail cocked up',
  batch: 'ART2-C',
  k: 0.94,
  dx: -14,
});

/** Stage 2 plunges bill-first: the body tilts 58 degrees down, wings folded back past the tail, feet tucked. */
const nimbplunge = form({
  id: 'nimbplunge',
  family,
  plan: 'avian',
  cls: 's',
  palette: sky,
  surface: 'fur',
  pieces: [
    pc('tail', 'tail1', 1, ...feathers('second', [-30, -186], 232, 262, 3, 56, 22, { shrink: 0.1 })),
    pc('feet', 'legFN', 1, ...tucked(-6, -110)),
    px(
      'farwing',
      'body',
      1,
      {},
      lf('base', 12, -160, 4, -276, 48, -10),
      ...feathers('second', [8, -250], 262, 284, 3, 52, 18, { shrink: 0.2 }),
    ),
    px(
      'body',
      'body',
      2,
      {},
      el('base', 2, -138, 74, 50, 58),
      mk(el('second', 26, -100, 12, 54, 58)),
    ),
    px(
      'wing',
      'wingN',
      3,
      { role: 'feature', marking: spots },
      lf('base', 12, -146, -62, -262, 62, 10),
      ...feathers('second', [-46, -236], 236, 258, 4, 66, 22, { shrink: 0.2 }),
      sub(lf('base', 10, -148, -24, -210, 40, 6), 0.5),
    ),
    px(
      'crest',
      'crest',
      4,
      { role: 'feature' },
      ...feathers('second', [54, -112], 284, 318, 3, 86, 26, { shrink: 0.18 }),
      ...feathers('accent', [56, -110], 296, 316, 2, 60, 12, { shrink: 0.1 }),
    ),
    px('head', 'head', 5, {}, ...head(40, -80, 44)),
    px('bill', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...bill(60, -54, 76, 32, 60)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [44, -90],
      [64, -86],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [40, -80],
  mouth: [98, 12],
  center: [2, -138],
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a bill-first plunge: the long dagger bill points straight down, wings folded back like a dart',
  batch: 'ART2-C',
  k: 0.74,
  dx: -8,
  dy: -9,
});

/**
 * Stage 3 hovers over the water like a storm cloud building: the body hangs upright, both wings
 * are raised in a wide V, the head bows to aim the bill down, and the tail hangs with two long
 * racket-tipped streamers (new) under a swept storm-slate crest (new).
 */
const racket = (x0: number, y0: number, x1: number, y1: number, bend: number): Prim[] => [
  lf('second', x0, y0, x1, y1, 12, bend),
  sub(
    lf(
      'accent',
      r(x0 + (x1 - x0) * 0.74),
      r(y0 + (y1 - y0) * 0.74),
      r(x1 + (x1 - x0) * 0.16),
      r(y1 + (y1 - y0) * 0.16),
      26,
      0,
    ),
    0.5,
  ),
];
const nimbstorm = form({
  id: 'nimbstorm',
  family,
  plan: 'avian',
  cls: 'm',
  palette: storm,
  surface: 'fur',
  pieces: [
    px(
      'farwing',
      'wingF',
      0,
      {},
      lf('base', 14, -150, 92, -214, 50, 10),
      ...feathers('second', [74, -200], 286, 318, 3, 46, 18, { shrink: 0.15 }),
    ),
    px(
      'streamers',
      'tail1',
      1,
      { role: 'feature' },
      ...racket(-10, -86, -104, -84, -12),
      ...racket(-4, -80, -92, -44, 10),
    ),
    pc('tail', 'tail1', 1, ...feathers('second', [-8, -84], 128, 160, 3, 36, 20)),
    pc('feet', 'legFN', 1, ...tucked(20, -86)),
    px(
      'body',
      'body',
      2,
      {},
      el('base', 2, -124, 34, 56, -18),
      mk(el('second', 10, -156, 36, 10, -18)),
    ),
    px(
      'wing',
      'wingN',
      3,
      { marking: spots },
      lf('base', -4, -146, -96, -208, 56, -10),
      ...feathers('second', [-80, -200], 214, 252, 4, 50, 20, { shrink: 0.15 }),
      sub(lf('base', -2, -148, -50, -184, 32, -6), 0.5),
    ),
    px('crest', 'crest', 4, { role: 'feature' }, ...stormCrest(8, -204, 0.7)),
    px('head', 'head', 5, {}, ...head(20, -184, 30)),
    px('bill', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...bill(42, -176, 76, 24, 38)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [20, -190],
      [36, -190],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [20, -184],
  mouth: [100, -128],
  center: [2, -124],
  motion: motion('hover', 'swoop', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'hovers upright with both wings raised in a V, the dagger bill aimed down under a swept storm crest, two racket streamers hanging',
  batch: 'ART2-C',
});

/** The burrow branch crouches low: a long flat body, the head thrust forward, huge digging feet. */
const nimbburrow = form({
  id: 'nimbburrow',
  family,
  plan: 'avian',
  cls: 'm',
  palette: clay,
  surface: 'fur',
  pieces: [
    pc('tail', 'tail1', 1, ...feathers('second', [-74, -84], 196, 222, 3, 38, 22)),
    pc('feet', 'legFN', 4, ...digFoot(-30, -34), ...digFoot(18, -34)),
    px(
      'body',
      'body',
      2,
      {
        marking: { kind: 'bands', fill: 'accent', n: 2, size: 0.1, angle: 70, area: [0, 0, 0.7, 0.6] },
      },
      el('base', -12, -72, 72, 52, 6),
    ),
    px('wing', 'wingN', 3, {}, ...wing(-12, -100, -88, -70, 40)),
    px(
      'crest',
      'crest',
      4,
      { surface: 'stone', role: 'feature' },
      tuft('accent', [60, -126], [10, -166], 4, 50),
      sub(tuft('accent', [76, -120], [44, -160], 3, 28), 0.45),
    ),
    px('head', 'head', 5, {}, ...head(72, -90, 46)),
    px('bill', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...bill(106, -80, 58, 46, 40)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [72, -98],
      [96, -100],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [72, -90],
  mouth: [150, -42],
  center: [-12, -74],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a short heavy wedge bill, a clay-caked crest and huge digging feet on a low crouched body',
  batch: 'ART2-C',
  k: 0.9,
  dx: -16,
});

export default {
  provenance: provenance('content/families/nimbdip/brief.ts', 'ART2-C', 2),
  arts: [nimbdip, nimbplunge, nimbstorm, nimbburrow],
} satisfies FormArtModule;
