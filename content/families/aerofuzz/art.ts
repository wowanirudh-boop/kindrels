import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  el,
  form,
  jointLeg,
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
  tuft,
} from '../../art/plans/kit';

const family = 'aerofuzz';
type XY = [number, number];
type Slot = 'base' | 'second' | 'accent' | 'extra';
const r1 = (v: number) => Math.round(v * 10) / 10;
const fur = { surface: 'fur' } as const;
/** Sky-blue fur and wings, blue veins and margins, gold feathery antennae, a white ruff. */
const sky = { base: '#BCD3F0', second: '#5E86C0', accent: '#E9B95C', extra: '#F7F9FC' };
/** The night branch: deep blue, pale-blue ruff and rims, gold stars, cream dot clusters. */
const night = { base: '#2A5288', second: '#9FB8E0', accent: '#FFE89A', extra: '#F7F3E0' };

/** A smooth closed outline through `pts` (each point is a control point; curves pass midway). */
const wing = (fill: Slot, pts: XY[]) => {
  const n = pts.length;
  const mid = (i: number) => {
    const a = pts[i % n] as XY;
    const b = pts[(i + 1) % n] as XY;
    return `${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2)}`;
  };
  let d = `M${mid(0)}`;
  for (let i = 1; i <= n; i++) {
    const p = pts[i % n] as XY;
    d += `Q${p[0]} ${p[1]} ${mid(i)}`;
  }
  return pa(fill, `${d}Z`);
};

/** A feathery (comb) antenna from `a` to `b`, bowed by `bend`, with `n` barbs on each side. */
const comb = (fill: Slot, a: XY, b: XY, w: number, n: number, bend: number) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  const nx = -uy;
  const ny = ux;
  const at = (t: number, off: number): number[] => {
    const bow = Math.sin(Math.PI * t) * bend;
    const wt = 1 - 0.45 * t;
    return [r1(a[0] + ux * l * t + nx * (bow + off * wt)), r1(a[1] + uy * l * t + ny * (bow + off * wt))];
  };
  const left: number[] = [];
  const right: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / (n + 0.6);
    left.push(...at(t, w * 0.22), ...at(t + 0.5 / (n + 0.6), w * 0.55));
    right.unshift(...at(t + 0.5 / (n + 0.6), -w * 0.55), ...at(t, -w * 0.22));
  }
  return po(fill, ...left, ...at(1, 0), ...right);
};

/** Fine legs hanging below the thorax. */
const legs = (x: number, y: number, k: number) => [
  ...jointLeg(
    'second',
    [
      [x, y],
      [x + 14 * k, y + 18 * k],
      [x + 8 * k, y + 40 * k],
    ],
    5,
  ),
  ...jointLeg(
    'second',
    [
      [x - 18 * k, y - 2],
      [x - 14 * k, y + 22 * k],
      [x - 26 * k, y + 40 * k],
    ],
    5,
  ),
];

/** A four-point star. */
const star = (fill: Slot, x: number, y: number, r: number) => {
  const p: number[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rr = i % 2 ? r * 0.42 : r;
    p.push(r1(x + Math.cos(a) * rr), r1(y + Math.sin(a) * rr));
  }
  return po(fill, ...p);
};

