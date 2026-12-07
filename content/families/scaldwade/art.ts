import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'scaldwade';
/** Coral plumage, pale steam-peach throat and legs, gold flame tips and bill. */
const palette = { base: '#E8664A', second: '#F8DCC8', accent: '#FFB43A' };
const plume = { surface: 'fur' } as const;
const R = (v: number) => Math.round(v);

/**
 * A teardrop flame tip: round where it meets the plume at (x, y), pointing `ang` degrees
 * (0 = right, 90 = down) for `len`; a pale hot core as a sub-part.
 */
function flame(x: number, y: number, ang: number, len: number, w: number, core = true) {
  const a = (ang * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const td = (l: number, r: number) => {
    const P = (u: number, v: number) => `${R(x + dx * u - dy * v)} ${R(y + dy * u + dx * v)}`;
    return `M${P(l, 0)}Q${P(l * 0.3, r * 1.25)} ${P(0, r)}Q${P(-r * 1.1, r * 0.9)} ${P(-r, 0)}Q${P(-r * 1.1, -r * 0.9)} ${P(0, -r)}Q${P(l * 0.3, -r * 1.25)} ${P(l, 0)}Z`;
  };
  const out = [sub(pa('accent', td(len, w)), 0.45)];
  if (core) out.push(sub(pa('second', td(len * 0.5, w * 0.55)), 0.35));
  return out;
}

/** A crest plume: a long coral leaf plume from (x0, y0) to (x1, y1), ending in a flame tip. */
function quill(x0: number, y0: number, x1: number, y1: number, w: number, bend: number, flen: number) {
  const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  return [sub(lf('base', x0, y0, x1, y1, w, bend), 0.45), ...flame(x1, y1, ang, flen, w * 0.62, false)];
}

/** A heron leg: shin, backward-bending ankle, a long tarsus and three forward toes and a hind toe. */
function stilt(
  hip: [number, number],
  ankle: [number, number],
  foot: [number, number],
  r: number,
  fill: 'second' = 'second',
) {
  const [fx, fy] = foot;
  return [
    ca(
      fill,
      R(hip[0] + (ankle[0] - hip[0]) * 0.4),
      R(hip[1] + (ankle[1] - hip[1]) * 0.4),
      ankle[0],
      ankle[1],
      r * 0.95,
      r,
    ),
    ca(
      'base',
      hip[0],
      hip[1],
      R(hip[0] + (ankle[0] - hip[0]) * 0.45),
      R(hip[1] + (ankle[1] - hip[1]) * 0.45),
      r * 1.6,
      r * 1.1,
    ),
    ca(fill, ankle[0], ankle[1], fx, fy, r, r * 0.85),
    sub(ci(fill, ankle[0], ankle[1], r * 1.05), 0.45),
    lf(fill, fx - 4, fy - 7, fx + 38, fy - 5, 15),
    sub(lf(fill, fx - 2, fy - 8, fx + 28, fy - 1, 14), 0.45),
    lf(fill, fx + 2, fy - 7, fx - 22, fy - 6, 14),
  ];
}

const neckS = (): [number, number, number][] => [
  [28, -152, 17],
  [54, -178, 12],
  [38, -204, 11],
  [52, -226, 13],
];

const scaldwade = form({
  id: 'scaldwade',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...stilt([-12, -128], [-18, -70], [-8, -6], 7)),
    px('tail', 'tail1', 2, plume, ...feathers('base', [-60, -144], 165, 190, 3, 44, 18)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.3 } },
      el('base', -14, -146, 64, 27, -16),
      ...feathers('base', [26, -136], 100, 120, 3, 40, 13),
    ),
    pc('legs', 'legFN', 4, ...stilt([10, -122], [16, -66], [8, -6], 7)),
    px(
      'wing',
      'wingN',
      5,
      plume,
      lf('base', 30, -160, -74, -126, 38, 6),
      ...feathers('base', [-34, -136], 166, 184, 3, 58, 16),
      lw('M20 -156Q-10 -146 -46 -140', 0.6),
    ),
    px(
      'crest',
      'crest',
      6,
      { surface: 'fur', role: 'hook' },
      ...quill(46, -236, -34, -248, 15, -5, 24),
      ...quill(44, -230, -28, -214, 14, 5, 22),
      ...quill(48, -240, -12, -270, 14, -5, 22),
    ),
    px(
      'head',
      'head',
      7,
      plume,
      pa('base', tube(neckS())),
      pa('second', tube(tubeBelly(neckS(), 0.45).band)),
      ci('base', 58, -230, 20),
      lf('accent', 70, -232, 136, -220, 14),
      lw('M74 -228L130 -221', 0.7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [56, -236],
      [69, -237],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [58, -230],
  mouth: [130, -222],
  center: [-12, -146],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a crest of coral plumes, each ending in a gold teardrop flame tip',
  batch: 'P13',
  k: 0.85,
  dx: -10,
});

/** Wing coverts fanning back from `root`, each ending in a flame tip. */
function burningCoverts(root: [number, number], a0: number, a1: number, n: number, len: number, w: number) {
  const out = [...feathers('base', root, a0, a1, n, len, w)];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    const r = (a * Math.PI) / 180;
    out.push(...flame(R(root[0] + Math.cos(r) * len), R(root[1] + Math.sin(r) * len), a, 22, 8, false));
  }
  return out;
}

const neckTall = (): [number, number, number][] => [
  [30, -184, 18],
  [58, -208, 14],
  [44, -234, 13],
  [58, -252, 15],
];

const scaldcrest = form({
  id: 'scaldcrest',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...stilt([-12, -156], [-18, -86], [-8, -6], 8)),
    px('tail', 'tail1', 2, plume, ...feathers('base', [-62, -164], 150, 176, 3, 52, 20)),
    px(
      'body',
      'body',
      3,
      { surface: 'fur', belly: { fill: 'second', depth: 0.3 } },
      el('base', -12, -176, 66, 32, -24),
      ...feathers('base', [30, -164], 96, 116, 3, 46, 15),
    ),
    pc('legs', 'legFN', 4, ...stilt([12, -152], [48, -122], [42, -80], 8)),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'fur', role: 'feature' },
      lf('base', 32, -194, -70, -150, 42, 6),
      ...burningCoverts([-30, -166], 150, 176, 3, 60, 17),
      lw('M22 -190Q-10 -176 -46 -164', 0.6),
    ),
    px(
      'crest',
      'crest',
      6,
      { surface: 'fur', role: 'hook' },
      ...quill(46, -258, -44, -250, 15, 5, 24),
      ...quill(48, -264, -46, -276, 16, -5, 26),
      ...quill(50, -268, -36, -294, 15, -5, 24),
      ...quill(54, -272, -14, -306, 15, -5, 22),
      ...quill(58, -274, 14, -310, 14, -5, 20),
    ),
    px(
      'head',
      'head',
      7,
      plume,
      pa('base', tube(neckTall())),
      pa('second', tube(tubeBelly(neckTall(), 0.45).band)),
      ci('base', 64, -256, 22),
      lf('accent', 78, -258, 152, -246, 16),
      lw('M82 -254L146 -247', 0.7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [62, -262],
      [77, -263],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [64, -256],
  mouth: [146, -248],
  center: [-12, -176],
  motion: motion('bob', 'strike', 0.3, 0.02),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a five-plume crest of flame-tipped coral plumes over a raised S-neck',
  batch: 'P13',
  k: 0.73,
  dx: -8,
});

export default {
  provenance: provenance('content/families/scaldwade/brief.ts', 'P13', 1),
  arts: [scaldwade, scaldcrest],
} satisfies FormArtModule;
