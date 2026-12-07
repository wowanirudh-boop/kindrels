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
    ca('base', sh[0], sh[1], elb[0], elb[1], strut * 1.45, strut * 1.2),
    sub(ca('base', elb[0], elb[1], wr[0], wr[1], strut * 1.2, strut), 0.45),
    ...claws('extra', [wr], 13, -50, 0.3),
  ];
}

/**
 * A tasselled vane at the tail tip (x, y), pointing along (ux, uy): a gold diamond vane (two lobes
 * when forked) and two tassels hanging from its root.
 */
const tassel = (x: number, y: number, s: number, ux: number, uy: number, fork = false, tw = s * 0.42) => {
  const at = (l: number, o: number): XY => [Math.round(x + ux * l - uy * o), Math.round(y + uy * l + ux * o)];
  const vane = fork
    ? [
        sub(lf('accent', x, y, ...at(s * 1.1, s * 0.55), s * 0.62, -4), 0.45),
        sub(lf('accent', x, y, ...at(s * 1.1, -s * 0.55), s * 0.62, 4), 0.45),
      ]
    : [sub(lf('accent', x, y, ...at(s * 1.25, 0), s * 0.8, 0), 0.45)];
  return [
    ...vane,
    sub(lf('accent', ...at(s * 0.1, 3), x - s * 0.5, y + s * 0.95, tw, -3), 0.45),
    sub(lf('accent', ...at(s * 0.1, -3), x - s * 0.95, y + s * 0.6, tw, -3), 0.45),
    lw(`M${x} ${y}L${P(at(s * (fork ? 0.5 : 0.95), 0))}`, 0.6),
  ];
};

/** Swept-back gold horns from the back of the skull, with a growth ring. */
const horns = (x: number, y: number, s: number, w = s * 0.32) => [
  lf('accent', x, y, x - s, y - s * 0.55, w, -5),
  lf('accent', x + s * 0.25, y + 2, x - s * 0.6, y - s * 0.75, w * 1.06, -4),
  lw(`M${x - s * 0.35} ${y - s * 0.12}L${x - s * 0.28} ${y - s * 0.3}`, 0.6),
];

/** A clawed dragon leg: haunch, shin and a paw with wine claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, near = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(12, t * 0.62),
    fill: 'base',
    foot: 'paw',
    toes: near ? 3 : 0,
    ...(near ? { claws: 'extra' } : {}),
  });

/** The dragon head: skull, a long cream jaw with a mouth seam and a nostril. */
const head = (x: number, y: number, s: number) => [
  el('base', x, y, s, s * 0.66, -8),
  sub(el('base', x + s * 0.8, y + s * 0.12, s * 0.62, s * 0.34, -6), 0.5),
  sub(el('second', x + s * 0.55, y + s * 0.42, s * 0.7, s * 0.23, -4), 0.45),
  ln(`M${x + s * 1.3} ${y + s * 0.2}Q${x + s * 0.7} ${y + s * 0.42} ${x + s * 0.1} ${y + s * 0.34}`),
  lw(`M${x + s * 1.18} ${y - s * 0.12}L${x + s * 1.26} ${y - s * 0.05}`, 0.7),
];

/** The neck as its own piece, so it reads in front of the raised wing. */
const neck = (pts: [number, number, number][]) =>
  px('neck', 'body', 7, { belly: { fill: 'second', depth: 0.4 } }, pa('base', tube(pts)));

/** A raised foreleg (rearing): upper arm, forearm and a clawed paw reaching forward. */
const arm = (sh: XY, elb: XY, wr: XY, r: number, near = true) => [
  ca('base', sh[0], sh[1], elb[0], elb[1], r, r * 0.85),
  sub(ca('base', elb[0], elb[1], wr[0], wr[1], r * 0.85, r * 0.75), 0.45),
  sub(el('base', wr[0] + r * 0.4, wr[1] - r * 0.2, r * 1.05, r * 0.85, -30), 0.5),
  ...(near
    ? claws(
        'extra',
        [
          [wr[0] + r * 1.1, wr[1] - r * 0.7],
          [wr[0] + r * 1.3, wr[1] + r * 0.1],
        ],
        r * 1.1,
        30,
        0.35,
      )
    : []),
];

