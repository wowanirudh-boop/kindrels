import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  lf,
  limb,
  ln,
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
} from '../../art/plans/kit';

const family = 'draftkite';
/** Crimson hide and sails, cream belly and struts, festival-gold horns and tassels, wine claws. */
const palette = { base: '#CF3F5A', second: '#F4E2C8', accent: '#F2B33D', extra: '#5A2238' };
type XY = [number, number];
const P = (p: XY) => `${p[0]} ${p[1]}`;

/**
 * A kite sail wing: a clawed arm from the shoulder `sh` to the wrist `wr`, long cream finger-struts
 * fanning from the wrist to their tips, and the membrane pulled taut between them (edges barely
 * bowing in), closing back to the body at `back`. Every other panel is dyed wine, like a kite.
 */
function sail(sh: XY, elb: XY, wr: XY, tips: XY[], back: XY, dyed: number[] = [], strut = 7, sag = 0.24) {
  let d = `M${P(sh)}L${P(elb)}L${P(wr)}L${P(tips[0] as XY)}`;
  const all = [...tips, back];
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1] as XY;
    const b = all[i] as XY;
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    d += `Q${Math.round(mx + (wr[0] - mx) * sag)} ${Math.round(my + (wr[1] - my) * sag)} ${P(b)}`;
  }
  return [
    pa('base', `${d}Z`),
    ...dyed.map((i) => mk(po('extra', ...wr, ...(all[i] as XY), ...(all[i + 1] as XY)))),
    ...tips.map((t) => sub(ca('second', wr[0], wr[1], t[0], t[1], strut, strut), 0.45)),
    ca('base', sh[0], sh[1], elb[0], elb[1], 11, 9),
    sub(ca('base', elb[0], elb[1], wr[0], wr[1], 9, 7.5), 0.45),
    ...claws('extra', [wr], 13, -50, 0.3),
  ];
}

/**
 * A tasselled vane at the tail tip (x, y), pointing along (ux, uy): a gold diamond vane (two lobes
 * when forked) and two tassels hanging from its root.
 */
const tassel = (x: number, y: number, s: number, ux: number, uy: number, fork = false) => {
  const at = (l: number, o: number): XY => [Math.round(x + ux * l - uy * o), Math.round(y + uy * l + ux * o)];
  const vane = fork
    ? [
        sub(lf('accent', x, y, ...at(s * 1.1, s * 0.55), s * 0.62, -4), 0.45),
        sub(lf('accent', x, y, ...at(s * 1.1, -s * 0.55), s * 0.62, 4), 0.45),
      ]
    : [sub(lf('accent', x, y, ...at(s * 1.25, 0), s * 0.8, 0), 0.45)];
  return [
    ...vane,
    sub(lf('accent', ...at(s * 0.1, 3), x - s * 0.5, y + s * 0.95, s * 0.42, -3), 0.45),
    sub(lf('accent', ...at(s * 0.1, -3), x - s * 0.95, y + s * 0.6, s * 0.42, -3), 0.45),
    lw(`M${x} ${y}L${P(at(s * (fork ? 0.5 : 0.95), 0))}`, 0.6),
  ];
};

/** Swept-back gold horns from the back of the skull, with a growth ring. */
const horns = (x: number, y: number, s: number) => [
  lf('accent', x, y, x - s, y - s * 0.55, s * 0.32, -5),
  lf('accent', x + s * 0.25, y + 2, x - s * 0.6, y - s * 0.75, s * 0.34, -4),
  lw(`M${x - s * 0.35} ${y - s * 0.12}L${x - s * 0.28} ${y - s * 0.3}`, 0.6),
];

/** A clawed dragon leg: haunch, shin and a paw with wine claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, near = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(10, t * 0.62),
    fill: 'base',
    foot: 'paw',
    toes: near ? 3 : 0,
    ...(near ? { claws: 'extra' } : {}),
  });

/** The dragon head: skull, a long cream jaw with a mouth seam and a nostril. */
const head = (x: number, y: number, s: number) => [
  el('base', x, y, s, s * 0.66, -8),
  sub(el('base', x + s * 0.8, y + s * 0.12, s * 0.62, s * 0.34, -6), 0.5),
  sub(el('second', x + s * 0.55, y + s * 0.42, s * 0.7, s * 0.2, -4), 0.45),
  ln(`M${x + s * 1.3} ${y + s * 0.2}Q${x + s * 0.7} ${y + s * 0.42} ${x + s * 0.1} ${y + s * 0.34}`),
  lw(`M${x + s * 1.18} ${y - s * 0.12}L${x + s * 1.26} ${y - s * 0.05}`, 0.7),
];

