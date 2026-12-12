import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, el, form, jointLeg, lf, lw, motion, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'drumspade';
/** Warm-tan velvet, pale belly, teeth and wings, near-black shield and spade chitin, bright green rice shoots. */
const palette = { base: '#C9935A', second: '#F3E2BE', accent: '#3E2618', extra: '#86D23C' };
type XY = [number, number];
const R = (v: number) => Math.round(v);

/**
 * A mole-cricket spade foreleg: a broad velvet femur from `hip` to `wrist`, then a flat dark tibia
 * `len` long that widens to `w` at its tip, a pale worn digging edge across the tip, and four dark
 * blunt teeth (dactyls) standing out of that edge, heading `ang` degrees.
 */
function spade(hip: XY, wrist: XY, ang: number, len: number, w: number, thick: number): Prim[] {
  const a = (ang * Math.PI) / 180;
  const at = (u: number, v: number): number[] => [
    R(wrist[0] + Math.cos(a) * u - Math.sin(a) * v),
    R(wrist[1] + Math.sin(a) * u + Math.cos(a) * v),
  ];
  const teeth: Prim[] = [];
  for (let i = 0; i < 4; i++) {
    const v = w * (-0.375 + 0.25 * i);
    const t = w * 0.13;
    teeth.push(
      sub(po('accent', ...at(len - 4, v - t), ...at(len + w * 0.36, v * 1.12), ...at(len - 4, v + t)), 0.45),
    );
  }
  return [
    ca('base', ...(hip as XY), ...(wrist as XY), thick, R(thick * 0.85)),
    ...teeth,
    sub(
      po(
        'accent',
        ...at(0, -w * 0.26),
        ...at(len * 0.72, -w * 0.52),
        ...at(len, -w * 0.46),
        ...at(len, w * 0.46),
        ...at(len * 0.72, w * 0.52),
        ...at(0, w * 0.26),
      ),
      0.55,
    ),
    sub(
      po(
        'second',
        ...at(len * 0.6, -w * 0.51),
        ...at(len, -w * 0.46),
        ...at(len, w * 0.46),
        ...at(len * 0.6, w * 0.51),
      ),
      0.45,
    ),
    lw(`M${at(len * 0.12, 0).join(' ')}L${at(len * 0.6, 0).join(' ')}`, 0.55),
  ];
}

/** A rice shoot: a narrow green blade from `b` to `t`. */
const shoot = (b: XY, t: XY, w: number, bend: number) => lf('extra', b[0], b[1], t[0], t[1], w, bend);

/** Abdomen segment seams across a body ellipse. */
const segs = (xs: number[], y0: number, y1: number, lean = 0) =>
  xs.map((x) => lw(`M${x + 3} ${y0}Q${x - 6} ${(y0 + y1) / 2} ${x + 2 + lean} ${y1}`, 0.6));

/**
 * The big domed pronotum shield: a dark velvet dome with a rim seam and a midline ridge; being darker
 * than the head and body, it sets the head apart at 48 px.
 */
const shield = (x: number, y: number, rx: number, ry: number, rot: number): Prim[] => {
  const a = (rot * Math.PI) / 180;
  const p = (u: number, v: number) =>
    `${R(x + Math.cos(a) * u - Math.sin(a) * v)} ${R(y + Math.sin(a) * u + Math.cos(a) * v)}`;
  return [
    el('accent', x, y, rx, ry, rot),
    lw(`M${p(-rx * 0.86, ry * 0.36)}Q${p(0, ry * 0.86)} ${p(rx * 0.86, ry * 0.36)}`, 0.7),
    lw(`M${p(-rx * 0.6, -ry * 0.55)}Q${p(0, -ry * 0.78)} ${p(rx * 0.6, -ry * 0.55)}`, 0.5),
  ];
};

/**
 * The head: a big round tan head held clear in front of the dark shield, with a pale face plate
 * behind the eyes (so the eyes read at 48 px), small pale mouthparts and short thick antennae.
 */
const head = (x: number, y: number, r: number, tilt: number): Prim[] => {
  const t = (tilt * Math.PI) / 180;
  const fx = Math.cos(t);
  const fy = Math.sin(t);
  return [
    ca(
      'accent',
      R(x + r * 0.4),
      R(y - r * 0.7),
      R(x + r * 0.9 + r * 0.3 * fx),
      R(y - r * 1.4 + r * 0.3 * fy),
      7,
      7,
    ),
    el('base', x, y, R(r * 1.05), r, tilt),
    sub(el('second', R(x + r * 0.32), R(y - r * 0.32 + r * 0.3 * fy), R(r * 0.68), R(r * 0.42), tilt), 0.45),
    sub(
      el(
        'second',
        R(x + r * 0.78 * fx + r * 0.08),
        R(y + r * 0.56 + r * 0.6 * fy),
        R(r * 0.4),
        R(r * 0.28),
        tilt + 24,
      ),
      0.5,
    ),
  ];
};

/*
 * Stage 1: a squat nymph crouched low and digging, two huge dark spades thrust out in front with
 * their pale toothed edges forward, its round head lifted clear of the dark shield, and a clean
 * pair of rice seedlings on its back.
 */