const aerofuzz = form({
  id: 'aerofuzz',
  family,
  plan: 'moth',
  cls: 'xs',
  palette: sky,
  pieces: [
    px('antennaF', 'earF', 1, { role: 'hook' }, comb('accent', [40, -146], [50, -218], 24, 4, -6)),
    px(
      'wingF',
      'wingF',
      1,
      {},
      wing('base', [
        [-8, -140],
        [-24, -188],
        [-52, -206],
        [-62, -184],
        [-46, -146],
      ]),
      lw('M-14 -146Q-30 -176 -50 -194', 0.6),
    ),
    pc('legs', 'legFN', 2, ...legs(30, -66, 0.8)),
    px(
      'abdomen',
      'tail1',
      3,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 3, size: 0.16, angle: 30 } },
      el('base', -44, -70, 30, 34, 40),
    ),
    px(
      'wing',
      'wingN',
      4,
      {},
      wing('base', [
        [-16, -132],
        [-60, -176],
        [-108, -184],
        [-120, -160],
        [-92, -124],
        [-50, -102],
      ]),
      sub(lf('second', -96, -178, -120, -170, 12, 2), 0.45),
      lw('M-20 -130Q-64 -160 -106 -172', 0.7),
      lw('M-22 -124Q-60 -132 -96 -136', 0.6),
    ),
    px(
      'body',
      'body',
      5,
      fur,
      ci('base', 4, -102, 52),
      sub(tuft('base', [-30, -134], [-52, -150], 3, 34), 0.45),
      sub(tuft('base', [-44, -96], [-70, -100], 3, 30), 0.45),
      sub(tuft('extra', [34, -76], [44, -50], 4, 46), 0.45),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 50, -114, 36),
      sub(tuft('extra', [56, -84], [66, -66], 3, 26), 0.45),
    ),
    px('antenna', 'earN', 7, { role: 'hook' }, comb('accent', [62, -142], [110, -206], 30, 6, -8)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [54, -120],
      [78, -121],
    ],
    size: 30,
    iris: 'second',
  },
  head: [50, -114],
  mouth: [76, -94],
  center: [0, -102],
  dx: -4,
  motion: motion('hover', 'swoop', 0.7, 0.05),
  anatomy: ['wings', 'floating'],
  hook: 'two big gold feathery antennae on a round fluffy sky-blue moth',
});

const aerosilk = form({
  id: 'aerosilk',
  family,
  plan: 'moth',
  cls: 'm',
  palette: sky,
  pieces: [
    px('antennaF', 'earF', 1, { role: 'hook' }, comb('accent', [28, -158], [40, -238], 22, 4, -6)),
    px(
      'wingF',
      'wingF',
      1,
      {},
      wing('base', [
        [-2, -142],
        [-12, -196],
        [-38, -244],
        [-54, -238],
        [-44, -180],
        [-30, -128],
      ]),
      lf('second', -20, -120, -60, -36, 18, -8),
      lw('M-8 -146Q-24 -196 -38 -230', 0.6),
    ),
    pc('legs', 'legFN', 2, ...legs(14, -100, 1)),
    px(
      'abdomen',
      'body',
      3,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 4, size: 0.12, angle: 30 } },
      el('base', -32, -76, 22, 46, 30),
    ),
    px(
      'tails',
      'tail1',
      4,
      { role: 'feature' },
      el('base', -52, -94, 40, 24, 26),
      lf('second', -66, -84, -112, -6, 20, -10),
      sub(lf('base', -60, -90, -86, -46, 16, -4), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      {},
      wing('base', [
        [-6, -142],
        [-50, -190],
        [-104, -222],
        [-130, -222],
        [-116, -190],
        [-86, -148],
        [-46, -108],
        [-12, -116],
      ]),
      sub(lf('second', -96, -206, -126, -216, 12, 2), 0.45),
      mk(pa('second', 'M-30 -116Q-70 -150 -88 -196Q-100 -190 -98 -176Q-80 -138 -46 -104Z')),
      mk(ci('extra', -66, -166, 14)),
      mk(ci('second', -66, -166, 7)),
      lw('M-10 -134Q-60 -176 -112 -208', 0.7),
      lw('M-12 -128Q-54 -146 -92 -150', 0.6),
      lw('M-16 -118Q-44 -110 -80 -104', 0.6),
      lw('M-60 -164Q-58 -142 -66 -126', 0.6),
    ),
    px(
      'thorax',
      'body',
      6,
      fur,
      ci('base', 2, -124, 30),
      sub(tuft('extra', [14, -110], [28, -84], 4, 38), 0.45),
      sub(tuft('base', [-10, -146], [-24, -164], 3, 28), 0.45),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 34, -138, 24),
      sub(tuft('extra', [36, -116], [48, -102], 3, 20), 0.45),
    ),
    px('antenna', 'earN', 8, { role: 'hook' }, comb('accent', [44, -158], [100, -226], 32, 6, -8)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [36, -142],
      [52, -143],
    ],
    size: 20,
    iris: 'second',
  },
  head: [34, -138],
  mouth: [54, -122],
  center: [0, -120],
  dy: 4,
  motion: motion('hover', 'swoop', 0.5, 0.04),
  anatomy: ['wings', 'floating'],
  hook: 'gold feathery antennae over wide swept crescent wings with trailing silk tails',
});

