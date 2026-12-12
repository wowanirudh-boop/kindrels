import type { FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  glowRim,
  jointLeg,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'vigilpod';
const batch = 'art2-d';
/** Deep indigo-blue shell, star-white rim, dots and underside, violet eyes and glow, pale gold star. */
const palette = {
  base: '#4A4FA0',
  second: '#ECEAFB',
  accent: '#B07AE8',
  extra: '#FFE29A',
};
type XY = [number, number];
const r = (v: number) => Math.round(v);

/**
 * The crab is drawn front three-quarter from above, facing right: a broad horseshoe shell (a
 * star-white brim round an indigo crown, so the outline reads by value at 48 px), the hinged
 * spined tail plate behind it and the tail spike swung low along the sand. `c` is the shell
 * centre, `w`/`h` its half width and height, `tilt` lifts the front (degrees).
 */
interface Shell {
  c: XY;
  w: number;
  h: number;
}

/** The horseshoe brim: a round front, a straight hinge at the back with a swept-back corner spine. */
const brim = ({ c, w, h }: Shell): Prim =>
  pa(
    'second',
    `M${r(c[0] - w * 0.72)} ${r(c[1] - h * 0.62)}Q${r(c[0] - w * 0.3)} ${r(c[1] - h)} ${r(c[0] + w * 0.12)} ${r(c[1] - h)}Q${r(c[0] + w)} ${r(c[1] - h * 0.96)} ${r(c[0] + w)} ${c[1]}Q${r(c[0] + w)} ${r(c[1] + h * 0.96)} ${r(c[0] + w * 0.12)} ${r(c[1] + h)}Q${r(c[0] - w * 0.3)} ${r(c[1] + h)} ${r(c[0] - w * 0.72)} ${r(c[1] + h * 0.62)}L${r(c[0] - w * 1.14)} ${r(c[1] + h * 0.98)}L${r(c[0] - w * 0.84)} ${r(c[1] + h * 0.3)}L${r(c[0] - w * 0.84)} ${r(c[1] - h * 0.3)}L${r(c[0] - w * 1.12)} ${r(c[1] - h * 0.92)}Z`,
  );

/** The indigo crown inside the brim, a little up and back, so the brim shows widest at the front. */
const crown = ({ c, w, h }: Shell): Prim =>
  el('base', r(c[0] - w * 0.04), r(c[1] - h * 0.13), r(w * 0.9), r(h * 0.84));

/** Ridges on the crown: the median ridge and the two lateral ridges that carry the eyes. */
const ridges = ({ c, w, h }: Shell): Prim[] => [
  lw(
    `M${r(c[0] - w * 0.8)} ${r(c[1] - h * 0.08)}Q${r(c[0] - w * 0.3)} ${r(c[1] - h * 0.16)} ${r(c[0] + w * 0.2)} ${r(c[1] - h * 0.2)}`,
    1,
  ),
  lw(
    `M${r(c[0] - w * 0.6)} ${r(c[1] - h * 0.62)}Q${r(c[0] - w * 0.1)} ${r(c[1] - h * 0.74)} ${r(c[0] + w * 0.2)} ${r(c[1] - h * 0.66)}`,
    0.7,
  ),
  lw(
    `M${r(c[0] - w * 0.6)} ${r(c[1] + h * 0.44)}Q${r(c[0] - w * 0.1)} ${r(c[1] + h * 0.56)} ${r(c[0] + w * 0.2)} ${r(c[1] + h * 0.5)}`,
    0.7,
  ),
];

/** The hinged tail plate: a tapering hexagon behind the shell, with a few broad edge spines. */
const plate = (a: XY, len: number, wd: number, spine: number): Prim[] => {
  const [x, y] = a;
  const out: Prim[] = [];
  for (const t of [0.35, 0.7]) {
    const sx = r(x - len * t);
    const half = wd * (1 - t * 0.4);
    out.push(sub(lf('base', sx, r(y - half), r(sx - spine * 0.6), r(y - half - spine), 13, -2), 0.45));
    out.push(sub(lf('base', sx, r(y + half), r(sx - spine * 0.6), r(y + half + spine), 13, 2), 0.45));
  }
  out.push(
    po(
      'base',
      x,
      r(y - wd),
      r(x - len * 0.8),
      r(y - wd * 0.62),
      r(x - len),
      y,
      r(x - len * 0.8),
      r(y + wd * 0.62),
      x,
      r(y + wd),
    ),
    lw(`M${r(x - 4)} ${y}L${r(x - len * 0.86)} ${y}`, 0.7),
  );
  return out;
};

/** A walking leg peeking from under the brim: hip, a raised knee and a foot with a small pincer. */
const leg = (hip: XY, knee: XY, foot: XY, rad: number, pincer: boolean): Prim[] => [
  ...jointLeg('base', [hip, knee, foot], rad),
  ...(pincer
    ? claws(
        'second',
        [
          [foot[0] + 2, foot[1] - 6],
          [foot[0] + 8, foot[1] - 4],
        ],
        11,
        20,
        0.4,
      )
    : []),
];

/**
 * Rig frame fix: a small cap behind the top of each eye, used where an eye nears the top of the
 * form (the frame counts an eye as `size / 2` while its outline reaches a little further).
 */
function eyeCap(a: FormArt): FormArt {
  const h = a.eyes.size / 2;
  const caps = a.eyes.at.map(([x, y]) => ci('base', x, y - h + 1, 6));
  const i = Math.max(
    0,
    a.pieces.findIndex((p) => p.id === 'shell'),
  );
  return { ...a, pieces: a.pieces.map((p, j) => (j === i ? { ...p, prims: [...p.prims, ...caps] } : p)) };
}

/** Vigilpod: crouched low on the sand, legs tucked under the brim, the tail spike swung low. */
const s1: Shell = { c: [22, -66], w: 80, h: 60 };
const vigilpod = form({
  id: 'vigilpod',
  family,
  plan: 'crustacean',
  cls: 's',
  palette,
  surface: 'chitin',
  batch,
  pieces: [
    px(
      'telson',
      'tail1',
      1,
      { surface: 'glossy', role: 'hook' },
      ca('base', -62, -54, -90, -8, 9, 6),
      lw('M-66 -46L-86 -14', 0.6),
    ),
    px('abdomen', 'body', 2, { surface: 'glossy' }, ...plate([-40, -66], 44, 28, 15)),
    pc(
      'legs',
      'legBN',
      3,
      ...leg([30, -22], [42, -14], [48, -5], 6, true),
      ...leg([62, -24], [76, -16], [82, -5], 6, true),
      ...leg([-4, -20], [6, -12], [12, -5], 6, false),
    ),
    px(
      'shell',
      'body',
      4,
      {
        surface: 'glossy',
        role: 'hook',
        marking: { kind: 'spots', fill: 'second', n: 5, size: 0.075, seed: 7, area: [0.1, 0.05, 0.6, 0.62] },
      },
      brim(s1),
      crown(s1),
      ...ridges(s1),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [56, -84],
      [80, -78],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [48, -76],
  mouth: [80, -30],
  center: [10, -62],
  k: 1.04,
  dx: 2,
  motion: motion('breathe', 'strike', 0.5, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'a smooth star-dotted horseshoe dome with a star-white brim, a spined hinged tail plate and a long tail spike lying low behind',
});

/**
 * Vigilstar: risen level on four walking legs, a bigger shell with a violet glow on its crown,
 * the star dots joined into a constellation with a gold bright star, longer spines on the tail
 * plate and the tail spike planted, its tip glowing gold like a comet.
 */
/** A four-pointed star marking of radius `R` (pinched, so it never reads as an eye). */
const star = (f: 'extra' | 'second', [x, y]: XY, R: number): Prim => {
  const q = R * 0.34;
  return po(
    f,
    x,
    y - R,
    x + q,
    y - q,
    x + R,
    y,
    x + q,
    y + q,
    x,
    y + R,
    x - q,
    y + q,
    x - R,
    y,
    x - q,
    y - q,
  );
};

const s2: Shell = { c: [22, -122], w: 92, h: 66 };
const stars: XY[] = [
  [-48, -132],
  [-22, -150],
  [4, -138],
  [-26, -116],
];
const vigilstar = form({
  id: 'vigilstar',
  family,
  plan: 'crustacean',
  cls: 'l',
  palette,
  surface: 'chitin',
  batch,
  pieces: [
    pc(
      'legsF',
      'legFF',
      0,
      ...leg([4, -80], [4, -50], [12, -7], 8, false),
      ...leg([62, -84], [72, -52], [82, -7], 8, true),
    ),
    px(
      'telson',
      'tail1',
      1,
      { surface: 'glossy', role: 'hook' },
      ca('base', -96, -96, -140, -8, 10, 6),
      sub(ca('extra', -128, -30, -140, -8, 7, 6), 0.4),
      lw('M-100 -88L-126 -34', 0.6),
    ),
    px('abdomen', 'body', 2, { surface: 'glossy' }, ...plate([-56, -110], 56, 32, 26)),
    pc(
      'legs',
      'legBN',
      3,
      ...leg([-18, -74], [-20, -40], [-12, -7], 8, false),
      ...leg([20, -72], [30, -40], [36, -7], 8, true),
      ...leg([54, -72], [70, -40], [74, -7], 8, true),
      ...leg([88, -78], [110, -46], [114, -7], 8, true),
    ),
    px(
      'shell',
      'body',
      4,
      { surface: 'glossy', role: 'hook' },
      brim(s2),
      crown(s2),
      glowRim('accent', 16, -129, 74, 52, 12),
      ...ridges(s2),
    ),
    px(
      'stars',
      'crest',
      5,
      { role: 'feature' },
      lw(`M${stars.map((p) => `${p[0]} ${p[1]}`).join('L')}`, 1.1),
      ...stars.map((p, i) => sub(star(i === 1 ? 'extra' : 'second', p, i === 1 ? 14 : 10), 0.4)),
      sub(po('accent', 20, -114, 28, -128, 36, -114, 28, -100), 0.4),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [62, -142],
      [90, -136],
    ],
    size: 31,
    iris: 'accent',
  },
  head: [58, -130],
  mouth: [92, -78],
  center: [12, -118],
  k: 0.86,
  dx: 8,
  motion: motion('breathe', 'strike', 0.35, 0.03),
  anatomy: ['claws', 'legs', 'shell', 'tail'],
  hook: 'a horseshoe crab risen tall on its walking legs, its dome a lit constellation, the tail spike planted with a comet-gold tip',
});

export default {
  provenance: provenance('content/families/vigilpod/brief.ts', batch, 2),
  arts: growingStages([vigilpod, eyeCap(vigilstar)], ['vigilbloom', 14, 1, -5, 0, 'm']),
} satisfies FormArtModule;
