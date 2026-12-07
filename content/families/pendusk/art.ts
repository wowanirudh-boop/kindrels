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
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'pendusk';
/** Plum-black fur, cream crescents and claws, amber night eyes, dusky mauve skin. */
const palette = { base: '#3B2C45', second: '#E6D8C6', accent: '#E9B949', extra: '#7B5E8A' };
const fur = { surface: 'fur' } as const;
const r = (v: number) => Math.round(v);
type XY = [number, number];

/** A crescent: an arc band of radius `rad` and width `t`, opening towards `deg` (0 = right). */
function crescent(cx: number, cy: number, rad: number, t: number, deg: number, span = 150): string {
  const pts: string[] = [];
  const a0 = ((deg + 180 - span / 2) * Math.PI) / 180;
  const a1 = ((deg + 180 + span / 2) * Math.PI) / 180;
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push(`${r(cx + Math.cos(a) * rad)} ${r(cy + Math.sin(a) * rad)}`);
  }
  // The inner edge is a smaller arc pushed towards the opening, so the tips taper to points.
  const ox = cx + Math.cos((deg * Math.PI) / 180) * t;
  const oy = cy + Math.sin((deg * Math.PI) / 180) * t;
  for (let i = n - 1; i >= 1; i--) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push(`${r(ox + Math.cos(a) * rad * 0.98)} ${r(oy + Math.sin(a) * rad * 0.98)}`);
  }
  return `M${pts.join('L')}Z`;
}

/** A long arm: upper arm, forearm, a hand and cream hook claws curling under. */
const arm = (
  sh: XY,
  elb: XY,
  wr: XY,
  t: number,
  fill: 'base' | 'extra' = 'base',
  o: { up?: boolean; n?: number; claw?: number } = {},
) => {
  const n = o.n ?? 3;
  const len = o.claw ?? Math.max(12, t * 1.4);
  const hx = wr[0] + (o.up ? 4 : t * 0.5);
  const hy = o.up ? wr[1] - t * 0.4 : -t * 0.8 - 2;
  const pts: XY[] = [];
  for (let i = 0; i < n; i++)
    pts.push(
      o.up ? [hx + t * 0.6 - i * t * 0.55, hy - t * 0.6] : [hx + t * 0.7 - i * t * 0.5, -len * 0.62 - 3],
    );
  return [
    ca(fill, sh[0], sh[1], elb[0], elb[1], t * 1.15, t),
    sub(ca(fill, elb[0], elb[1], wr[0], wr[1], t, t * 0.8), 0.5),
    sub(el(fill, r(hx), r(hy), r(t * 1.3), r(t * 0.8), o.up ? -60 : 0), 0.5),
    ...claws('second', pts, len, o.up ? -20 : 0, 0.6),
  ];
};

/** A short hind leg with a gripping paw and claws. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, fill: 'base' | 'extra' = 'base') =>
  limb({ hip, knee, ankle, thigh, shin, fill, foot: 'paw', toes: 3, claws: 'second', footLen: shin * 2.8 });

/** The loris face: a cream mask, dark patches round the eyes (a pale stripe between) and a muzzle. */
const face = (e1: XY, e2: XY, er: number) => {
  const cx = (e1[0] + e2[0]) / 2;
  const cy = (e1[1] + e2[1]) / 2;
  const half = (e2[0] - e1[0]) / 2;
  return [
    mk(el('second', r(cx + 2), r(cy + er * 0.5), r(half + er * 1.15), r(er * 1.7))),
    mk(el('base', e1[0] - 2, r(e1[1] - er * 0.2), r(er * 0.98), r(er * 1.3), 12)),
    mk(el('base', e2[0] + 1, r(e2[1] - er * 0.2), r(er * 0.98), r(er * 1.3), -12)),
    ...muzzle('second', r(cx + half * 0.6), r(cy + er * 1.25), r(er * 0.85), r(er * 0.6), {
      nose: 'extra',
      rot: -8,
    }),
  ];
};

/** A small round ear with a mauve inner ear. */
const ear = (x: number, y: number, s: number) => [
  el('base', x, y, s, s * 0.9, -20),
  mk(el('extra', x + 2, y + 1, s * 0.55, s * 0.5, -20)),
];

const pendusk = form({
  id: 'pendusk',
  family,
  batch: 'P11',
  plan: 'climber',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...arm([32, -98], [48, -56], [52, -12], 9, 'base', { n: 2 })),
    pc('legsF', 'legBF', 1, ...leg([-26, -70], [-30, -40], [-18, -12], 13, 11)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      pa(
        'base',
        tube([
          [-50, -82, 10],
          [-86, -88, 9],
          [-104, -122, 8],
          [-92, -154, 7],
          [-70, -156, 6],
        ]),
      ),
      sub(
        pa(
          'second',
          tube([
            [-102, -132, 8],
            [-92, -154, 7.5],
            [-70, -156, 6.5],
            [-62, -142, 5.5],
          ]),
        ),
        0.5,
      ),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -6, -84, 56, 46, -16),
      mk(pa('second', crescent(-8, -96, 24, 10, 300, 160))),
      sub(tuft('base', [-48, -110], [-66, -124], 3, 24), 0.45),
    ),
    pc('legs', 'legBN', 4, ...leg([-38, -64], [-52, -36], [-38, -12], 15, 11.5)),
    pc('arm', 'armN', 5, ...arm([42, -94], [62, -54], [72, -12], 10)),
    pc('ear', 'earN', 5, ...ear(22, -150, 13)),
    px('head', 'head', 6, fur, ci('base', 54, -122, 38), ...face([40, -126], [76, -128], 23)),
  ],
  eyes: {
    style: 'round',
    at: [
      [40, -126],
      [76, -128],
    ],
    size: 36,
    iris: 'accent',
  },
  head: [54, -124],
  mouth: [80, -104],
  center: [-6, -84],
  motion: motion('sway', 'pounce', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
  hook: 'huge amber night eyes, a cream chest crescent and a tail curled into a crescent tip',
});