/** Stage 1: a young drake crouched low on short legs, big head, sails half-raised and swept back. */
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
        [-6, -98],
        [-6, -142],
        [-26, -178],
        [
          [-70, -200],
          [-112, -186],
        ],
        [-44, -100],
        [],
        8,
      ).slice(0, -1),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([28, -66], [32, -40], [42, -14], 16, false),
      ...leg([-58, -70], [-30, -42], [-56, -14], 19, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-60, -74, 18],
          [-94, -48, 13],
          [-126, -40, 10],
          [-152, -50, 8],
          [-162, -72, 7.5],
        ]),
      ),
    ),
    px('fin', 'tail2', 3, { role: 'feature' }, ...tassel(-162, -76, 30, -0.15, -1, false, 14)),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.38 } },
      el('base', -10, -72, 58, 32, -4),
      sub(el('base', -46, -66, 26, 26, 20), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([38, -62], [44, -38], [56, -14], 16),
      ...leg([-44, -68], [-14, -42], [-40, -14], 21),
    ),
    px(
      'wing',
      'wingN',
      6,
      { role: 'hook' },
      ...sail(
        [4, -94],
        [-12, -138],
        [-40, -168],
        [
          [-92, -184],
          [-138, -160],
          [-158, -118],
        ],
        [-62, -94],
        [1],
        8,
      ),
    ),
    neck([
      [24, -80, 22],
      [50, -98, 17],
      [66, -116, 15],
    ]),
    pc('horns', 'earN', 8, ...horns(78, -138, 38, 14)),
    pc('head', 'head', 9, ...head(86, -126, 34)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [88, -133],
      [106, -134],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [88, -126],
  mouth: [126, -114],
  center: [-10, -74],
  k: 0.73,
  dx: 12,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'raised crimson kite-sail wings: taut panels on long cream finger-struts, one panel dyed wine',
  batch: 'p03',
});

/** Stage 2: reared up on its hind legs, forelegs clawing, neck high and both sails spread wide. */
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
        [10, -224],
        [24, -284],
        [10, -346],
        [
          [-14, -380],
          [-58, -388],
        ],
        [-20, -238],
        [],
        9,
      ).slice(0, -1),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([-46, -108], [-12, -66], [-46, -16], 24, false),
      ...arm([22, -206], [54, -196], [72, -226], 14, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-48, -100, 26],
          [-88, -50, 19],
          [-128, -28, 14],
          [-162, -38, 11],
          [-176, -66, 9],
          [-174, -92, 8.5],
        ]),
      ),
    ),
    px('fin', 'tail2', 3, { role: 'feature' }, ...tassel(-174, -94, 36, 0.05, -1, true, 17)),
    pc(
      'sail2',
      'tail1',
      4,
      ...sail(
        [-48, -126],
        [-60, -138],
        [-78, -150],
        [
          [-132, -168],
          [-142, -122],
        ],
        [-92, -110],
        [0],
        9,
      ).slice(0, 4),
    ),
    px(
      'body',
      'body',
      5,
      { belly: { fill: 'second', depth: 0.38 } },
      el('base', -8, -152, 84, 46, -58),
      sub(el('base', -34, -106, 36, 34, 20), 0.5),
      sub(el('base', 22, -204, 30, 30, -20), 0.5),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([-28, -112], [10, -70], [-16, -16], 27),
      ...arm([32, -194], [66, -176], [88, -202], 15),
    ),
    px(
      'wing',
      'wingN',
      7,
      { role: 'hook' },
      ...sail(
        [-6, -212],
        [-44, -262],
        [-76, -318],
        [
          [-118, -356],
          [-186, -338],
          [-230, -282],
          [-236, -214],
        ],
        [-62, -172],
        [2],
        9,
      ),
    ),
    neck([
      [20, -206, 30],
      [36, -250, 22],
      [44, -288, 18],
      [58, -314, 16],
    ]),
    pc('horns', 'earN', 8, ...horns(70, -338, 48, 17)),
    pc('head', 'head', 9, ...head(78, -324, 40)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -332],
      [100, -333],
    ],
    size: 31,
    iris: 'accent',
  },
  head: [80, -324],
  mouth: [122, -310],
  center: [-8, -152],
  k: 0.6,
  dx: 38,
  motion: motion('breathe', 'swoop', 0.3, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'reared up with tall kite sails spread on long struts, a small hind sail at the hips, and a forked tasselled vane',
  batch: 'p03',
});

export default {
  provenance: provenance('content/families/draftkite/brief.ts', 'p03', 1),
  arts: [draftkite, draftwyrm],
} satisfies FormArtModule;