const drumspade = form({
  id: 'drumspade',
  family,
  plan: 'insect',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px('spadeF', 'armF', 1, { surface: 'chitin' }, ...spade([24, -54], [52, -58], -6, 44, 54, 13)),
    px(
      'legsF',
      'legFF',
      2,
      {},
      ...jointLeg(
        'base',
        [
          [-16, -38],
          [-26, -22],
          [-16, -6],
        ],
        6.5,
      ),
      ...jointLeg(
        'base',
        [
          [-56, -38],
          [-82, -34],
          [-78, -6],
        ],
        7,
      ),
    ),
    px(
      'seedlings',
      'crest',
      3,
      { role: 'feature' },
      shoot([-36, -68], [-70, -144], 22, -6),
      shoot([-20, -70], [-8, -156], 22, 4),
    ),
    px(
      'abdomen',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.22 } },
      el('base', -46, -42, 48, 32, -4),
      ...segs([-76, -60, -44], -70, -16),
    ),
    px('shield', 'body', 5, { surface: 'glossy' }, ...shield(4, -58, 40, 34, -8)),
    px(
      'legs',
      'legFN',
      6,
      {},
      ...jointLeg(
        'base',
        [
          [-6, -34],
          [-14, -20],
          [-2, -6],
        ],
        7.5,
        { knees: true },
      ),
      ...jointLeg(
        'base',
        [
          [-40, -34],
          [-68, -24],
          [-60, -6],
        ],
        8,
        { knees: true },
      ),
    ),
    px('head', 'head', 7, {}, ...head(52, -84, 32, 10)),
    px(
      'spade',
      'armN',
      8,
      { surface: 'chitin', role: 'hook' },
      ...spade([28, -44], [58, -42], 2, 54, 70, 16),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -96],
      [68, -93],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [52, -84],
  mouth: [80, -66],
  center: [-14, -50],
  dx: -10,
  motion: motion('bob', 'pounce', 0.55, 0.025),
  anatomy: ['legs', 'claws'],
  hook: 'two huge dark toothed spades thrust out in front of a round head and a dark domed velvet shield',
});

/* Stage 2: the adult rears up at its burrow mouth and sings, wings raised in a V, spades lifted. */
const drumsward = form({
  id: 'drumsward',
  family,
  plan: 'insect',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px('spadeF', 'armF', 1, { surface: 'chitin' }, ...spade([30, -112], [58, -126], -48, 46, 56, 14)),
    px(
      'wings',
      'wingF',
      2,
      { surface: 'glossy' },
      lf('second', -10, -112, -100, -180, 34, 6),
      lw('M-16 -116Q-60 -150 -104 -180', 0.55),
      lw('M-40 -132L-70 -134M-62 -150L-90 -154', 0.5),
    ),
    px(
      'legsF',
      'legFF',
      3,
      {},
      ...jointLeg(
        'base',
        [
          [-2, -74],
          [-8, -40],
          [8, -6],
        ],
        8,
      ),
      ...jointLeg(
        'base',
        [
          [-60, -46],
          [-96, -48],
          [-92, -6],
        ],
        8.5,
      ),
    ),
    px(
      'cerci',
      'tail1',
      4,
      {},
      ca('accent', -110, -40, -140, -30, 7.5, 6.5),
      ca('accent', -108, -50, -134, -70, 7.5, 6.5),
    ),
    px(
      'abdomen',
      'body',
      5,
      { belly: { fill: 'second', depth: 0.25 } },
      el('base', -54, -58, 64, 32, -22),
      ...segs([-92, -70, -48, -26], -92, -28, 6),
    ),
    px(
      'wingsN',
      'wingN',
      6,
      { surface: 'glossy', role: 'feature' },
      lf('second', -4, -108, -116, -140, 32, -6),
      lw('M-10 -110Q-60 -128 -116 -142', 0.55),
      lw('M-46 -114L-70 -128M-74 -124L-96 -138', 0.5),
    ),
    px(
      'turf',
      'crest',
      7,
      { role: 'feature' },
      shoot([0, -142], [-32, -200], 20, -6),
      shoot([14, -148], [14, -214], 20, 2),
      shoot([28, -144], [56, -196], 20, 6),
    ),
    px('shield', 'body', 8, { surface: 'glossy' }, ...shield(22, -110, 46, 40, -34)),
    px(
      'legs',
      'legFN',
      9,
      {},
      ...jointLeg(
        'base',
        [
          [10, -78],
          [6, -42],
          [24, -6],
        ],
        8.5,
        { knees: true },
      ),
      ...jointLeg(
        'base',
        [
          [-46, -44],
          [-86, -40],
          [-72, -6],
        ],
        9,
        { knees: true },
      ),
    ),
    px('head', 'head', 10, {}, ...head(70, -154, 36, -10)),
    px(
      'spade',
      'armN',
      11,
      { surface: 'chitin', role: 'hook' },
      ...spade([40, -96], [74, -100], -22, 52, 68, 16),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [62, -168],
      [86, -170],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [70, -154],
  mouth: [98, -140],
  center: [-20, -80],
  k: 0.78,
  dx: 0,
  motion: motion('bob', 'pounce', 0.45, 0.025),
  anatomy: ['legs', 'claws', 'wings', 'tail'],
  hook: 'rears up singing with wings raised in a V and toothed spades lifted, a turf of rice shoots on its domed shield',
});

export default {
  provenance: provenance('content/families/drumspade/brief.ts', 'T23d', 3),
  arts: growingStages([drumspade, drumsward], ['drumdig', 3, 1, -12, -1, 'm']),
} satisfies FormArtModule;