const pendangle = form({
  id: 'pendangle',
  family,
  batch: 'P11',
  plan: 'climber',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('armF', 'armF', 1, ...arm([22, -126], [48, -72], [58, -12], 10, 'base', { n: 2 })),
    pc('legsF', 'legBF', 1, ...leg([-22, -84], [-30, -46], [-16, -12], 14, 11)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      pa(
        'base',
        tube([
          [-44, -92, 11],
          [-84, -82, 10],
          [-110, -108, 9],
          [-108, -146, 8],
          [-84, -160, 7],
        ]),
      ),
      sub(
        pa(
          'second',
          tube([
            [-110, -130, 8.5],
            [-108, -146, 8],
            [-84, -160, 7],
            [-74, -146, 6],
          ]),
        ),
        0.5,
      ),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -8, -110, 48, 58, -28),
      mk(pa('second', crescent(-14, -118, 26, 11, 300, 160))),
      sub(tuft('base', [-46, -136], [-64, -150], 3, 26), 0.45),
    ),
    pc('legs', 'legBN', 4, ...leg([-34, -76], [-52, -42], [-36, -12], 16, 12)),
    pc('ear', 'earN', 5, ...ear(14, -194, 13)),
    px('head', 'head', 6, fur, ci('base', 44, -168, 34), ...face([32, -172], [64, -174], 21)),
    px(
      'arm',
      'armN',
      7,
      { role: 'feature' },
      ...arm([28, -134], [70, -170], [86, -214], 10, 'base', { up: true }),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [32, -172],
      [64, -174],
    ],
    size: 32,
    iris: 'accent',
    lid: 0.15,
  },
  head: [44, -170],
  mouth: [70, -150],
  center: [-8, -110],
  motion: motion('sway', 'pounce', 0.4, 0.04),
  anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
  hook: 'one long arm raised high with its hook claws open, and a big crescent-tipped tail',
});

const penduloth = form({
  id: 'penduloth',
  family,
  batch: 'P11',
  plan: 'climber',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...arm([30, -136], [58, -86], [56, -14], 13, 'base', { n: 2, claw: 30 }),
      sub(tuft('base', [50, -96], [36, -70], 3, 22), 0.45),
    ),
    pc('legsF', 'legBF', 1, ...leg([-40, -86], [-50, -48], [-36, -12], 18, 11)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      pa(
        'base',
        tube([
          [-70, -110, 13],
          [-96, -118, 11],
          [-106, -150, 9],
          [-94, -174, 8],
        ]),
      ),
      sub(
        pa(
          'second',
          tube([
            [-104, -140, 9.5],
            [-106, -150, 9],
            [-94, -174, 8],
            [-78, -170, 7],
            [-74, -156, 6],
          ]),
        ),
        0.5,
      ),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -14, -116, 74, 62, -14),
      sub(tuft('base', [-44, -60], [-54, -28], 4, 50), 0.45),
      sub(tuft('base', [6, -62], [0, -32], 3, 34), 0.45),
      mk(pa('second', crescent(-10, -128, 34, 14, 300, 160))),
      lw('M-60 -150Q-70 -128 -62 -104', 0.7),
      lw('M-40 -96Q-48 -80 -42 -66', 0.7),
      lw('M20 -90Q14 -76 18 -64', 0.7),
    ),
    pc('legs', 'legBN', 4, ...leg([-54, -76], [-72, -42], [-56, -12], 20, 12)),
    pc('ear', 'earN', 5, ...ear(48, -160, 14)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('base', 80, -138, 36),
      sub(tuft('base', [58, -164], [50, -184], 3, 30), 0.45),
      ...face([68, -142], [100, -144], 20),
    ),
    px(
      'arm',
      'armN',
      7,
      { role: 'feature' },
      ...arm([40, -124], [72, -82], [70, -14], 15, 'base', { n: 3, claw: 34 }),
      sub(tuft('base', [66, -94], [50, -66], 3, 28), 0.45),
      sub(tuft('base', [74, -56], [60, -32], 3, 24), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [68, -142],
      [100, -144],
    ],
    size: 30,
    iris: 'accent',
    lid: 0.3,
  },
  head: [80, -138],
  mouth: [104, -112],
  center: [-14, -116],
  motion: motion('sway', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
  hook: 'very long arms on huge cream hook claws, shaggy hanging locks and cream crescents on the shoulders',
});

export default {
  provenance: provenance('content/families/pendusk/brief.ts', 'P11', 1),
  arts: [pendusk, pendangle, penduloth],
} satisfies FormArtModule;
