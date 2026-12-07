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
function sail(sh: XY, wr: XY, tips: XY[], back: XY, dyed: number[] = [], sag = 0.12, strut = 6.8) {
  let d = `M${P(sh)}L${P(wr)}L${P(tips[0] as XY)}`;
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
    ca('base', sh[0], sh[1], wr[0], wr[1], 10, 8),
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
        [-12, -120],
        [0, -184],
        [
          [-32, -256],
          [-82, -226],
        ],
        [-58, -112],
      ).slice(0, -1),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([30, -84], [42, -52], [36, -16], 15, false),
      ...leg([-56, -86], [-46, -50], [-64, -16], 17, false),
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
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -12, -96, 60, 32, -6),
      pa(
        'base',
        tube([
          [24, -104, 22],
          [56, -136, 15],
          [78, -166, 13],
        ]),
      ),
      sub(el('base', -52, -88, 26, 24, 20), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([40, -82], [52, -50], [48, -16], 15),
      ...leg([-44, -84], [-34, -48], [-52, -16], 17),
    ),
    pc('horns', 'earN', 6, ...horns(84, -188, 38)),
    pc('head', 'head', 7, ...head(92, -176, 30)),
    px(
      'wing',
      'wingN',
      8,
      { role: 'hook' },
      ...sail(
        [-2, -112],
        [14, -182],
        [
          [-16, -260],
          [-74, -236],
          [-112, -184],
          [-110, -126],
        ],
        [-64, -100],
        [1],
      ),
    ),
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
  k: 0.83,
  dx: 4,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'crimson kite-sail wings stretched on long cream struts, and a gold-tasselled tail fin',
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
        [-14, -134],
        [0, -204],
        [
          [-36, -282],
          [-92, -250],
        ],
        [-66, -126],
      ).slice(0, -1),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([40, -98], [54, -60], [48, -16], 19, false),
      ...leg([-64, -100], [-52, -56], [-74, -16], 21, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-64, -104, 24],
          [-104, -80, 16],
          [-136, -98, 11],
          [-148, -138, 9],
          [-146, -172, 8],
        ]),
      ),
    ),
    px('fin', 'tail2', 3, { role: 'feature' }, ...tassel(-146, -174, 34, -0.1, -1, true)),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.36 } },
      el('base', -14, -114, 76, 42, -6),
      pa(
        'base',
        tube([
          [32, -122, 28],
          [66, -156, 19],
          [88, -186, 16],
        ]),
      ),
      sub(el('base', -60, -104, 32, 30, 20), 0.5),
      sub(el('base', 38, -116, 26, 24, -20), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([52, -96], [68, -58], [62, -16], 20),
      ...leg([-50, -98], [-38, -54], [-60, -16], 23),
    ),
    pc('horns', 'earN', 6, ...horns(92, -206, 44)),
    pc('head', 'head', 7, ...head(100, -194, 34)),
    pc(
      'sail2',
      'wingN',
      8,
      ...sail(
        [-30, -128],
        [-40, -152],
        [
          [-132, -144],
          [-118, -96],
        ],
        [-80, -102],
      ).slice(0, 3),
    ),
    px(
      'wing',
      'wingN',
      9,
      { role: 'hook' },
      ...sail(
        [-2, -124],
        [16, -202],
        [
          [-14, -288],
          [-74, -272],
          [-118, -226],
          [-120, -168],
        ],
        [-60, -120],
        [1],
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [102, -200],
      [120, -201],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [102, -194],
  mouth: [138, -182],
  center: [-14, -116],
  k: 0.73,
  dx: 8,
  motion: motion('breathe', 'swoop', 0.3, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'layered crimson kite sails on long struts and a forked gold-tasselled tail fin',
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/draftkite/brief.ts', 'p03', 1),
  arts: [draftkite, draftwyrm],
} satisfies FormArtModule;