/** Sun-ray points standing off a wing rim, as sub-parts. */
const rays = (pts: [number, number, number][]) =>
  pts.map(([x, y, a]) => {
    const c = Math.cos((a * Math.PI) / 180);
    const s = Math.sin((a * Math.PI) / 180);
    return sub(
      po(
        'accent',
        r1(x - s * 7),
        r1(y + c * 7),
        r1(x + c * 16),
        r1(y + s * 16),
        r1(x + s * 7),
        r1(y - c * 7),
      ),
      0.45,
    );
  });

const aerolumen = form({
  id: 'aerolumen',
  family,
  plan: 'moth',
  cls: 'm',
  palette: night,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      {},
      wing('base', [
        [2, -134],
        [22, -190],
        [60, -232],
        [76, -222],
        [56, -172],
        [20, -122],
      ]),
      ...rays([
        [62, -216, -40],
        [74, -196, -10],
      ]),
    ),
    px('antennaF', 'earF', 1, { role: 'hook' }, comb('accent', [24, -150], [24, -224], 22, 4, -6)),
    pc('legs', 'legFN', 2, ...legs(14, -96, 1)),
    px(
      'abdomen',
      'body',
      3,
      { ...fur, marking: { kind: 'bands', fill: 'second', n: 4, size: 0.12, angle: 30 } },
      el('base', -30, -72, 22, 44, 30),
    ),
    px(
      'hindwing',
      'tail1',
      3,
      {},
      el('base', -60, -84, 46, 30, 20),
      ...rays([
        [-100, -70, 160],
        [-90, -52, 130],
      ]),
      mk(ci('extra', -66, -84, 6)),
    ),
    px(
      'wing',
      'wingN',
      5,
      { role: 'feature' },
      wing('base', [
        [-6, -134],
        [-42, -196],
        [-96, -240],
        [-124, -238],
        [-120, -196],
        [-96, -146],
        [-50, -102],
        [-12, -110],
      ]),
      ...rays([
        [-118, -214, 200],
        [-110, -186, 170],
        [-92, -158, 150],
      ]),
      mk(ci('accent', -66, -168, 18)),
      mk(star('base', -66, -168, 14)),
      mk(ci('extra', -94, -138, 5.5)),
      mk(ci('extra', -84, -126, 5.5)),
      lw('M-10 -128Q-60 -180 -108 -226', 0.7),
      lw('M-16 -116Q-46 -110 -76 -106', 0.6),
    ),
    px(
      'thorax',
      'body',
      6,
      fur,
      ci('base', 2, -120, 30),
      sub(tuft('second', [14, -106], [28, -80], 4, 38), 0.45),
      sub(tuft('base', [-10, -142], [-24, -160], 3, 28), 0.45),
    ),
    px(
      'head',
      'head',
      7,
      fur,
      ci('base', 34, -134, 24),
      sub(tuft('second', [36, -112], [48, -98], 3, 20), 0.45),
    ),
    px('antenna', 'earN', 8, { role: 'hook' }, comb('accent', [44, -154], [98, -216], 32, 6, -8)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [36, -138],
      [52, -139],
    ],
    size: 20,
    iris: 'second',
  },
  head: [34, -134],
  mouth: [54, -118],
  center: [0, -116],
  dx: 6,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['wings', 'floating'],
  hook: 'gold feathery antennae over a deep-blue night moth with star eyespots and radiant wing rims',
});

export default {
  provenance: provenance('content/families/aerofuzz/brief.ts', 'p16', 1),
  arts: growingStages([aerofuzz, aerosilk, aerolumen], ['aerotuft', 14, 1, 6, 29, 'm']),
} satisfies FormArtModule;
