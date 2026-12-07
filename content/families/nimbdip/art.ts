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
/** Turquoise back, rufous-cream belly and cheek, a pale cloud-white throat, a charcoal bill. */
const sky = { base: '#1FA3B8', second: '#EE9A5C', accent: '#EAF0F2', extra: '#26303C' };
/** The storm final: the bill and crest slot turns storm slate. */
const storm = { ...sky, extra: '#4A5767' };
/** The burrow branch: the pale cloud slot turns river clay. */
const clay = { base: '#1FA3B8', second: '#E39A5E', accent: '#A8683A', extra: '#26303C' };
const r = Math.round;
const spots: MarkingSpec = {
  kind: 'spots',
  fill: 'accent',
  n: 5,
  size: 0.07,
  seed: 3,
  area: [0, 0, 0.7, 0.7],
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
    ...feathers('base', [mx, my], a - 6, a + 10, 3, len * 0.6, w * 0.5),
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

/** Round head with the house marks: a white throat and a rufous ear stripe from the bill base to the nape. */
const head = (x: number, y: number, h: number): Prim[] => [
  ci('base', x, y, h),
  mk(el('accent', r(x + h * 0.55), r(y + h * 0.72), r(h * 0.6), r(h * 0.34), -8)),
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
  fill: 'base' | 'accent' = 'base',
): Prim[] => [
  tuft(fill, [x, y], [x - len, y - len * 0.45], n, spread),
  sub(tuft(fill, [x + len * 0.3, y - 4], [x - len * 0.35, y - len * 0.5], 3, spread * 0.6), 0.45),
];

/**
 * The storm crest: long storm-slate feathers swept back from the crown in two layers (the lower layer
 * longer, shaded darker underneath), each upper feather tipped in pale cloud white.
 */
function stormCrest(x: number, y: number): Prim[] {
  const out: Prim[] = [...feathers('extra', [x, y + 12], 168, 192, 3, 96, 26, { shrink: 0.15 })];
  out.push(...feathers('extra', [x + 8, y], 186, 212, 3, 84, 26, { shrink: 0.2 }));
  for (let i = 0; i < 3; i++) {
    const a = ((186 + 13 * i) * Math.PI) / 180;
    const l = 84 * (1 - 0.1 * i);
    const c = Math.cos(a);
    const sn = Math.sin(a);
    out.push(
      sub(
        lf(
          'accent',
          r(x + 8 + c * l * 0.68),
          r(y + sn * l * 0.68),
          r(x + 8 + c * l * 1.04),
          r(y + sn * l * 1.04),
          18,
          0,
        ),
        0.45,
      ),
    );
  }
  return out;
}

const nimbdip = form({
  id: 'nimbdip',
  family,
  plan: 'avian',
  cls: 'xs',
  palette: sky,
  surface: 'fur',
  pieces: [
    pc('tail', 'tail1', 1, ...feathers('base', [-52, -62], 160, 190, 3, 44, 20)),
    pc('feet', 'legFN', 1, ...foot(-22, -30), ...foot(6, -30)),
    px('body', 'body', 2, { belly: { fill: 'second', depth: 0.4 } }, el('base', -12, -80, 58, 56, -10)),
    px('wing', 'wingN', 3, { marking: spots }, ...wing(-8, -112, -68, -50, 34)),
    px('crest', 'crest', 4, { role: 'feature' }, ...crest(0, -184, 44, 40, 4)),
    px('head', 'head', 5, {}, ...head(24, -146, 52)),
    px('bill', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...bill(66, -146, 72, 30, 8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [24, -154],
      [50, -156],
    ],
    size: 28,
    iris: 'extra',
  },
  head: [24, -146],
  mouth: [134, -136],
  center: [-12, -80],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a big dagger bill and a shaggy crest on a round chick',
  batch: 'P10',
  k: 0.98,
  dx: -8,
});

const nimbplunge = form({
  id: 'nimbplunge',
  family,
  plan: 'avian',
  cls: 's',
  palette: sky,
  surface: 'fur',
  pieces: [
    pc('tail', 'tail1', 1, ...feathers('base', [-66, -78], 150, 172, 3, 58, 20)),
    pc('feet', 'legFN', 1, ...foot(-18, -40), ...foot(8, -40)),
    px('body', 'body', 2, { belly: { fill: 'second', depth: 0.4 } }, el('base', -16, -96, 66, 50, -24)),
    px(
      'wing',
      'wingN',
      3,
      { role: 'feature', marking: spots },
      lf('base', -6, -116, -58, -196, 48, 8),
      ...feathers('base', [-40, -164], -128, -96, 4, 72, 22, { shrink: 0.2 }),
      sub(lf('base', -6, -120, -40, -170, 34, 6), 0.5),
    ),
    px('crest', 'crest', 4, { role: 'feature' }, ...crest(18, -182, 52, 42, 5)),
    px('head', 'head', 5, {}, ...head(40, -148, 42)),
    px('bill', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...bill(74, -146, 88, 30, 28)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [38, -155],
      [60, -157],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [40, -148],
  mouth: [140, -114],
  center: [-16, -96],
  motion: motion('bob', 'swoop', 0.5, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a longer dagger bill angled down to dive, the crest raked back, one wing half raised',
  batch: 'P10',
  k: 0.86,
  dx: -10,
});

const nimbstorm = form({
  id: 'nimbstorm',
  family,
  plan: 'avian',
  cls: 'm',
  palette: storm,
  surface: 'fur',
  pieces: [
    px(
      'streamers',
      'tail1',
      1,
      { role: 'feature' },
      lf('base', -46, -86, -116, -26, 14, 18),
      lf('base', -40, -80, -92, -14, 14, 14),
      sub(lf('accent', -112, -34, -128, -6, 20, 0), 0.5),
      sub(lf('accent', -88, -22, -100, -4, 20, 0), 0.5),
      lw('M-116 -26L-124 -12', 0.6),
      lw('M-92 -14L-98 -6', 0.6),
    ),
    pc('tail', 'tail1', 1, ...feathers('base', [-50, -84], 140, 168, 3, 50, 20)),
    pc('feet', 'legFN', 1, ...foot(-20, -46), ...foot(6, -46)),
    px('body', 'body', 2, { belly: { fill: 'second', depth: 0.4 } }, el('base', -14, -112, 58, 70, -18)),
    px('wing', 'wingN', 3, { marking: spots }, ...wing(-10, -148, -76, -56, 42)),
    px('crest', 'crest', 4, { role: 'feature' }, ...stormCrest(-2, -208)),
    px('head', 'head', 5, {}, ...head(30, -178, 44)),
    px('bill', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...bill(68, -174, 86, 34, 14)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [28, -186],
      [50, -188],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [30, -178],
  mouth: [158, -150],
  center: [-14, -112],
  motion: motion('bob', 'swoop', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a long dagger bill under a billowing storm-cloud crest, with streamer tail feathers',
  batch: 'P10',
  k: 0.8,
  dx: -2,
});

const nimbburrow = form({
  id: 'nimbburrow',
  family,
  plan: 'avian',
  cls: 'm',
  palette: clay,
  surface: 'fur',
  pieces: [
    pc('tail', 'tail1', 1, ...feathers('base', [-70, -86], 160, 185, 3, 50, 22)),
    pc('feet', 'legFN', 1, ...foot(-26, -38), ...foot(4, -38)),
    px(
      'body',
      'body',
      2,
      {
        belly: { fill: 'second', depth: 0.45 },
        marking: { kind: 'bands', fill: 'accent', n: 3, size: 0.09, angle: 70, area: [0, 0, 0.75, 0.6] },
      },
      el('base', -16, -92, 72, 58, -8),
    ),
    px('wing', 'wingN', 3, {}, ...wing(-4, -118, -78, -56, 42)),
    px('crest', 'crest', 4, { surface: 'stone', role: 'feature' }, ...crest(26, -170, 50, 48, 3, 'accent')),
    px('head', 'head', 5, {}, ...head(48, -136, 46)),
    px('bill', 'jaw', 6, { surface: 'glossy', role: 'hook' }, ...bill(86, -128, 82, 46, 34)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [46, -144],
      [70, -146],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [48, -136],
  mouth: [150, -82],
  center: [-16, -92],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a heavy wedge digging bill under a clay crest, earth bands across the back',
  batch: 'P10',
  k: 0.86,
  dx: -12,
});

export default {
  provenance: provenance('content/families/nimbdip/brief.ts', 'P10', 1),
  arts: [nimbdip, nimbplunge, nimbstorm, nimbburrow],
} satisfies FormArtModule;