/** The neck as its own piece, so it reads in front of the raised wing. */
const neck = (pts: [number, number, number][]) =>
  px('neck', 'body', 7, { belly: { fill: 'second', depth: 0.4 } }, pa('base', tube(pts)));

const draftkite = form({
  id: 'draftkite',
  family,
  plan: 'drake',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...sail(
        [0, -118],
        [22, -172],
        [0, -234],
        [
          [-56, -248],
          [-100, -214],
        ],
        [-50, -124],
        [],
        6,
      ).slice(0, -1),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([30, -88], [24, -54], [38, -16], 16, false),
      ...leg([-54, -88], [-34, -54], [-60, -16], 18, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-56, -92, 18],
          [-96, -64, 13],
          [-124, -74, 9],
          [-130, -104, 7],
          [-124, -128, 6.5],
        ]),
      ),
    ),
    px('fin', 'tail2', 3, { role: 'feature' }, ...tassel(-124, -130, 30, 0.2, -1)),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.38 } },
      el('base', -10, -96, 62, 34, -6),
      sub(el('base', -50, -88, 26, 26, 20), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([40, -86], [34, -52], [50, -16], 16),
      ...leg([-42, -88], [-20, -52], [-46, -16], 19),
    ),
    px(
      'wing',
      'wingN',
      6,
      { role: 'hook' },
      ...sail(
        [12, -114],
        [38, -170],
        [14, -234],
        [
          [-40, -248],
          [-90, -220],
          [-118, -170],
          [-110, -122],
        ],
        [-56, -118],
        [1],
        6,
      ),
    ),
    neck([
      [20, -104, 22],
      [52, -134, 15],
      [76, -166, 13],
    ]),
    pc('horns', 'earN', 8, ...horns(84, -188, 38)),
    pc('head', 'head', 9, ...head(92, -176, 30)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [94, -182],
      [110, -183],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [94, -176],
  mouth: [126, -166],
  center: [-12, -100],
  k: 0.835,
  dx: 6,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'raised crimson kite-sail wings: taut panels on long cream finger-struts, one panel dyed wine',
  batch: 'p03',
});

const draftwyrm = form({
  id: 'draftwyrm',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...sail(
        [2, -138],
        [28, -198],
        [2, -272],
        [
          [-60, -290],
          [-110, -252],
        ],
        [-50, -144],
      ).slice(0, -1),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([36, -100], [28, -60], [44, -16], 19, false),
      ...leg([-64, -100], [-40, -60], [-70, -16], 21, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-66, -106, 24],
          [-106, -80, 16],
          [-138, -92, 11],
          [-150, -126, 9],
          [-146, -156, 8],
        ]),
      ),
    ),
    px('fin', 'tail2', 3, { role: 'feature' }, ...tassel(-146, -158, 34, -0.05, -1, true)),
    pc(
      'sail2',
      'tail1',
      4,
      ...sail(
        [-60, -116],
        [-70, -126],
        [-84, -134],
        [
          [-140, -134],
          [-136, -94],
        ],
        [-96, -104],
        [0],
      ).slice(0, 4),
    ),
    px(
      'body',
      'body',
      5,
      { belly: { fill: 'second', depth: 0.38 } },
      el('base', -14, -112, 74, 42, -10),
      sub(el('base', -62, -102, 32, 30, 20), 0.5),
      sub(el('base', 36, -122, 26, 26, -20), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([48, -100], [40, -60], [58, -16], 19),
      ...leg([-50, -102], [-24, -60], [-54, -16], 22),
    ),
    px(
      'wing',
      'wingN',
      7,
      { role: 'hook' },
      ...sail(
        [16, -134],
        [44, -196],
        [18, -270],
        [
          [-44, -286],
          [-100, -254],
          [-130, -196],
          [-120, -150],
        ],
        [-56, -140],
        [1],
      ),
    ),
    neck([
      [30, -122, 28],
      [58, -170, 19],
      [74, -214, 16],
      [86, -234, 15],
    ]),
    pc('horns', 'earN', 8, ...horns(96, -256, 44)),
    pc('head', 'head', 9, ...head(104, -242, 35)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [106, -249],
      [124, -250],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [106, -242],
  mouth: [142, -230],
  center: [-14, -116],
  k: 0.72,
  dx: 8,
  motion: motion('breathe', 'swoop', 0.3, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'tall layered kite sails on long struts, a small hind sail at the hips, and a forked tasselled vane',
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/draftkite/brief.ts', 'p03', 1),
  arts: [draftkite, draftwyrm],
} satisfies FormArtModule;
